# SPDX-License-Identifier: MIT OR Apache-2.0
"""Composition root. CLI imports are secret-free; app creation validates config."""

from __future__ import annotations

import logging
import re
from collections.abc import AsyncIterator, Sequence
from contextlib import asynccontextmanager
from threading import BoundedSemaphore
from typing import Any
from urllib.parse import urlsplit
from uuid import uuid4

from anyio import CancelScope
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.staticfiles import StaticFiles
from sqlalchemy.exc import SQLAlchemyError
from starlette.concurrency import run_in_threadpool
from starlette.exceptions import HTTPException
from starlette.responses import JSONResponse, Response
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from bonafides import __version__, auth, installation_control, profiles
from bonafides.config import Settings
from bonafides.db import SCHEMA_VERSION, Database, PreBaselineDatabase
from bonafides.import_parser import IMPORT_MEDIA_TYPES, MAX_UPLOAD_BYTES
from bonafides.maintenance import finish_activity, start_api_activity
from bonafides.portable_archive import MAX_ARCHIVE_BYTES
from bonafides.problems import Problem, problem_response

_VALIDATION_FIELDS = frozenset(
    {
        "body",
        "query",
        "path",
        "payload",
        "text",
        "source",
        "provenance",
        "source_type",
        "privacy_class",
        "employer_owned",
        "kind",
        "display_name",
        "headline",
        "description",
        "claim_revision_ids",
        "evidence_revision_ids",
        "organization",
        "role",
        "start_date",
        "end_date",
        "proficiency",
        "evidence_links",
        "evidence_revision_id",
        "support_kind",
        "excerpt",
        "revision_id",
        "before",
        "claim_id",
        "evidence_id",
        "import_id",
        "decisions",
        "proposal_id",
        "source_ids",
        "identity_field",
        "action",
        "mode",
        "replace_all_confirmed",
        "title",
        "company",
        "location_text",
        "description_text",
        "canonical_url",
        "source_kind",
        "board_token",
        "terms_url",
        "terms_revision",
        "terms_review_acknowledged",
        "enabled",
        "request_limit_per_minute",
        "cursor",
        "limit",
        "source_id",
        "posting_id",
        "observation_id",
        "confirmed",
        "requirements",
        "requirement_key",
        "importance",
        "span",
        "start",
        "end",
        "quote",
        "hard_constraint",
        "operator",
        "required_value",
        "owner_value",
        "jurisdiction",
        "owner_jurisdiction",
        "currency",
        "owner_currency",
        "period",
        "owner_period",
        "owner_confirmed",
        "contradictory",
        "profile_revision_id",
        "requirements_revision_id",
        "assessments",
        "coverage",
        "explanation",
        "login_name",
        "password",
        "current_password",
        "new_password",
        "bootstrap_token",
        "to_stage",
        "effective_at",
        "reason",
        "correction_of",
        "retain_follow_up_ids",
        "archived",
        "stage",
        "period_start",
        "period_end",
        "email",
        "role_label",
        "local_start",
        "local_end",
        "timezone",
        "utc_offset_minutes",
        "end_utc_offset_minutes",
        "status",
        "payload_sha256",
        "destination_sha256",
        "target_version",
        "confirmation_phrase",
        "scope",
        "application_id",
        "application_version",
        "claim",
        "schema_version",
        "verb",
        "subject",
        "metric",
        "value",
        "unit",
        "magnitude",
        "change",
        "per",
        "rate_wording",
        "measure",
        "style",
        "separator",
        "project_url",
        "citation_markup",
        "citation_url",
    }
)
_VALIDATION_MESSAGES = {
    "missing": "This field is required.",
    "string_too_long": "This text is too long.",
    "string_too_short": "This text is too short.",
    "string_type": "Enter text.",
    "list_type": "Provide a list.",
    "too_long": "Too many items.",
    "too_short": "At least one item is required.",
    "literal_error": "Choose a supported value.",
    "extra_forbidden": "An unrecognized field was supplied.",
    "json_invalid": "The request is not valid JSON.",
    # Owner-entry rules raised as ValueError(code); any other validator text stays withheld.
    "invalid_interval": "The end cannot be before the start.",
    "invalid_claim_phrase": "Use a single line without spaces at the start or end.",
    "quantity_with_measure": "Leave out the measure when the metric change is quantity.",
    "metric_direction_contradicts_verb": (
        "The metric change contradicts the ownership verb. "
        "Change one of them, or name what was measured."
    ),
    "invalid_project_url": "Use an HTTP or HTTPS address without spaces or credentials.",
    "invalid_citation_url": "Use an HTTP or HTTPS address without credentials, or a DOI.",
    "citation_text_mismatch": "Citation emphasis must match the plain citation exactly.",
}


def _validation_fields(errors: Sequence[Any]) -> list[dict[str, object]]:
    """Never return input, context, validator messages, or unknown field names."""
    fields: list[dict[str, object]] = []
    for error in errors:
        code = error["type"]
        if code == "value_error":
            code = str(error["ctx"]["error"])
        message = _VALIDATION_MESSAGES.get(code)
        fields.append(
            {
                "loc": [
                    part if isinstance(part, int) or part in _VALIDATION_FIELDS else "field"
                    for part in error["loc"]
                ],
                "code": "invalid_value" if message is None else code,
                "message": message or "Check this field's value.",
            }
        )
    return fields


class ActivityBoundary:
    def __init__(self, app: ASGIApp, db: Database) -> None:
        self.app = app
        self.db = db
        self.participant_id = uuid4()

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if (
            scope["type"] != "http"
            or not scope["path"].startswith("/api/")
            or scope["path"] == installation_control.MAINTENANCE_STATUS_PATH
            and scope["method"] == "GET"
        ):
            await self.app(scope, receive, send)
            return
        request = Request(scope)
        try:
            activity = await run_in_threadpool(
                start_api_activity, self.db, self.participant_id, request.state.request_id
            )
        except Problem as exc:
            await problem_response(request, exc)(scope, receive, send)
            return
        except SQLAlchemyError:
            await problem_response(request, Problem(503, "database_unavailable"))(
                scope, receive, send
            )
            return
        try:
            # Keep registration until streaming and synchronous route threads end.
            await self.app(scope, receive, send)
        finally:
            with CancelScope(shield=True):
                await run_in_threadpool(finish_activity, self.db, activity)


class BrowserBoundary:
    def __init__(self, app: ASGIApp, settings: Settings) -> None:
        self.app = app
        self.settings = settings
        self.portable_upload = BoundedSemaphore(1)

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        portable = (
            scope["type"] == "http"
            and scope["method"] == "POST"
            and scope["path"] == "/api/v1/portable-previews/import"
        )
        if not portable:
            await self._http(scope, receive, send)
            return
        acquired = self.portable_upload.acquire(blocking=False)
        try:
            await self._http(scope, receive, send, portable_slot=acquired)
        finally:
            if acquired:
                self.portable_upload.release()

    async def _http(
        self, scope: Scope, receive: Receive, send: Send, *, portable_slot: bool = True
    ) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        request = Request(scope)
        request.state.request_id = uuid4()
        request_id = str(request.state.request_id)
        started = False

        async def secured_send(message: Message) -> None:
            nonlocal started
            if message["type"] == "http.response.start":
                started = True
                headers = list(message.get("headers", []))
                protected = {
                    b"cache-control",
                    b"x-request-id",
                    b"content-security-policy",
                    b"x-content-type-options",
                    b"referrer-policy",
                    b"permissions-policy",
                }
                headers = [(k, v) for k, v in headers if k.lower() not in protected]
                headers.extend(
                    [
                        (b"cache-control", b"no-store"),
                        (b"x-request-id", request_id.encode("ascii")),
                        (b"x-content-type-options", b"nosniff"),
                        (b"referrer-policy", b"no-referrer"),
                        (
                            b"permissions-policy",
                            b"camera=(), microphone=(), geolocation=(), payment=(), usb=()",
                        ),
                        (
                            b"content-security-policy",
                            b"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
                        ),
                    ]
                )
                if self.settings.origin.startswith("https://"):
                    headers.append((b"strict-transport-security", b"max-age=31536000"))
                message["headers"] = headers
            await send(message)

        async def reject(problem: Problem) -> None:
            await problem_response(request, problem)(scope, receive, secured_send)

        expected_host = urlsplit(self.settings.origin).netloc
        is_import = request.method == "POST" and scope["path"] == "/api/v1/imports"
        is_attachment = (
            request.method == "POST"
            and re.fullmatch(
                r"/api/v1/applications/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/attachments",
                scope["path"],
            )
            is not None
        )
        is_portable_import = (
            request.method == "POST" and scope["path"] == "/api/v1/portable-previews/import"
        )
        body_limit = (
            MAX_ARCHIVE_BYTES
            if is_portable_import
            else MAX_UPLOAD_BYTES
            if is_import or is_attachment
            else self.settings.max_body_bytes
        )
        if request.headers.get("host", "").lower() != expected_host.lower():
            await reject(Problem(400, "host_rejected"))
            return
        if request.method not in {"GET", "HEAD", "OPTIONS"}:
            if request.headers.get("origin") != self.settings.origin:
                await reject(Problem(403, "origin_rejected"))
                return
            content_type = request.headers.get("content-type", "").split(";", 1)[0].strip().lower()
            if request.method in {"POST", "PUT", "PATCH"}:
                allowed = (
                    IMPORT_MEDIA_TYPES
                    if is_import
                    else {"application/octet-stream"}
                    if is_attachment
                    else {"application/zip"}
                    if is_portable_import
                    else {"application/json"}
                )
                if content_type not in allowed:
                    await reject(
                        Problem(
                            415,
                            "unsupported_import_media"
                            if is_import
                            else "unsupported_attachment_media"
                            if is_attachment
                            else "unsupported_portable_media"
                            if is_portable_import
                            else "json_required",
                        )
                    )
                    return
        if is_portable_import and not portable_slot:
            await reject(Problem(429, "portable_upload_in_progress"))
            return
        content_length = request.headers.get("content-length")
        if content_length is not None:
            try:
                length = int(content_length)
            except ValueError:
                await reject(Problem(400, "invalid_content_length"))
                return
            if length < 0 or length > body_limit:
                await reject(Problem(413, "body_too_large"))
                return
        if is_portable_import:
            # Authenticate/admit before reading large personal-data uploads.
            # The endpoint spools each bounded chunk into an unlinked data-volume
            # file; never concatenate the archive in the ASGI boundary.
            received = 0

            async def portable_receive() -> Message:
                nonlocal received
                message = await receive()
                if message["type"] == "http.request":
                    received += len(message.get("body", b""))
                    if received > body_limit:
                        raise Problem(413, "body_too_large")
                return message

            try:
                await self.app(scope, portable_receive, secured_send)
            except Problem as problem:
                if started:
                    raise
                await reject(problem)
            except Exception:
                if started:
                    raise
                await reject(Problem(500, "internal_error"))
            return
        # Bound all received chunks; Content-Length alone is not an admission check.
        chunks: list[bytes] = []
        total = 0
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            chunk = message.get("body", b"")
            total += len(chunk)
            if total > body_limit:
                await reject(Problem(413, "body_too_large"))
                return
            chunks.append(chunk)
            if not message.get("more_body", False):
                break
        body = b"".join(chunks)
        del chunks, chunk, message
        delivered = False

        async def bounded_receive() -> Message:
            nonlocal delivered
            if not delivered:
                delivered = True
                return {"type": "http.request", "body": body, "more_body": False}
            return await receive()

        try:
            await self.app(scope, bounded_receive, secured_send)
        except Exception:
            if started:
                raise
            await reject(Problem(500, "internal_error"))


def create_app(settings: Settings | None = None) -> FastAPI:
    resolved = settings if settings is not None else Settings.load()
    db = Database(resolved)

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        try:
            if not db.ready():
                raise RuntimeError("Database schema readiness failed")
            yield
        finally:
            db.close()

    app = FastAPI(
        title="BonaFides API",
        version=__version__,
        lifespan=lifespan,
        docs_url=None,
        redoc_url=None,
        openapi_url="/api/v1/openapi.json",
    )
    app.state.settings = resolved
    app.state.db = db
    app.add_middleware(ActivityBoundary, db=db)
    app.add_middleware(BrowserBoundary, settings=resolved)

    @app.exception_handler(Problem)
    async def handle_problem(request: Request, exc: Problem) -> JSONResponse:
        return problem_response(request, exc)

    @app.exception_handler(RequestValidationError)
    async def handle_validation(request: Request, exc: RequestValidationError) -> JSONResponse:
        return problem_response(
            request, Problem(422, "invalid_request"), fields=_validation_fields(exc.errors())
        )

    @app.exception_handler(HTTPException)
    async def handle_http(request: Request, exc: HTTPException) -> JSONResponse:
        return problem_response(
            request,
            Problem(exc.status_code, "not_found" if exc.status_code == 404 else "http_error"),
        )

    @app.exception_handler(SQLAlchemyError)
    async def handle_database(request: Request, exc: SQLAlchemyError) -> JSONResponse:
        return problem_response(request, Problem(503, "database_unavailable"))

    @app.exception_handler(Exception)
    async def handle_unexpected(request: Request, exc: Exception) -> JSONResponse:
        return problem_response(request, Problem(500, "internal_error"))

    @app.get("/health/live")
    def live() -> dict[str, object]:
        return {"status": "live", "version": __version__}

    @app.get("/health/ready")
    def ready() -> Response:
        refusal: dict[str, str] = {}
        try:
            available = db.ready()
        except SQLAlchemyError:
            available = False
        except PreBaselineDatabase as exc:
            available, refusal = False, {"code": exc.code}
            logging.getLogger(__name__).error("%s", exc)
        return JSONResponse(
            {
                "status": "ready" if available else "unavailable",
                "schema_version": SCHEMA_VERSION,
                "version": __version__,
                **refusal,
            },
            status_code=200 if available else 503,
        )

    app.include_router(auth.build_router(db, resolved))
    app.include_router(profiles.build_router(db, resolved))
    from bonafides import (
        approvals,
        backup_configuration,
        claim_usage,
        documents,
        evidence_capture,
        imports,
        operations,
        portable_exports,
        portable_previews,
        sources,
        suitability,
        tracking,
        workflows,
    )

    app.include_router(workflows.build_router(db, resolved))
    app.include_router(approvals.build_router(db))
    app.include_router(installation_control.build_router(db))
    app.include_router(backup_configuration.build_router(db, resolved))
    app.include_router(operations.build_router(db))
    app.include_router(portable_exports.build_router(db, resolved))
    app.include_router(portable_previews.build_router(db, resolved))
    app.include_router(documents.build_router(db, resolved))
    app.include_router(claim_usage.build_router(db))
    app.include_router(imports.build_router(db, resolved))
    app.include_router(sources.build_router(db, resolved))
    app.include_router(evidence_capture.build_router(db, resolved))
    app.include_router(suitability.build_router(db, resolved))
    app.include_router(tracking.build_router(db, resolved))
    if (resolved.web_dist / "index.html").is_file():
        app.mount("/", StaticFiles(directory=resolved.web_dist, html=True), name="ui")
    return app
