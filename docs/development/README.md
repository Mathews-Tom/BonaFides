# BonaFides developer guide

This guide is for people who build, test, review or operate BonaFides from source. If you want to use BonaFides to manage your own job search, start with the [user guide](../user-guide/README.md) instead.

Every command here runs from a clean checkout of the repository root unless a section says otherwise. Sections describe the current contract first; dated "Observed" subsections record what was actually run at that time and are evidence, not instructions. The [architecture overview](../architecture/README.md) explains the container boundaries these contracts rely on.

## Current status

The repository contains completed local private alpha engineering through encrypted backup and recovery and final privacy/profile/defaults acceptance on schema 25, targeting Linux arm64 containers hosted on macOS Apple Silicon. Scoped runtime, quality, browser and recovery results retain their original identities; source/commit/isolated-prefix attestations live in the existing ignored integration-owner checkpoint. Optional model routes remain disabled by default; current stage-specific schema qualification is recorded under the local-model route contract below, separately from the historical checkpoints. Genuine human factual review, owner walkthrough and human usability evaluation/refinement are deferred to human-review stage, not passed. Real-board qualification remains pending; optional hosted adapters are not implemented or qualified private alpha capabilities. This is not fully validated private alpha, public-distribution clearance or production readiness.

### Implemented scope

BonaFides is a self-hosted career workspace in development. The implemented **Architecture proof** covers a single owner, immutable profile/evidence revisions, durable synthetic workflows, reviewed grounded documents and isolated PDF rendering. **Evidence-linked profiles** adds editable evidence-linked profiles, immutable history/restore and independent light/dark/system preferences. **Reviewed résumé import** adds reviewed local PDF/plaintext résumé import without AI, OCR or a provider. **Job sources** adds manual postings and a disabled-by-default, board-specific reviewed Greenhouse read mechanism. **Job catalog** adds full-text catalog search/filtering, signed cursor pagination, independent save/dismiss/archive decisions, nonmerging duplicate review and history-preserving source retirement. **Suitability review** adds source-pinned requirement review, evidence-linked coverage, independent met/not-met/unknown hard constraints, stale snapshots and an explicitly authorized local-model proposal adapter. **Application tracking** adds schema-10 manual application tracking: duplicate-safe saved-posting creation, explicit repeat attempts, immutable stage corrections, archive/counts, private notes/contacts, inert bounded attachments and timezone-aware local follow-ups/interviews. Tracking a stage never sends an application or proves delivery; no model, mail or calendar connection is required. Manual review works without a model; installing a runtime is not consent or route qualification. Real-board collection still requires specific terms review and owner authorization. Synthetic transport fixtures do not qualify a real board or model. Local-model schema qualification is reported separately above; this is not complete private alpha or a production-qualified release. See the [deployed contracts and observed checks](#contents).

**Document generation local implementation** adds a first-class model-free base résumé and one shared document workspace: fixed English templates, frozen printable contacts, evidence-linked review, saved-revision editing, immutable history/restore and explicit PDF export. Tailoring uses a separately qualified bounded local-provider route, freezes minimized context and publishes a résumé/letter pair atomically. Unsupported assertions remain visible export blockers; review cannot waive them. Every installation still needs its own route authorization and receipt; genuine human factual qualification remains outstanding. See the [document contract](#document-workspace-contract).

**Document editing and export local implementation** adds saved-section regeneration proposals with separate route qualification, exact transmitted-context preview and explicit application to an unchanged target revision. Proposals never replace document text automatically. PDF requests bind the saved revision, content digest and explicit PDF format; rendering rejects missing painted glyphs or lost/reordered selectable text rather than publishing degraded artifacts. Section regeneration requires its own stage receipt; genuine human-review qualification remains outstanding.

**Task and approval control local implementation** adds one durable task workspace with bounded history, actual attempt/heartbeat observations, safe due retry, explicit local cancellation checkpoints and unknown usage/cost. Exact single-action approvals bind the reviewed owner, payload, destination, projection, revisions, budgets and expiry; changed or replayed intent cannot grant another execution. Hosted transmission controls reserve each attempt without enabling a hosted adapter. Approval is not delivery, factual review, blanket consent or permission to execute an unavailable capability.

**Data portability, erasure and encrypted backup and recovery (local implementation)** adds owner-data portability and erasure, plus operator-controlled encrypted installation backup and isolated restore. Each new backup also carries a verified `bonafides-workspace/3` archive built from the same database snapshot, which imports into a fresh installation supporting workspace format 3. Imports also accept frozen formats 1 and 2. Daily scheduling, verified local copies, retention and explicit restored-target opening are implemented. Local recovery evidence does not establish off-host survival or key custody, genuine human qualification, production readiness or independent rights clearance.

**Development baseline:** macOS on Apple Silicon with the existing Linux arm64 Docker runtime. The observed architecture proof technical checkpoint permits private-alpha and later implementation in dependency order. Native Linux amd64 qualification is **deferred**, not passed and not a prerequisite for that private work. Independent rights review is a separate pending public-distribution gate; it is not tied to amd64 or waived by this platform decision. See the [development dispositions](#private-milestone-progression).

**Schema baseline and successors:** fresh installs apply immutable `001_baseline.up.sql`, additive `002_evidence_capture.up.sql`, media-only `003_import_formats.up.sql`, `004_import_structuring.up.sql`, installation-local `005_installation_updates.up.sql` and `006_profile_breadth.up.sql`; current database readiness requires schema 6. Pre-baseline databases/backups and legacy `bonafides-portable` archives remain refused; export a `bonafides-workspace/1` archive from the last pre-baseline build (commit `771776e`) and import it into a fresh install. Workspace wire versions 1, 2 and 3 are independent of database schema version: new exports use 3, and imports accept all three. See [Schema baseline and migration policy](#schema-baseline-and-migration-policy) and [CHANGELOG.md](../../CHANGELOG.md).

### Measured results and limits

- **Observed real-model qualification.** A later [2026-11-08 installed-command observation](#observed-installed-qualification--2026-11-08) on a fresh disposable installation qualified `qwen2.5:7b-instruct` on Apple Silicon through Ollama `0.40.13` for both `generate_documents` and `regenerate_section`: 20/20 first-response cases, with 98% and 100% usable factual statements, respectively. Total qualification durations were 1,527.701s and 277.283s, one 20-case run per stage. These are historical schema/checker observations, not product latency, human accuracy or qualification of another installation. The separate [2026-11-02 results](#observed-local-schema-qualification--2026-11-02), including the failed Gemma run, remain dated evidence.
- **Deterministic fixture proof, not qualification.** The core-loop proof and its recording use `tools/stub_model.py`, whose qualification receipts are fixture-only. They show the workflow and the blocking behavior, and attest nothing about any real model.
- **Checker benchmark on synthetic sets (deterministic, no model).** Checker `claim-evidence-v6` blocked all targeted inflation classes and every untargeted fabrication class except one, and falsely blocked 2 of 1,175 honest statements (0.2%). The `dropped_qualifier` class (a limiting trailing qualifier cut away) is **not caught: 0 of 12**, an accepted limitation. Strict claim coverage of the 305-bullet synthetic corpus is **90.1%**, below the 95% target. Details: [structured claim evidence matching](#structured-claim-evidence-matching).

### Runtime boundaries

- Same-origin React/TypeScript UI; Python/FastAPI/Pydantic API; PostgreSQL 18 durable queue/outbox; private blobs.
- API and worker use a restricted runtime role. A separate one-shot migrator owns DDL. PostgreSQL is not published to the host by the ordinary Compose file.
- A credential-free fixed TCP ingress publishes on host loopback; an explicitly configured installation may also attach only that ingress to an existing operator-managed TLS proxy network. API/worker/PostgreSQL have no general outbound network. The API and worker reach the fixed-route Greenhouse/GitHub/release-metadata transport relay on internal source networks; only the relay joins an outbound bridge. Only that relay can read the optional GitHub token file; it has no database network, keyring, blobs, work spools or host publication. Separate renderer and import-parser services have **no network, database, keyring or blob mount** and read-only roots; untrusted parsing never runs in the API or worker.
- Secure `__Host-` session cookies, exact Origin/CSRF checks, explicit review of the current document revision, and owner-authorized artifact access are part of the proof.
- No mail/calendar adapters, arbitrary website fetching, autonomous employer actions, job submissions or multi-user support are included. The opt-in local-model adapter requires separate explicit endpoint/model/data/cap authorization and genuine qualification; no hosted fallback is provided. The source HTTP listener admits the official configured-board Greenhouse list GET, `GET /v1/github/{owner}/{repository}/commits?per_page=20` for enabled allowlisted repositories, and `GET /v1/releases/latest` for this repository's official release metadata. Manual paste never fetches its reference URL.

## Contents

- [Current status](#current-status)
  - [Implemented scope](#implemented-scope)
  - [Measured results and limits](#measured-results-and-limits)
  - [Runtime boundaries](#runtime-boundaries)
- [Preview the project site](#preview-the-project-site)
- [Set up and check your changes](#set-up-and-check-your-changes)
  - [Requirements and frozen installs](#requirements-and-frozen-installs)
  - [Local setup and lifecycle](#local-setup-and-lifecycle)
  - [Development gates](#development-gates)
  - [Destructive, disposable integrated proof](#destructive-disposable-integrated-proof)
- [Install, images and releases](#install-images-and-releases)
  - [Noninteractive application installation](#noninteractive-application-installation)
  - [Release images](#release-images)
  - [Dependency, contribution and release gates](#dependency-contribution-and-release-gates)
- [Feature contracts](#feature-contracts)
  - [Workspace navigation and focused review](#workspace-navigation-and-focused-review)
  - [Evidence-linked profile contract](#evidence-linked-profile-contract)
  - [Optional repository evidence capture](#optional-repository-evidence-capture)
  - [Reviewed résumé import contract](#reviewed-résumé-import-contract)
  - [Manual posting and reviewed-source contract](#manual-posting-and-reviewed-source-contract)
  - [Durable job catalog contract](#durable-job-catalog-contract)
  - [Reviewed requirements and suitability contract](#reviewed-requirements-and-suitability-contract)
  - [Document workspace contract](#document-workspace-contract)
  - [Selected-section proposal and explicit PDF contract](#selected-section-proposal-and-explicit-pdf-contract)
  - [Manual application tracking contract](#manual-application-tracking-contract)
  - [Durable task and exact-action control contract](#durable-task-and-exact-action-control-contract)
- [Model route and claim checking](#model-route-and-claim-checking)
  - [Optional operator-controlled local model route](#optional-operator-controlled-local-model-route)
  - [Structured claim evidence matching](#structured-claim-evidence-matching)
- [Data, schema and recovery](#data-schema-and-recovery)
  - [Schema baseline and migration policy](#schema-baseline-and-migration-policy)
  - [Owner-data portability and erasure](#owner-data-portability-and-erasure)
  - [Streamed owner-data portability — streamed portability migration](#streamed-owner-data-portability--streamed-portability-migration)
  - [Encrypted installation backup and recovery](#encrypted-installation-backup-and-recovery)
- [Project status and history](#project-status-and-history)
  - [Private milestone progression](#private-milestone-progression)
  - [Observed final private alpha engineering checkpoint — 2026-10-26](#observed-final-private-alpha-engineering-checkpoint--2026-10-26)
  - [Post-checkpoint review fixes — erasure reservation migration](#post-checkpoint-review-fixes--erasure-reservation-migration)

## Preview the project site

The public-facing site is independent of the authenticated application. Build it from the repository root with the pinned Python/uv environment; no application service, database, Node, model, external API or Pages configuration is needed:

```sh
uvx --from uv==0.13.0 uv run --frozen python -m tools.project_site
uvx --from uv==0.13.0 uv run --frozen python -m http.server 18443 --bind 127.0.0.1 --directory site/dist
```

Open **http://127.0.0.1:18443/**. Stop the preview with **Ctrl+C**. The complete artifact is `site/dist/` (ignored by Git); relative asset links also support serving it under `/BonaFides/`. Building or previewing does not publish anything. GitHub Pages activation remains a separate owner decision.

Every build calls the existing deterministic fabrication benchmark on the current synthetic corpus and writes its canonical report to `site/dist/benchmark.json`; the page renders the same values, including false blocks and missed qualifiers. Reproduce the report separately with:

```sh
mkdir -p .local
uvx --from uv==0.13.0 uv run --frozen bonafides benchmark run tests/fixtures/fabrication --output .local/site-benchmark.json
```

No measured real-model comparison recordings are bundled. The model section instead attributes the already documented 2026-11-08 qualification and measured total durations to their historical source revision, model/runtime, stages, datasets and limits. Those observations do not transfer to changed routes or establish latency or human accuracy. Model reproduction commands are instructions for a separately authorized operator run, never part of the site build.

### Site media provenance

The site uses the existing real-interface recording `docs/assets/bonafides-workflow.gif` (SHA-256 `a42ebda6fd1e94396dba6320c21fec3ca0fe21bc2d01f8b0e39fd139470b7b08`) and unmodified PNG frames extracted at 5s, 14s and 30s for evidence, review and application tracking. The recording contains synthetic data, uses an explicit test stand-in rather than a real model, and was made by the existing `tools/demo_capture.py` workflow. Captions are recording overlays, not fabricated application controls. No owner data, credentials, third-party screenshots, fonts or new assets from external providers are incorporated. These project-owned derivatives retain `MIT OR Apache-2.0`; independent rights review remains pending.

Only refreshing these maintained screenshots needs the existing FFmpeg tool:

```sh
ffmpeg -v error -y -ss 5 -i docs/assets/bonafides-workflow.gif -frames:v 1 site/assets/evidence.png
ffmpeg -v error -y -ss 14 -i docs/assets/bonafides-workflow.gif -frames:v 1 site/assets/review.png
ffmpeg -v error -y -ss 30 -i docs/assets/bonafides-workflow.gif -frames:v 1 site/assets/application.png
```

## Set up and check your changes

Prepare the pinned toolchain, run the local stack, then run the same gates CI runs.

### Requirements and frozen installs

Use Python **3.12.15**, uv **0.13.0**, Node **22.23.4**, pnpm **10.33.3**, Docker Engine/Desktop with Compose v2, and a current Chromium-capable Linux/macOS development host. The application images pin official multi-platform digests. Docker must be able to build/pull images and create ordinary private named volumes. No privileged container or Docker socket mount is needed by application services.

Run the following from the repository root in one shell. It requires `curl`, `tar` and `shasum` and supports macOS and glibc Linux on x64/arm64; it is not a Windows or musl Linux bootstrap. Tool binaries stay under ignored `.local/toolchain/`; no system-wide npm installation, shell-profile edit or Python package-installer bootstrap is needed. The uv installer is the official version-specific HTTPS installer, while Node archive hashes below are fixed from the official [22.23.4 checksums](https://nodejs.org/dist/v22.23.4/SHASUMS256.txt).

```sh
set -eu
toolchain="$PWD/.local/toolchain"
mkdir -p "$toolchain/node"
curl --fail --location https://astral.sh/uv/0.13.0/install.sh \
  --output "$toolchain/install-uv.sh"
UV_UNMANAGED_INSTALL="$toolchain/uv" sh "$toolchain/install-uv.sh"
case "$(uname -s)-$(uname -m)" in
  Darwin-arm64) node_target=darwin-arm64; node_sha=c9e1dbc748b33ed2d14f42445191ecaf14c56259c7a9a26d0042c49ec2b66428 ;;
  Darwin-x86_64) node_target=darwin-x64; node_sha=efcc2b0db6f94bf53eddb038fe2b370277a042bd29e4f19b8f8e23598795b819 ;;
  Linux-aarch64|Linux-arm64) node_target=linux-arm64; node_sha=f7a1e486dbc8b286847815b477d4fb5e9fb963ed4489c3e1588853d685f589f9 ;;
  Linux-x86_64) node_target=linux-x64; node_sha=b8492284c76a54baf58d61668dd0e41ee0fc98adabf9503d30f05d08f55b4406 ;;
  *) echo 'Unsupported host for these bootstrap commands' >&2; exit 1 ;;
esac
node_archive="$toolchain/node-v22.23.4-$node_target.tar.gz"
curl --fail --location "https://nodejs.org/dist/v22.23.4/node-v22.23.4-$node_target.tar.gz" \
  --output "$node_archive"
printf '%s  %s\n' "$node_sha" "$node_archive" | shasum -a 256 --check -
tar -xzf "$node_archive" --strip-components=1 -C "$toolchain/node"
export PATH="$toolchain/uv:$toolchain/node/bin:$toolchain/pnpm/bin:$PATH"
npm install --global --prefix "$toolchain/pnpm" --registry https://registry.npmjs.org \
  --ignore-scripts pnpm@10.33.3
test "$(uv --version | cut -d ' ' -f 2)" = '0.13.0'
test "$(node --version)" = 'v22.23.4'
test "$(pnpm --version)" = '10.33.3'
uv python install 3.12.15
uv sync --frozen --python 3.12.15 --only-group build --no-build
uv sync --frozen --python 3.12.15 --group build --no-build-isolation
# Keep this host toolchain on PATH for frontend gates and inventory collection.
pnpm --dir web install --frozen-lockfile
```

In a new shell, restore `toolchain="$PWD/.local/toolchain"` and the `export PATH=...` above from the repository root. If deliberately using an existing uv installation instead, invoke the exact version with `uv tool run --from uv==0.13.0 uv ...`; do not let an older system uv silently stand in for the pinned tool. Do not regenerate locks as an install workaround.

The first sync installs only the explicitly pinned `build` group from `uv.lock` wheel hashes, without building/installing BonaFides. The second installs the project using those existing backend tools with build isolation disabled: it must not resolve a separate, unlocked PEP 517 environment. The Python 3.12 backend closure is Hatchling 1.27.0, packaging 26.3, pathspec 1.1.1, pluggy 1.7.0 and trove-classifiers 2026.9.21.13, plus editables 0.6 for Hatchling's editable-build requirement; Hatchling's conditional `tomli` dependency applies only below Python 3.11. Keep both steps when recreating the environment. Project uv configuration retains the build group for subsequent development commands and disables isolated backend resolution, so a missing prerequisite fails rather than downloading an unlocked tool. These are version/hash-locked inputs, not a claim of bit-identical generated wheels or rights approval. See the official [uv sync options](https://docs.astral.sh/uv/reference/cli/#uv-sync).

Docker uses the same two-phase install with a non-editable project, then a final frozen runtime sync removes the build group while retaining the installed project. That final sync sets `UV_NO_BUILD_ISOLATION=false` to restore exact pruning (uv preserves extraneous tools when isolation is disabled), but also passes `--no-build`: it cannot invoke an isolated backend or resolve new build tools. `uv cache clean` removes downloaded/build cache contents before the layer is committed; `UV_LINK_MODE=copy` keeps the environment independent of that cache. Native libraries, license files and installed distribution metadata remain intact.

CI extracts the native Linux uv binary from `ghcr.io/astral-sh/uv:0.13.0@sha256:cdc6093146eb3ff6a40107b38f008b789e050e77ad87865e381d9917da55a168`, with no Python package-installer bootstrap. It installs host Node 22.23.4 through the official `actions/setup-node` v4.4.0 commit `49933ea5288caeca8642d1e84afbd3f7d6820020` and pnpm 10.33.3 into a runner-temporary prefix. Frontend frozen install, type/lint/test/build/audit gates and the Python inventory collector all inherit that same host PATH; CI checks Node/pnpm versions and executable-path identity before collection. Application Docker builds separately retain the pinned official Node image; a container-only pnpm installation does not supply the host collector.

### Local setup and lifecycle

```sh
uv run --frozen python -m bonafides.local_setup --benchmark
docker compose up --build --detach --wait
docker compose exec api python -m bonafides init-bootstrap
uv run --frozen python -m bonafides.local_setup --show-bootstrap-token
```

The last command is an **intentional local secret reveal**: do not capture it in CI/logs, paste it into a command argument, or include it in support evidence. Open **http://localhost:8000** and create the sole owner. Choose a strong 15–128-character password. Secure `__Host-` cookies are never downgraded; Chromium treats localhost as a trustworthy context, which the real browser probe must exercise. This is not remote-HTTP support. Ordinary Compose publishes the API on 127.0.0.1 only and never publishes PostgreSQL. Use localhost in the browser to match the configured exact Origin.

Initial setup does not create a sample account or seed professional data. The **Create your account** form asks you to choose your login name and password and enter the one-time setup code. Account creation closes after the sole owner is created; subsequent visits use **Sign in**, and **Sign out** is available in the workspace header. Each explicit authentication attempt obtains a new one-use CSRF challenge, so correcting rejected credentials does not require reloading the page. If setup availability changes before submission, the form updates and requires another explicit submission rather than silently switching between account creation and sign-in.

Setup creates `.secrets/` mode 0700 and files mode 0600 using exclusive creation. `.env` contains only project/origin/mode/port/secret-directory configuration. A sealed one-shot helper copies secret material into separate named volumes with restrictive UID-owned 0400 files; steady-state services remain nonroot. Setup refuses to rotate or overwrite existing credentials. Preserve/escrow the keyring separately; deleting/recreating secrets does not recover encrypted data. Startup does not silently manufacture missing keys. The initial host-local bootstrap verifier expires in 15 minutes and can be renewed with `init-bootstrap` only before an owner exists. If local owner access is lost, `docker compose exec api python -m bonafides recover-password` prompts privately and invalidates sessions/approvals; do not put the password in argv or environment.

```sh
# Readiness checks actual application DB/schema state, not just process existence.
docker compose exec api python -m bonafides healthcheck
# Normal lifecycle preserves all named data volumes.
docker compose stop
docker compose start
docker compose restart api worker db
docker compose up --detach --wait
# Effective configuration validation prints no secret values.
docker compose exec api python -m bonafides config-check
```

`migrate` uses a separate DDL secret and applies tracked checksum-verified migrations before API/worker startup. It must run from the repository root (or `/app` in the image), where `alembic.ini` and `migrations/sql` are present. No runtime or CI path consumes `.docs/`. A failed migration/readiness check is not bypassed by running the API manually. Do not add `down --volumes` to ordinary restart/upgrade instructions.

Benchmark mode is explicit and local. The UI can load SYN-CORE, save profile revisions, start normal/slow/poison/staging-pause tasks, inspect durable state, accept an exact document revision and render/download a PDF. These operations use real HTTP/SQL/filesystem/renderer paths with deterministic synthetic input, not a fake production provider. Default `bonafides.local_setup` without `--benchmark` sets production mode and benchmark routes return 404. No external integrations are shipped in architecture proof.

### Development gates

Backend gates require a disposable PostgreSQL 18 database, distinct migration/runtime roles and tracked migrations. Never use a personal or production database. `.github/backend_gate.py` creates an isolated CI namespace, PostgreSQL test database `bonafides_test` and scoped credentials, then runs the following gates; it also needs a locally built `bonafides:local` image for its one-shot preparation helper:

The synthetic runtime-proof regression tests launch real Chromium, so install the pinned browser before starting the backend gate, including when using a separately provisioned test database. On Linux, use `uv run --frozen playwright install --with-deps chromium` if the browser's system libraries are not already installed.

```sh
uv run --frozen playwright install chromium
docker build --target app --tag bonafides:local .
uv run --frozen python .github/backend_gate.py
# The backend runner executes:
uv run --frozen ruff check .
uv run --frozen ruff format --check .
uv run --frozen mypy --strict
uv run --frozen pytest
# With Node 22.23.4 and pnpm 10.33.3:
pnpm --dir web exec tsc --noEmit
pnpm --dir web lint
pnpm --dir web test
pnpm --dir web build
pnpm --dir web audit --audit-level high
```

For a separately provisioned test database, supply `BONAFIDES_TEST_MIGRATION_DSN` and `BONAFIDES_TEST_RUNTIME_DSN` (plus runtime `BONAFIDES_TEST_DSN`) from restrictive local configuration. Test databases must be explicitly named `bonafides_test`, `test_*` or `*_test` and may be cleared by the suite. The API role must fail DDL; the migration role owns schema objects. Lack of PostgreSQL does not count as a skipped green integration gate. The CI override alone publishes PostgreSQL on loopback port 15432; ordinary deployment does not.

The backend runner's default command still runs every backend gate. Use `uv run --frozen python .github/backend_gate.py --lint-only` for Ruff, format and strict mypy without Docker or a database, or `uv run --frozen python .github/backend_gate.py --pytest-only tests/test_claims.py` to run only the given test paths against the same disposable database. Never run backend runners concurrently on one host: the suite clears its shared test database and the CI relay binds port 15432.

The committed `.github/backend_shards.json` assigns every pytest Python test file recursively under `tests/` to exactly one of five sequential shards. Discovery honours `tool.pytest.ini_options.python_files` in `pyproject.toml`, defaulting to `test_*.py` and `*_test.py`. Run `uv run --frozen python .github/backend_shards.py` after adding or renaming a test file; unassigned, duplicate and nonexistent paths fail the guard with diagnostics on stderr, including when a shard captures its path list. `--shard 1` (through `5`) prints that shard's paths. Keep each file whole and rebalance using per-file pytest durations rather than running pytest workers against the shared database.

On non-Linux hosts, parser tests require actual Docker and `BONAFIDES_TEST_PARSER_IMAGE` naming the locally built application image (for example `bonafides:local`). They run the real isolated Linux parser rather than pretending Darwin supports Linux resource limits. CI explicitly supplies this image setting. A missing image/Docker runtime is a missing prerequisite, not a passing parser gate.

### Destructive, disposable integrated proof

Install the pinned browser runtime, then use a **fresh** namespace for each execution:

```sh
uv run --frozen playwright install chromium
uv run --frozen python -m tools.runtime_proof \
  --project bonafides-proof-arm64-01 \
  --confirm-disposable bonafides-proof-arm64-01 \
  --platform linux/arm64 --image bonafides:proof-arm64 --port 18000

# Run only when your Docker engine supports the target natively or by emulation.
uv run --frozen python -m tools.runtime_proof \
  --project bonafides-proof-amd64-01 \
  --confirm-disposable bonafides-proof-amd64-01 \
  --platform linux/amd64 --image bonafides:proof-amd64 --port 18100
```

The confirmation must exactly repeat a namespace beginning `bonafides-proof-`; the tool refuses existing matching containers/volumes/networks or evidence directories, accepts no external DSN, and restores only into a newly created `-restore` namespace. It deliberately kills workers and changes synthetic database clocks/revocation state. The platform selects the actual image build/run target. It records Docker-engine architecture and native/emulated classification; do not relabel emulated proof as native. `--skip-build` uses an existing image but does not skip runtime checks.

For **native amd64 qualification**, run the probe on an operator-confirmed native Linux x86_64 host with an amd64 Docker engine. A builder's advertised `linux/amd64` platform is not proof of native execution. Check both host and engine before creating a disposable namespace; these checks are necessary, not a certificate that the underlying machine is not emulated:

```sh
case "$(uname -s)-$(uname -m)" in
  Linux-x86_64) ;;
  *) printf '%s\n' 'Native amd64 qualification requires a native Linux x86_64 host' >&2; exit 2 ;;
esac
case "$(docker info --format '{{.Architecture}}')" in
  x86_64|amd64) ;;
  *) printf '%s\n' 'Docker engine is not amd64; native qualification refused' >&2; exit 2 ;;
esac
```

Load the checksum-verified saved amd64 image and verify its recorded image identity before using `--skip-build`; a rebuilt image requires fresh image scans and bindings. Keep the full probe, actual browser and every renderer limit. An unavailable native target remains a blocker, not permission to weaken limits or rename an emulated result.

The runner checks cold startup, invalid config/key/schema refusal, secure-cookie/Origin/CSRF/bootstrap concurrency, profile preconditions, response-loss idempotency replay/conflict, real task execution, concurrent distinct claims by two live workers after saturating one process's bounded slots, crash after claim and committed staging/reclaim/stale-fence rejection, cancellation/poison bounds, duplicate outbox consumption, PDF text extraction, actual Chromium login/reload, restart persistence, password/expiry/session revocation, persistent auth throttling, resource/mount/capability/UID inspection, direct renderer file/network canaries, and an isolated dump/blob restore. The browser check signs in, opens Profile and compares the displayed identity fields with the saved API snapshot before and after reload; marketing headings are not readiness conditions. It does not assume that two queued tasks must be scheduled fairly across two processes: a single worker has multiple slots. A failure stops the sequence and records no success for unexecuted checks. Receipts are redacted under `.local/<project>/receipt.json`; credentials, HTTP bodies and profile/PDF content are not emitted. Resources remain for inspection; this is deliberate, not silent cleanup.

Before the browser proof starts waiting for the profile-save response, it waits up to 30 seconds for the workspace's connected summary and then up to 30 seconds for **Save profile** to be enabled. These waits classify failures; they are not a proven remedy for the intermittent save timeout, because Playwright's click already waits for an enabled button. A readiness failure records `browser_profile_save_workspace_not_connected:<phase>` or `browser_profile_save_button_not_enabled:<phase>`; a subsequent click/response timeout records `browser_profile_save_timeout:<phase>`. The suffix is a fixed token mapped from the connection panel's status: `checking`, `maintenance`, `expired`, `offline`, `review`, `monitor_bound`, `online` or `unknown`. No raw page text is recorded. The phase is the observation at failure, not proof of its cause. All save-response, persisted-description and reload assertions remain mandatory; the proof does not reconnect, retry writes or bypass review.

The restore drill stops all source writers, captures a PostgreSQL custom-format dump of the application-owned `bonafides` and `bonafides_migrations` schemas plus the matching blob set, verifies hashes/archive paths/limits, deliberately refuses corrupt input, restores into new volumes under the migrator role, compares nonempty table counts/blob hashes, revokes restored sessions/approvals/leases, verifies owner login and blocked egress, and leaves restored workers stopped. It preserves the new deployment's administrator-owned `public` schema ACL instead of attempting to restore it through the restricted migrator. **This is an in-memory synthetic architecture proof recovery test, not the private alpha encrypted/off-host backup product, backup scheduler, signed recovery archive or production restore CLI.** It never promotes over the source installation. Keep original credentials and source volumes until any real recovery is independently reviewed.

After inspecting a proof, remove only its explicitly named disposable resources if desired. For example, after confirming the exact project is disposable:

```sh
docker compose --env-file .local/bonafides-proof-arm64-01/compose.env \
  --project-name bonafides-proof-arm64-01 down --volumes
docker compose --env-file .local/bonafides-proof-arm64-01/restore/compose.env \
  --project-name bonafides-proof-arm64-01-restore down --volumes
```

Do not substitute your ordinary installation's project name or volumes into these destructive commands. Evidence directories/keys are retained locally and must be handled as private data, not uploaded wholesale.

## Install, images and releases

How the user-facing install scripts work underneath, how images are built and labelled, and what blocks a release.

### Installation health and release notices

Settings **Operations** reads `GET /api/v1/operations`: application version, schema and database readiness, not model/PDF/mail/proxy qualification. Update controls use authenticated, CSRF-protected `/operations/updates` endpoints. Release checks default disabled. Opt-in permits only the fixed relay's official `api.github.com/repos/Mathews-Tom/BonaFides/releases/latest` HTTPS request, with a shared ten-second deadline, bounded response, TLS/address validation and no redirects or caller-selected destination. It sends no professional data, credentials or installation identifier; the remote host still observes network metadata.

Automatic checks are considered on first Settings admission and reserved at most once per UTC day before I/O. Manual checks are explicit. Concurrent checks and changed preference revisions cannot publish stale responses. Stable version/tag and exact official release URL are validated; missing releases, failures and a current version remain distinct. Failed checks retain earlier recognized release information without claiming a new successful result. Dismissal binds the exact displayed version. Nothing downloads or installs software.

The additive installation-local update state is not part of frozen career-workspace formats; ordinary workspace replacement leaves these preferences alone. Native recovery disables opt-in and clears in-flight authority before reopening the isolated target. Profile/evidence reclassification, archive and historical restore do not alter release metadata or its checks, and checks never rewrite career revisions, document pins, approval inputs or model-run history.


### Noninteractive application installation

For an application installation, use the four root scripts from a complete Git source checkout:

```sh
git clone https://github.com/Mathews-Tom/BonaFides.git
cd BonaFides
sh install.sh
sh start.sh
```

This path needs a shell, Git for source/build identity, and an already-running Docker runtime with Compose v2 and Buildx. Docker Desktop on macOS or Docker Engine on Linux must be able to build images and create private named volumes. The installer uses the Docker server's native `linux/arm64` or `linux/amd64` platform, not cross-platform emulation; platform support is not a claim that every platform's qualification has passed. It never installs Docker, changes Docker contexts or requires host Python, uv, Node or pnpm. The frozen host toolchain in the next section is for contributors and proof commands, not ordinary application setup.

Install and start never prompt, whether or not a terminal is attached. A fresh installation defaults to `~/bonafides`, port `8000` and project `bonafides`; an existing installation reuses its saved settings and image. Use `--dir`, `--port` and `--project` to select a separate fresh installation. A conflicting project, occupied port or running target fails with flag guidance; setup never automatically stops or adopts resources or asks for a replacement value. Installation builds a native local application image when needed, then extracts that image's `deploy/install.sh` and sibling `deploy/lifecycle.sh` into one private working directory. The image installer must report `bonafides-lifecycle-1` via `--contract`; older combined install-and-start images are refused, not run as a fallback. Its read-only `--check` validates the target, project and physical-volume ownership before installation. Docker may download pinned base images and dependencies, but the application image is never pulled or published by setup. Git supplies the revision label, with `-dirty` appended for checkout changes. No image tag or revision argument is required from the operator.

Installation prepares private host-owned credentials and assets, saves the immutable local image identity in `.installer-image`, and ends **prepared, not running**. It requires the target to be stopped and never stops or restarts it implicitly. The saved `.env` supplies project, port and exact origin. A fresh `--origin https://career.example` deliberately selects HTTPS; omission preserves localhost. Optional `--proxy-network NAME` selects a pre-existing usable operator network and binds its immutable Docker ID. Only ingress joins that network; overlay networks must permit standalone attachment. API/worker/database/parser/renderer never join it, and host publication stays loopback. Complete credentials are reused unchanged; partial or invalid credentials are refused, not deleted or rotated. Keep `secrets/` private and escrow the keyring separately.

Interrupted or partial lifecycle state is also refused: missing `.installer-state` or `.installer-image`, or an unexpected asset staging file, is not authority to adopt an installation or regenerate credentials. Preserve the failed directory and any data; do not forge metadata, replace keys or force cleanup. For an interrupted first installation, retry in a separate empty directory with a free port and unique project. If the installation already contains owner data, use a validated backup and the documented isolated-target recovery flow rather than reconstructing ownership from incomplete files.

`sh start.sh` uses the saved settings and image, runs preparation and migrations, initializes bootstrap only while no owner exists, and waits for service health. It neither rebuilds source nor resets credentials; an already healthy installation is handled non-destructively. Start prints the exact saved origin and a command to retrieve the private `secrets/bootstrap_token`, never the token itself. By default it does not open a browser; `sh start.sh --open-browser` explicitly requests browser opening without a prompt. Restart and stopped reinstall retain the saved origin/proxy identity; conflicting settings are refused rather than rewritten. See [server HTTPS templates](../user-guide/manage-installation.md#put-a-server-behind-https) for all four adapters and platform-proof limits. Shared origin syntax is enforced by runtime configuration and offline setup; no deployment change relaxes exact Origin/CSRF checks.

Run the printed retrieval command deliberately in a private local terminal; for the default installation it is:

```sh
cat "$HOME/bonafides/secrets/bootstrap_token"
```

Use your chosen directory instead if it differs. Enter the token with a login name and a strong 15–128-character password to create the owner. Never capture the token in logs, CI or screenshots. The ownerless setup window lasts 15 minutes; run `sh start.sh` again (with `--dir` for a custom directory) after expiry to renew it without reinstalling or losing data. Once the owner exists, sign in normally with the owner's password instead of the bootstrap token. Installation and startup never seed an owner, demo profile or model route.

Manage the default installation from the checkout without repeating its settings:

```sh
sh stop.sh
sh start.sh
sh uninstall.sh
```

Use `--dir "/your/custom/path"` only for a nondefault installation directory. Start, stop and uninstall read project and port from saved settings. Installation also places `start.sh`, `stop.sh`, `uninstall.sh` and their shared `lifecycle.sh` helper inside the installation directory. Those copies default to their own directory and work without the source checkout, for example `sh "$HOME/bonafides/stop.sh"`. Stop affects only the target containers and preserves the containers, volumes, configuration and keys.

Normal uninstall confirms removal of the target containers and networks, retaining data volumes, configuration, keys and management scripts. Reinstall and start with the retained settings to resume with the same owner. `--yes` supplies only normal runtime-removal consent. Purge additionally requires the exact saved project, either typed at its separate prompt or supplied with `--confirm-purge PROJECT`:

```sh
# Interactive: normal removal confirmation, then type the saved project.
sh uninstall.sh --purge
# Unattended: two separate consents; use your exact saved project.
sh uninstall.sh --yes --purge --confirm-purge bonafides
```

`--yes` alone is never purge consent. All ownership checks, including physical-volume collisions and container working-directory binding, happen before destructive action. Purge removes only owned managed volumes and files, never arbitrary installation-directory contents. Neither uninstall mode deletes shared images, Docker, the source checkout, unrelated files or external backups. Stop and uninstall retain enough management metadata to operate even if the saved application image has been removed.

To reinstall with the saved image, explicitly stop, install and start:

```sh
sh stop.sh
sh install.sh
sh start.sh
```

The default reinstall reuses `.installer-image` even if source changed. If the saved image was removed, deliberately rebuild or choose an already-loaded image while the target is stopped:

```sh
# Build and install the current checkout; still does not start services.
sh install.sh --build
# Instead, install an already-loaded native application image.
sh install.sh --image bonafides:local
# After either installation:
sh start.sh
```

`--build` and `--image` cannot be combined. `--image` needs the root script but does not require Git or Buildx for a build. An existing installation's project and port cannot be changed by supplying different flags.

No consent flag is needed for installation. To select nondefault settings for a fresh installation, keep startup separate and use the same directory:

```sh
sh install.sh --dir "$HOME/bonafides-other" --port 8001 --project bonafides-other
sh start.sh --dir "$HOME/bonafides-other"
```

A separate installation needs its own directory, free port and unique project. No published application-image archive is currently available: acquiring the source and building its image are prerequisites, not part of the timed loaded-image proof below. That proof times **install plus start until the static SPA shell is served, with the application image already local**. Its receipt key is `fresh_install_and_start_serves_spa_shell`; it does not verify that the browser rendered the owner form or measure human interaction. Do not interpret its 600-second limit as a measured clean-machine or source-build setup time or completed human acceptance. Historical guided-lifecycle receipts do not verify this noninteractive revision; require source-bound native CI evidence and a separately recorded owner walkthrough before claiming installation acceptance.

### Release images

Public distribution of the application image remains blocked pending rights review. GitHub Actions artifacts in this public repository are publicly downloadable, so release artifacts upload only manifests, configs and index metadata: no image layers. Image layer bytes and the complete `docker save` archive never leave their native runner. No workflow logs in to a registry, pushes an image, or creates a tag or release, and no workflow holds the `packages` permission. The release candidate manifest and its non-production proof signature are described under [Gate controls and release candidate signature](#gate-controls-and-release-candidate-signature); production signing and attestations remain owner-pending.

**Labels.** The `app` stage takes `VERSION`, `REVISION` and `SOURCE` build arguments and records them as `org.opencontainers.image.version`, `.revision` and `.source`, in the stage's last layer so a new commit never invalidates the dependency layers. CI passes `bonafides.__version__`, the built commit (`git rev-parse HEAD`; on a pull request that is GitHub's merge commit) and the repository URL. Root `sh install.sh` builds supply the project version, Git revision (with `-dirty` for checkout changes) and repository URL automatically; plain `docker build` and Compose builds leave them empty unless supplied explicitly. Each full-tier arch asserts the three labels with `docker image inspect`, checks the version against the image's own `bonafides version`, and lists them in the job summary.

**Two-platform index (dry run).** Each native full-tier runner extracts the exact image it scanned (`docker save`, an OCI image layout) and runs `python -m tools.release_index strip`: every layer's sha256 and size, the manifest/config, the image's `linux/<arch>` platform and release labels must verify before a metadata-only layout is written. Only `oci-layout`, `index.json`, the platform manifest and config are uploaded as `release-platform-<arch>` (kept three days). Docker attestation manifests and all layer blobs are excluded. An upload guard rejects layer blobs, unexpected files and layouts larger than 1 MiB.

The `release image index (local, no push)` job runs `python3 -m tools.release_index assemble` over those incomplete layouts. It verifies all referenced blobs that are present and requires manifests/configs; absent layer descriptors retain their digests/sizes and are explicitly reported as `unverified-here-but-verified-on-runner`, based on the runner's pre-omission verification record. The new index is tagged `<version>` and `sha-<first 12 hex of the commit>`; omitting layer bytes changes neither the index digest nor either platform manifest digest. `inspect --metadata-only` re-reads the result and enforces the same upload guard. The job summary shows the index digest, both tags and both platform manifest digests; `release-image-index` (kept three days) holds the metadata-only layout tar and `index-report.json`. These artifacts cannot be loaded or run as an image. Digests refer to the layers `docker save` wrote (uncompressed on the classic store, gzip on the containerd store); later re-encoding would change manifest digests. `docker save` writes an OCI layout only from Docker Engine 25.

Inspect a downloaded index:

```sh
mkdir -p .local/release-index && tar -xf bonafides-index.tar -C .local/release-index
uv run --frozen python -m tools.release_index inspect \
  --version "$(jq -r '.labels["org.opencontainers.image.version"]' index-report.json)" \
  --revision "$(jq -r '.labels["org.opencontainers.image.revision"]' index-report.json)" \
  --source https://github.com/Mathews-Tom/BonaFides --output .local/release-index --metadata-only
```

Local dry run on one machine (the second platform is emulated and slow):

```sh
version="$(uv run --frozen python -c 'import bonafides; print(bonafides.__version__)')"
source=https://github.com/Mathews-Tom/BonaFides
for arch in amd64 arm64; do
  docker buildx build --platform "linux/$arch" --load --target app --build-arg VERSION="$version" \
    --build-arg REVISION="$(git rev-parse HEAD)" --build-arg SOURCE="$source" \
    --tag "bonafides-proof-release:$arch" .
  mkdir -p ".local/release/saved/$arch"
  docker save "bonafides-proof-release:$arch" | tar -x -C ".local/release/saved/$arch"
  uv run --frozen python -m tools.release_index strip --version "$version" --revision "$(git rev-parse HEAD)" \
    --source "$source" --layout "$arch=.local/release/saved/$arch" --output ".local/release/$arch"
done
uv run --frozen python -m tools.release_index assemble --version "$version" --revision "$(git rev-parse HEAD)" \
  --source "$source" --layout amd64=.local/release/amd64 \
  --layout arm64=.local/release/arm64 --output .local/release/index
uv run --frozen python -m tools.release_index inspect --version "$version" --revision "$(git rev-parse HEAD)" \
  --source "$source" --output .local/release/index --metadata-only
docker image rm bonafides-proof-release:amd64 bonafides-proof-release:arm64
```

`strip` and `assemble` refuse existing output directories. `strip` requires every layer locally; `assemble` accepts full layouts or layer-free layouts with the runner verification record and always emits metadata only. A Docker containerd image store saves a nested index with an attestation manifest; the classic store saves the manifest directly; both are accepted.

**Scheduled audit.** `.github/workflows/scheduled-audit.yaml` runs weekly (Monday 05:23 UTC) and on `workflow_dispatch`, read-only (`contents: read`). On amd64 with the pinned toolchain it runs `pip-audit --local`, `pnpm audit --audit-level high`, builds the labelled image, and scans it with the Trivy pin from `deploy/images.json` (HIGH/CRITICAL vulnerabilities). The job summary lists each result with the reports; any finding fails that run and uploads `scheduled-audit` (kept 30 days). It never runs on pull requests, so a new advisory never gates a contribution; the full tier still runs the same scanners on every `main` push and `full-ci` run.

**Audit exceptions.** `web/pnpm-workspace.yaml` lists frontend advisories that `pnpm audit` skips under `auditConfig.ignoreGhsas`, each with its reason. An exception is allowed only for an advisory with no patched release that is reached solely by build or lint tooling, never by the shipped image (which copies only `web/dist`). Once a fixed version is published, first update `web/pnpm-lock.yaml` so every path resolves to it (`pnpm --dir web why <package>` shows only fixed versions), then remove the exception in the same change and confirm `pnpm --dir web audit --audit-level high` passes. The current exception is GHSA-fc5q-39xc-vjpf (`picomatch` ≤4.0.7, reached through `typescript-eslint`, `vite` and `vitest`).

**Temporary Python exception.** `pip-audit` skips one advisory, CVE-2026-137940 (GHSA-rr9w-vmjp-9cg9, medium, `pillow` ≤13.0.0), through `--ignore-vuln` in `ci.yaml` and `scheduled-audit.yaml`. `pillow` ships in the runtime image, so the build-tooling rule above does not cover it; the owner approved this single exception on 2026-12-24. No fixed release exists. The crash needs `PIL.ImageMath` integer division or modulo, and nothing in BonaFides or its other installed packages imports `ImageMath`. Don't add a use of `ImageMath` while the exception stands. Pillow 13.1.0 is scheduled for 2027-01-02: once a fixed release is published, update `uv.lock`, remove both flags and this paragraph in the same change, and confirm `uv run --frozen pip-audit --local` passes. Every other Python advisory still fails both audits.

#### Install from a local image

This is the **advanced, local-image-only path**; normal source-checkout setup uses [the noninteractive root scripts](#noninteractive-application-installation). `deploy/install.sh IMAGE` prepares or updates a stopped installation from an application image that is already loaded locally; it never starts services or pulls that image (`docker run --pull never`, Compose `pull_policy: never`). The image ships `/app/deploy/install.sh` and its required sibling `/app/deploy/lifecycle.sh`, the management scripts, `compose.release.yaml` (installed as `compose.yaml`; images only, the same topology and isolation as `compose.yaml`, with the pinned database image) and `init-db.sh`. The host needs only a shell and a working Docker runtime with Compose v2.

If you already have a trusted native application image tagged `bonafides:local`, extract both installer files into the same private directory without a source checkout:

```sh
umask 077
installer_dir="$(mktemp -d)"
docker run --rm --pull never --network none --entrypoint cat bonafides:local \
  /app/deploy/install.sh > "$installer_dir/install.sh"
docker run --rm --pull never --network none --entrypoint cat bonafides:local \
  /app/deploy/lifecycle.sh > "$installer_dir/lifecycle.sh"
sh "$installer_dir/install.sh" --contract
```

Require exactly `bonafides-lifecycle-1` before proceeding; refuse an older image with no lifecycle contract rather than invoking its combined installer. Then preflight, install, and explicitly start:

```sh
sh "$installer_dir/install.sh" --check \
  --dir "$HOME/bonafides" --port 8000 --project bonafides bonafides:local
sh "$installer_dir/install.sh" \
  --dir "$HOME/bonafides" --port 8000 --project bonafides bonafides:local
sh "$HOME/bonafides/start.sh"
```

`--check` validates the target, project and physical-volume ownership without writing credentials or assets or starting services; a running target is refused. The tag above names your local image, not a registry download. A trusted archive you produced can be loaded with `docker load --input <local-archive>` first; no published downloadable archive is assumed. For reinstall, stop first, rerun the image installer with the same directory, project and port and the chosen local image, then start separately. Like the root entrypoint, this lower-level installer never prompts; unlike the root entrypoint, it requires the image argument instead of selecting an image from `.installer-image`.

1. The image's own `bonafides.local_setup` module (stdlib only, the credential generator shared with development and runtime proofs) runs as the invoking user with the install directory mounted. It creates private `secrets/` and `.env`, preserving the absolute host secret path in `BONAFIDES_SECRET_DIR`, and installs the Compose, initialization and management assets. Installation saves `.installer-image` and managed-volume metadata but never starts application services.
2. A complete, private, consistent credential set is reused unchanged. Invalid or partial credentials, mismatched saved project or port, foreign containers, and physically colliding foreign volumes are refused before changing runtime state; nothing is deleted or rotated.
3. The installed `start.sh` uses the saved settings and local image for preparation, migrations, service startup and readiness. Migrations are idempotent; starting an already healthy target does not destructively reinstall it. The installed `stop.sh` stops only the target containers, keeping their state and all data.
4. Start runs `bonafides init-bootstrap-if-ownerless`, renewing the 15-minute verifier only while no owner exists; with an owner it changes nothing. Start prints the sign-in URL, a private-terminal token retrieval command and expiry/renewal instructions, never the token. Rerunning start after ownerless setup expires needs no reinstall and loses no data; after owner creation, use normal password sign-in. Browser opening requires explicit `--open-browser`. Installed uninstall follows the retention and separately confirmed purge rules above, with no source checkout required.

`uv run --frozen python -m tools.install_proof --project bonafides-proof-install --confirm-disposable bonafides-proof-install --platform linux/arm64 --image bonafides:local` exercises this from a directory outside the checkout in production mode: it times **install plus separate start after the application image is already loaded** (limit 600 s), creates an owner and profile data through the production API, stops before reinstalling, and starts explicitly after reinstall and a same-version image swap. It checks that the selected image runs while credentials, owner data and the migration ledger remain unchanged. Source acquisition and application-image builds are outside that timer; this is not a guided-source-build timing result. The full-tier gate runs it on each native runner and uploads only `receipt.json`.

#### Core-loop proof and workflow recording

`bonafides demo load` loads two synthetic skill claims with their evidence into an existing, empty owner profile, reusing the benchmark fixture's seeding code under the owner evidence write lock. It never creates an owner, and it takes no argument. Exit status 0 means loaded or already loaded unchanged; status 2 with `Operation refused: owner_setup_required` (no owner) or `Operation refused: demo_requires_empty_profile` (own, partial or changed data, including a later edit, reclassification or archive of the demo rows) means nothing was written. The benchmark HTTP route is unchanged and still answers 404 outside benchmark mode. In a development checkout run `docker compose exec api bonafides demo load`.

The CLI participates in installation maintenance admission and serializes with ordinary workspace writers. A successful load advances the workspace revision once, invalidating earlier destructive previews and approvals; an unchanged rerun does not advance it. Active maintenance refuses the command with `installation_maintenance` and no data writes.

`uv run --frozen python -m tools.core_loop_proof --project bonafides-proof-core --confirm-disposable bonafides-proof-core --platform linux/arm64 --port 18200 --image bonafides:local` installs the release image from outside the checkout in production mode, then:

1. refuses `demo load` before owner setup, creates the owner, loads the demo, reruns it as a no-op and checks the benchmark route still answers 404;
2. starts `tools/stub_model.py` from the checkout in a read-only, capability-free container on the project's internal `private` network (no published port, no application secret or volume), writes a fixture route for its address, and materializes it with the documented `prepare` step;
3. pastes a posting through the API, confirms its requirements, saves it, tracks it, generates a résumé and letter, reviews the exact revisions, exports the PDF and checks its text against the claims;
4. records the `applied` stage and a note;
5. adds a synthetic assistance claim and its evidence through ordinary APIs, then checks the visible validation issue and 409 `unsupported_claims` refusal for review and PDF export in the `posting-only-skill`, `absent-claim` and `inflated` stub scenarios.

The `inflated` fixture cuts “Assisted the team that led the Linux runbook migration” into “Led the Linux runbook migration”: the stronger ownership verb remains contained in the evidence but is blocked as `statement_cut_inside_claim`. The two original demo claims remain unchanged. The receipt (`.local/<project>/receipt.json`) holds check timings, image identity, the PDF digest and an explicit statement that the model is a deterministic fixture whose qualification receipts attest nothing about any real model. It holds no HTTP body, token or password. The full tier runs the proof natively on both architectures and uploads only that receipt.

`uv run --frozen python -m tools.demo_capture --project bonafides-proof-gif --confirm-disposable bonafides-proof-gif --platform linux/arm64 --port 18420 --image bonafides:local --output docs/assets/bonafides-workflow.gif` rebuilds the README recording on a disposable installation with the pinned Playwright Chromium (`uv run --frozen python -m playwright install chromium`) and `ffmpeg`. Sign-in happens before recording starts. CI never runs or uploads it; `docs/assets/bonafides-workflow.gif` is the only committed capture.

### Dependency, contribution and release gates

The [pull request template](../../.github/pull_request_template.md) supplies Summary, Evidence and Checks sections plus the unchanged explicit licensing statement from [CONTRIBUTING.md](../../CONTRIBUTING.md). Complete the descriptive sections with observed interactions, commands, results and checks not run; submit the statement only when it is accurate. When creating a PR through a CLI, complete a private copy of the template and pass that file as the PR body rather than submitting the unfilled template. Every commit still needs its own author-matching `Signed-off-by` trailer. The template changes neither licensing policy nor the contribution checker.

Template acceptance evidence is a real PR created from that file passing `contribution` without edits to the licensing statement, plus the real `.github/check_contribution.py` CLI accepting that PR's metadata and commits in a disposable checkout. Set `GITHUB_EVENT_PATH` to the saved JSON event containing `pull_request` and run the checker from the checkout with its base/head Git objects available. Save the actual premerge body and base/head identities for replay on merged main: the provider's postmerge base can advance, so it is not the original contribution range. A passing check verifies the explicit grant and DCO trailers, not legal title certification.

CI runs in two tiers. The **fast tier** (`fast (amd64)`) runs on every pull request when it is opened, reopened or receives new commits. One native amd64 job runs the partition guard, Ruff, Ruff format, strict mypy, web type check/lint/tests/build and `tools.compliance source`. Five parallel native amd64 backend jobs each build `bonafides:local` and run their committed pytest shard against their own disposable PostgreSQL through `.github/backend_gate.py --pytest-only`; tests within each shard remain sequential. The aggregate check is named exactly `fast (amd64)` and succeeds only if the lint/web/source job and every backend shard succeed; a failed, cancelled or skipped dependency cannot pass it. There are no path filters: backend-only and web-only pushes run every shard and the source scan. The **full tier** (the `gates` amd64 and arm64 matrix) runs on every push to `main`, on manual dispatch, and on a pull request labelled `full-ci`: it retains the default unsharded backend command and adds the arm64 leg, the fabrication benchmark report (artifact and job summary), pnpm audit, Python vulnerability gates, dependency inventory and SBOMs, the Trivy image and secret scans, and the disposable runtime and browser proof. Adding `full-ci` starts the full tier immediately; while the label stays on, each new push runs both tiers. Apply it once a pull request is otherwise ready, wait for green, then remove it. The `contribution` check is a separate workflow (`.github/workflows/contribution.yaml`) that runs on every pull request event, including description edits and labels; description edits never start the gate workflow, so they cannot replace current gate results with skipped ones. Labels other than `full-ci` start the gate workflow with both tiers skipped and never cancel a running gate; because the pull request page then shows those skipped rows as the latest, push again or re-add `full-ci` to restore visible results. A new push cancels the stale run for the same ref.

CI is configured for frozen backend/frontend gates on native Linux amd64 and arm64 runners, actual container/browser/recovery proof, source/secret checks, pinned pip-audit and pnpm audit, and pinned Trivy built-image vulnerability/secret/SBOM collection **without a mounted Docker socket**. It produces exact lock/environment/native/font inventory and license/SBOM reports, not invented rights approval. The security shell preserves a nonzero finding/error result while still collecting separate JSON vulnerability, CycloneDX and source-secret reports; report generation does not turn a failed scan green. APK transitive package versions are collected from the exported runtime image; a pinned base alone does not freeze subsequent signed repository resolution. High/critical vulnerability failures require real triage/remediation, not an ignored expected-failure step. Configured remote CI has not been executed in this local implementation session.

```sh
uv run --frozen python -m tools.compliance source
# Requires the same exact host Node/pnpm PATH and installed web/node_modules above:
uv run --frozen python tools/inventory.py --uv-lock uv.lock --python-root .venv \
  --web-root web --image bonafides:local --output .local/locked-components.json
uv run --frozen python -m tools.compliance sbom --inventory .local/locked-components.json \
  --output .local/sbom.json
# Deliberate blocking release gate, not ordinary private development CI:
uv run --frozen python -m tools.compliance check --inventory .local/locked-components.json \
  --output .local/release-compliance.json
```

The release check must remain blocked while human provenance/rights/native/font approvals are pending. A workflow-dispatch option runs it explicitly; normal private CI does not misclassify that known governance block as a failed development build. Pull requests separately require the exact dual-license grant in [CONTRIBUTING.md](../../CONTRIBUTING.md) and real author `Signed-off-by` trailers for every contributed commit. Only the two exact historical hashes documented in [bootstrap attestations](../compliance/bootstrap-commit-attestations.md) are exempted; automation never creates a certification.

#### Gate controls and release candidate signature

The full tier proves the secret and license gates fail rather than assuming it. The command below reads the scanner pin from CI and runs each existing gate on clean synthetic input (exit 0), adds one deliberate violation, and requires the gate to fail: `tools.compliance source` on a synthetic credential, a missing original-source license header and a missing NOTICE (exit 1), `tools.compliance check` on an unapproved component (exit 1, `release_eligible` false), and the pinned Trivy secret scanner on a synthetic key (exit 1). The approved rights baseline is a synthetic checker fixture, not approval of any dependency. The report records each gate's real exit status and only redacted source blockers or scanner rule, severity, file and line; the synthetic value is verified absent before it is written. Synthetic repositories and raw scanner output stay under `--scratch`, which is never an uploaded path. This records the existing gates' behavior, not a second scanner verdict; the existing exit-status gates and opt-in blocking rights check are unchanged.

```sh
export TRIVY_IMAGE="$(uv run --frozen python -c 'import re; from pathlib import Path; print(re.search(r"^\s+TRIVY_IMAGE: (\S+)$", Path(".github/workflows/ci.yaml").read_text(), re.M)[1])')"
uv run --frozen python -m tools.gate_controls --scratch .local/gate-controls \
  --scanner "$TRIVY_IMAGE" --output .local/gate-controls.json
```

After both native legs and the index job pass, `tools.release_candidate` binds one candidate: version, full source revision and source, the metadata-only index digest, each native platform's manifest and config digest, and the sha256 and size of every required evidence file from that run's `gate-evidence-<arch>` artifacts (Trivy image vulnerabilities and SBOM, source secrets, source SBOM, locked components, Python vulnerabilities and licenses, the gate controls and the CI, install and core-loop receipts). Trivy reports must name the matching config digest. Inventory records a platform-specific image identity resolved from its immutable Docker identity; that platform identity must match the candidate's manifest or config digest, and inventory components and application receipt subjects must match the inspected Docker identity. Receipt platforms, versions and revisions must also agree. The install proof's deliberately different swap image is not the candidate. `create` refuses missing or mismatched evidence; `verify` checks the signature against `--trusted-public-key`, then rebuilds the manifest from current inputs and refuses every structural or value difference. A changed revision, image or evidence file needs a new candidate and signature.

```sh
python3 -m tools.release_candidate create <identity> --index INDEX --evidence amd64=DIR --evidence arm64=DIR --manifest candidate.json
COSIGN_PASSWORD=... python3 -m tools.release_candidate sign --manifest candidate.json --private-key KEY --bundle candidate.sigstore.json
python3 -m tools.release_candidate verify <identity> --index INDEX --evidence amd64=DIR --evidence arm64=DIR \
  --manifest candidate.json --trusted-public-key PUBLIC_KEY --bundle candidate.sigstore.json
```

`<identity>` is `--version`, `--revision` and `--source` exactly as for `tools.release_index`. Signing and verification run real cosign, pinned to 3.1.4 (the tool refuses another version; CI installs the release binary by the checksum recorded in the workflow). cosign 3.x has no `--tlog-upload` switch. Offline use is `cosign signing-config create --no-default-fulcio --no-default-oidc --no-default-rekor --no-default-tsa` to make an empty signing config, `cosign sign-blob --key ... --signing-config ... --bundle ...`, and `cosign verify-blob --key PUBLIC_KEY --bundle ... --insecure-ignore-tlog`. No certificate authority, timestamp authority or transparency log is contacted and nothing is submitted; the verifier trusts only the public key it is given and never a key bundled in the artifact.

`tools.candidate_proof` runs that flow in the release-index job with a disposable key pair generated under `RUNNER_TEMP/candidate-private` (never uploaded) and records `release-candidate-proof` (manifest, bundle, proof public key, report). It then requires six tampered cases to fail: altered manifest bytes, a wrong trusted key, a missing evidence file, an altered evidence file, a scanner report for a different image and a different source revision. The key is a non-production proof identity with no owner or release meaning. A passing proof or signature check means the automated evidence is bound and unaltered; it never means release-authorized. The manifest records `release_authorized: false`. The owner's production signing identity, trust policy, rights and legal approvals and the named release sign-off remain pending in the [release compliance checklist](../compliance/release-compliance-checklist.md).

See [architecture/ADR-0002](../architecture/README.md), [security](../../SECURITY.md), and the [release compliance checklist](../compliance/release-compliance-checklist.md) for limitations. No unrun gate, generated SBOM or architecture proof success qualifies private alpha, public release or production operation.

## Feature contracts

The behaviour each part of the workspace guarantees, in the order a user meets them. The [user guide](../user-guide/README.md) describes the same features from the user's side.

### Workspace navigation and focused review

The browser workspace uses dedicated hash routes rather than stacking every feature on one page. The persistent desktop navigation becomes a horizontally scrollable compact navigation on mobile; browser back/forward and direct route reloads are supported.

| Destination | Route | Scope |
|---|---|---|
| Overview | `#/overview` | Saved imports awaiting review, bounded recent task observations, due actions/upcoming interviews, profile context and next-step links. Failed status reads remain explicit, not zero counts. |
| Profile | `#/profile` | Printable identity/contact details and one selected fact category, Sources or History. |
| Résumé imports | `#/profile/imports` | Extract the whole source, preview the assembled profile, correct flagged entries, then explicitly save the batch. Clean new and unchanged entries do not require individual approval. |
| Opportunities | `#/opportunities` | Catalog first; manual posting entry, source configuration and refresh tasks are separate selectable sections. |
| Applications | `#/applications` | Application list, selected dossier, manual stages and local follow-ups. |
| Documents | `#/documents` | Model-free base résumé or separately authorized job-specific tailoring; saved-revision review and PDF export. |
| Settings | `#/settings` | Account controls, disclosed privacy/backup/portable-data operations and advanced diagnostic tools. |
| Activity & reviews | `#/activity` | Durable task status and links back to domain-specific reviews; task success is not factual approval or delivery. |

Inactive screens remain mounted but hidden, so switching screens cannot silently discard editor buffers or release existing dirty/busy fences. A persistent draft indicator links back to unfinished edits. Browser Back to the root URL returns to Overview, and Forward restores the selected screen with its draft intact; the `#main` skip link does not switch screens. This is in-memory retention during navigation, not browser draft storage or an autosave promise. Existing explicit discard, version comparison/rebase, session/maintenance recovery, owner confirmation and destructive-preview requirements remain in force.

Import review presents a complete, sectioned profile preview with personal details, compact skills/languages and full work, education and project entries. Clean new and unchanged entries are included without individual Keep decisions; only flagged comparisons, uncertain extraction, invalid values or ambiguous placement need correction, confirmation or exclusion. Repeated source matches to one unchanged claim share one preview card while retaining independent source editors and decisions. Original source proof remains inspectable, and edits and grouping stay buffered until one final batch approval. Choose Save profile to publish changes or Complete import without profile changes when every included entry is unchanged. At least one valid entry must remain included, and unresolved attention items block approval. Navigation, opening a saved batch or inspecting provenance never approves an import. No schema, provider authority or board-read policy changes.

### Evidence-linked profile contract

Sign in, save identity, then add manual source text or an explicitly labelled owner attestation. Add skills, work experience, projects, education or languages independently; every entry requires exact evidence-revision links and source excerpts. Other existing claim kinds remain editable. Keyboard-accessible move buttons reorder entries within a section. Editing a source never silently updates existing claim pins. Owner identity and source links are provenance, not independent credential verification.

Editors use explicit save, not autosave. An open entry/source buffer blocks identity saves, benchmark replacement and sign-out; unsaved identity blocks entry/source mutation. Save or explicitly discard before switching write contexts. Network failure retains the buffer and retry key. On a 412 conflict, compare the latest saved profile and explicitly select its version before retrying retained text. Ordinary edits cannot reactivate archived records, including delayed edits carrying a current profile version.

History previews exact statements and captured standalone source state, not live pointers. Evidence privacy and employer ownership always show the record's current classification, including historical revision previews. Explicit restore appends a new profile revision, restores selected active/archive state and exact source/claim pointers, and retains displaced history; it never changes or loosens record classification. Legacy architecture proof snapshots retain original bytes; where standalone source state was not captured, only claim-linked historical source pins can be inferred. Archive is not erasure. Profile changes mark derived drafts outdated without changing words, provenance, exact-revision reviews or existing PDF bytes. Starting another synthetic architecture proof task is explicit regeneration, not a production private alpha document-generation product.

All paths below are relative to `/api/v1` and use the existing owner session and same-origin/CSRF boundary. Every profile/claim/evidence write uses the **profile aggregate's** quoted integer `If-Match` plus `Idempotency-Key`, not a claim/evidence row version. Successful writes return HTTP 200 and the full updated profile, with changed record ID metadata for entry/source writes.

Literal single-statement payloads use `claims.literal_grounded`: at least one `direct` or `user_asserted` link must have a nonempty verbatim excerpt from its immutable evidence revision, and `claims.contains_statement` must match the complete statement as a normalized whole phrase in both that excerpt and the full source. `context` links never establish support. This is the checker's NFKC/case/whitespace/quote/dash rule, not raw substring containment: `SQL` is not supported by `PostgreSQL`. Claim save and reviewed résumé-import approval refuse failures with `422 literal_claim_not_grounded` and the entry text in `detail`; the merge worker repeats validation against the immutable import source before publishing. Structured-claim rules are unchanged.

Unedited grouped experience/project additions are checked per emitted statement against that statement's verbatim excerpt in the complete parsed source; excluded contact lines between statements are not an invented combined excerpt. Reimporting an unchanged set of split claims applies the same per-statement boundary. Edited or replacement entries saved as a single claim retain aggregate statement/excerpt validation.

Reads report `grounding_issue: "literal_claim_not_grounded"` and `needs_attention: true` for unsupported saved literals without rewriting their payloads, links or hashes. The **Profile** warning evaluates the entry's pinned evidence, not whichever revision a source currently points to. A source edit alone cannot clear it; save an explicitly supported new entry revision with the intended source pin. Historical profile/claim revisions and portable workspace round-trips retain their original saved bytes.

Interview preparation is a transient, model-free projection in `ProfileEntries.tsx`, not a generation stage or new API. Each entry's control uses only its own `direct`/`user_asserted` link excerpts when the exact evidence revision remains in the current active evidence list and equals that record's current pointer. Eligibility uses the active record's current privacy and employer ownership, not cached classification on a historical link. Context-only, confidential/employer-owned, archived or outdated pins cannot supply questions; `grounding_issue` blocks unsupported legacy literals. Ordinary `needs_attention` alone is not a grounding verdict.

Questions quote the pinned excerpt or refer to its numbered source group with exact revision/hash/provenance; whole source bodies, unrelated claims and contact/description fields are not inputs. Source references are inline text, not fragment links that would conflict with workspace hash routing. Owner assertions and direct links are not independent verification. The component is keyed by loaded profile version, profile revision and claim revision, so loaded edits, classification changes, archive and restore discard old open cards. No API write, model call, durable task, saved answer or derived-result rewrite occurs. Existing model-context/send-lock policy and the unresolved withheld-claim-text decision are unchanged.

**Claim application outcomes.** `GET /claims/{id}/usage` also returns required `outcomes` alongside the unchanged current `items` and optional `history`. Its cohort is the distinct application IDs in current, nondeleted tailored document revisions with supported or owner-asserted checked links to any pinned revision of this claim. Résumé/letter duplication counts once; each repeat attempt has its own application ID. Base résumés and earlier-document-only links are excluded. Archived applications are included and counted separately. Requesting document history never expands the metric cohort.

The response contains `application_count`, `archived_application_count`, `no_progression_count`, `inferred_applied_from_rejection`, `small_sample_threshold`, `small_sample` and ordered `stages`. Each stage has `stage`, `furthest_count`, `reached_count` and fractional `rate`. The backend owns the order Applied, Screening, Interview, Offer, Accepted. One owner-scoped aggregate reads all stage events without an effective-date bound, including future-dated entries, excluding every event replaced by a correction using the existing tracking-counts predicate. Ordinary backward movement retains a previous peak; correction chains recompute it. Preparing or withdrawn alone has no positive progression. A valid rejection without a positive event infers Applied; its count is returned and disclosed, not represented as a recorded Applied event. Cumulative reach means at least the historical peak rank, not proof that every earlier stage event was recorded.

`no_progression_count + sum(stages[*].furthest_count) == application_count`. Reach rates divide cumulative counts by all cohort attempts, including preparing; an empty denominator is `null`, not zero. The backend single-sources the small-sample threshold of five; the browser displays the declared warning and raw numerator/denominator, rounding only the displayed percentage. These descriptive proportions are not response rates, verified employer events or causal claims. Explicit usage Refresh re-reads saved document and corrected stage state; hidden screens retain already loaded data. Claim edits/archive/restore do not repin documents, while document save/restore affects the cohort through the existing ledger. The projection performs no writes or model calls and exposes no additional evidence text. Tracking writes, global period counts, immutable links and the application-claims response are unchanged.

| Operation | Implemented request/result |
|---|---|
| `GET /profile` | Current revision, `current_revision.claims`, root active `evidence`, version, quality warnings and derived `experience_coverage`; no duplicate root claims or mutation of historical snapshots. |
| `PUT /profile` | Raw `{display_name, headline, description?, claim_revision_ids, evidence_revision_ids?, contact?}` snapshot, not a `ProfileWrite` envelope. Source-state IDs are captured automatically; sending them cannot archive/reactivate sources. Omitted description preserves the saved value; explicit `""` clears it. |
| `POST /claims`, `PUT /claims/{id}` | `{kind, payload: {text, organization?, role?, start_date?, end_date?, proficiency?, project_url?}, evidence_links: [{evidence_revision_id, support_kind, excerpt}]}`. Kind is immutable; 1–16 links; support is `direct`, `user_asserted` or `context`. |
| `POST /evidence` | `{payload: {text, source}, provenance: {source_type, privacy_class, employer_owned}}`; chooses immutable revision source type and initial record classification. `source_type` is `owner_statement`, `document`, `work_sample`, `web_page`, `credential` or `other`; `privacy_class` is `public`, `private` or `confidential`; employer ownership is a strict boolean. |
| `PUT /evidence/{id}` | `{payload: {text, source}, provenance: {source_type}}`; appends a content revision without changing classification or existing claim pins. The server sets revision `origin`: `owner_entry` for owner saves, `resume_import` for literal résumé imports. |
| `PUT /evidence/{id}/classification` | `{privacy_class, employer_owned}`; changes the record immediately and appends classification history, without creating an evidence revision or requiring claims to be re-pinned. Uses the same profile-wide preconditions. |
| `DELETE /claims/{id}`, `DELETE /evidence/{id}` | No body; archive while preserving immutable history and links. |
| `GET /claims`, `GET /evidence` | Active records, bounded by 100 claims and 200 sources; writes refuse capacity overflow rather than silently truncate. |
| `GET /profile/revisions?before=<revision_no>` | `{items: [summary], next_cursor: number|null}`; descending pages of at most 100, exclusive numeric `before`; summary contains snapshot/hash/time/reason/owner author, not hydrated bodies. |
| `GET /profile/revisions/{revision_id}` | Exact historical `claims: [{id,kind,revision}]` and `evidence: [{id,revision}]`, without mutable live/archive/version fields. Revision content stays historical; evidence classification stays current. |
| `GET /claims/{id}/revisions/{revision_id}`, `GET /evidence/{id}/revisions/{revision_id}` | Immutable owner-scoped revision content and authorship; archived history remains readable. Evidence `provenance` combines immutable revision `source_type`/`origin` with current record `privacy_class`/`employer_owned`. |
| `POST /profile/restore` | `{revision_id}`; explicit append-only restoration under the same profile-wide concurrency/idempotency boundary. |

The baseline stores `source_type` and `origin` on immutable `evidence_revisions`, and `privacy_class` and `employer_owned` on `evidence_records`, all NOT NULL without persistent defaults. `evidence_classification_changes` records owner, evidence, monotonically allocated sequence, privacy, ownership and timestamp on create and each classification save; its runtime grants and update-rejection trigger match append-only revision history. Workspace archives and encrypted backups preserve record classification and its history. Legacy portable archives are refused rather than receiving inferred classification values.

Dates preserve supplied precision (`YYYY`, `YYYY-MM`, `YYYY-MM-DD`), reject impossible dates and definitely reversed intervals, and never invent unknown months/days. Claim text is 1–4,000 characters; source text 1–8,000; source reference 1–500; display names are at most 120 characters. Optional highlights/taglines accept up to 300 characters and descriptions up to 2,000 characters, inclusive. Limits count Unicode codepoints, not UTF-16 units. Existing snapshots retain their original text and hashes without truncation or rewriting. Optional structured strings are omitted when unset. Validation problems include `fields: [{loc, code, message}]` with allowlisted field paths and fixed safe messages; raw values, validator context/messages and unknown input keys are never echoed.

Profile details exposes optional Highlight / tagline and multiline Description fields with live counts. Both may be empty or explicitly cleared. Oversized input stays in the editor, with saving blocked until corrected; the API independently rejects it. Description edits share the existing dirty-buffer, concurrency, compare/rebase, discard, history and explicit restore behavior. Claim/source edits and résumé imports retain the saved description, including replace-all imports. Historical snapshots without a description remain valid with their original content hashes. This personal introduction is profile metadata, not an extracted claim or automatically generated résumé content; saving it does not rewrite existing documents or add it to model fact projections.

Derived experience coverage merges overlapping inclusive calendar intervals once. Partial dates produce conservative minimum/maximum day counts; open or undated entries are reported separately and excluded rather than assigned today's date. This is owner-supplied date coverage, not verified employment, seniority or qualification. Proficiency preserves the owner's explicit scale, such as `CEFR B2`; a language name alone cannot prove a required level. Project references accept bounded HTTP/HTTPS syntax only, reject credentials/control characters, remain inert displayed text and are never crawled or inserted into model projections. Section links such as `#profile-experience`, `#profile-project`, `#profile-evidence-title` and `#profile-history-title` focus the named section; newly opened claim/source editors focus their first input.

Workspace import preserves saved claim revisions and evidence links without running a migration-time claim rewrite. The frozen development-chain rewriters are retired; legacy portable archives must be converted to `bonafides-workspace/1` with the last pre-baseline build (commit `771776e`) before import into a fresh install.

The far-right header control has three icon buttons: monitor for System, sun for Light and moon for Dark. Tooltips and accessible names identify each mode, and the selected button exposes its pressed state. Theme defaults to System and follows device changes. Explicit Light/Dark stores only `bonafides.theme = {version: 1, theme, expiresAt}`, expiring exactly 365 days after selection; reload never extends it. System removes the override. Unknown, malformed, expired or cleared storage returns to System. Denied storage visibly limits the choice to the current visit. Theme does not alter document text, fixed light paper palette/typography or PDF rendering; no profile/session data is stored with it.

The ignored design-stage full private-alpha OpenAPI remains a **future proposal**, not the deployed profile/import contract. Its `ProfileWrite`, `ClaimPayload.statement`, full-date-only fields, proposed upload-evidence shapes and entity-level preconditions are not implemented compatibility aliases. Upload itself is implemented through the distinct raw `/imports` contract below; manual `/evidence` writes remain text-only. This guide and application source are authoritative; a future contract promotion must explicitly reconcile affected consumers.

#### Observed evidence-linked profile verification — 2026-10-25

These are historical evidence-linked profiles private-development results, not private alpha completion, production qualification or rights approval. That checkpoint used schema version 5; reviewed résumé import used schema 6 and job sources adds schema 7. Previously applied migration bytes and legacy immutable profile snapshots were retained.

| Check | Observed result and scope |
|---|---|
| Backend | Ruff check and format check, strict mypy and all 135 tests passed against a disposable real PostgreSQL instance. Existing Alembic/Starlette deprecation warnings remain visible. |
| Frontend | TypeScript, ESLint, all 33 Vitest tests and production build passed, including the final responsive CSS repair; pnpm audit reported no known vulnerabilities. |
| Integrated architecture proof regression | All 19 checks passed in the isolated native-arm64 `bonafides-proof-ol005-01` run, including actual worker crash/reclaim, review/PDF and matched backup/restore. |
| Actual browser | Authenticated edits in all five required sections, reload, date rejection, source pin stability, keyboard reorder, two-client 412/rebase, archive/late-save refusal, immutable preview/restore, offline-buffer retry and unchanged reviewed document/PDF passed. |
| Actual theme/mobile surface | System/media changes, override/reload, 365-day expiry without renewal, cross-tab clearing and denied storage/session-only warning passed. Workspace palettes changed while paper styling and PDF bytes stayed fixed. A reproduced provenance-hash overflow was repaired; actual 320/390 CSS-pixel viewports and expanded 320-pixel metadata stayed within viewport width. Desktop light/dark and mobile screenshots were inspected. |
| Final image/source security | Pinned Trivy 0.69.3 reported zero HIGH/CRITICAL vulnerabilities and zero image/source secret findings in its declared scan scope; an image SBOM was collected. Its Alpine lifecycle-table warning remains recorded, not waived or interpreted as an EOL verdict. Lower severities and independent licensing obligations are not cleared by this result. |

Final local image `bonafides:ol005-final` has image/index identity `sha256:0f5ac634b45bc81dc8f7e78c33b7f4c532d5fe72ee3dd5d9dd69bb65740e355d`. The architecture proof regression used the earlier evidence-linked profiles image with config identity `sha256:81d54229567e88ac9febf3b84679a4df2bf47657c4f241dee80681d846b1219f`. Measured installed Python, application/migration files and emitted browser JavaScript bytes match between those images; responsive CSS/index bytes differ, and Vite renamed the byte-identical JavaScript asset. The final image was separately rebuilt, scanned and exercised in the actual browser, preserving the existing owner session, profile revision 17 and reviewed document/PDF. This is not a claim that the complete final image ran the earlier architecture proof drill unchanged.

Private raw evidence is retained under `.local/ol-005/`: `backend/receipt.json`, `backend/pytest.log`, `bonafides-proof-ol005-01/receipt.json`, `ui/browser-receipt.json` and `security-responsive/receipt.json`. The browser receipt deliberately retains the pre-repair mobile failure alongside passing post-repair checks. These ignored local artifacts are not a public reproducibility bundle or a runtime/CI dependency.

Evidence-linked profiles evidence above remains historical and unchanged. The résumé-import checkpoint is described below; the job-sources deployed contract follows it. No real model run, controlled real-board approval or complete private alpha product is claimed. Native amd64 qualification remains deferred as DFR-001; independent rights review and regeneration/review of the earlier architecture proof exact-artifact inventory remain separate public-distribution work.

#### Optional repository evidence capture

Capture is optional and operator-configured, not a browser repository picker. **Profile → Sources → Capture from configured repositories** supports read-only `local_git` and disabled-by-default `github` sources. Owners scan, inspect exact messages/full SHAs and privacy presets, then explicitly approve one source at a time; accepted evidence appears as **Source capture approved by owner (not independently verified)**. Worker `integration_sync` tasks in `evidence_capture` mode publish persisted proposals, never claims, model calls or automatic source acceptance. See the [user workflow](../user-guide/profile.md#capture-from-configured-repositories-optional).

The private JSON configuration has `version: 1` and up to 20 `sources` with unique IDs. Local Git keeps its required `enabled` field; GitHub defaults to disabled when `enabled` is omitted:

```json
{
  "version": 1,
  "sources": [{
    "id": "portfolio",
    "label": "Local portfolio",
    "kind": "local_git",
    "repository": "/evidence/portfolio",
    "enabled": true,
    "privacy_class": "private",
    "employer_owned": false
  }, {
    "id": "github-portfolio",
    "label": "GitHub portfolio",
    "kind": "github",
    "repository": "example/portfolio",
    "enabled": false,
    "privacy_class": "private",
    "employer_owned": false
  }]
}
```

`id` matches `[a-z0-9][a-z0-9_-]{0,63}`, `label` is 1–150 characters and `privacy_class` is `public`, `private` or `confidential`. Local `repository` is an absolute container path without `..`; GitHub requires an explicit `owner/repository`, canonicalized to lowercase, never a URL or arbitrary host. Set GitHub `enabled: true` only after reviewing that repository. Keep configuration out of version control and API payloads. Place `evidence_capture.json` in the installation's private `secrets/` input directory as a regular nonsymlink file, mode `0600`. The existing `prepare` service copies it into `app-secrets` as UID/GID `10001:10001`, mode `0400`; API and worker already mount that volume read-only at `/run/bonafides`. Removing the input and rerunning preparation removes the copy.

Set `BONAFIDES_EVIDENCE_CAPTURE_CONFIG_FILE=/run/bonafides/evidence_capture.json` for **both API and worker**. Only the worker receives the repository bind mount, read-only and readable/traversable by UID 10001. Do not mount repositories into the API, broaden host repository permissions indiscriminately or give either service write access. The `repository` value names the mount target, not the host path. An operator-owned override can contain:

```yaml
services:
  api:
    environment:
      BONAFIDES_EVIDENCE_CAPTURE_CONFIG_FILE: /run/bonafides/evidence_capture.json
  worker:
    environment:
      BONAFIDES_EVIDENCE_CAPTURE_CONFIG_FILE: /run/bonafides/evidence_capture.json
    volumes:
      - type: bind
        source: /absolute/host/path/to/portfolio
        target: /evidence/portfolio
        read_only: true
        bind:
          create_host_path: false
  # Add this role only when deliberately enabling GitHub capture.
  source-egress:
    user: "${CAPTURE_UID:?set CAPTURE_UID}:${CAPTURE_GID:?set CAPTURE_GID}"
    environment:
      BONAFIDES_EVIDENCE_CAPTURE_CONFIG_FILE: /run/capture/evidence_capture.json
    volumes:
      - type: bind
        source: /absolute/installed/bonafides/secrets/evidence_capture.json
        target: /run/capture/evidence_capture.json
        read_only: true
        bind:
          create_host_path: false
```

For GitHub, bind only that same private configuration file into `source-egress`, never its parent secrets directory or the `app-secrets` volume. Use a non-root operator account; the wrapper below supplies its UID/GID so private host files stay `0600`, rather than broadening permissions. No new managed volume or installer setting is needed. Without an explicit gateway configuration bind/environment, GitHub reads are refused even if the API configuration enables a source.

Public repositories need no credential. For a private repository, optionally add `"token_file": "/run/capture/github_token"` to its GitHub configuration and add this **single-file** bind under `source-egress.volumes`, replacing the host path. The host file must be regular, nonsymlink, private (`0600`) and readable by the gateway's operator UID; keep the bearer value out of YAML, environment values, logs and version control. API and worker receive only the configuration reference, never the credential file:

```yaml
      - type: bind
        source: /absolute/private/path/github_token
        target: /run/capture/github_token
        read_only: true
        bind:
          create_host_path: false
```

Use an already installed target with a locally loaded application image containing this implementation. The installed `start.sh` strips inherited `BONAFIDES_*`/`COMPOSE_*` variables and always selects only its installed base Compose file; exporting a config variable or `COMPOSE_FILE` before calling it does **not** enable this override. Do not edit managed `.env`, Compose assets or invent start flags. Instead, deliberately operate this target with explicit Compose base/override selection below, from a shell without inherited `BONAFIDES_*`/`COMPOSE_*` overrides. Substitute the two absolute paths; these are operator commands, not installer changes:

```sh
install=/absolute/path/to/installed/bonafides
override=/absolute/path/to/private/capture.override.yaml
image=$(cat "$install/.installer-image")
capture_compose() {
  CAPTURE_UID="$(id -u)" CAPTURE_GID="$(id -g)" BONAFIDES_IMAGE="$image" docker compose \
    --project-directory "$install" --env-file "$install/.env" \
    -f "$install/compose.yaml" -f "$override" "$@"
}
capture_compose stop
# Reset stopped one-shots and re-create egress file binds after private input replacement.
capture_compose rm -f prepare migrate source-egress
capture_compose up --detach --wait --wait-timeout 420
capture_compose exec -T api python -m bonafides init-bootstrap-if-ownerless
```

This follows the installed lifecycle's one-shot reset/start pattern: `prepare` materializes configuration before the database starts, `migrate` uses its separate DDL secret and image entrypoint's `[migrate]` command, and API/worker depend on migration success. Do not skip that dependency chain with `--no-deps`, start the API manually or bypass failed readiness. Keep the same override on subsequent operator startups; ordinary installed `start.sh` does not preserve it. No command here removes data volumes.

All routes below are under `/api/v1/evidence-capture` and require the existing owner session; POSTs also use the same-origin/CSRF boundary, current profile aggregate's quoted integer `If-Match` and a stable, payload-bound `Idempotency-Key`.

| Route | Request/result |
| --- | --- |
| `GET /sources` | `{items}` with kinds, labels, IDs, enabled state and classification defaults; repository and token-file fields are excluded. Unconfigured capture returns an empty list. |
| `POST /sources/{id}/scan` | Empty `{}`; returns `202 {workflow_id}` for a durable scan, not evidence acceptance. |
| `GET /scans` | Latest 100 owner-scoped scan summaries, including workflow state. |
| `GET /scans/{workflow}` | `{workflow, proposals, profile_version, source_changed}`; inspect workflow errors and each persisted proposal's exact text, canonical source, provenance and `already_approved` state. |
| `POST /scans/{workflow}/approve` | `{candidate_id, privacy_class, employer_owned}`; approves one selected stored candidate and returns the updated Profile with its ETag. Refresh the profile version before another distinct approval. |

No API accepts repository paths or credentials. The catalogue hides private configuration; proposals deliberately show their canonical local/GitHub source reference. Disabled sources refuse scanning with `capture_source_disabled`; missing sources return `capture_source_not_found`, malformed protected configuration returns `503 capture_configuration_invalid`, and scan failures remain visible through workflow state/error codes. Approval requires a successful scan, unchanged configuration/namespace and an unapproved stored candidate; `source_changed` requires a rescan, not acceptance of stale proposals. Configuration/namespace and worker lease fences apply before publication. The UI retains exact original If-Match/body/idempotency intent for uncertain retries and requires a fresh review after a profile change.

The worker reads only the 20 most recent commit messages from the configured repository's HEAD history. Each message must be valid UTF-8, nonempty, NUL-free and at most 8,000 Unicode scalar values; oversized/invalid content fails rather than silently truncating. Full 40- or 64-character commit SHAs identify candidates and canonical references `local-git:{source_id}@{sha}`. Git runs against an isolated projection of object/ref metadata, not the original repository configuration, hooks or worktree; no repository network operation or model call occurs.

GitHub uses only `GET https://api.github.com/repos/{owner}/{repository}/commits?per_page=20`, with verified TLS/hostname, vetted public DNS answers, a 15-second total deadline, a 1-MiB response bound and the same 20-commit/8,000-scalar message limits. No pagination, redirects, retries, scheduling, OAuth or inferred achievements are added. Every gateway request rereads the current enabled allowlist before DNS or token access. The worker sends only a credential-free fixed internal route and validates repository, full SHA and message envelopes again. Canonical references are `https://github.com/{repository}/commit/{full_sha}`.

Missing/forbidden/rate-limited/invalid/oversized upstream responses become safe visible scan failures, not empty successes; upstream response text, token paths and credentials are never included in those errors. Manual rescan is explicit. Existing Greenhouse and Ollama routes remain available through the same egress role. Constructor-only resolver/TLS/address-map injection is limited to isolated test fixtures; production has no upstream-host override. Installed browser/TLS-fixture, portable replacement and genuine encrypted native restore verification used synthetic data only, not live GitHub.

Approval creates a classified `work_sample` evidence revision with immutable origin `evidence_capture`, never a claim. The owner explicitly chooses classification; Confidential or employer-owned source text remains excluded from model context under existing rules. A later source edit creates an `owner_entry` revision while preserving the original captured revision and existing claim pins. Duplicate detection consults immutable revisions, so edits and archives do not permit accepting the same canonical source again. Native backup/recovery and workspace formats 2 and 3 retain the exact capture payload and origin. Frozen workspace1 cannot encode `evidence_capture`; it is never relabelled or downgraded.

### Reviewed résumé import contract

The saved-import UI accepts DOCX, Markdown, selectable PDF/plaintext or pasted text, lists prior batches and displays inert extracted text, exact quotes, source hashes and editable structured profile entries. Extraction and default entry projection are deterministic and local, not AI or credential verification. Explicit skill separators produce individual skills; bounded literal headings, date ranges and continuations group work, education and projects. Ambiguous categories require placement. Wording and repeated occurrences are preserved, recognizable contact/reference details excluded, and dates/metrics are not invented. Optional model classification is separate from the sealed parser; no OCR, hosted extraction or alternate extraction engine is available.

Literal `MM/YYYY` date ranges normalize to `YYYY-MM` without adding precision. Solid-circle bullets are supported alongside ordinary bullets; a dated job groups its own continuations without absorbing the next job. Named bullet projects and separate pipe-delimited qualifications remain separate entries. Explicit technical-proficiency headings and bulleted category labels support comma-separated individual skills, preserving multiword names and intrinsic slashes such as `C/C++`. Project subheadings before named bullet entries and explicit notes sections require placement instead of becoming project facts automatically.

For selectable PDFs, bounded position/font-aware reconstruction reunites glyph fragments into physical lines and joins only geometrically clear wrap continuations. Short lines, bullets, headings, separated columns and page boundaries remain distinct; no characters may be lost, duplicated or reordered. Only whitespace is reconstructed, and every proposal still quotes an exact Unicode span in that normalized source. Unsupported or ambiguous layouts retain the original plain extraction order with `pdf_layout_requires_review`, rather than silently rearranging text. Optional font-metric construction, mapping, width or name failures also discard the entire page's reconstruction and preserve its complete plain extraction order; resource-limit, memory and recursion failures still refuse the import. The pinned pypdf font-metric API supplies glyph advances; reconstruction never allocates padding proportional to coordinates. Plaintext normalization, the 100-proposal cap, all parser resource limits and explicit review-before-merge remain unchanged.

All paths below are relative to `/api/v1`, owner-scoped and protected by the existing same-origin session/CSRF boundary:

| Operation | Request/result |
|---|---|
| `POST /imports` | Raw bytes with `Content-Type: application/pdf`, `text/plain`, `text/markdown` or `application/vnd.openxmlformats-officedocument.wordprocessingml.document`; only the two text types accept an optional UTF-8 charset. Requires `X-CSRF-Token`, quoted **profile** `If-Match` and `Idempotency-Key`; returns 202 `{import_id, workflow_id}`. Optional query `mode=literal` (default) or `mode=model` binds immutable upload intent; a changed mode cannot replay the same command. Model admission requires an enabled, independently qualified, unblocked route before blob/task storage. No multipart/filename/path input; shared `IMPORT_MEDIA_TYPES` admission and the sealed child validate content. |
| `GET /imports`, `GET /imports/{id}` | Bounded saved-batch list `{items: [...]}` or batch detail with workflow state/version, media/byte size/time, source digest/text, `entries`/warnings, captured `profile_version`, current `comparison_profile_version`, immutable `structuring_mode`/nullable `structuring_provenance` and safe error code. |
| `POST /imports/{id}/merge` | Quoted current **profile** `If-Match`, `Idempotency-Key` and `{mode: "merge" \| "replace_all", replace_all_confirmed, decisions: [{source_ids: [UUID, ...], action: "skip" \| "add" \| "replace" \| "unchanged", claim_id?, kind, identity_field?, payload}]}`; returns 202 `{import_id, workflow_id}` and resumes the same workflow. |
| `POST /workflows/{workflow_id}/cancel` | Existing workflow cancellation with the **workflow** version precondition, not the profile version; cancellation prevents a later fenced publish. |

The durable `profile_import` workflow stores original bytes privately and stages normalized text/raw literal fragments in `waiting_for_approval`, releasing its execution lease without writing canonical profile/evidence/claims. Staged fragments remain immutable, including for existing saved batches. Batch reads project `entries` containing `entry_id`, nullable `kind`, optional `identity_field`, evidence-linked profiles typed `payload`, `issues`, `sources: [{source_id, start, end, quote}]` and `comparison: {status, target_claim_id, candidate_claim_ids}`. Source IDs are deterministic; offsets and quotes identify exact Unicode spans, including distinct repeated occurrences. Projection does not reparse the upload, rewrite staged JSON or advance the workflow/profile version. Review expires independently after seven days; resumed execution is bounded to 60 seconds.

Optional `structure_import` sends the complete deterministic non-contact projection: normalized-source SHA-256 and at most 100 exact `{source_id, text, kind}` units totaling 16,000 UTF-8 text bytes. There is no truncation or raw-file transmission. Output is a complete unique source-ID-to-kind map only, with no text or extra metadata. The existing correction, transport, owner lock, reservation, live-block, context/cancellation/lease and publication fences apply. Successful classification stages review, not profile publication; removing the server-only pending-model marker allows later owner merge even when the two-POST model budget is spent.

The default-false route flag `import_structuring` preserves disabled capabilities/receipt bytes; enabling changes capabilities and requires fresh measured receipts. Installed `models.sh attach --import-structuring` and `qualify --stage structure_import` use the independent 20-case dataset, requiring both 95% valid outputs and 95% correct unit kinds. Import qualification never qualifies document stages. Approved evidence retains immutable mode and route/prompt/model-run provenance through workspace 2 even though import-task history is excluded; neither frozen wire schema changes.

Synthetic installed CLI proof measured 20/20 valid cases but 0/40 correct labels as failed, then 20/20 and 40/40 as passed. Actual installed browser approval preserved exact source quotes, withheld recognizable contacts, published once and retained original intent on replay. A genuine schema-3-to-4 image upgrade preserved sessions, source/profile/reviewed-document state and private-file hashes. These are synthetic owner self-tests, not real-model quality or independent installation evidence.

The default review is a complete, sectioned profile preview, including unrelated saved facts retained by ordinary merge. Skills and languages use compact editable chips, not a mandatory entry queue. Clean new entries are included in the unsaved preview and exact uniquely matched entries are marked unchanged without individual Keep clicks. Editing updates the preview; only conflicts, uncertain extraction, invalid values and ambiguous placement need individual correction, confirmation or exclusion. One final approval covers the assembled profile, not a claim that every entry was separately reviewed. Nothing is published before explicit batch approval.

Comparisons are server-derived against the current profile version. Status is `new`, `unchanged`, `conflict` or `needs_attention`. Matching is exact and same-kind: multiple equal saved candidates remain ambiguous. Changed experience/education candidates require identical nonempty organization, role and start date; project candidates require an identical nonempty URL; other categories use exact text. Similar wording or a different job start date does not establish identity. Replacements retain current preview fields until a choice is made; missing incoming fields preserve populated current values unless explicitly cleared.

Decisions partition all projected source IDs exactly once, allowing user grouping/splitting without client-authored provenance. Unplaced accepted entries, missing/duplicate/foreign source IDs, duplicate mutation targets, archived/foreign/wrong-kind replacements and over-capacity batches are refused. Repeated read-only `unchanged` decisions may share one uniquely matched claim, but mixed replacement/unchanged references may not. Personal details compare canonical current values and update only `display_name` or `headline`, at most once per field; identical values need no overwrite confirmation. Payloads retain evidence-linked profiles field/date rules. A 412 or stale comparison requires explicit comparison/rebase while retaining buffered edits, never silent overwrite. Pending merge blocks conflicting local editors; dirty buffers guard sign-out/navigation and remain available on network/session failures.

Worker publication rechecks the exact approved profile version, targets, quotas, expiry, cancellation and installation/workflow fences under the commit lock. Failure leaves no partial canonical mutation. Changed batches create one profile revision, immutable imported-source evidence and added/replaced non-identity claim revisions; personal details update the canonical snapshot instead of creating identity claims. An all-unchanged ordinary merge completes against the existing profile revision without new claims, evidence or profile revisions, while retaining the uploaded artifact and import audit. The server validates unchanged payloads and unique active targets rather than trusting the client flag. Explicit equal-value replacement remains available to attach this upload's source evidence.

Evidence contains the original normalized source digest and server-built exact source parts, never edited replacement text masquerading as a source quote. Support remains `user_asserted`, not independent verification. Ordinary merge preserves unrelated facts/sources and untouched identity/contact fields. Separately confirmed `replace_all` archives displaced active claims/sources while preserving unchanged targets, their evidence, identity provenance and immutable history; accepted personal details still update their explicitly chosen fields. It is not erasure. Idempotent replay cannot duplicate the merge.

The dedicated parser service has no network, secrets, DB or blob mount, a read-only root and a private import spool; all four formats run in a supervised sealed child, never in API/worker. Limits remain 10 MiB upload, 50 PDF pages, 2 MiB decoded content per PDF page/16 MiB total, 80,000 Unicode scalars and 256 KiB normalized UTF-8 output, at most 100 proposals and a 30-second parser timeout, plus CPU/memory/file/process limits and process-group kill/reap. Strict UTF-8, CRLF/CR-to-LF and NFC normalization preserve extracted source text. Broken/encrypted/image-only/empty/over-limit inputs fail visibly, never as successful empty fallback. Source text stays out of audit/outbox/errors/logs; embedded instructions remain data.

DOCX uses read-only ZIP inspection with at most 1,024 entries, 2 MiB per entry, 16 MiB total inflated data and a 200:1 per-entry ratio. Duplicate/path-unsafe/encrypted entries, macros, malformed OOXML, encoded DTD/entity declarations and excessive XML depth/node counts are refused without extraction or relationship retrieval. Visible body paragraphs/list items and table cells become text; deleted/hidden text and field instructions do not become claims. Unsupported visible objects or inherited-hidden styles fail explicitly; omitted headers, footers and notes produce `docx_layout_requires_review`. Markdown uses pinned `markdown-it-py` CommonMark with HTML disabled, bounded nesting and no retrieval; link/image labels and code are literal text, not executable markup or verification of linked content. Both formats' source digests and quote offsets address normalized extracted text, not raw ZIP/XML/Markdown bytes; the original uploaded blob remains private and digest-bound.

ZIP bounds and CRCs are checked against actual complete compressed streams, not only declared sizes. The relationship-selected local styles part participates in visibility checks and is never retrieved externally. Word and Markdown list markers normalize to solid-circle bullets, including style-inherited Word lists; original list numbering is not retained. Markdown blank paragraph gaps remain source boundaries for review grouping.

The browser also accepts the desktop `text/x-markdown` alias only for `.md` filenames (case-insensitive), normalizing it to `text/markdown` before upload. This does not add a backend media type or relax sealed content validation.

Structured projection permits at most 1,000 source parts/review decisions while retaining the parser's 100-raw-fragment cap. The worker validates this projection before staging any parsed text or review data; an over-limit source stops with `import_source_limit` and readable failed-batch details instead of an unreviewable staged batch. An accepted entry's combined original evidence cannot exceed 4,000 characters; the existing active-profile limits remain 100 claims and 200 evidence records. A complete preview can exceed those storage quotas; displaying 106 entries does not mean 106 new claims can be saved. This change removes redundant review steps, not storage limits.

Manual entry and imports share `ClaimKind`/`ClaimPayload` and the saved profile/evidence revision model. Current import provenance supports normalized text spans only; no LinkedIn/Naukri structured-export adapter, direct account sync or general provider-connector framework is implemented. Future structured adapters must map into the shared draft/review boundary and supply truthful row/column or JSON-path provenance rather than fabricated text offsets. AI and OCR are not part of this ingestion path.

#### Observed preview-first verification — 2026-10-30

Python Ruff check/format and strict mypy passed; 68 import regressions and 53 parser regressions passed. Frontend TypeScript, ESLint, all 260 Vitest tests and the production build passed. Runtime proof used a disposable synthetic owner/database, native API/worker and the sealed Linux parser with the working source mounted read-only; the existing installation and private profile were not deployed to or changed.

Actual browser proof covered a selectable PDF assembling all personal, experience, education and skill entries before any saved-profile mutation; one explicit batch save; identical PDF reimport completing with unchanged profile revision/claim/evidence counts; field-level conflict blocking; edited skill text retaining its exact original quotation; and missing organization/role/date fields preserving saved values. A separate 106-entry text import displayed all entries with zero mandatory entry confirmations and compact skill chips, supported inline corrections, and was cancelled without canonical writes. Desktop and 390/320-pixel mobile layouts were exercised without horizontal overflow. The 106-entry batch was previewed, not published beyond the unchanged storage quotas.

#### Observed reviewed résumé import checkpoint — 2026-10-25

Reviewed résumé import is implemented and technically verified on the active private baseline. Frontend TypeScript, ESLint, all 41 Vitest tests, production build and audit passed. All 35 parser tests passed using the actual Linux Docker parser on Darwin. Fresh PostgreSQL backend qualification passed 205 tests with 62 warnings in 87.85 seconds (`.local/ol-006/backend-02/pytest.log` and `receipt.json`). Final Ruff check/format (58 files) and strict mypy (39 sources) passed after the final test/CI style repair. These checks do not complete private alpha or establish production, amd64 or rights qualification.

The isolated native-arm64 architecture proof regression passed all 19 checks in `.local/ol-006/bonafides-proof-ol006-01/receipt.json`, including six-service parser kernel/mount/network canaries and matched backup/restore. This is an architecture proof regression, not the reviewed résumé import actual browser acceptance scenario. The first full backend run failed (15 failed, 150 passed, 41 errors) on Darwin resource-limit handling and FK teardown order; fixes are implemented and the passing fresh run above is distinct evidence, not a relabelled first run. Local evidence pointers are not runtime/CI dependencies or a public reproducibility bundle. Evidence-linked profiles and original architecture proof evidence remain separate historical records.

Actual authenticated browser proof passed (`.local/ol-006/ui/browser-receipt.json`): real text/selectable-PDF uploads, staging without canonical writes, exact NFC/LF/Unicode spans and distinct raw/normalized hashes, PostgreSQL-backed original-blob evidence pins, duplicate preservation/default skip, explicit keep-current/edited fields/all five profile kinds and skips, 412 retained-buffer comparison/rebase, asynchronous single-revision merge/reload, separately confirmed replace-all preserving identity/displaced history, and accepted-review refusal after a late profile-version change. Existing reviewed document words/pins/review and PDF SHA stayed unchanged while the draft became stale.

Actual malformed/encrypted/image-only/51-page/64-MiB decoded-bomb/invalid-UTF-8/U+0000 fixtures failed without canonical mutation. Running-parser cancellation (parser stopped/restarted), waiting-review cancellation and approved-pending cancellation (worker stopped/restarted) prevented late publication. Desktop 1360 and mobile 320/390 CSS-pixel light/dark surfaces had matching scroll/client widths, no inline styles or injected script; screenshots were inspected and browser console/errors were empty.

The original qualification candidate, then tagged `bonafides:ol006-final`, had image/index identity `sha256:8bc3920bfc7a5305bea8bd3243e98910df0fe2a84d0ca1d8d7614dc99037a1cc`. `.local/ol-006/security/receipt.json` retains its zero HIGH/CRITICAL vulnerabilities, zero image/source secret findings and 653-component image SBOM. This is the image used by the earlier integrated architecture proof regression and main browser scenarios, not the complete later image.

The final documented rebuild now tagged `bonafides:ol006-final` has image/index identity `sha256:431b844c58eb21486c729eca1d84dc625ae6570e544015d79d56d756361c4800`, Linux arm64 manifest `sha256:ae98d943ae991de67ba31949ab7ff833875cda75e943bd3ba6ff2344e1533d63` and config `sha256:4082ab11a06e830503bbaaf0303eb25a15386902df87e87e51b7a1c5b57195bc`. Comparing 2,184 source/migration/deployment/emitted-web/installed-package files, excluding bytecode, found exactly three differences: BonaFides's README-derived distribution `METADATA`, wheel `RECORD`, and inspected `uv_cache.json` installer/source timestamps. Executable contents match. The initial overbroad comparison and its measured correction remain in the browser receipt; neither is hidden as an unchanged whole image. The rebuilt image was separately started in the actual installation, preserving the owner session/profile; a fresh local upload/review/merge/reload succeeded, and the reviewed document/PDF remained unchanged.

Pinned Trivy 0.69.3 rescanned the final image: `.local/ol-006/security-final/receipt.json` records zero HIGH/CRITICAL vulnerabilities, zero image/source secret findings and a 653-component CycloneDX SBOM. Source scanning excludes `.docs`, `.local`, `.secrets`, `.venv`, `web/node_modules` and `web/dist`; private credentials are outside that declared scope. Alpine lifecycle-table and 24-MB inventory-memory warnings remain recorded, not waived or interpreted as an EOL verdict. No ignore-unfixed or explicit vulnerability suppression was used. Scans/SBOMs do not clear lower severities, licensing obligations or rights approval.

### Manual posting and reviewed-source contract

The Opportunities and job sources panel is independent of profile revision editing. Paste a title, employer, location and complete posting text; an optional safe HTTPS link is a reference only and is never fetched. Saving creates an owner-scoped posting and attributable manual observation without a source, network or model dependency. Idempotent replay preserves identity; separately entered similar roles are not heuristically merged. Open a retained posting to read complete inert text, source/hash/freshness metadata and paginated exact observations. Missing upstream jobs are not inferred closed or deleted.

All paths are relative to `/api/v1` and use the existing owner/session/Origin/CSRF boundary:

| Operation | Deployed request/result |
|---|---|
| `POST /postings` | `{title, company, location_text, description_text, canonical_url?}`, `Idempotency-Key`; 201 full posting detail. No invented profile precondition and no URL fetch. Title/employer max 500, location max 2,000, description max 200,000 Unicode scalars; invalid/empty required text is refused, not truncated. |
| `GET /postings`, `GET /postings/{id}` | Bounded summary page `{items, next_cursor}` or complete detail; list omits description/snapshots. Default 20, maximum 100; opaque exclusive created-at/UUID cursors. |
| `GET /postings/{id}/observations`, `GET /postings/{id}/observations/{observation_id}` | Bounded summary history with the same page bounds, or exact owner-scoped retained snapshot. Source ID/kind, board token, external ID, policy version, digest and collection/creation times stay attributable. |
| `POST /sources`, `PUT /sources/{id}` | `{source_kind: "greenhouse", board_token, company, terms_url, terms_revision, terms_review_acknowledged, enabled, request_limit_per_minute}`, `Idempotency-Key`; update also requires quoted **source** `If-Match`. A board token is immutable after creation. At most 99 Greenhouse boards reserve room for the manual source. |
| `GET /sources`, `GET /sources/{id}` | Bounded `{items}` or current source detail: enablement, exact review/policy version, allowed host, health, last success/error, next permitted read and unknown provider quota. `rate_limit_blocked` and decimal-string `retry_after_seconds` preserve unrepresentable provider minimums without shortening them. |
| `POST /sources/{id}/refresh` | Empty `{}`, quoted **source** `If-Match` and `Idempotency-Key`; 202 `{workflow_id, source_id}`. Refuses disabled/unreviewed boards, concurrent runs and premature reads before enqueue/network. A 429 includes the minimum `Retry-After`. |
| `POST /workflows/{workflow_id}/cancel` | Quoted **workflow** precondition and idempotency identity, not the source/profile version. Task and approval control adds the bounded due-retry control below; it cannot bypass source review, rate policy or `Retry-After`. |

New boards are disabled by default. Review the exact employer, ASCII board token, terms URL and dated/revision reference, allowed host and own rate policy before acknowledging and enabling. Owner acknowledgement records immutable review evidence; it is not automated legal clearance. The numerical provider quota is **unknown**. The configured own limit of 1–60 requests/minute is a conservative local policy, not a Greenhouse allowance. Disabling or changing policy invalidates old queued/running publication; it does not erase postings or old reviews. Failed saves retain editor buffers and retry identities. A 412 requires explicit current-source comparison/rebase and fresh acknowledgement before enabled publication, never silent overwrite.

The `source_refresh` durable workflow pins the immutable policy identity/hash, reserves a DB-time source interval, releases DB locks before I/O and publishes the complete normalized batch only after installation/owner/workflow/source/cancellation/epoch checks. One source has at most one active run. Attempts are capped at three with a 180-second workflow deadline; source attempts are bounded to 15 seconds. Provider 429 delta/date Retry-After is a minimum: a delay beyond the workflow budget fails that run without resending but preserves the board pause. A delay outside representable timestamp range keeps the source blocked rather than clamping it down. Review/disable/reenable cannot shorten that upstream minimum. 403/404 failures stop automatic retries; failed/disabled/cancelled runs retain prior catalog/history. Unchanged content preserves observation identity within its reviewed policy; changed content or a new policy preserves attributable history instead of rewriting old snapshots.

A received Retry-After can outlive its request's lease or review. Only its monotonic scheduling restriction is persisted independently of workflow publication, including after disable/review/cancel/epoch/lease changes. Stale tasks still cannot publish catalog content, source failure metadata or workflow results. Cancelling an already-consumed request does not revoke the upstream minimum.

Production transport uses only `GET https://boards-api.greenhouse.io/v1/boards/{board_token}/jobs?content=true`; it has no submission, search, JSONP, user-URL, auth/cookie/header or ambient-proxy capability. All DNS answers and the connected peer are checked, verified TLS preserves the exact host, and redirects are refused. Upstream wire size is capped at 5 MiB, parsed depth at 32, published records at 2,000 and normalized description at 200,000 scalars. Unsupported/compressed encoding, malformed/duplicate/incomplete/over-limit data fails the whole batch, never a silent truncation or successful empty fallback. The bounded internal relay envelope allows 20 MiB because original snapshots and normalized text are both retained. Prospect posts (`internal_job_id: null`) are excluded with a visible count. HTML becomes inert text. Original snapshots retain their stable canonical content hash and source update field; fetch time is separate.

HTTP header lines are capped at 4 KiB and aggregate headers at 32 KiB. Every admitted decimal Retry-After is preserved exactly, including values beyond 128 digits; header values outside the admitted bound fail the response rather than becoming a shorter fallback wait.

The [official Job Board API documentation](https://docs.greenhouse.io/job-board.html), retrieved 2026-10-25, documents an all-published list and `content`, not a pagination or ETag guarantee. Pagination markers/total mismatches are rejected as incomplete while retaining previous data. Display-only HTTPS references are not DNS-verified or recursively fetched. API/worker have no general outbound route; a separate fixed-route, no-secret relay is the only source transport, as described in the [architecture boundary](../architecture/README.md#job-sources--reviewed-source-transport-boundary).

A real board read still requires board-specific terms review and explicit owner authorization. Fictional real-TLS fixtures prove the local mechanism, not collection rights or a successful real-board run. No live board, real account, model/provider or paid call is inferred from local acceptance. Current observed verification and exact artifact evidence must be read separately from this deployed contract.

#### Historical job sources local mechanism checkpoint — 2026-10-25

The manual-posting and reviewed-source mechanism is implemented on schema 7 for the active private macOS/arm64 Docker baseline. This is local technical qualification, not a live employer-board read, private alpha completion, native amd64 qualification or rights approval. The complete discovery/search/save-dismiss/application/model loop is not included.

| Exercised check | Observed result and scope |
| --- | --- |
| Python quality | Ruff check and format check passed for 65 files; strict mypy passed for 46 sources, including the expanded recovery probe. |
| Fresh PostgreSQL backend | 330 tests passed with 98 warnings in 110.77 seconds; includes 35 actual Linux parser cases and 89 real TLS/HTTP transport cases. Logs and hashes: `.local/ol-007/backend-04/`. |
| Frontend | TypeScript, ESLint, all 53 Vitest tests, production build and dependency audit passed. Commands/log hashes: `.local/ol-007/frontend-final-receipt.json`. |
| Actual authenticated browser | 39 accepted checks passed. One earlier probe expected words absent from the fixture; its failed expectation and corrected exact-text comparison remain explicitly recorded, not hidden as a product pass. Receipt: `.local/ol-007/ui-02/browser-receipt.json`. |
| Exact runtime image security | Pinned Trivy 0.69.3 found zero selected HIGH/CRITICAL vulnerabilities and zero image secrets; separate CycloneDX generation recorded 653 components. Evidence: `.local/ol-007/image-security.json`, `candidate-sbom.cdx.json` and `security-receipt.json`. |

Actual browser acceptance covered provider-offline manual save/reload, exact inert original text and retained observation JSON, disabled-by-default review gates, published-only collection through the real worker/relay/local-TLS path, excluded prospects, unchanged observation identity and append-only changed history. Real 403, incomplete lists and JSONP failures retained the catalog. In-flight cancellation and policy disable prevented publication. Finite and 129-digit upstream waits remained exact; early refresh was refused, re-review/reenable did not shorten the pause, and unrepresentable waits stayed blocked. An aborted browser request retained the manual buffer and retried without duplication; a real 412 required explicit comparison/rebase and fresh acknowledgement. Professional facts and the immutable profile revision remained unchanged throughout.

Desktop and 320/390 CSS-pixel light/dark surfaces were exercised and screenshots inspected, including long provider-minimum text without horizontal overflow. Posting content loaded no off-origin script, image or tracker resources. An explicit inline-script injection was refused by the actual CSP; its expected console diagnostic is retained separately from uncaught application errors. The owner signed out and the managed browser closed.

Failure history remains attributable. The first backend run failed on PostgreSQL's finite regular-expression repetition bound; the unpublished schema-7 constraint was corrected without rewriting migrations 1–6. Ten new late-response cases failed before restrictive pause persistence was separated from fenced publication, then passed in the fresh backend run. Two real TLS/relay cases failed before numeric Retry-After values beyond 128 digits stopped becoming 60-second fallbacks. An actual browser pause stayed disabled after expiry; the failing-before regression now verifies that the rendered clock observes overdue deadlines. Earlier images and failed receipts are preserved under `.local/ol-007/`; no failed run was relabelled.

The final exercised/scanned runtime, tagged `bonafides:ol007-candidate`, has index `sha256:a7ebed561f17fad39b15461c211b9105fc99abca941b7ca1895ff79c51c81ede`, Linux arm64 manifest `sha256:8d6096a1284bdd6324633f4b99ff64c81f5812311ac1ebb96c54489f7fab66fe` and config `sha256:ff7b7b56eb89bb6206c60a9e187f0e1ab9d1412b03d92cf846dd781a7a735f1a`. The full backend run preceded the final web-only rebuild; the unchanged Python/migration/runtime layers and final frontend build have distinct evidence scopes. The served JavaScript is `index-CVGMNPqr.js`. The preceding image is retained as `bonafides:ol007-pre-ui-clock`; earlier reviewed résumé import artifacts and manifests remain historical.

The scan used the recorded database updated 2026-10-24, whose next-update time is 2026-10-25T13:07:23Z. Alpine lifecycle-table, Python METADATA/license, large source-inventory and pinned-scanner-version warnings remain recorded. No ignore-unfixed or explicit vulnerability suppression was used. The SBOM is not a license review, and the earlier public rights inventory is neither regenerated nor approved for this image. A real board read still needs the employer, exact token, terms URL/revision, own request limit and explicit owner read authorization; no live board/account/provider/model/paid call or publication occurred.

The final native Linux arm64 architecture proof regression passed all 20 checks (`.local/ol-007/bonafides-proof-ol007-02/receipt.json`), including seven-container secret/mount/network canaries, an actual source-egress-to-DB-IP denial, worker crash/reclaim/fencing, real Chromium authentication, PDF rendering and matched isolated recovery. Recovered data included two source configurations, one immutable policy review, one posting and one observation; restored API representations matched exactly, rather than comparing empty new tables. Restored sessions were revoked and workers stayed stopped. The first architecture proof namespace retains its two-check failure receipt and explicit Docker address-pool-exhaustion diagnosis; only completed task-owned networks were freed before the fresh successful run.

Final source hygiene returned `source_eligible: true` with no blockers, separately from release approval (`.local/ol-007/source-policy.json`). The final source secret scan found zero matches with `.git`, `.local`, `.docs`, `.secrets`, `.venv`, `web/node_modules` and `web/dist` excluded; private credentials are outside that declared scan scope. `.local/ol-007/security-final-receipt.json` binds the exact image archive, image scan, SBOM and final source reports by hash. All job sources task-owned containers and networks were removed without deleting volumes; all 63 task volumes and nine host keyring sets remain preserved with receipts and failure evidence. The owner signed out and the browser closed. Job catalog is the next private implementation story; no part of it is delivered by this checkpoint.

### Durable job catalog contract

Schema 8 adds owner-scoped catalog queries and review state without changing posting identity, source observations or application stages. Previously applied migrations are unchanged. A nonempty schema-7 installation upgrades additively; old postings without source attribution remain readable with explicit null provenance.

| Method and path | Deployed contract |
| --- | --- |
| `GET /api/v1/postings` | `q` (up to 300 characters), `location` (literal case-insensitive substring, up to 2,000), `source_id` (UUID), `status` (`open`, `closed`, `unknown`), `disposition` (`saved`, `dismissed`, `archived`, `unmarked`), aware `observed_after`, `limit` (1–100; default 20) and opaque `cursor`. Returns `items`, `next_cursor`, `as_of` and `query_elapsed_ms`. |
| `PUT /api/v1/postings/{id}/disposition` | Body `{"disposition":"saved"}` or `dismissed`, `archived`, `unmarked`; posting `If-Match`, idempotency key and normal session/CSRF/origin controls required. Returns the current posting detail and ETag. |
| `GET /api/v1/postings/{id}/duplicates` | Bounded `limit` and opaque `cursor`; attributable candidate summaries with `decision: suspected|distinct`. No automatic merge. |
| `POST /api/v1/postings/{id}/duplicates/{candidate_id}/decision` | Body `{"decision":"distinct"}` or `suspected`; anchor posting `If-Match` and idempotency required. A shared pair decision advances both posting versions, so reverse-direction stale edits also receive `412`. |
| `DELETE /api/v1/sources/{id}` | One-way retirement of a Greenhouse source, requiring source `If-Match` and idempotency. Returns the retained disabled source with `removed_at`; cancels/fences pending collection without deleting policy reviews, observations, postings, dispositions or application relationships. Manual sources cannot be retired. |

Posting summaries and details include nullable `disposition`, `source_config_id`, `source_kind`, `external_id` and `last_observed_at`. Unmarked opportunities retain their durable row and any application reference; an absent row also reads as unmarked. Saving does not create an application or imply sending. Source health is `retired` after retirement; retired sources remain listable/filterable but cannot be edited, refreshed or reactivated.

Search uses the stored PostgreSQL `simple` full-text vector and parameterized `websearch_to_tsquery`: words, quoted phrases, `OR` and exclusions are supported; English stemming, fuzzy relevance and semantic ranking are not inferred. Source identity remains exact `(owner, source, external ID)`. Cross-source normalized employer/title/location equality only offers a conservative review candidate; different IDs and locations remain independent. Persisted pair decisions are symmetric, not merge instructions.

Newest-first keysets order by `(created_at, id)`. Purpose-separated HMAC cursors bind the owner, query scope, normalized filters, cutoff and last tuple, and accept retained keyring keys during rotation. Reuse the original submitted filters with a cursor. Tampered, cross-owner, cross-scope or filter-crossed cursors fail explicitly. The cutoff excludes later inserts; edits can change membership between pages, so this is not a cross-request immutable database snapshot. Query latency describes catalog execution, not an invented total count or provider quota.

The UI keeps submitted filters and selected posting in the URL, not browser storage. New filter drafts do not change pagination until submitted. Offset-bearing recency values display their equivalent UTC instant; untouched submitted precision is retained. Read failures and aborted reconciliation retain earlier results with an explicit stale/unavailable warning instead of claiming empty/current results. A successful mutation receipt remains authoritative even if its subsequent list read times out. Failed mutations retain intended actions and idempotency identities. A `412` requires loading a fresh comparison, explicitly choosing its version, then separately retrying; no silent overwrite occurs.

#### Observed job catalog checks — 2026-10-25

Python Ruff/format and strict mypy passed. The current real-PostgreSQL suite passed 356 tests with 124 retained warnings: Starlette's httpx test-client deprecation, Alembic's legacy path separator and pypdf's fixture `add_js` deprecation. Frontend TypeScript, ESLint, 72 tests, production build and the production high-severity dependency audit passed with the pinned toolchain.

Actual authenticated built-application checks exercised Linux/SQL search, saved/dismissed/undo state across reload, submitted saved filtering, retained results and manual buffers during an offline read, narrow 390-pixel reflow and visible keyboard focus, offset/precision-preserving UTC edits, and a real 20-second post-creation reconciliation deadline with retained receipt and stale-catalog warning. Actual proxy/API checks rejected missing auth/CSRF/preconditions, tampered/filter-crossed cursors and reverse-direction stale duplicate decisions; idempotent replay remained identical. The nonempty schema-7→8 upgrade preserved the prior profile revision and posting content hash.

Local AI-assisted review identified and corrected symmetric duplicate CAS, aborted reconciliation visibility, offset display and a named-paragraph accessibility defect. The reverse-direction regression failed in forward, reverse and concurrent order with the old anchor-only guard, then passed with both aggregate versions fenced. Earlier failing receipts remain separate. Final built-browser axe inspection reported no violations (27 passing rules); both empty-textarea contrast incompletes were evaluated from actual computed opaque colors in both themes (12.76:1 light, 12.52:1 dark), and the posting textarea was visually inspected with a successful center hit-test. The loaded-filter summary now has a valid named status role. This is not a screen-reader, WCAG or PDF-UA certification.

The final `bonafides:ol008-final` artifact has OCI index/Docker identity `sha256:58ad26348e4d7c9fbd999d71780147e0e13439d616dd3ad31c80a253c4b4f115`, arm64 manifest `sha256:334eb86caa1d3f733fa7426c0ef34cd80a9018daf68235b811cb8ada65f6bc88` and config `sha256:170f4d9cbd7a9d023ee8f247d67bccfdffcf698b2052b00faebf175569adf6ff`. Its 24 installed Python source files and 14 migration sources are byte-identical to the backend-tested candidate; frontend checks and the corrected UI were exercised again. Final managed-Chromium transport capture observed successful catalog/detail requests, exact inert malicious posting text, no injected image/script/unsafe link nodes and zero canary or off-origin requests. This browser scope does not substitute for worker/container egress proof or real-model qualification.

Exact-artifact security collection passed the configured HIGH/CRITICAL gate and found no image secrets; the all-severity scan retained five MEDIUM and one LOW finding in base-image bundled pip 25.0.1 and is **not** a vulnerability-free result. Source Trivy secrets and header/provenance policy checks passed. Gitleaks returned two generic-key detections at `tests/test_identity.py:467,480`; manual source inspection confirmed literal synthetic idempotency fixtures, not credentials. No findings or scanner policies were suppressed. Current inventory collected 2,014 components with zero collection errors and 1,186 unresolved review blockers; the image SBOM contains 653 components, with separate hashes for 322 native binaries, 22 fonts and 84 dictionaries. The configured release-rights evaluation remains blocked (22,568 findings), not legal clearance. Historical `compliance/locked-components.json` remains historical. Exact commands, raw findings, scope exclusions, DB timestamps and artifact hashes are retained under `.local/m1-autonomous-20261025/ol008-security-*`.

The final-image `tools.catalog_probe` v2 run exercised actual API queries and production SQL `EXPLAIN (ANALYZE, BUFFERS)` at 1k, 10k and 100k retained postings. Declared host: Apple M1 Pro, 10 cores/32 GiB; Docker reported 8 vCPUs and 20,940,374,016 bytes RAM. The fixed synthetic corpus has one owner/source, 100 repeating employer labels plus the seed, London/remote locations, open/closed/unknown statuses, approximately 10% saved rows, an every-101st-row search term and one unique seed conjunction. Five query patterns cover unfiltered pagination, the sparse term, Linux/SQL with location/status, saved disposition and the single-result conjunction. Each cell below includes all 120 scheduled full-response HTTP attempts (24 per query), with zero failures; five warmups per query precede measurement. Percentiles use nearest rank and were independently recomputed from all 1,080 raw attempts.

| Retained postings | Scheduled requests/s | p50 ms | p95 ms | p99 ms |
|---:|---:|---:|---:|---:|
| 1,000 | 1 | 14.35 | 26.35 | 34.74 |
| 1,000 | 5 | 13.52 | 22.56 | 32.77 |
| 1,000 | 20 | 12.37 | 28.21 | 49.18 |
| 10,000 | 1 | 15.51 | 29.54 | 43.34 |
| 10,000 | 5 | 15.04 | 28.03 | 64.29 |
| 10,000 | 20 | 12.20 | 23.29 | 42.32 |
| 100,000 | 1 | 17.18 | 32.02 | 37.32 |
| 100,000 | 5 | 14.94 | 27.71 | 38.18 |
| 100,000 | 20 | 12.74 | 36.65 | 58.73 |

All five 100k plans used indexes; the single-result conjunction used `job_postings_fts_idx`, while the sparse term validly used the catalog-order index. The first protocol incorrectly required GIN for that latter query; its failed assertion and partial measurements are retained separately. V2 preserved the corpus and original four queries, added the existing seed conjunction as a GIN positive control and reran every cell without splicing old results. The earlier Docker default-address-pool startup failure is also retained; only owned bridges were freed, and explicit verified-unused namespace subnets preserved internal-network flags. Maximum scheduling lag was 55.96 ms. This is a warm-cache, read-only bounded measurement, not an exclusive-host guarantee, mixed-write stress, cold-cache SLO or public beta soak. Commands/plans/raw requests are in `.local/bonafides-proof-catalog-20261025-c/`; the arithmetic audit is in the session receipts.

All 20 current architecture proof+catalog runtime checks passed against that final image in a fresh namespace, including actual worker crash/reclaim/cancel/late-write fences, bootstrap/auth/session controls, renderer containment and nonempty matched dump/blob recovery. Independent original/restored counts matched one profile, three profile revisions, one document, thirteen workflows, two sources, one policy review, two postings/observations, one saved opportunity and one duplicate decision. Restored APIs matched both posting details, the duplicate page, retired source and observation history; actual referenced PDF bytes/hashes matched. Original sessions were revoked, restored worker stayed stopped and an actual outbound API connection was refused. Receipts are `.local/m1-autonomous-20261025/ol008-recovery-102958/`. The attributable second-source row was directly materialized as a synthetic recovery fixture, not collected from a real board. This is not encrypted backup and recovery encrypted-backup or full private alpha recovery qualification. Disposable containers were stopped and volumes/keys/receipts retained. No observation here supplies real-board consent, real-model qualification, human acceptance or complete private alpha.

### Reviewed requirements and suitability contract

All routes require the sole authenticated owner. Mutations additionally require the existing exact-Origin/CSRF protections, quoted posting `If-Match` version and `Idempotency-Key`. Missing preconditions return `428`; stale versions return `412` without discarding a client's recoverable review buffer. Unknown or foreign aggregate IDs do not expose another owner's data.

| Route | Contract |
|---|---|
| `GET /api/v1/postings/{id}/requirements` | Posting `version`, normalized `source_text`/`source_sha256`, nullable `current_revision` and `latest_assessment`, and explicit `model_route` status/reason/identity. Returns an ETag for the posting aggregate. |
| `GET /api/v1/postings/{id}/requirements/history` | At most 100 immutable requirement revisions, newest first; historical text is never rewritten by a later source or profile change. |
| `PUT /api/v1/postings/{id}/requirements` | `{confirmed: true, requirements: [...]}`. Each unique `req-N` row contains `text`, `importance`, exact `span: {start, end, quote}` and optional owner-reviewed `hard_constraint`. Returns the updated requirements view/version. |
| `PUT /api/v1/postings/{id}/coverage` | `{profile_revision_id, requirements_revision_id, confirmed: true, assessments: [...]}`. Exactly one assessment per reviewed requirement, with coverage label, explicit claim/evidence revision IDs and explanation. Returns the updated requirements view/version. |
| `POST /api/v1/postings/{id}/extract` | Empty JSON object; a qualified authorized route is required. Returns `202` with `workflow_id`/`posting_id` and a workflow Location, not an adopted requirement revision. |
| `POST /api/v1/postings/{id}/match` | Exact `profile_revision_id` and `requirements_revision_id`; the same route and durable-proposal boundary applies. |

Source spans use half-open Unicode scalar offsets in LF-normalized NFC text, not UTF-16 indices or raw HTML positions. A span must reproduce its quoted text exactly. Review explicitly confirms the requirement set; model output cannot set legal eligibility or silently adopt owner constraints. Enqueueing a model proposal increments the posting version, so clients must reconcile the authoritative requirements view before subsequent writes.

Coverage labels are `supported`, `partial`, `not_evidenced` and `conflicting`. Supported/partial rows require selected, live, connected claim/evidence revisions from the exact current profile snapshot. Citation inspection exposes the pinned reviewed content, not merely opaque IDs. Conservative technology, number and explanation-novelty checks reject unsupported assertions; these deterministic checks are not proof of semantic entailment or a substitute for human factual review. Saving an assessment never adds a skill or changes profile facts.

Hard constraints are evaluated independently of semantic coverage as `met`, `not_met` or `unknown`. Explicit owner confirmation, comparable units and relevant jurisdiction are required; country/location is not evidence of work authorization. Salary comparisons require matching currency and period. A real unmet restriction remains unmet regardless of Linux/SQL coverage. Missing facts and contradictory criteria remain unknown, not silently eligible. A nonempty reviewed requirement set with no hard constraints returns the explicit `no_reviewed_constraints` unknown sentinel. An empty reviewed requirement set makes coverage unavailable (`409`); it cannot publish a zero-of-zero suitability assessment. The response reports independent hard-constraint results and coverage counts, never an AI percentage or a zero score for an unavailable model.

The assessment read projection also exposes nullable integer `fit_score`, derived only from its immutable `evidence_coverage` rows: `(100 * supported + 50 * partial) // total`, or `null` when total is zero. Requirements are equally weighted regardless of importance; conflicting and not-evidenced rows contribute zero. Counts and saved row explanations/citations are the reasons, not independent verification. This deterministic evidence score is neither a model judgment nor a hiring probability and never overrides `hard_eligibility`. It has no mutable cache, model call, migration or new portability payload. Current-profile changes, proposal loads, citation reloads and unsaved buffers cannot alter the pinned rows or their score; only explicit coverage save creates a new assessment, while existing freshness rules label old results historical.

Assessment provenance pins profile/requirements, posting content, model/prompt/template policy and settings. A changed pin marks the snapshot stale without rewriting its historical words. Save/dismiss/archive state alone is not a source-content change. Requirements and assessments remain manually reviewable with the route disabled. Absent, invalid, failed or unqualified routes return `503 model_route_unavailable` before inference; refusal, malformed/truncated output and transport failure cannot publish a fabricated assessment.

Extraction/matching use the existing durable queue and publish proposals only. Owner adoption requires another explicit confirmed review. Publication rechecks cancellation, lease/fence, maintenance, current source/profile/requirements and route/policy pins. A durable inference-attempt allowance and singleton reservation survive reclaim; stopping a client does not establish that external runtime computation stopped. No posting instruction can authorize a tool, protected-attribute inference, automatic rejection, application submission or a hosted fallback.

### Document workspace contract

The Documents workspace separates the deterministic profile-only base résumé from application-specific model work. Base composition requires reviewed, usable profile/evidence facts and a fixed built-in English template, not a posting, application, provider account or configured model. It copies accepted factual and structured profile text without translation or inference. Empty usable content is an actionable error, not an empty successful résumé. Base review, editing, immutable history/restoration and PDF export remain available without AI.

Deterministic base composition records unsupported legacy literals in `provenance_snapshot.omitted_claims`, each with `claim_revision_id`, exact `claim_text` and `code: "literal_claim_not_grounded"`, while retaining supported entries. The **Entries omitted from this saved revision** disclosure names them on the saved and historical document surfaces. If no usable facts remain, `409 profile_claim_not_supported` names the omitted statements and leaves the existing document unchanged. Omissions do not bypass current-profile, evidence-currentness, archive or withdrawal checks. Tailored generation and section regeneration remain fail-closed. The base workflow pins and rechecks its omission list before publication; manual save and historical restore retain the originating revision's list rather than recalculating it from a newer profile. Revision digests bind the field when present; revisions saved before the field existed keep their original digest input and do not acquire retroactive omissions.

A queued base task predating `omitted_claims` remains executable only when recomputation yields no omissions and all other frozen inputs match. Missing metadata never authorizes a newly omitted entry; a nonempty rebuilt omission list still fails with `stale_document_context`. Present omission metadata must continue to match exactly.

**Observed literal-grounding verification — 2026-11-08:** a locally built arm64 working-tree image on disposable project `bonafides-proof-literal-1108` refused **Save entry revision** for `SQL` supported only by `PostgreSQL`, displayed the exact entry in the error and then saved `PostgreSQL`. A deliberately seeded immutable legacy `SQL` revision showed **Needs attention**; the browser-created base résumé succeeded with `PostgreSQL` and persistently named `SQL` under **Entries omitted from this saved revision**. The real sealed plaintext-import parser reached review, rejected an edited `SQL` decision by name without changing the profile, and successfully merged the supported `PostgreSQL reporting` decision. Editing the original source to include a separate `SQL` phrase did not repin or rewrite the legacy entry: the old-pin save still failed, a stale-source rebuild returned `profile_evidence_unavailable`, and an explicit new-pin save created entry revision 2. The historical legacy revision and saved document/omission revision remained unchanged. These synthetic checks are development evidence, not the pending timed macOS installation walkthrough or release approval.

**Observed review-regression verification — 2026-11-08:** disposable project `bonafides-proof-literal-review-1108` reproduced both failures on the earlier working-tree image: an unedited experience import with an excluded contact line returned `literal_claim_not_grounded`, and a real queued base task seeded with the older input shape failed with `stale_document_context`. After recreating only that owned project's API/worker on the repaired local arm64 image, the same sealed import and an unchanged reimport succeeded without inventing or rewriting statements; the valid older-shape task saved its exact supported content. An older-shape task requiring a real omission still failed, preserving the existing document revision. Browser verification again showed named `SQL` save refusal, legacy attention and a successful rebuild naming `SQL` while retaining all three supported statements and their frozen printable context. The project and owned volumes were removed.

The final aggregate-preserving candidate (`literal-grounding-reviewed-working-tree`) also completed a real sealed regrouped-skill import on `bonafides-proof-literal-final-1108`: selected source fragments remained preserved while the exact supported `Systems design` statement was saved with no grounding issue. This keeps custom grouping/splitting compatible without accepting statements absent from the complete source. That project and its owned volumes were removed.

Optional profile `contact` fields are `email`, `phone`, `location` and `postal_address`; `display_name` remains the owner name. These are printable owner fields, not professional evidence. Ordinary profile saving, history and explicit restoration preserve them. Each production document freezes its selected owner name/contact and template. A letter additionally freezes the correspondence date, posting organization/title and recipient label. Later profile/contact edits mark drafts stale but do not silently rewrite saved words, old frames or downloaded PDF bytes.

Selecting an older profile snapshot deliberately preserves its contact/order choices, not withdrawn or superseded professional facts. New composition accepts that historical selection only while its claim/evidence revisions and structured factual payload remain active/current and eligible in the current owner profile. The workflow separately pins the current profile pointer/version for late-output fencing. Historical document restoration never silently substitutes newer profile data; current source-eligibility checks still govern new review/export.

Remembered document defaults are owner-local selections for future workspace operations, separate from the current operation and every saved document. `GET /document-defaults` returns the current workspace `version`, `template_version`, `tone`, default document `language`, `base_resume_language` (each `en`, `de`, `fr` or `es`) and fixed retention disclosures. `PATCH /document-defaults` accepts only nonempty validated partial `template_version`/`tone`/`language`/`base_resume_language` changes under the ordinary Origin/CSRF, workspace `If-Match` and idempotency controls. The default language only seeds applications without tailored documents; it never changes an existing application's language. It preserves unrelated settings, factual/profile/document revisions, PDFs and integration permissions. Corrupted stored defaults fail explicitly; they are not silently replaced. Reload a conflicting saved version, compare retained choices and explicitly save again.

The admitted immutable presentations are Evidence and Compact in A4 and Letter, using `bonafides-evidence-v1`, `bonafides-compact-v1`, `bonafides-evidence-letter-v1` and `bonafides-compact-letter-v1`. Existing A4 template bytes and saved revision pins are unchanged. Defaults initialize future workspace choices; an explicit action applies the last loaded defaults to the current operation. Existing saved words, frames and artifacts are never restyled by a preference change.

Saved document revisions and committed section proposals have no automatic expiry or arbitrary fifty-version cap. They remain until explicit, confirmed erasure of the applicable application or workspace; archive/rebuild/default changes are not erasure. The history API retains bounded pagination, not bounded retention. Temporary terminal task inputs instead become eligible after 24 hours and follow the lifecycle sweep; portable local copies have their independently displayed 24-hour download expiry and wait for the lifecycle controller for physical removal. Downloaded files, encrypted backups and external copies remain outside those live-data deletion boundaries.

All document routes below are under `/api/v1`, require owner authentication and return private no-store data. Mutations require the existing exact-Origin/CSRF controls, payload-bound `Idempotency-Key` and quoted aggregate `If-Match`; base generation uses the profile version, pair generation the application version, and document save/review/restore/render the document version. A lost-response replay reuses its original command rather than creating another revision or inference.

| Route | Contract |
| --- | --- |
| `GET /document-templates` | Fixed built-in choices with `version`, `label`, `language` and `paper`. No user HTML/CSS, executable templates, translation or DOCX. |
| `GET /document-defaults` | Owner-local remembered presentation/tone, workspace version and fixed retention/language policy; reading unset defaults does not mutate the owner. |
| `PATCH /document-defaults` | Validated nonempty partial `{template_version?,tone?,language?,base_resume_language?}` with workspace-version concurrency and exact replay; unrelated preferences, saved revisions and permissions remain unchanged. |
| `GET /profile/base-resume` | Current single owner base résumé; `404 base_resume_not_found` before one exists. |
| `POST /profile/base-resume` | `{profile_revision_id,template_version}` queues deterministic durable composition and returns `202 Workflow`; success retains `{document_id,revision_id}`. Rebuilding appends to the same base identity and must not overwrite an intervening manual revision. |
| `GET /applications/{id}/documents` | Application version, independently durable résumé/letter records, reviewed-requirements pin and explicit generation-route status/reason/identity. Archived pursuits remain readable but cannot start generation. |
| `GET /applications/{id}/generation-context` | Query `profile_revision_id`, `template_version`, `tone=professional\|concise\|friendly`, `language=en\|de\|fr\|es`. An application with tailored documents keeps their language: another value returns `409 application_document_language_mismatch`; an unknown value returns `422 unsupported_document_language`. Returns immutable selection pins, trusted printable frame, exact minimized `model_projection`, separate owner-only `withheld_evidence` explanations from current record classification, context hash and route status. Explanations name source/reasons/still-sent claims but are never part of the transmitted projection. Read-only; no inference or provider metadata connection. Reviewed nonstale requirements are required. |
| `POST /applications/{id}/generation` | `{profile_revision_id,requirements_revision_id,template_version,tone,language,context_sha256}`. Rechecks the exact preview hash and freezes server-authored inputs. Disabled/unqualified routes fail visibly; they do not queue pretend output. |
| `GET /documents/{id}` | Current saved record, scope/kind/application identity, revision/provenance/issues, exact review, staleness and actual revision-bound artifacts. |
| `GET /documents/{id}/revisions` | Bounded immutable revision-number keyset, `limit=20`, optional `before`; returns `items,next_cursor`. |
| `GET /documents/{id}/revisions/{revision_id}` | Read-only historical revision; viewing it does not restore or make it editable. |
| `PUT /documents/{id}` | `{base_revision_id,body,reason}` appends a manual revision. Structurally valid unsupported factual text stays visible and editable but blocked. A changed review is invalidated; profile facts are not mutated. |
| `POST /documents/{id}/restore` | `{revision_id,reason}` appends a new revision with the selected historical words, frame and context; preserves displaced history and requires fresh review. |
| `POST /documents/{id}/review` | Exact `revision_id`, `decision:"accepted"`, `content_sha256` and, for production protocol, explicit `reviewed_block_keys`. Missing/foreign/duplicate factual-block review cannot silently approve the document. Unsupported content has no review override. Historical architecture proof reviews retain their original exact-fact protocol. |
| `POST /documents/{id}/renders` | Required `{revision_id,content_sha256,format:"pdf"}` queues the existing isolated PDF renderer only for the exact saved, supported, reviewed revision. A mismatched digest returns `409 document_content_changed`; the old revision-only body is invalid. The resulting `{document_id,artifact_id}` enables authenticated inert `GET /artifacts/{id}`. Tracking state does not change and nothing is sent. |

Tailored generation uses the explicit built-in bounded local-provider adapter, not the synthetic benchmark composer. It pins profile/evidence/posting/reviewed requirements, target document versions, template, language/tone, context/privacy version and route/runtime/model identity before work. The initial résumé and cover letter publish atomically: malformed, refused, truncated, one-half, cancelled, stale or failed output cannot replace either member. A shape-valid unsupported candidate is visibly blocked, not silently repaired or presented as approved. Existing suitability qualification does not qualify document generation; adapter/projection changes invalidate incompatible receipts. No provider fallback, automatic model download or implicit hosted consent is allowed.

The provider sees only the previewed minimized professional projection, not dedicated owner identity/contact, tracking notes/contacts/interviews/attachments, credentials, internal workflow/owner identifiers or route/budget configuration. Evidence whose record's current classification is confidential or employer-owned enters every model context (document generation, section regeneration and requirement matching) as `{id, withheld: true}`: the claim citing it is still sent with its text and evidence reference, and the local checker still reads the full evidence. Record classification is the single authority, not the linked or current revision's historical metadata. Posting extraction sends only the posting. Projection `ol-professional-wire-v4` introduced the withheld item, so routes qualified for earlier projections need requalification. Professional free text can itself contain personal information; exclusion of dedicated fields is not general PII removal. Model usage/cost are actual when supplied and otherwise unknown, never fabricated zero. The existing durable cumulative two-inference-attempt cap, singleton reservation, strict bounded transport and pre/post runtime/model identity checks also apply to this stage.

Reclassification takes effect immediately for already-cited evidence without a new evidence revision, content edit or re-pin, including when an older profile revision is restored. Model projection/context hashes include the classification outcome; a transmit-time rebuild refuses a context queued before reclassification. Generation still requires each pinned evidence revision to be the record's exact current revision. Editing source content without re-pinning remains unavailable and generation refuses it with `profile_evidence_unavailable`.

Every evidence-carrying model send (document generation, section regeneration and requirement matching) acquires one shared PostgreSQL advisory lock for its owner before the final context rebuild and retains it through provider metadata requests and the entire bounded HTTP exchange, including failure. Concurrent sends may share that owner's lock. The dedicated lock session holds no owner/profile row locks or open transaction during HTTP; validation commits on a separate connection, preserving lease heartbeats, cancellation fencing, statement timeouts and the pinned model connection. Posting extraction carries no evidence and does not acquire this lock.

Every transaction that can change the owner's evidence or claim/evidence links takes the same advisory lock exclusively, with try semantics, as its first statement before command, owner or profile locks. While any send for that owner is active, evidence creation, classification, content edits/new revisions, archive, claim/link changes, ordinary profile saves (`PUT /profile`, including headline- or contact-only edits), profile restore and import merge are refused immediately with `409 evidence_in_model_use`; no evidence, classification history or profile changes commit. Retry after the send finishes. Other owners' writes are unaffected. Writers never wait for the send lock while holding row locks, so restore and send validation cannot form a lock-order cycle. A change committed before the send acquires its shared lock is seen by the final rebuild, which refuses stale queued context before any endpoint request bytes leave. Session release in `finally` (or connection loss) releases the send lock; exclusive writer locks end with their transaction.

The `409` above is the API contract, including import-merge approval. An already-approved import's merge worker instead retains its existing claim and retries only send-lock contention with bounded backoff, renewing the same lease between tries. Each failed try rolls back before any wait or heartbeat; no owner/profile row locks are retained. Waiting does not consume another attempt or discard the approved review, and cancellation, lease loss and the original workflow deadline still stop execution through the existing fences.

Portable workspace import and erasure use the existing installation maintenance fence instead: live replacement/deletion requires quiescence with no registered application/worker activities or provider executions, and maintenance closes new execution admission. They cannot overlap a model call and need no additional owner lock. Portable validation writes only disposable temporary tables and rolls its savepoint back. Pre-baseline data rewriters are retired, and old databases are refused before migration; workspace import preserves saved claim revisions without those rewrites.

The source editor has separate content and classification saves. Provenance displays on active sources, linked evidence, historical/comparison sources, Suitability citation surfaces and the claim source picker combine immutable revision source type/origin with current record classification. The classification control and generation/section previews explain immediate withholding without an entry re-save or re-pin; historical content previews do not imply historical privacy is restored.

Pair and selected-section confirmations display the actual route endpoint/model, included and excluded input categories, terminal-input eligibility/sweep policy and independently retained copies before processing. Local inference is not a blanket no-network guarantee. Disabled routes permit inspecting the projection, not inference; unavailable hosted import, mail and other integrations are not implied by this disclosure.

A generated pair uses the claim-structured output schema (`schema_version: "2"`, prompt `ol-generate-documents-v7`). The model chooses claims, their order and emphasis, and permitted prefixes, but every statement is a block: a factual block cites exactly one `claim_id` from the pinned projection, and any other block is connective text. The deterministic checker (`statement_check.check_statements`, provenance `checker_version: claim-evidence-v6`) first requires that the cited claim's pinned text is contained, under decision (a), in one of its own linked evidence revisions, including evidence withheld from model context. The statement must then equal its exact pinned printable text or have one of the prefix shapes below (decision (f)). Nothing can be borrowed from elsewhere in the evidence, the posting or another claim. Normalization uses NFKC, casefolding, collapsed whitespace and quote/dash mapping, with whole-phrase boundaries; arbitrary substrings (`SQL` inside `PostgreSQL`), aliases and semantic matches are not supported. Connective text must exactly match a declared template whose only slots are the posting title and organization; anything else counts as an unsupported fact. Every blocker names `{path, code, statement}`: text absent from the claim is `statement_not_in_claim`, text contained but incorrectly shaped is `statement_cut_inside_claim`, and an ungrounded claim is `statement_not_in_claim_evidence`. The existing citation, connective, heading, control and placeholder blockers remain. A claim outside the profile is a blocker, not a task failure. The Documents workspace names each blocked statement with a plain reason and shows its linked claim. The same checker covers generated pairs, applied section proposals, manual edits, base résumés and stored revisions rechecked on read. A base résumé declares no connective text and prints each claim's pinned `printable_text`: claim text followed by its own reviewed role, organization, dates and proficiency lines. Exact printable text passes only if the claim is grounded; altered, added, dropped or reordered lines do not gain that exception. Rebuilding a base résumé leaves substring-only literal claims out with a saved, named omission list; when no usable entries remain, `409 profile_claim_not_supported` names them and no new revision is saved. Existing unsupported document revisions show named blockers and refuse review/render with `409 unsupported_claims`. Benchmark whole-document publication refuses unsupported statements before saving and returns named statements/codes to direct callers, but the worker records only the error code.

A cut must be a normalized whole-phrase prefix of the claim text or a prefix immediately after its leading verb phrase. It may end only at the end of the claim text; immediately before `,`, `;`, `:` or `(`; before a full stop followed by whitespace; before a spaced hyphen, en dash or em dash (normalized to `-`); or immediately before a whole boundary word: `for`, `by`, `to`, `on`, `with`, `in`, `across`, `from`, `through`, `during`, `at`, `that` (case-insensitive). Numeric, currency and hyphen protections still apply. No endpoint kind may separate a prefix ending in a number/currency figure from another number: `Cut costs by 10 to 15%`, `Cut costs by 10 – 15%`, `Cut costs by 10 (15%)`, `Cut costs by 10, 15% overall` and `Cut costs by 10. 15% overall` cannot become `Cut costs by 10`. `Supported 10 to 20 clients` → `Supported 10` also blocks; `Supported 10 clients to ...` is unaffected. Cuts inside `team's`, `teams'`, `QA/release`, `Node.js`, `migration planning`, `$2 million`, `2 per 1000 requests` or `migration jointly` block as `statement_cut_inside_claim`. Exact claim text always passes the shape rule. Some trailing-qualifier omissions remain mechanically accepted at these endpoints, including the pilot-region omission documented by a checker unit test. This is a checker limitation, not semantic support or prompt permission to omit qualifiers.

Structured claims use the renderer's actual wording for the pinned `claim_verb`, only if that wording starts the pinned text. Literal claims use only a leading ownership-vocabulary phrase, longest first, whole words and excluding hyphen-joined words; otherwise only claim-text prefixes are available. Dropping the verb is unavailable if the remainder begins with another vocabulary verb, optionally after `and`, `&` or `,`. Thus `Co-led the billing migration` → `Led the billing migration` and `Was part of the team that led the billing migration` → `Led the billing migration` are `statement_cut_inside_claim`. A multi-verb prefix such as `Designed and implemented a self-service onboarding flow` from that claim followed by `for merchants` passes; `Designed and implemented` alone does not. The guard is strict even for adjective-like wording: `Wrote automated tests for the API` → `automated tests for the API` is blocked because `automated` is vocabulary, while `Wrote automated tests` passes. There are no lexical exceptions. The former verb-rank rule and multi-verb whole-only rule are removed; exact claim texts and endpoint-valid prefixes of multi-verb claims pass. Facts pinned without `claim_verb` use the literal leading-phrase rule.

Nothing matches synonyms or meaning. Claim or evidence edits after linking keep the existing stale/withdrawn refusals, reclassifying evidence does not change results, owner manual block edits go through the same rules, and stored revisions are rechecked on read and fail closed under `claim-evidence-v6`. Review cannot waive these blockers. Generation and section prompts (`ol-generate-documents-v7`, `ol-regenerate-section-v7`) say to use the claim text, an endpoint-valid prefix of it, or an endpoint-valid prefix after its leading verb, with the same remainder guard; never use wording from elsewhere in the evidence. Both prompts instruct the model to KEEP any qualifier limiting scope, period, share, rate or co-ownership.

A schema mismatch (unparseable model JSON, wrong schema version or a pair or section that fails validation) gets exactly one corrective request: the same pinned projection plus a code-only error summary (locations and error types, no owner data), sent under the same owner send lock, so evidence writers stay refused for the whole generation. A second mismatch fails the task permanently with `model_output_invalid_after_correction` and blocks that stage for the route. Neither failure creates documents, a section proposal or application changes. The corrective request is its own model run and does not consume the ordinary two network attempts; a durable marker on the failed run limits it to one per generation, even across worker retries.

During live pair generation or section regeneration, a complete, identity-matched Ollama response with `done: true` and `done_reason: "length"` fails only its task with non-retryable `model_output_limit`: no corrective request, publication or `local_model_route_blocks` write. The stage stays qualified unless independently blocked, and a newly confirmed task can use the same route after the normal singleton reservation permits it. Incomplete transport, an unfinished envelope, a wrong model or another non-stop completion still follows the existing failure path; `model_incomplete` remains a blocking error. Qualification and posting stages retain their existing classification and policy. Existing live blocks and historical failure classifications are not rewritten.

Section validation checks the replacement spliced into the frozen complete document before marking a response valid. Aggregate block/character bounds and duplicate stored block keys therefore receive the same one corrective request as a section-schema mismatch.

The application documents response (`GET /applications/{id}/documents`) reports `claim_json_rates` for the configured route, per stage (`generate_documents`, `regenerate_section`): finished generations valid on the first response, valid after the one correction, invalid after it, and `output_limited`. `failed_before_check` counts other failures before evaluation, such as transport or interruption, and is excluded. `rate_percent` = valid / (valid + invalid + output_limited), rounded; one output-limited task followed by one valid task is 50%. Counts come from each generation's latest model run (`succeeded`, or the `output_valid` marker when a valid response's publication later failed) and the corrective marker; runs recorded before the `output_valid` marker existed count a valid response whose publication failed under `failed_before_check`. Qualification receipt counters and policy are unchanged. Live counts are not part of any frozen context digest. The Documents workspace shows them beside the generation route.

Route matching uses the identity retained in model-run parameters, so terminal workflow-input retention does not erase historical counts. The document screen refreshes these counts after successful section tasks and failed generation tasks as well as successful pair generation.

Edits after linking: a claim or evidence edit, reclassification, archive or profile restore while a generation is queued or between model response and publish fails the task (`stale_document_context`, `profile_fact_withdrawn` or `profile_evidence_unavailable`) without drafts. After publish, a claim or evidence edit, archive, or a restore that drops a pinned revision refuses review and PDF render with `409 document_source_withdrawn`; restoring exactly the pinned revisions makes the document exportable again. Reclassification after publish changes neither eligibility nor the check result: classification governs model context only.

Professional assertions include titles, headings and text labelled as greeting or future intent; citation existence alone is not support. Literal containment establishes accepted wording, not arbitrary paraphrase meaning or credentials. Unestablished wording must be removed/reworded or supported by a genuinely accepted profile claim/evidence revision. A checkbox or review annotation cannot waive unsupported text. Readable frozen claim/evidence/status/provenance and per-block blockers distinguish supported evidence from owner assertions; neither is independent human factual qualification.

The editor saves complete immutable revisions, preserves unedited block identities and retains local in-memory buffers on offline/`412` failures. Compare server text, explicitly rebase/reconfirm, then save; no automatic overwrite retry or private-document browser storage. Historical preview is read-only until explicit restore. Pending/dirty document work protects selection changes and sign-out. Base mode does not require or display letter/application/AI-regeneration controls. Exact saved-revision export never triggers inference.

#### Observed output-limit resilience checkpoint — 2026-11-08

The locally built Linux arm64 resilience working-tree image (`0.1.0`, not a release) ran a fresh installed production API and worker in disposable project `bonafides-proof-resilience-1108` on port 18416. The real browser used only synthetic demo data and the deterministic stub's fixture-only route receipts; this does not qualify real model weights or replace the owner's timed installation walkthrough.

For both pair generation and section regeneration, an output-limited response made one inference POST, failed only its task, published nothing and left zero stage blocks. The next explicitly confirmed task succeeded on the same route, retaining the normal 90-second reservation rather than bypassing it. **Valid claim JSON rate for this route** displayed 50% separately for **Pair generation** and **Section regeneration**. Section success saved one proposal, not an automatic document edit.

Negative controls then returned malformed output twice per stage: exactly one corrective POST, followed by `model_output_invalid_after_correction` and a block on that stage. The section-only block left pair generation qualified. Saved document revisions and the existing section proposal remained unchanged; after both negative controls each rate showed 33% (one valid, one output-limited, one invalid-after-correction). Eight inference POSTs were observed in total. The browser tab and both disposable proof/test-database projects were removed with their volumes.

#### Observed document generation local checkpoint — 2026-10-25

##### Current post-review R1 evidence

Document generation remains **implemented / live-unqualified**, not private alpha complete. The current API/worker/parser/renderer all run `bonafides:ol011-reviewed-r1`: index/local Docker ID `sha256:349dda1fba468593c8a1705d038ec3c7ab8dc8f30d8856f86912f7b3b4c7e703`, arm64 manifest `sha256:14998fe98ffb0b41881e981cddee91976c0ad7cc9359c7d5cc50cb3e81b0208e`, config `sha256:d9c115329ddbbd2fa7bcca32545af02b86afe7cdb18a6d770b1204238777e876`. Served assets are `index-C9tuyQIc.js` / `index-CnCs7lDu.css`. SQL/blobs were retained, schema remains 11, and no post-review migration ran. The nonempty 10→11 preservation proof below remains pre-review evidence.

Independent general-purpose local backend and UI reviews identified two real defects. Configured specialist attempts failed before review because of organization model policy; they are not successful reviews. The backend owner-row SHARE→UPDATE publication deadlock was fixed by taking owner `FOR UPDATE` in the existing installation/domain lock order, without changing signatures or holding HTTP transactions across work. A deterministic real-PostgreSQL regression failed before with actual `40P01` and passed after. Task monitoring now retains the initiating selection epoch across result-read failure/reconnection. The new clean selection regression failed before; clean and dirty selection regressions pass after. Retained reviews/artifacts are AI-assisted local evidence, not human factual or rights approval.

| R1 gate | Observed result |
| --- | --- |
| Backend | Ruff check/format-check/strict mypy passed; 82 formatted Python files. Fresh R3 real-PostgreSQL: **597 passed, 265 retained warnings, 83 subtests passed, 298.09 seconds** (wall 299.676), current-image parser. |
| Frontend | TypeScript/ESLint/**141 tests across eight files** (9.10 seconds; wall 9.604)/production build/high-severity production audit passed. Initial unsupported test-only `exact` option error retained and fixed without product change. |
| Fresh production SYN-BASE | **21 passed**; postings/applications/model_runs/inference_post_attempts/used_reservations all zero before and after. The untouched physical singleton reservation row exists. Actual worker/composer/evidence/review/manual unsupported blockers/history/append restore/PDF/contact pin/staleness, supported Latin Unicode and stable factual order exercised. |
| Fresh generic architecture proof/catalog | **20 passed**, including two live workers/distinct claims/grounded publication, actual crash/reclaim/cancel/stale fences, auth/throttle and matched nonempty isolated PostgreSQL/blob recovery; wall 505.77 seconds, final receipt elapsed 502.272. Not encrypted backup and recovery encrypted/full tracking-core-loop recovery. |
| Fresh actual-worker synthetic core | **17 grouped checks / 13 local synthetic HTTP POSTs**, 178.74479137500748 seconds (wall 181.01), passed through the bounded protocol client, worker, PostgreSQL and renderer; no model weights/inference. |

R1 receipts are under `.local/m1-autonomous-20261025/ol011-r1-*`, notably `ol011-r1-recovery-162658/production-base-checks.json` and `ol011-r1-core-162658/receipt.json`. The fresh synthetic run covers atomic pair/shared provenance and two reviewed real PDFs; visible unsupported pair with review/export blocked; delayed manual-save/cancel fences; exactly two cumulative outage POSTs; missing half/refusal/truncation/identity drift/invalid UTF-8/duplicate-key quarantine without partial or late replacement. Every projection equalled preview and excluded private canaries. Successful fictional usage was 100 input/20 output; failed usage was unknown/null, not zero. Base succeeded after synthetic-server shutdown without additional attempts. Per-case capability editions are fictional, not cleared route blocks or real-model qualification.

Fresh R1 API/worker header captures lasted 90 seconds each, with one positive SYN control and zero direct off-policy destinations each, encompassing the entire asserted <85-second base lifecycle. Exact allowlists/limits are retained. DNS QNAME/daemon forwarding, boot/unobserved namespaces and real-model routing remain outside scope. The pre-review 900-second capture below was not rerun on R1.

The limited current built-browser smoke used a real base task, browser-local result-read fault, selection of an existing application résumé and automatic monitor recovery after removing the fault. Application/revision/title/selection remained identical after 29 injected read failures and one successful actual result read. The reconnect button disappeared before attempted action: it was **not** clicked in this smoke; unit regressions separately exercise it. Current main and reconnect screenshots were inspected (`ol011-r1-main-document.webp`, `ol011-r1-reconnect.webp`). The broad API/browser/reflow/axe/contrast matrix below remains pre-review, not rerun on R1.

Two actual worker processes were running when independently reviewed résumé and letter PDF tasks were queued; both succeeded on attempt 1 with exact saved-revision artifacts. Publication overlap was not measured; the deterministic transaction regression proves the specific lock race. Synthetic API reviews are not genuine human factual review. Both PDFs are one page, all saved blocks selectable/in order, with no U+FFFD: résumé 7,832 bytes, SHA-256 `a7c162424be677a8147fcc8fb8a6e57911e2a2e3e57befe49eebb940981aa1f7`; letter 7,957 bytes, SHA-256 `54ef3124069941ba945c65c0350cc9402ed8b57148ba4d8451aecf7dc4df64ca`. `ol011-r1-pdf-visual-identity.json` binds reuse of prior raster observations only to identical complete PDF bytes, not a second raster run or deep document editing and export layout/glyph qualification. Main retained historical reviewed/stale revision 5 and its unchanged 6,943-byte PDF hash recorded below. All ten reopened owned synthetic containers, including the extra worker, stopped; keys/volumes/networks retained and browser closed.

R1 exact-image inventory/security collection and independent saved-OCI verification actually reran: **2,014 components, zero collection errors, 1,186 unresolved review blockers**; configured image/source SBOM commands exited 0. Pinned Trivy 0.69.3, immutable scanner image, network-none/offline advisory cache and no suppressions yielded zero HIGH/CRITICAL and image secrets, retaining five MEDIUM/one LOW bundled-pip findings; selected gate exited 0. Rights report exited 1 with **22,568 blockers**: public distribution remains **BLOCKED**. Thirteen compressed/diff-ID layer hashes, 66 copied source/config/migration/emitted-web files, 32 installed application/template files and 428 assets (322 native/84 dictionary/22 font) matched, zero mismatches/private paths under the all-layer predicate; native/font manifests have 79/22 lines. SLSA subject matches the arm64 manifest, not human rights approval.

The preserved original `ol011-r1-security-artifact-binding.json` contains a stale human-readable `bonafides:ol011-reviewed` label inherited from its helper; immutable IDs/layers/source checks actually bind R1. `ol011-r1-security-artifact-binding-reference-correction.json` records the original digest and correct tag. This correction is not another scan or a different image.

The actual **pre-documentation-refresh** source snapshot contained 148 trackable files: source eligibility zero blockers, Trivy secrets zero. Gitleaks deliberately exited 1 with exactly two manually inspected synthetic idempotency literals at `tests/test_identity.py:477,490`; redacted findings, fixture SHA and lines are retained, not suppressed. The completion helper failed on absolute rather than expected relative scanner paths, after the scans completed. `ol011-r1-prereviewdocs-security-source-summary.json` resolves those paths to the exact snapshot/lines and verifies all 148 current-at-snapshot and snapshot hashes without drift; raw failures remain. Five dependency lock/policy inputs exactly match earlier pinned 87 uv/318 pnpm cached-advisory evidence: this is **reuse only**, not a new advisory run. This earlier snapshot does not attest these edited guides. Final source/docs binding, checksum/frozen-artifact attestations, commit identities and isolated-prefix results belong to the ignored checkpoint/receipts, not this Markdown.

The main optional route stays empty/disabled. No actual model/weights/Ollama runtime, real board, hosted/paid call, human factual/AT acceptance, send, push/PR, release or rights approval occurred. Document editing and export to encrypted backup and recovery remain subsequent implementation scope; missing live permissions do not pause independent work. DFR-001 is deferred, not passed or a private-development hold; public distribution is separately blocked.

##### Historical pre-review document generation evidence

Everything in the following pre-review subsections, including references to “current”, “new” or “this image”, describes `bonafides:ol011-reviewed` at that earlier checkpoint, not R1. Its broad API/browser/900-second transport, suite and security receipts are retained without relabelling as post-review runs.

Document generation is **implemented / live-unqualified**, not accepted real-model tailoring or private alpha completion. This checkpoint covers the contract above on macOS Apple Silicon hosting Linux arm64 Docker, not a native macOS backend port. The main optional model route remains empty/disabled. No real model/weights/Ollama runtime, real board, hosted/paid call, human factual review, human assistive-technology acceptance, send or release occurred.

The exercised runtime is `bonafides:ol011-reviewed`: index/local Docker identity `sha256:4c76dd252ed39f68e6ed082b1b2bdf515b35c88c725f642fd81ecd0d6b143812`, arm64 manifest `sha256:259d7e289ce7063d5809060929fe299c2452aad1bfaa82bcb85d48c8ff70e3be`, config `sha256:1b9b947577da04c3aafce0662ddc6aebf1b1fc6dbe8eb79b22f674b74aa26bb2`. Served assets are `index-CRO6Nf11.js` and `index-CnCs7lDu.css`. Earlier image identities remain historical.

| Exercised gate | Observed local result and scope |
| --- | --- |
| Python/backend | Ruff check/format-check and strict mypy passed. Fresh R2 real-PostgreSQL: **596 passed, 264 retained warnings, 318.99 seconds**, with current-image parser integration. Targeted generation: **40 passed, 33 warnings, 38.62 seconds**. |
| Frontend | TypeScript, ESLint, **139 tests across eight files** (9.36 seconds), production build and production high-severity dependency audit passed. |
| Nonempty upgrade | Schema 10→11 preserved all 54 old table counts and complete old-column row fingerprints before restarting writers; ledger rows 1–10 stayed identical with exactly one new row 11 and three additive columns. Two ready referenced blobs matched retained archive bytes. |
| Production SYN-BASE | **21 checks passed** through the actual worker/composer/renderer in a fresh owner namespace with no postings/applications/model runs/provider accounts/inference POST attempts or used model reservations. The untouched physical singleton reservation row still exists. |
| Generic architecture proof/catalog protocol | **20 checks passed** on this image: actual worker crash/reclaim/cancel/stale fencing and matched nonempty PostgreSQL/blob recovery. Not encrypted backup and recovery encrypted/full tracking-core-loop recovery. |

Migration retained applications/events/notes/contacts/appointments/attachments/blobs at 4/15/4/3/6/2/2. Its quiescent matched plaintext dump/blob snapshot is preupgrade safety evidence, not encrypted disaster recovery. Receipts under `.local/m1-autonomous-20261025/` include `ol011-migration-proof.json`, `ol011-full-r2-junit.xml`, `ol011-boundary-fixed-*`, `ol011-recovery-145716/production-base-checks.json` and `ol011-recovery-145716/bonafides-proof-m1-ol011-a/receipt.json`.

Initial targeted base behavior passed, but fixture teardown deletion collided with the new base-draft→profile foreign key; the fixture now deletes owned drafts before profile teardown. The first full suite retained 594 passes/two failures because old invalid caps 4000 output/181 seconds became legal for generation. Only invalid fixture values moved to 6001/301; production caps remain 6000/300. Earlier failed databases/XML/receipts remain retained, not relabelled.

Production SYN-BASE exercised replay, exact review, editing, blocked unsupported text, immutable history/append restore and real PDF; supported Latin text (`Zoë Niño`, `Résumé City`) and stable fact order were checked. Profile contact change marked the old revision stale without changing frozen words/frame/PDF. Evidence template ran there and Compact in the main browser. Original/restore owned regression containers were stopped; keys/named volumes/networks retained.

`ol011-api-proof-complete.json` records **11 grouped actual HTTP checks**, not eleven requests: fresh Compact base/idempotent replay, minimized application context, wrong hash `409`, disabled tailoring `503`, eight unauthenticated private reads/PDF `401`, fourteen CSRF/wrong-Origin `403` probes over seven mutations, and separately seven mutations with valid anonymous challenge CSRF still `401`. Four foreign/missing resources returned `404`; rejected probes preserved profile/document exactly. This is single-owner boundary proof, not multi-tenant certification.

`ol011-browser-proof.json` records **16 grouped actual built-UI checks**: readable source facts/evidence, exact factual-block review, unreviewed render refusal, dirty selection/sign-out guards, independent-server-change `412` retaining the buffer, explicit compare/rebase preserving server heading and blocked local text (revision 3), genuine offline PUT failure retaining the buffer and explicit online rebase (revision 4), read-only history/append restore (revision 5), keyboard block review and real PDF. Contact edit created profile 4 while draft revision 5 remained frozen to profile 3/stale with unchanged words/frame/PDF. Preview excluded dedicated identity/contact and private notes/contacts/appointments. Posting/application data were fictional manual entries, not a real board read or send.

Independent reload retained state; localStorage held only theme and sessionStorage was empty. One expected `ERR_INTERNET_DISCONNECTED`, zero unexpected network failures, zero dropped events and zero console errors were recorded; tabs closed. Five screenshots were inspected. 320px dark/390px light reflow and fifteen controls ≥44px passed. Axe 4.11.0 reported 29 passing rules/zero violations each, retaining two dark/four light contrast incompletes. Independent opaque-text contrast minima were 5.994:1 light/6.08:1 dark, with black/white 21:1 and same-color 1:1 instrument controls. This is scoped automated/AI-assisted visual/keyboard evidence, not human AT acceptance or WCAG certification. Browser-helper post-success fill timeouts/observation omission were checked against actual DOM and retained as tool limits.

`ol011-pdf-proof.json` records a one-page actual Compact résumé, 6,943 bytes, SHA-256 `43674b173422cb29880fa23ef44a163732093860aa1ab3e4b0b44e6489e90512`: selectable fictional identity/facts in order, no U+FFFD, and inspected pdftoppm raster. Document editing and export-specific targeted section regeneration and deeper multipage/long-URL/full-Unicode/layout qualification remain unclaimed.

`ol011-transport-proof.json` covers header-only API observation for 900.0597 seconds/4,577 packets and worker for 900.0216 seconds/25,302 packets, one successful SYN control each and zero direct off-policy packets against actual service-destination allowlists. This main capture began **after** initial base enqueue. Separate fresh API/worker 90-second captures each had a successful SYN control and zero direct off-policy destinations throughout the complete <85-second SYN-BASE lifecycle. Embedded Docker resolver traffic is included; payloads, DNS QNAME/daemon forwarding, boot/unobserved intervals, other containers and real-model routes are not qualified. This is not global/all-time zero-egress proof. Observers exited 0 and removed themselves.

###### Historical actual-worker synthetic pair conformance

`ol011-core-154645/receipt.json` records **17 grouped checks / 13 actual local synthetic `/api/chat` POSTs / 144.7168 seconds**, all passed. The unchanged actual worker, bounded built-in Ollama-protocol client, real PostgreSQL publication and PDF renderer ran against explicitly synthetic `fixture-model:q4` / `fixture-runtime-1`, without weights/inference. Atomic résumé/letter publication shared frozen context/model-run provenance; both exported actual PDFs only after review. Unsupported wording stayed visible with review/export blocked. Delayed manual-edit/live-cancel races fenced late publication; outage made exactly two cumulative POSTs. Missing half, refusal, truncation, identity drift, invalid UTF-8 and duplicate JSON keys preserved the old pair; malformed routes quarantined themselves.

Every transmitted projection matched preview with `stream=false`; private contact/note/appointment canaries were absent. Successful fictional usage was input 100/output 20; failed usage stayed unknown/null. Negative cases used separate recorded fictional capability editions without clearing old route blocks. After fixture-server shutdown, base still worked without advancing model counters. Main route stayed disabled. This is protocol/publication conformance, not real-model qualification, semantic robustness or human factual acceptance.

Three earlier private harness failures remain: route-writer chown-before-chmod without FOWNER, missing mandatory synthetic interview end, and invalid `b-0-0` fixture keys (actual grammar `b-[0-9]{1,3}`). Only the harness changed, not production guards. The malformed-route failure correctly quarantined with zero drafts. Successful `core-r3` used `10.251.188–191`/port `18438`; owned namespaces stopped, with earlier failed evidence/keys/volumes/networks retained.

###### Historical exact-image security and remaining gates

`ol011-security-image-collection-receipt.json` and `ol011-security-artifact-binding.json` bind actual new-image evidence: 2,014 inventory components/zero collection errors/1,186 unresolved review blockers; source-inclusive/image SBOM populations 2,014/653. Cached-advisory all-severity image scan found zero HIGH/CRITICAL, retaining five MEDIUM/one LOW bundled-pip findings; zero image secrets and selected HIGH/CRITICAL plus secret gate exit 0. Rights check deliberately exited 1 with 22,568 blockers/2,014 reports: public distribution remains **BLOCKED**.

Saved OCI verification matched 66 copied current source/config/migration/emitted-web files, 32 installed application source/template files and 428 native/dictionary/font asset records (322/84/22), with thirteen compressed/diff-ID layer digests verified and zero mismatches. Zero private-path hits were found under the declared predicate, including deleted layer paths; native/font manifests have 79/22 lines. Scanner config/diffIDs match OCI config; SLSA subject matches the arm64 manifest, not human rights approval. Final source/provenance, commit and independent-prefix attestations are tracked by the ignored checkpoint/receipts rather than this historical paragraph.

These private retained receipts are not clean-clone dependencies or a public reproducibility bundle. Real-model qualification, human factual walkthrough, exact-board terms/read authorization and qualification, human AT acceptance and later story exits remain unmet. DFR-001 is deferred, not passed or a private-development hold; independent public-distribution rights remain blocked. Historical checkpoints and frozen experiment/reference artifacts remain unchanged.

### Selected-section proposal and explicit PDF contract

Section regeneration is a separate, explicitly qualified `regenerate_section` stage, not whole-pair generation followed by extraction. It is available only for a saved, clean tailored document on an active application. Base résumés remain model-free and expose no AI-rewrite control. Previewing context does not contact a provider; an unavailable or unqualified route cannot enqueue a proposal.

All routes below use the existing owner authentication, private no-store responses, exact-Origin/CSRF mutation protections, payload-bound idempotency and quoted **document** `If-Match` version. Missing/foreign/deleted document and proposal identities remain owner-scoped. The proposal list is durable and independently reloadable, not transient task-result text.

| Route under `/api/v1` | Deployed contract |
| --- | --- |
| `GET /documents/{id}/regeneration-context` | Required `section_key`, optional `tone=professional\|concise`. Returns saved target revision/version/content digest, context digest, exact `model_projection` and this stage’s `generation_route`. An unqualified preview stays inspectable. |
| `POST /documents/{id}/regeneration-proposals` | `{revision_id,content_sha256,section_key,tone,context_sha256}` returns `202 Workflow`. Rechecks preview and target before enqueue; unavailable qualification returns `503 regeneration_route_unavailable`. |
| `GET /documents/{id}/regeneration-proposals` | `limit=20` (1–50), optional owner/document-scoped `before` proposal UUID; stable creation-time/UUID pagination returns `items,next_cursor`. |
| `GET /documents/{id}/regeneration-proposals/{proposal_id}` | Immutable original/proposed sections, exact target pins, validation issues, model provenance, current applicability and `historical`. Historical imports are inspection-only. Task completion has not changed the document. |
| `POST /documents/{id}/regeneration-proposals/{proposal_id}/apply` | `{revision_id,content_sha256,reason}` requires the unchanged original target/version/digest. Explicit application appends a manual revision replacing only that section; document edits or restored targets return `412`, even when their words match. If pinned sources are no longer eligible while the target version still matches, apply returns `409 profile_fact_withdrawn`, `409 profile_evidence_unavailable` or `409 document_source_changed`. Historical imports return `409 historical_regeneration_proposal`, never restored execution authority. |
| `POST /documents/{id}/renders` | Required `{revision_id,content_sha256,format:"pdf"}`. Old underspecified bodies fail validation; a mismatched digest returns `409 document_content_changed`. Only the supported, exactly reviewed saved revision can render. No DOCX, custom template or paper-size selection. |

The selected-section wire projection includes permitted professional posting/requirements/facts plus only the selected section’s kind, key, heading and blocks. Dedicated identity/contact, printable frame, other sections, private tracking data and operational control fields are excluded. Professional prose can still contain personal information. Inspect and explicitly confirm the exact preview before requesting; changing section, tone or saved target invalidates that confirmation.

Original-parent facts, frozen printable frame and template remain authoritative; newer profile facts cannot silently expand a proposal’s evidence boundary. Changed posting/requirements refuse the stale context instead of rebasing it. The shared cumulative two-POST budget, reservation, cancellation/deletion/lease fences, pre/post identity checks and quarantine apply. Adapter `ol-ollama-v5`, projection `ol-professional-wire-v4` and prompt `ol-regenerate-section-v7` invalidate incompatible prior capabilities; pair qualification is not section qualification.

A section proposal uses the same claim-structured statement shape as pair generation (`schema_version: "2"`, a `blocks` list of `{block_key, kind, text, claim_id}`), the same one corrective request on a schema mismatch and the same checker against the original parent's pinned facts and printable frame. Each proposal blocker names its statement with a plain reason, and the comparison shows the claim linked to every factual sentence. A proposal with blockers may still be applied, and the new revision carries the same blockers, so review and render return `409 unsupported_claims` until the wording is corrected and saved. Claim/evidence content edits, archive or a profile restore that removes pinned facts between publish and apply refuse application: a changed target returns `412 version_conflict`; unchanged target versions still receive source eligibility checks and can return `409 profile_fact_withdrawn`, `409 profile_evidence_unavailable` or `409 document_source_changed`. The same writes between model response and publish fail the task (`regeneration_context_changed` or a source code) with no proposal.

If the document was already stale before its proposal was created, a claim/evidence content edit need not change its document version: apply still rechecks pinned source eligibility rather than treating the unchanged target version as sufficient. Evidence reclassification alone does not change pinned facts or invalidate apply on an already-stale target; it can return `200`, because applying a stored proposal sends nothing to the model.

Completion inserts an immutable owner-bound proposal and returns opaque result IDs only. It does not save or select document text. Compare original and proposed sections, then explicitly apply. Saved proposals can be applied without a running model while their exact target and sources remain eligible. All other sections, title, original generation provenance, frame, template, displaced revisions and historical PDFs stay pinned. Unsupported wording remains visible and editable with common review/export blockers; human annotations cannot waive them. Offline or `412` recovery retains local edits and requires explicit comparison/rebase rather than automatic overwrite.

Rendering checks actual painted-font missing-glyph records and selectable text against the escaped visible template content in original order. Extraction may add layout whitespace but cannot erase original word/block boundaries, drop text or introduce words. `render_text_unsupported` rejects unavailable glyphs or degraded text without publishing a ready artifact; correct the characters or use a separately qualified fixed font/template deployment. Latin/other sampled glyph success does not qualify all Unicode, RTL, multilingual layout or PDF-UA. Literal URLs/markup remain escaped text, not fetched resources or active PDF links.

#### Application-email qualification and persistence (API)

`models.sh qualify --stage write_application_email --reviewed-by 'Local owner'`
measures prompt `ol-write-application-email-v2` and schema 2 on 20 original English
cases plus six German/French/Spanish cases, using the regular private-route
transport and shared single-correction loop. Requalify this stage after upgrading;
v1 receipts cannot qualify v2. A qualified route can write one independently
versioned `application_email` per tailored application. Migration 010 widens the
existing kind and route-block constraints; native schema 10 adds no table.
Workspace 5 carries emails and every revision without changing published
workspace 1–4 schemas.

The projection reuses the professional generation builder and its already-minimized claim/evidence inputs (including current-classification withheld markers). It adds only current letter body text, using the shared correspondence splitter for legacy greeting/closing blocks. Dedicated identity, contacts, private notes, portrait and the letter frame are not inputs. Professional free text can still contain personal data.

The projection requires the local letter frame explicitly as a keyword argument, including an explicit empty frame for synthetic fixtures; callers cannot accidentally skip custom legacy greeting/closing stripping.

Protected section or block keys (`sender`, `date`, `correspondence_date`, `signature`) are excluded from the email body projection even when saved inside the letter body. One shared key set also retains the existing conversation and section-regeneration refusal rules.

Replies contain `subject` (maximum 120 characters) and typed factual/connective
`blocks`, with no address or recipient field. The checker requires the exact
`LABELS[language]["Application"]` subject label; publication builds the subject as
`<label>: <posting title>`, keeping the title verbatim. Model output contains no
salutation or closing. For German, French and Spanish, the server adds the fixed
`LABELS[language]["greeting"]` and `closing_for(tone, language)` as checked body
blocks, so the editor, copy and mail-client handoff all use the same text. English
body bytes stay unchanged. Localized prompts supply only declared body connectives;
claim text stays verbatim. Model-authored correspondence remains rejected in all
four languages. Every body statement passes the claim-evidence checker inside the
correction loop, including assertions copied from the letter. Existing checker
limitations still apply.

Email receipts bind an additive `ol-application-email-capability-v1` fingerprint
over the common route capability and email contract/projection. Email contract
changes invalidate email receipts; the original English datasets stay unchanged.

After a saved cover letter exists, `POST /api/v1/applications/{id}/email` queues the
first email (empty JSON `{}` body, application `If-Match` and `Idempotency-Key`
required); repeated unfinished requests follow the same task.
`GET /api/v1/applications/{id}/email` reads it. The regular
`GET/PUT /api/v1/documents/{id}` and revision routes apply: save a
`base_revision_id`, structured `body`, `reason` and optional
`email: {recipient, subject}` with document preconditions.
`POST /api/v1/documents/{id}/rewrite` queues a checked whole-email rewrite with
empty JSON `{}` and document preconditions. Publication keeps the latest manual
recipient and records the displaced revision in `restore_revision_id`;
`POST /api/v1/documents/{id}/restore` accepts that revision only while the rewrite
remains the latest change. All writes use immutable revisions and owner
authorization. The stored subject uses the localized application label and
verbatim posting title; the model's label is checked, not stored directly.
Failed/refused/cancelled or lease-fenced work writes no revision.

For emails, `/restore` is rewrite undo only: arbitrary historical revisions cannot be restored. It accepts only the most recent whole-email rewrite's displaced revision, and any subsequent email change makes that undo return `409 email_restore_conflict`. Earlier revisions remain readable.

Email body statements use the existing checker; manual unsupported edits remain visibly blocked. Emails are excluded from printable-pair listings, PDF/ZIP export, section regeneration and refinement conversations. No sending or tracking-stage change is implemented. Web editing, copying and mail-client handoff follow in the next slice.

The email stage is excluded from the existing suitability policy prompt set and extract/match route-block status. Its addition preserves saved assessment freshness and the policy pins on already-queued posting extraction and requirement-matching tasks.

#### Conversational-refinement qualification

`models.sh qualify --stage refine_documents --reviewed-by 'Local owner'` measures the independently versioned refinement prompt/schema on 20 distinct bundled synthetic cases. The regular private-route transport, pre/post manifest observations, bounded output and single corrective attempt remain unchanged. The added contract changes the common capability fingerprint: rerun configured stages after upgrading; earlier receipts cannot carry forward or qualify refinement.

The schema identifies saved targets by document UUID, section key, block key and previous-content SHA-256. Replacements retain source annotations and pass the existing claim checker against the original document's pinned facts; duplicate targets collapse deterministically and unknown targets never redirect. Refusals contain neither edits nor tone. Qualification separately checks expected edit/no-change/refusal outcomes and reports factual statement counts.

Custom refinement datasets must bind every selected target to exactly one block in its uniquely named frozen document, with identical original content and the projection-validated content digest. Document identities must use canonical UUID strings. Missing units, changed originals and duplicate or noncanonical document identities are rejected before inference. Ignored unselected edits do not fail a no-change case; a requested tone change still does.

The pure projection permits at most two document contexts and nine completed turns plus the active request (2,000 characters). Dedicated contact/frame/portrait fields, private notes and withheld evidence text are excluded; professional free text can still contain personal information. This operator-facing qualification writes a stage receipt, not application conversation rows, document revisions or execution authority. No measured real-model result is claimed for refinement.

#### Reversible résumé page fitting

Only saved tailored résumés with schema-2 provenance support fitting and recoverable omission. Both routes retain the owner/Origin/CSRF, quoted document `If-Match` and payload-bound idempotency boundary above.

| Route under `/api/v1` | Contract |
| --- | --- |
| `POST /documents/{id}/fit` | `{revision_id,content_sha256,page_target:1\|2}` returns `202 Workflow`, existing `document_generate` kind with `mode:"page_fit"`. Bounded sealed-renderer measurements retain at least one block and publish an immutable, unreviewed revision only under the current worker fence and exact live source pins. A target can remain unmet; the result reports actual pages. No model call or measurement artifact is published. |
| `POST /documents/{id}/omissions` | `{revision_id,content_sha256,operation:"omit"\|"restore",block_key}` returns `200 DocumentRecord`. Saves exact recoverable text/source pins and original relative ordering without replacing edited neighbors. Ordinary Remove/history behavior is unchanged. |

Generation context preview and generation accept optional explicit `page_target`; the preview echoes it outside the unchanged model-context digest. Initial generation first publishes the original pair atomically, then queues a separately pinned child and returns `fit_workflow_id`. The UI follows that child before checking final pair identities; child failure reloads the saved originals and reports the real error. Generation with an existing résumé rejects `page_target` with `422 page_fit_requires_new_resume`; use the saved-fit route instead. Regenerating an existing résumé, saving edits and historical restoration never automatically refit.

`provenance_snapshot.page_fit` carries target, actual page count/render-input digest, section/block order and exact omissions with `page_target` or `owner` reasons. Visible and hidden content share existing limits and owner-reference validation; inventory participates in the immutable revision digest and portable validation. Changed render inputs clear the measurement, not omissions. New revisions require exact review again; source withdrawal, staleness, cancellation and lease loss cannot authorize publication or export. Fitting rechecks application liveness, including withdrawal, at admission, retry and publication; `renderer_busy` remains retryable within the existing attempt budget, without changing other rendering tasks. Worker transactions take the owner lock before workflow locks. Existing missing-glyph and exact normalized-text checks remain the internal machine-readability boundary, not external ATS certification, visual or factual qualification.


#### All-current saved PDF archives

The Documents workspace offers a private, company-grouped ZIP of every current live tailored résumé and cover letter across the owner’s applications, including archived applications. It does not select only the open application, require a nonexistent/deleted partner, or include base résumés, email drafts, deleted drafts or unsaved edits. Each included revision must pass the same exact review, source and PDF eligibility gates as an individual export. One blocked member fails the complete request/task; no member is silently skipped.

| Route under `/api/v1` | Contract |
| --- | --- |
| `GET /document-archives/preview` | Returns the complete saved-set `manifest_sha256`, `workspace_version`, `document_count`, `max_documents:100`, `max_archive_bytes:67108864` and `expires_in_seconds:86400`. Empty or ineligible sets return an explicit problem; a blocked document is identified in the problem detail. Reading does not render or change saved data. |
| `POST /document-archives` | `{manifest_sha256}` with quoted workspace `If-Match`, payload-bound idempotency and existing owner/Origin/CSRF controls returns `202 Workflow`. Existing kind `pdf_render`, mode `document_archive`; the server freezes the complete ordered document/revision/content/template/review/source/label inventory and current installation namespace. Replaying the original request recovers the original task; refreshing intent requires an explicit new preview. |
| `GET /document-archives/{workflow_id}/download` | Owner-authenticated, private no-store ZIP only after complete success. Rechecks current manifest, namespace, filename, length, SHA-256 and expiry. Expired copies return `410 document_archive_expired`; missing or obsolete-namespace copies return `410 document_archive_unavailable`. Existing `/artifacts/{id}` remains a separate inert PDF-only download. |

The worker renders through the existing sealed text/glyph-checked renderer without model calls or member artifact/blob rows. Company directory and role filename components are bounded and sanitized; distinct case-insensitive collisions receive deterministic disambiguation, while matching company labels share a directory. The task records actual `{completed,total}` progress in current-fence checkpoints, has a 600-second deadline and at most three attempts, and limits combined PDF data plus ZIP bytes to 64 MiB. Missing, changed, unreviewed or unsupported members, render failure, cancellation and lost publication authority cannot publish a partial or stale success.

Missing or unsupported built-in templates return `409 document_template_unavailable` with the blocked document ID, including fallback digest preparation. An uncertain publication commit is reconciled under installation/owner locks before removing private bytes: confirmed success preserves the ZIP, confirmed non-publication removes it, and an unavailable database leaves it for the orphan sweep. Archive cleanup failures are logged without preventing scheduled backups or portable-export expiry; privacy erasure still requires synchronous successful cleanup.

The App retains only an uncertain archive-create `{preview,key}` in memory outside the keyed editor subtree. Explicit same-context workspace reload restores the exact request but never sends it automatically. Sign-out and owner/namespace/profile replacement advance an identity generation and clear recovery; dispatch and both asynchronous completion paths reject obsolete generations. Paused connections disable document actions. Accepted tasks and definitive create refusals clear recovery. Full browser reload or page closure does not retain this journal; no browser storage or server authentication contract is changed.

Archives use descriptor-relative private temporary files under `blob_root/document_archives`, not the shared immutable blob store. Successful downloads expire 24 hours after publication; the lifecycle minute sweep removes expired, erased, obsolete-fence and crash-orphan copies. Cleanup coordinates with installation/owner locks and active-cleanup admission. It never deletes shared blobs. Current-set/source changes can invalidate a download before expiry. Saved profile/document/review/history data and model-run counts are unchanged by archiving.

Application/workspace privacy erasure and workspace replacement invalidate every owner archive in the erasure transaction: manifest input, result and step checkpoints are cleared, unfinished tasks are cancelled, and cached archive-create requests become `410 data_erased`. Private ZIP and staging copies are synchronously removed before filesystem completion; an unlink failure leaves maintenance closed and the purge resumable. This does not wait for the expiry sweep or delete shared blobs.

#### Observed document editing and export local checkpoint — 2026-10-25

Document editing and export is **implemented / live-unqualified**, not genuine model or human acceptance. The main optional route remains empty. Current Linux arm64 image `bonafides:ol012-local-a` has index/local Docker ID `sha256:e3623b002df80c0b10e99bb8b4f43fd4efd04cb7eead93bf0df9eeea702fd93a`, arm64 manifest `sha256:4e8c6a65765df8b4f5dcdb524bbcbfe3c29d9cdbadcd5222756758d6463e090c`, config `sha256:9701cfdcb6c0d0c62ee48e30cc0ca7facf067abde47dec0cb158fc1ab0fdaabe`. Served JS/CSS are `index-IE4BCuKx.js` / `index-BvLcJoQY.css`. All six running application services were independently inspected against that image. The retained old-image `db-access` helper is a test-only fixed TCP relay, not an application service.

| Check | Observed result and boundary |
| --- | --- |
| Configured gates | Ruff check, format check (86 Python files), strict mypy (67 source files); fresh real-PostgreSQL suite **678 passed, 299 retained warnings, 83 subtests passed in 424.46 seconds**; TypeScript/ESLint/**153 frontend tests in eight files**/production build/high audit passed. |
| Nonempty migration | Schema 11→12 preserved complete old-column identities for 53 nonledger tables and all 11 prior ledger rows; only the checksum-bound twelfth migration was appended. New proposal table initially empty; runtime can SELECT/INSERT, not UPDATE/DELETE. Old SQL and fixed template hashes matched. Preupgrade matched plaintext snapshot retained; this is not encrypted backup and recovery encrypted backup. |
| Actual worker conformance | **30 grouped checks / 20 local synthetic HTTP POSTs**: section-only minimized projections, separate stage qualification, durable proposal without autosave, explicit target-bound apply, immutable history/PDF, stale/cancel fences, unsupported blocking, malformed/foreign-reference quarantine, paging and the earlier atomic-pair failure cases. No real inference, model weights, Ollama runtime or human factual review. |
| New HTTP boundaries | **17 actual HTTP cases**: unauthenticated routes, CSRF/Origin rejection, required preconditions, positive stale-version 412, malformed nonpositive-version 400 and opaque missing IDs. Random absent UUIDs are not cross-owner proof; genuine foreign-owner isolation is covered separately by the real-PostgreSQL suite. |
| Built browser | Authenticated exact projection/confirmation, durable original/proposed comparison, keyboard-confirmed explicit apply after stopping the fixture, new unreviewed revision, stale proposal refusal, actual offline buffer recovery and competing-save 412 with focused alert. Inspected 390px/1365px reflow and both themes. Local axe 4.11.0 reported zero violations in the declared WCAG tags, with 2 narrow / 4 desktop incomplete contrast nodes retained; visible textarea colors independently measured **12.76:1**. No human screen-reader or WCAG certification. |
| Model-free regression / transport | Fresh **21 production SYN-BASE** and **20 generic architecture proof/catalog** checks passed on this image, including actual worker crash/reclaim/cancel and nonempty matched SQL/blob isolated restore. Base lifecycle 4.81 seconds stayed within fresh API/worker 90-second header captures, each with a positive SYN control and zero direct off-policy destinations. No DNS-QNAME/daemon-forwarding, boot/all-time or real-model-route claim; this is not encrypted backup and recovery full encrypted tracking recovery. |
| Current PDF fidelity | Both unchanged templates exported 64 long literal assertions: Evidence **14 pages / 22,908 bytes**, Compact **12 pages / 22,888 bytes**. Extraction preserved every assertion in order, NFC Latin accents and sampled Greek/Cyrillic. All 26 pages passed content-margin word bounds; first/middle/final rasters of both PDFs were visually inspected without observed clipping/overlap. Literal markup/URLs remained inert; no annotations/actions/forms/JavaScript/embedded files. Unsupported CJK printable identity failed explicitly without a ready artifact or mutation of old PDFs. This is sampled glyph qualification, not all Unicode/RTL/multilingual/PDF-UA approval. |
| Exact-image supply chain | 2,014 inventory components / zero collection errors / 1,186 unresolved review blockers; configured SBOM commands passed. Pinned offline Trivy selected HIGH/CRITICAL+secret gate passed; five MEDIUM/one LOW bundled-pip findings and all-severity exit 1 retained. Saved OCI verification matched 13 compressed/diff-ID layers, 69 copied files, 33 installed application files and 428 native/dictionary/font assets without mismatches/private paths. Rights check retained **22,568 blockers**, not clearance. No dependencies/fonts/templates changed. |

Private receipts are under `.local/m1-autonomous-20261025/`: `ol012-c-full-pytest.*`, `ol012-migration-proof.json`, `ol012-runtime-bindings.json`, `ol012-core-174403/receipt.json`, `ol012-http-matrix.json`, `ol012-browser.json`, `ol012-current-pdf-{geometry,visual}.json`, `ol012-recovery-175429/`, `ol012-a-security-*` and `ol012-a-security-artifact-binding.json`. Earlier failed runs remain: proposal-FK teardown, three stale-version test-fixture errors and a harness assertion that incorrectly compared current-only artifact listings with historical artifacts. Fixtures/harnesses were repaired without weakening production guards. A process-local whitespace-check mutation failed the two word/block-boundary regressions; the unchanged real guard passed. Independent local backend/UI reviews reported no actionable findings; specialist tools failed before review under organization policy.

Isolated prefix verification retained an additional shutdown-test failure: a two-second generic fixture deadline expired before inference, legitimately spending one reservation before the shutdown-triggering retry. A controlled 2.1-second first-metadata delay reproduced exactly that failure under the old deadline. The shutdown-specific route now has a 30-second deadline, an event-held response and a watchdog that separately waits for inference and shutdown; the same delayed preflight passed all four resume/cancel/deadline/exhaustion cases. Assertions still require exactly one interrupted reservation and request before recovery, with unchanged production attempt/deadline policy. Receipts: `ol012-shutdown-preflight-proof/`; failed prefix receipts remain unchanged.

Final post-documentation source scan, declared design manifests, signed-off logical commits and isolated-prefix gates are attested by the integration-owner private checkpoint only after execution, not predicted here. No real board, hosted/paid call, model download, human factual/assistive-technology approval, external send, push/PR/release or rights approval occurred. Task and approval control to encrypted backup and recovery continue independently; private alpha remains incomplete. All newly reopened synthetic services were stopped; retained volumes, keys, networks, old receipts and unrelated containers remain.

### Manual application tracking contract

Tracking requires no model and has no application send, employer submission, email or external-calendar integration. `applied` is owner-recorded activity, not proof of delivery. The Tracking panel offers a durable list and a separately paginated stage board; loaded column counts are not complete-board totals.

All routes below are under `/api/v1`, require the sole authenticated owner and bind children to both owner and application. Mutations require exact `Origin`, `X-CSRF-Token`, `Idempotency-Key` and quoted **application** `If-Match`, even for child changes. Missing preconditions return `428`, stale versions `412`; creation alone forbids `If-Match`. Detail/mutation responses carry the aggregate `ETag`; stage mutation adds `Server-Timing`. Owner command locking serializes writes; every child write bumps the parent version. Same key/payload/precondition replays its original result; changed keyed commands conflict.

| Route | Deployed request and result |
| --- | --- |
| `POST /applications` | `{posting_id}` resolves an actually saved opportunity. First creation returns `201`, `created:true`, preparing stage and initial event. Independently keyed duplicates return the latest attempt with `created:false`, without an event or reopening. |
| `GET /applications` | Literal title/company `q` ≤300 characters, optional canonical `stage`, `archived=active` (default), `archived` or `all`, `limit=20` (1–100), optional opaque cursor ≤2,048 characters. Returns `items`, `next_cursor`, `query_elapsed_ms`, `as_of`. Signed owner/filter/scope-bound created-time/ID keysets preserve ties/cutoff. |
| `GET /applications/counts` | Both aware-ISO `period_start`/`period_end`, or neither for current UTC month. Increasing, start-inclusive/end-exclusive. Returns endpoints, all-eight-stage `current_by_stage`/`archived_by_stage`, `created_in_period`, `stage_reached_in_period`, query timing. |
| `GET /applications/attention` | `limit=20` (1–100). Due scheduled actions and interviews upcoming within seven days, instant/ID order, excluding archived applications and completed/cancelled actions. Returns application ID/title/company/appointment, timing and `as_of`, not private note/contact text. |
| `GET /applications/insights` | `cohort=all` (default), `30` or `90`, and `quiet_days=7` (allowed: 3, 5, 7, 10, 14, 21, 30). Owner-wide correction-aware creation-cohort counts/funnel, 52 UTC weekly buckets and a cohort-independent deduplicated next-action list. Returns `as_of`, scope, `cohort_counts`, `weeks`, `next.items` and `next.has_more`. |
| `GET /applications/calendar` | `month=YYYY-MM`, IANA `timezone`, `limit=100` (1–200), optional paired aware `after_start`/UUID `after_id`. Active applications' local appointments, including completed/cancelled statuses, ordered by `(starts_at,id)` within the display-zone month. Returns display/original instants, application links, `as_of` and a two-part `next_cursor`; limit+1 lookahead never silently truncates. |
| `GET /applications/{id}` | Summary plus `current_stage_event_id`, notes, contacts, attachments, appointments. Summary includes attempt number, posting/opportunity IDs, stage, archive timestamps and next action. |
| `POST /applications/{id}/repeat` | `{confirmed:true}` creates a distinct next numbered preparing attempt (`201`, `created:true`). Parent must still be latest or `409 newer_attempt_exists`. Bumps parent version, preserving its stage/archive/history/children. Reopening the same attempt is instead a stage move. |
| `POST /applications/{id}/archive` | `{archived:boolean}` preserves stage, outcomes, events and children. Archive is not a ninth stage. |
| `POST /applications/{id}/stage` | `{to_stage,effective_at,reason,correction_of?,retain_follow_up_ids?}`; aware effective time, reason ≤5,000 characters, nonblank for corrections. Stages: `preparing`, `applied`, `screening`, `interview`, `offer`, `accepted`, `rejected`, `withdrawn`. |
| `POST /applications/{id}/stage/undo` | `{event_id}` with existing command preconditions. Only the exact latest non-correction current-stage event with a prior stage is undoable; a later event, foreign event, initial event or correction refuses with `409 stale_stage_undo`. Returning to Rejected/Withdrawn with any scheduled appointment refuses with `409 undo_requires_closing_review`; use the normal stage editor for explicit cancellation/retention. Completed/cancelled appointments do not block. Captured old application versions remain `412`, never automatically rebased. Appends a correction at the original effective time; does not reverse appointment cancellation. |
| `GET /applications/{id}/stage-events` | `limit=50` (1–100), optional positive sequence `before`; newest-recorded first, `items`/numeric `next_cursor`. Event ID, sequence, from/to stage, effective/recorded time, reason, correction link and `affects_current_stage`. Separately paginated, not silently truncated in detail. |
| `POST /applications/{id}/notes`, `PUT /applications/{id}/notes/{note_id}` | `{body}` ≤50,000 Unicode characters, literal private text. |
| `POST /applications/{id}/contacts`, `PUT /applications/{id}/contacts/{contact_id}` | `{display_name,email?,role_label?}`: name 1–500 characters, optional validated email ≤320 and role ≤200. Sends nothing. |
| `POST /applications/{id}/attachments?display_name=...` | Raw `application/octet-stream`, not multipart; updated detail plus `attachment_id`. |
| `GET /applications/{id}/attachments/{attachment_id}/download` | Owner/parent-authorized opaque download; integrity/unavailability returns `410 attachment_gone`, missing/foreign relationship `404`. |
| `POST /applications/{id}/appointments`, `PUT /applications/{id}/appointments/{appointment_id}` | `{kind,title,local_start,timezone,utc_offset_minutes?,local_end?,end_utc_offset_minutes?}`; `interview` or `follow_up`, title ≤500, local timestamps `YYYY-MM-DDTHH:mm:ss`, IANA zone. Interview end mandatory; follow-up may be a point action. |
| `POST /applications/{id}/appointments/{appointment_id}/timezone` | `{timezone}` changes display zone only, preserving UTC instants and original local intent/zone. |
| `POST /applications/{id}/appointments/{appointment_id}/status` | `{status}`: `scheduled`, `completed` or `cancelled`; explicit completion/cancellation timestamps. |

Events are immutable. Corrections may target **any** still-unsuperseded event in the same application; they append a replacement, never rewrite history. Correcting an earlier applied date while interviewing changes period counts without moving the current stage backwards. Correcting `current_stage_event_id` updates that projection. Foreign/superseded targets reject. Effective time differs from server-recorded time. Historical stage counts are distinct applications per stage from non-superseded events, including archived attempts; creation-period counts also include archived attempts. Current/archive stage totals cover the owner independently of the list/filter, not funnel percentages. Rejected/withdrawn moves cancel pending interviews and follow-ups unless specifically selected follow-ups are deliberately retained; interviews cannot be retained this way. Closed-state action reactivation is constrained.

`current_by_stage` means nonarchived attempts; `archived_by_stage` is the separate archived population. Intentional repeated pursuits are separate applications in these denominators, not deduplicated people/postings. Attention is a bounded selected list, not an all-owner count.

Per attempt: **100 notes, 100 contacts, 100 attachments, 200 appointments**; writes reject over quota rather than hide retained rows. No deletion API is added (data portability and erasure owns scoped deletion). Notes/contact content stays outside routine model projections and content logs; aggregate events contain identifiers, not text.

Attachments accept nonempty **PDF-signature bytes or literal UTF-8 text**, at most **10 MiB each**, **100 MiB referenced bytes per attempt**, **1 GiB referenced bytes per owner**. Duplicate references still consume reference quotas. Filenames are ≤255 characters/1,024 UTF-8 bytes; control/bidi/path/separator names, surrounding whitespace and trailing dots reject. Executable/archive extensions (including embedded double extensions), signatures, archives/office containers and binary/NUL/control-bearing non-text reject conservatively (`415`); invalid names/empty bytes return `422`, oversized payloads `413`, quotas reject. PDFs are not parsed/rendered. Literal HTML/SVG may be stored but never previewed, interpreted, decompressed or executed. Downloads verify retained hash/length and use `application/octet-stream`, `Content-Disposition: attachment` with safe fallback/encoded name, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`. This is inert bounded storage, **not malware detection/certification**; external opening is not certified safe.

Each appointment resolves **both local endpoints independently** through IANA-zone/UTC round-trip. DST gaps reject; ambiguous folds require a valid explicit offset for each ambiguous endpoint. Incorrect supplied offsets reject even outside folds. End-bearing intervals require 1–1,440 positive elapsed whole UTC minutes; cross-midnight is allowed, reversed/zero/sub-minute/too-long intervals reject. Original local intent/zone, UTC instants, derived duration and chosen-zone display values remain visible. Historical interviews missing an end remain explicitly incomplete with null end/duration; migration invents no end. Editing requires a valid explicit interval. Display-zone changes never reschedule.

The UI retains dirty buffers across offline/refused saves and prevents silent selection/logout replacement. Failed refreshes retain stale-labeled list/count data; errors are not empty results. `412` requires comparison with current saved state, explicit rebase and reconfirmation; local text/schedule is not silently overwritten. Unchanged lost-response retries reuse their key; changed payload/precondition gets a new key. Sensitive editors are not persisted to browser storage. Keyboard controls/manual confirmations are implemented, not genuine human assistive-technology certification.

#### Historical pipeline views

Insights and calendar execute owner-scoped read-only repeatable-read transactions, without writing profile/evidence/document/approval/tracking/model records. Existing `/applications/counts` and `/applications/attention` semantics are unchanged. New read views are internal owner APIs, not a published stable-API guarantee.

The workspace keeps tracking editors mounted across navigation. Insights and calendar initialize only when Applications is first opened, then remain mounted so reporting choices and calendar navigation survive page changes; unrelated screens do not pay their initial request or rendering cost.

The funnel selects attempts by `created_at` in the inclusive trailing 30/90 days through `as_of`, or all time; archived attempts and distinct repeats remain included. Cohort current-stage counts include archive and are not the historical funnel or the legacy nonarchive `current_by_stage`. Historical reach uses all recorded effective dates, excludes every event targeted by a correction even if that replacement is itself corrected, and shares the Applied→Screening→Interview→Offer→Accepted ranking with claim outcomes. Backward moves preserve progress; valid corrections/undo can reduce it. Direct rejection infers Applied only, explicitly counted; withdrawn-only has no positive progression. Each rate is raw reached/cohort N, or unavailable for N=0. None is a delivery receipt or verified employer response.

Weekly activity always covers 52 Monday-start UTC weeks, independently of the funnel filter. Created uses `created_at`; Recorded Applied uses the earliest valid positive-progress/rejection `effective_at`. Current-week buckets end at the next Monday, and an out-of-window event does not migrate to its application's creation week. Display timezone never changes these stored/bucketed instants.

What's next ignores the reporting cohort and excludes archived attempts. Local scheduled actions and stage prompts are prioritized and deduplicated by application; only the first 50 are returned, with `has_more` when additional work remains. Imminent interviews use seven days. Quiet Applied/Screening work uses the latest valid status `effective_at`, falling back to `updated_at` only without stage events; future-dated status cannot already be quiet. Browser preferences retain only reporting/quiet settings, not owner text. No email replies, unknown deadlines, inferred external events, automatic follow-ups or invitations are invented.

Calendar selection uses the explicit IANA display timezone's month boundaries and preserves all original UTC instants; status and passed-versus-future labels remain visible. Its keyset is a filter, not an authorization token: every page rechecks owner/application/archive scope. Undo preserves original events and serializes under the existing owner/application command locks; it only restores stage-derived progress, not cancelled appointments or external actions. Failed/late refreshes must not replace newer scope data or masquerade as empty success; draft and conflict buffers stay protected.

#### Observed application tracking local checkpoint — 2026-10-25

Schema 10 implements the tracking contract above. Current Ruff check/format-check and strict mypy passed. Final frontend TypeScript/ESLint, **126 tests in seven files**, production build and dependency audit passed. The targeted real-PostgreSQL tracking suite passed **52 tests, 53 retained warnings in 38.98 seconds**. An earlier full run retained **551 passes/five failures/232 warnings in 263.55 seconds**: all five failures used synthetic `.example` canonical URLs intentionally rejected by the existing catalog policy. Only those fixtures were corrected to the established fictional-employer URL pattern; no product URL guard was relaxed. This failed run is not reported as a full-suite pass.

After that fixture-only repair, the **full real-PostgreSQL suite passed 556 tests with 232 retained warnings in 263.93 seconds**, using the final image for parser integration. This is a fresh full-suite result, not the earlier 551-pass failed run. Existing warning classes include Starlette/httpx test-client, Alembic path-separator and pypdf fixture deprecations; none were suppressed to obtain the pass.

The README-bound Linux arm64 image is `bonafides:ol010-reviewed`: OCI index `sha256:18383b84c44482c896cebd46470e2e9cf06df3adc3d4e7a5bb835291a261ba8b`, arm64 manifest `sha256:6e7adca79891b512157a976e4bfabedcefb154ca6c581d735fd4064e1672fafc`, config `sha256:d6e4991b0d7503c0198e95f79a99002f6254688f0fe0ce3e14dd8b82e5bea621`. Candidate-image checks do not establish acceptance of this final artifact.

The nonempty main schema-9→10 upgrade passed before API/worker startup or new writes: all six original tracking semantic fingerprints matched exactly, all old deployed table counts were unchanged except migration ledger 9→10, retaining two legacy attempts, five events, two interviews, one note and one contact. No reset, restore or historical semantic rewrite occurred. Effective Compose bound all seven application services to the final image. Receipt: `.local/m1-autonomous-20261025/ol010-migration-proof.json`. This migration observation is not an encrypted backup and recovery backup/recovery claim.

Actual authenticated HTTP exercised **35 checks** through the current image: saved-only/default duplicate-safe creation, auth/CSRF/preconditions/replay, arbitrary historical date correction and period counts, private note/contact retention, independent DST endpoints (75 elapsed minutes across a fold), gaps/wrong offsets, instant-preserving display zone, inert SVG exact download/parent scope, real chunked oversized-upload refusal, archive/attention, explicit follow-up retention, distinct repeat attempts and independent-login reload. A real two-thread stage race produced one `200` and one `412`; profile facts stayed unchanged. Legacy HTTP inspection resolved original pointers/relationships and retained three/two-event histories, deriving the known 60-minute interval's end by exactly 3,600 seconds while leaving the unknown end null/incomplete. Receipts: `.local/m1-autonomous-20261025/ol010-api-proof.json` and `ol010-migration-proof.json`.

Current exact-image collection reports **2,014 components, zero collection errors**, source/image SBOM populations 2,014/653, and 428 asset records (322 native binaries, 84 dictionaries, 22 fonts; 426 unique hashes). Selected HIGH/CRITICAL plus image-secret gate passed; five MEDIUM/one LOW pip findings remain retained, not suppressed. The all-severity vulnerability command therefore exits 1, not clean. Independent rights check exits 1 with **22,568 top-level blockers across 2,014 component reports**; technical collection/scan success is not rights approval. The exact inventory receipt `ol010-security-inventory.json` has SHA-256 `04a9cd7278d40a5319d49be718505fbcd8727c0cec8e3b7d7ee640ff4e249b52`; private receipt names use `.local/m1-autonomous-20261025/`. Exact bytes for 60 copied source/bundle files, 27 installed application Python files and 428 asset records matched; inspection found no private paths across the saved image's 13 layers. Saved archive SHA-256 is `879c187cfc7d29cabfd5fd55efab92e804447fff5daf86bd2aac4d135d9bbb45`.

Actual built managed Chromium (`index-FbaCVL7b.js`) completed **27 tracking checks**: native keyboard stage control/focus, independent API verification, real offline retained buffers, other-client `412`, comparison/rebase/reconfirmation, inert private text, both DST folds, display-zone preservation, native upload and exact 111-byte opaque download, null email, retained follow-up/cancelled interview on rejection, archive/reactivation without reopening, append-only reverse correction and durable page reload. Failed counts/attention refresh retained stale data rather than zero; dirty buffers fenced logout/theme interaction. Inspected screenshots at 320px dark editable and 390px light schedule showed zero horizontal overflow and measured ≥44px control heights. Axe **4.11.0** reported 22 passing rules/zero violations in each state; dark editable retained **one contrast incomplete**, light read-only zero incompletes. Independently measured opaque textarea contrast was **12.52:1**, not a dismissal of the incomplete or all-state certification. A successful browser canary control and zero inert-script calls establish only that observed interval. Receipt/screenshots: `.local/m1-autonomous-20261025/ol010-browser-proof.json` and its named screenshots. This is agent-operated browser/keyboard/visual evidence, not genuine human screen-reader, factual review or WCAG certification.

Actual API/worker outgoing IPv4/IPv6 header observers covered **900.087/900.028 seconds** during current HTTP/browser acceptance, with one successful outgoing SYN control each. They observed **zero direct off-policy destination packets**; API traffic included loopback, Docker embedded resolver, PostgreSQL and ingress, worker traffic loopback/PostgreSQL. This excludes pre-capture boot, other containers/intervals, DNS question names, Docker-daemon forwarding and any enabled real-model route; it is not global/all-time zero-egress proof. Five private body/contact markers were absent from actual API/worker logs, and the main DB had zero model-run/external-account/workflow rows. Receipts: `ol010-transport-proof.json` and `ol010-privacy-proof.json` in the private session directory.

All **20 existing generic architecture proof/catalog regression checks** passed on the final image in fresh native-arm64 namespace `bonafides-proof-m1-ol010-a`, including worker crash/reclaim/fencing/cancel and matched nonempty SQL/blob recovery. Independent counts matched one profile, three revisions, one document, thirteen workflows, two sources, one policy review, two postings/observations, one saved opportunity and one duplicate decision. Four compared PDF/blob populations agreed, including PDF SHA-256 `3c7d58898816ac6df8bc45006f094dc1e9dc390fa7427535fc96b32023b38a3c`. Receipt: `.local/m1-autonomous-20261025/ol010-recovery-132031/bonafides-proof-m1-ol010-a/receipt.json`. This reuses the existing protocol on the new image; it does **not** prove tracking-specific restore or encrypted backup and recovery encrypted full-core-loop recovery. Its fresh containers were stopped; named volumes, keys and receipts were retained without global cleanup.

Current application tracking acceptance and security observations are scoped separately from the historical suitability review under [Reviewed requirements and suitability contract](#reviewed-requirements-and-suitability-contract). No genuine human, real-model or real-board qualification is claimed. Private alpha remains incomplete: exact-board terms/read consent, genuinely authorized real-model qualification, human factual walkthrough and later story exits remain unmet. Native amd64 DFR-001 is deferred, not passed; independent public-distribution rights review remains blocked.

### Durable task and exact-action control contract

**Observed local mechanism checkpoint — 2026-10-25.** The current schema-13C image has configured-suite, authenticated browser, worker/control, transport and populated isolated-restore proof below. Commit identities and independent-prefix attestations are recorded separately after execution, not predicted here. Earlier receipts retain their original image/scenario scopes. No hosted or destructive executor, human factual acceptance or complete private alpha is implied.

The Task workspace replaces the old saved-task list. `pending` means queued; `running` means a leased attempt; `waiting_for_approval` requires the originating domain review or exact intent; `retryable_failure` waits for an eligible due retry; `permanent_failure` is terminal and needs correction in its originating workspace; `succeeded` preserves effects but does not grant factual approval; `cancelled` settles the local publication fence, not provider termination. There is no estimated percentage. Résumé-import review remains in “Import a résumé”, not a generic approval; Tasks cannot merge or approve all import proposals.

#### Deployed API and DTO names

Paths are under `/api/v1`, authenticated and owner-scoped. Mutations require normal Origin/CSRF controls, `Idempotency-Key` and quoted current **workflow** `If-Match`.

| Endpoint | Deployed contract |
| --- | --- |
| `GET /workflows?limit=30&state=STATE&cursor=OPAQUE` | `{items,next_cursor}`; limit 1–100, optional seven-state filter. Signed owner/filter-bound descending `(created_at,id)` keyset with first-page creation-time ceiling, not a frozen snapshot of changing states. |
| `GET /workflows/{id}` | Summary plus `{steps:{items,next_cursor},attempt_events:{items,next_cursor},approval}`; first 30 history entries each, nullable approval and quoted workflow `ETag`. |
| `GET /workflows/{id}/steps` and `/attempt-events` | `limit=30` (1–100), `before=UUID`; descending creation/id keysets and `{items,next_cursor}`. Continuation UUID must belong to this owner and parent workflow. |
| `POST /workflows/{id}/cancel` | Empty `{}`; 200 summary/`ETag`. Records cancellation and revokes local publication authority transactionally. |
| `POST /workflows/{id}/retry` | Empty `{}`; 200 summary/`ETag`. Only a due, nonterminal, replay-safe `retryable_failure` returns to pending within original limits. |
| `GET /workflows/{id}/approval` | Exact prepared `ActionApproval`; 404 absent, never a fabricated proposal. |
| `POST /workflows/{id}/approval/approve` | `{payload_sha256,destination_sha256,revision_id,target_version,confirmed:true}`; 200 workflow summary. Same bound session and successful authentication within five minutes required. Review performs no transport/destructive action. |

Design/proposal “task”, “attempt history” and “approval intent” map to deployed `/workflows`, `/attempt-events` and `/approval/approve`; there is no `/tasks` queue, generic client-authored executor, terminal reset or approve-all endpoint.

Summaries retain identifiers/kind/version/state, attempt/max, next-attempt/result, timestamps and safe error code. Additions are `deadline_at`, `cancel_requested_at`, `lease_expires_at`, `last_heartbeat_at`, nullable `queue_age_seconds`, `remaining_attempts`, `cancelable`, `retryable`, `retry_block_reason`, `delivery_state`, `usage` and `cancellation`. Delivery is `not_attempted`, `known_failed`, `confirmed` or `unknown`, not an eighth workflow state.

`usage` exposes `status` (`not_applicable`, `known`, `unknown`), `model_runs`, `inference_post_attempts`, nullable `inference_post_limit`, nullable input/output tokens, `token_budget`, cumulative `tokens_used`, `cost_budget_microunits`, nullable `cost_used_microunits` and `currency`. Reservations/ceilings are not invoices; no model attempt is not a measured zero bill, and unknown actual usage or cost stays null. `cancellation` exposes `requested`, `local_fence_settled`, nullable `provider_stopped`, `completed_effects_preserved` and `reason`.

Steps expose `id`, `step_key`, `attempt`, `fence`, `state`, `delivery_state`, safe `error_code`, `created_at`, `completed_at`. Attempt events expose `id`, `attempt`, `fence`, fixed `event`, safe `error_code`, `created_at`, never inputs, checkpoint payloads or raw provider errors. Schema 13 adds immutable runtime SELECT/INSERT attempt and approval-audit ledgers; migration invents no historical attempts or heartbeats. Completed steps are not substitute attempt events.

#### Bounded recovery and consistent monitoring

Retry does not create a workflow or immediately increment its attempt: the next real claim records a distinct attempt. It preserves original attempt/deadline, POST/token/cost limits, reservations and history. It cannot bypass `Retry-After`, source eligibility, deletion/withdrawal, cancellation or maintenance fences. Terminal runs cannot reopen. Unknown delivery blocks manual and automatic replay and remains reconciliation-needed after ordinary deadlines; use an authorized outcome check, not a blind resend.

Cancellation serializes against publication and approval. Its acknowledged local checkpoint prevents later publication, not an in-flight provider continuing. Completed effects are not rolled back. Reload after errors before assuming that a requested checkpoint settled.

Schema 15 records each actual inference transmission in `provider_executions` before its POST bytes leave. The built-in adapter acknowledges completion only after reading a complete, matching terminal response; a refused or length-limited terminal answer can still prove inference finished, without making its output acceptable. Local cancellation, timeout, socket close, worker death, lease expiry and reservation expiry cannot clear an uncertain remote execution. Outstanding uncertainty blocks another inference reservation and maintenance drain until independently verified operator recovery. No timeout-based cleanup or automatic resend is authorized. Adapter `ol-ollama-v5` changes the capability identity, so prior route qualification receipts do not silently authorize it.

An installation maintenance barrier prevents new work and fences publication without cancelling an already transmitted model request. A healthy worker keeps reading its bounded response so actual terminal completion can settle the provider registration. An explicit owner cancellation still interrupts even after its transition clears the workflow's lease holder; database uncertainty and process shutdown also stop the local client without claiming remote completion.

Schema 16 adds a dedicated installation controller, separate from ordinary worker claims, activities and leases. The controller commits a namespace/epoch barrier, requires positive API/worker/provider completion and fresh acknowledgements from both live parser/renderer daemons within one shared drain budget of at most 60 seconds, then holds kernel spool exclusion during the bounded operation. Its independent lease cannot be revived after expiry. Settlement commits with API admission still closed; both exact spool receipts resume before admission reopens. Crash, timeout, lost authority or an unfinished operation leaves maintenance active for independently verified operator recovery, not automatic TTL cleanup. SQL derives destructive scope from an already consumed exact approval; the runtime cannot directly alter controller records or maintenance state. Physical domain/history deletion, including cascade through a parent, is no longer available through ordinary runtime DELETE privileges.

The controller has actual PostgreSQL/API and sealed-daemon conformance proof, including delayed I/O, stale ordinary publication, lease/deadline/fence loss, missing-daemon rejection, real parser/PDF operation after release, and a failing-before/passing-after unreferenced-history/cascade privilege regression. Destructive HTTP producers and dispatch have the separate scoped conformance described under [Owner-data portability and erasure](#owner-data-portability-and-erasure). The subsequent schema-23 process-death/operator-recovery and installed-image native checkpoint results are recorded there too; neither the earlier checkpoints nor those scoped results close data portability and erasure or encrypted backup and recovery. Complete owner-facing browser/backend integration and full clean-deployment disaster recovery remain unfinished.

`GET /api/v1/maintenance` is the sole read-only API admission exception during this barrier. It still enforces the normal owner cookie, revocation, owner authentication epoch, absolute and idle session expiry, and outer browser/host/security boundaries. Its authentication and status transactions are read-only: polling does not extend the session or register another executing participant. It returns the active workflow/purpose/phase/deadlines, pending call/provider counts and `recovery_required`, never the controller holder, fence, intent, credentials or CSRF token. Lost control authority, expired drain/operation/lease or a barrier without a known controller requires operator recovery, not presumed completion. Other methods and paths remain ordinarily fenced; this is not a mutation or login bypass.

The application image includes the PostgreSQL 18 `pg_dump`/`pg_restore` clients and OpenSSL CLI as owned Alpine packages for the recovery implementation. Primitive conformance uses standard streaming CMS AuthEnvelopedData with AES-256-GCM and an RSA-3072 OAEP/SHA-256 recipient, not a custom cipher or the credential keyring. The decrypt private key must be escrowed separately from both the encrypted bundle and credential keyring. Restore must verify the complete encrypted bundle against a separately trusted digest and successfully authenticate/decrypt into private quarantine before inspecting or applying its contents. Anyone holding the public recipient can construct a new encrypted envelope; recipient encryption alone does not authenticate the backup's origin. Tool availability and synthetic encryption/tamper checks do not constitute installation backup, key-custody configuration or recovery qualification.

Monitoring retains stale visible data on failure, pauses while hidden, uses bounded backoff up to 15 seconds and a bounded monitoring window, and offers explicit reload/resume. Polling never retries/executes tasks. Result navigation respects dirty document context. Status derives retry eligibility from live facts; reads therefore follow installation → owner-settings → domain-facts ordering, serializing with writers before fact locks. This owner-before-facts rule avoids polling/profile-save lock inversion; it is not permission for unbounded polling.

#### Exact approval and unavailable executors

`ActionApproval` exposes `id`, `workflow_run_id`, `action_kind`, immutable server-authored `intent`, `payload_sha256`, `destination_sha256`, nullable `revision_id`, `target_version`, `expires_at`, nullable `approved_at`/`consumed_at`, `version`, `applicable`, `reason`, `capability_available` and nullable `confirmation_phrase`. Fixed kinds are `hosted_egress`, `replace_workspace`, `privacy_delete`; legacy unbound rows remain historical and cannot authorize execution.

A trusted domain preview producer prepares one exact intent per workflow, expiring in 1–600 seconds. Its payload hash covers the complete canonical envelope; a separate hash covers the exact destination. Pins include owner/workflow/kind/request/input, namespace, maintenance/auth epochs, preparing session, settings version/hash/privacy mode, workspace version, budgets/cumulative baselines, expiry and any exact document revision/digest/version. Approval requires current pins, exact reviewed hashes/target, explicit confirmation and the same recently authenticated session. Revocation, password-recovery invalidation, expiry, drift, cancellation and unknown delivery refuse without rebinding. Exact successful same-key replay is an idempotent response, not second execution permission; exact-session/recent-auth validation runs before command-receipt lookup, so another live session cannot replay that receipt. Consumption requires a current worker fence and unused approved intent before the operation. Approval/retry/cancel are control-only commands that do not advance workspace version; domain mutations still do, and maintenance remains enforced.

Hosted consent binds one workflow/provider/model/purpose/settings/projection/expiry with at most two transmissions and revocation/exact projection checks on each transmission/retry. A key/global boolean is insufficient. **No hosted transport is enabled.** Hosted and unsupported legacy intents keep `capability_available=false`; controls do not qualify a provider or transmit data. Only a genuine persisted data portability and erasure destructive preview can expose its actual local executor and exact typed confirmation. This does not add an arbitrary intent/execute API. Mail/calendar writes remain deferred.

#### Observed task and approval control local checkpoint — 2026-10-25

Nonempty schema 12→13 migration preserved all 54 old domain tables' old-column hashes and advanced `schema_migrations` from 12 to 13. New immutable ledgers were empty, no historical heartbeat was invented, and runtime privileges permit SELECT/INSERT but not UPDATE/DELETE on those ledgers. Receipt: `.local/m1-autonomous-20261025/ol013-nonempty-migration-proof.json`.

The first full schema-13B PostgreSQL run retained **783 passed / 1 failed**: an old exhausted-worker test expected a second claim, whereas the reaper correctly terminalizes `model_attempts_exhausted` before claim; that consumer test was updated. A separate actual PostgreSQL HTTP regression reproduced successful-receipt replay from a second live session returning 200 instead of 409. Shared exact-session/recent-auth validation now precedes receipt lookup. All 74 targeted approval/worker/poll regressions passed with 71 retained warnings in 35.75 seconds. The corrected current full PostgreSQL run then passed **785 tests and 83 subtests, with 402 retained warnings in 524.21 seconds**; Ruff/format/mypy and the frozen frontend's TypeScript/ESLint/**189 tests**/build/high-severity audit passed. The earlier failures remain retained, not relabeled.

The current Linux arm64 image is `bonafides:ol013-local-c`, OCI index/Docker identity `sha256:bd2cb9fc770955628c397b9359a425835ae7d072e1060e0396ea9e8efd303e0c`, arm64 manifest `sha256:b908953233538de425a3720654eb71822e390f4b81dcd8e656be2879dbd51839`, config `sha256:a7d8a01fa16e808ecf96121594834902faa3ce8b254e25001746ad330bcddcba`. Six running application services use this image; PostgreSQL and the separately identified test-only TCP relay are not application-image instances. Actual `/health/ready` reports schema 13 with the optional model route disabled. Exact-image binding compared 72 copied files, 34 installed source files, 428 native/font assets and 13 layers with zero source/asset mismatches or private-path inclusions. The offline HIGH/CRITICAL and image-secret gates found zero selected findings; five MEDIUM/one LOW findings remain, cached advisory evidence is not a fresh advisory query, and independent release rights remain blocked.

The authenticated built-browser walkthrough created one new synthetic slow task, cancelled its actual claimed attempt and independently reloaded durable cancelled history; late completion did not reopen it. Dirty editor text survived task navigation until explicit discard, offline list/detail content remained visible with a focused error and explicit recovery, and filter/reload/absent-approval behavior remained honest. Desktop and 320/390-pixel reflow, keyboard focus and narrow targets were inspected. Narrow light/dark axe runs each reported zero violations and four color-contrast incompletes; these remain incompletes, not human assistive-technology acceptance or WCAG certification. Private receipts are under `.local/m1-autonomous-20261025/ol013-browser-a/`.

The fresh current-image runtime passed **21 grouped checks**, including **126 control-check rows with 109 distinct labels** and all seven actual states. It exercised actual worker process crashes/reclaim, lease/fence rejection, exhausted retry ceilings, approval/cancel serialization, exact payload/destination/revision/version and session replay refusals, expiry, unknown-delivery hold, safe scoped history and hosted-control reservations without transport. Two stable-namespace API/worker captures ran for 45.05/45.10 seconds respectively, each recorded an outgoing-SYN positive control and zero off-policy direct-destination packets. These are bounded IPv4/IPv6 header observations, not full-startup/restart, DNS-content, global-egress or real-provider proof.

The historical architecture proof restore consumer failed its new populated guard: the old invalidation reduced 13 approvals to 4 and 49 audit events to 22. The corrected atomic block explicitly revokes restored approvals/consents without deleting intents or changing consumption. A fresh target preserved **16 approvals, 2 consents and all 55 old audit events**, appending 5 revocation events. Before capture, separate actual controls established one approved-but-unused intent, one unapproved intent and one unrevoked consent; after restore all permissions and sessions were revoked, prior consumption/intent/consent/audit hashes remained intact, owner/artifact access worked, egress was blocked and workers remained stopped. An intermediate harness failure incorrectly assumed review alone creates hosted consent; a metadata-only read established the missing positive control, and the corrected fixture uses actual one-time consumption without execution. Neither failure was relabeled or bypassed.

The successful private receipt is `.local/m1-autonomous-20261025/ol013-control-20261025T153239Z-6d8359/summary.json`; failed A/B receipts and all named volumes/networks/keys remain retained, with owned containers stopped. This synthetic in-memory architecture proof dump/blob recovery is **not** the encrypted backup and recovery encrypted-backup product. Final post-documentation source/manifests, signed-off logical commits and clean-prefix results are attested by the ignored integration-owner receipts/checkpoint after execution. Genuine model, human factual/assistive-technology, exact-board, DFR-001 and independent rights gates remain unchanged; private alpha is incomplete.

## Model route and claim checking

The optional local AI route that tailoring needs, and the deterministic checker that decides whether a generated statement is supported.

### Optional operator-controlled local model route

Model routes are absent by default. `BONAFIDES_LOCAL_MODEL_ROUTE_FILE` defaults to an empty value; merely installing Ollama, retaining a model manifest or having a reachable endpoint does not authorize inference. Manual requirement review and owner-reviewed coverage do not require a provider. The built-in adapter does not download models, invoke tools, use cloud model aliases, follow redirects, honor proxy environment variables or fall back to hosted inference.

Managed installations use the image-owned `models.sh attach|qualify|remove` commands documented in [Setting it up](../user-guide/ai-tailoring.md#setting-it-up), without host Python/uv. `attach` reads actual metadata through the secret-free source-egress role at `http://source-egress:11434`, pins its resolved private sources-network addresses, the installed manifest digest and runtime, and starts with no receipts. Explicit authorization covers local plaintext HTTP and metadata, not future task consent. The fixed-host gateway permits only metadata GET and nonstreaming chat POST to host Ollama; it exposes no model downloads, arbitrary upstream, cloud models or application credentials. API/worker networks remain internal.

The command runs the saved image as the installing UID/GID with read-only root, dropped capabilities, bounded resources and only its private temporary working directory mounted on the internal sources network. Canonical synthetic qualification datasets are bundled at `/app/qualification`. A completed test (exit 0 or 1) publishes its truthful receipt only if the managed environment and original route are unchanged, then uses stop/prepare/start to apply it. A process exit alone is insufficient: the validated selected-stage receipt must differ semantically from its original receipt and match the reported pass/fail status. Prepublication infrastructure refusal (exit 2) preserves prior receipts; postpublication restart failure reports exit 2 with an explicit saved-configuration warning. Concurrent model commands are refused. Strict managed `.env` validation permits only the original five lines or those lines plus the exact fixed `BONAFIDES_LOCAL_MODEL_ROUTE_FILE=/run/bonafides/local_model_route.json`; reinstalls preserve this opt-in. Removal also handles a missing or non-private owned regular route, revoking the opt-in and source/materialized route without deleting credentials, owner data or model weights. Route-file damage does not prevent stopping the installation.

Publication coordinates cooperating management commands, not arbitrary file writers. Pause manual/external changes to the managed `.env`, route and installation metadata throughout each command, including after its final comparison. To revoke authorization, let qualification finish and then run `models.sh remove`; do not edit the route concurrently.

For an abandoned `.model-route-lock`, pause automation and prevent new commands. Establish that **all management shells and the installation's `<project>-model-operation` container have exited**; killing a parent shell or waiting for an old lock is insufficient. Inspect the container using the installation's Compose project name, and wait for it to finish or deliberately stop that exact owned operation. Only after both conditions hold, use `rmdir .model-route-lock` from the installation directory if the empty lock remains. Never force-remove a live lock or manually publish abandoned staging files. `models.sh remove` can then recover an owned regular orphan route after interrupted attachment or removal, including a non-private route; qualification still requires a private route. Attach again afterward if needed.

The gateway limits BonaFides requests, not outbound connections made by Ollama itself. An operator-controlled, cloud-disabled runtime and no model remapping throughout qualification/use are prerequisites, not properties proved by route metadata. Follow the [host/cloud and native-Linux listener prerequisites](../user-guide/ai-tailoring.md#setting-it-up). Supported stop/start retains the sources network; recreation that changes a pinned gateway address deliberately invalidates the route and requires removal, reattachment and new qualifications, not automatic repinning or retained receipts.

Installed defaults are 32,768 context tokens, 12,000 input / 6,000 output tokens, 131,072 aggregate request bytes, 262,144 aggregate response bytes, 2,048 framing tokens and a 300-second per-call deadline. The advanced source-checkout procedure below remains separate from managed installations; do not edit a managed `.env` into an arbitrary route configuration.


Provision a route only after the owner authorizes the exact endpoint/model, synthetic data projection, metadata reads, context/output/request/deadline/resource limits and relevant model license. Store the reviewed JSON in the private `.secrets/local_model_route.json`, never the repository. Its strict fields are:

| Field group | Required fields and meaning |
|---|---|
| Identity | `version: 1`, exact `endpoint` origin, `approved_ips`, explicit tagged `model`, `model_sha256`, `runtime_version`, `model_license`. The digest is the Ollama **manifest SHA-256** returned by `/api/tags`, which pins referenced model/template layers; it is not an individual weight-layer file hash. Review the selected weights/quantization/license separately. |
| Authority | `operator_controlled`, `authorized`, `cloud_disabled` and `metadata_authorized` must be explicitly true. `private_network_http_authorized` is separately required and normally false; nonloopback private-network HTTP requires explicit true acknowledging plaintext transport on that reviewed local network. Public, metadata/link-local and unpinned destinations remain forbidden. |
| Bounds | `context_window`, `max_input_tokens`, `max_output_tokens`, `max_request_bytes`, `max_response_bytes`, `deadline_seconds`, and reviewed `framing_token_overhead`. The complete encoded inference projection plus reviewed framing supplies a conservative UTF-8-byte token bound, including instructions/schema. `max_request_bytes` also bounds the aggregate HTTP request-byte upper bound for all four requests, including 1,024 bytes of framing per request; this is checked before any network operation. Oversized input is refused, not silently truncated. |
| Trust and qualification | `ca_file` is null or an explicitly mounted private HTTPS CA file. `qualification_receipts` maps each selected task to a verified receipt (fields below). Missing/failed/stale receipts leave that task unqualified. A receipt records an actual evaluation, not a qualification performed by reading the file. Never invent a passing receipt or reviewer. |

`load_route()` reads and validates this private configuration without a network call. Obtain its capability digest locally before attaching a genuine reviewed receipt:

```sh
uv run --frozen python -c 'from pathlib import Path; from bonafides.local_model import load_route; route = load_route(Path(".secrets/local_model_route.json")); assert route is not None; print(route.capability_sha256)'
```

The capability digest binds the origin/IP policy, model/runtime/license, projection, prompts, schemas, trust, caps and transport policy. The current adapter is `ol-ollama-v5`, with `ol-local-pre-post-manifest-v1` transport policy; old receipts are invalid after that protocol change. Changing a bound field invalidates qualification; reading a digest is not consent to run a diagnostic or inference. Current stages are `extract_posting`, `match_requirements`, `generate_documents` and `regenerate_section`, with canonical versioned output envelopes and no AI percentage or legal eligibility output.

For the two claim-structured stages, run the committed synthetic set against an already
installed, owner-authorized local model (the command never pulls models):

```sh
uv run --frozen bonafides models qualify --route .secrets/local_model_route.json \
  --stage generate_documents --dataset tests/fixtures/qualification --reviewed-by 'Operator name'
# Repeat with --stage regenerate_section for that separately qualified stage.
```

The runner shares production's projection builders, strict candidate validation and
one corrective retry. Truncation is a failure, never a correction opportunity. It
prints canonical JSON counts (`valid_first`, `valid_after_correction`,
`invalid_after_correction`, `failed_before_check`), rates and duration, then atomically
replaces only the selected stage's receipt in a mode-0600 route file. Exit 0 means
passed, 1 means a completed but failed qualification, and 2 means invalid input,
infrastructure/policy refusal or publication failure. Invalid reviewer names and missing
section targets are rejected before inference. Infrastructure failures and
destination/TLS/prompt/context refusals abort without overwriting any receipt. Metadata
or pre-send deadlines and connection failures are infrastructure failures; only
model-attributable outcomes (including truncation, deadlines after sending inference,
and response limits) count as pre-check failures. Every counted case enters the
denominator; at least 95% must validate after at most one correction. Every valid result runs
through the unchanged claim checker. The factual usable-statement rate excludes
statements with blockers; it is informative, not a passing threshold or human approval.
New permanent live-evaluation blocks are keyed by capability and stage, not mutable
receipts; qualification of either stage cannot clear those stable blocks. Run provenance
and live JSON rates retain their exact receipt-bearing route identities. Capability-bound
blocks survive later qualification. Route blocks remain installation-local and are
excluded from workspace archives; pre-baseline route state is not adopted in place.

Document-stage receipts require `status`, `capability_sha256`, `reviewed_by`, `reviewed_at`, `counts`,
`valid_rate_per_mille`, `usable_statement_rate_per_mille`, `dataset_sha256`,
`case_count`, `duration_ms` and `receipt_sha256`. The last field is SHA-256 of canonical
JSON of all the other fields and is recomputed on load; corruption invalidates the route.
Rates use integer per-mille, rounded down. The dataset digest uses the benchmark's
path/length/byte framing over the selected stage file. Old document-stage five-field receipts
must be replaced by a real run (synthetic stub fixtures retain their fixture-only reviewer).
`extract_posting` and `match_requirements` retain the existing five-field receipt contract
(`status`, `capability_sha256`, `receipt_sha256`, `reviewed_by`, `reviewed_at`), including
its existing syntax-only receipt hash check; this command does not qualify those stages.
This unkeyed integrity digest is not an operator signature or third-party attestation.

Application document responses expose `receipt_details` beside `claim_json_rates`, outside
`generation_route` and the frozen context digest. Each stage shows passed/failed/missing,
valid rate, reviewed date and effective qualification; stale capability receipts show
missing with `capability_changed`. A passed receipt cannot override a live route block.
Changing prompt version or text unqualifies the route without rewriting its receipt.
Section qualification includes a pinned full base document and calls production's shared
database-free replacement validator, enforcing whole-document limits before counting a
valid output. Only generated target-section statements enter its usable-statement rate.

After genuine authorization and qualification, make the source file private, stop application writers, materialize it and explicitly opt in using the container path:

```sh
chmod 600 .secrets/local_model_route.json
docker compose stop ingress api worker
docker compose run --rm --no-deps prepare
export BONAFIDES_LOCAL_MODEL_ROUTE_FILE=/run/bonafides/local_model_route.json
docker compose up --detach --wait
```

Use the same explicit Compose project/environment options as the installation being changed; never apply these commands to another retained project. `prepare` copies only the optional named route into the existing application-secret volume, owned by UID 10001 and mode `0400`. It rejects symlinks, nonregular/world-readable sources and route content over 64 KiB. Removing the optional source and rerunning preparation removes its materialized copy without deleting the original runtime DSN, bootstrap material or keyring. Unset the opt-in environment value when disabling the route. Already transmitted input cannot be recalled; stopping a client does not prove that external runtime computation stopped.

Each explicit inference attempt permits at most **three metadata GETs and one inference POST**, ordered `/api/tags` → `/api/version` → `/api/chat` → `/api/tags`. All four require the reviewed authorization/caps and share one deadline, aggregate response-body allowance and aggregate request-byte bound. Preflight manifest/runtime and postflight manifest must match the configured pins before a candidate can return; mapping drift rejects the result and blocks the route. Every resolution remains within the approved local addresses, HTTPS verifies trust/hostname, and no request follows a redirect.

Ollama's mutable model tag does not provide an immutable per-inference weight identity. Provenance therefore records `preflight_manifest_sha256` and `postflight_manifest_sha256`, with `inference_model_sha256: null` and `inference_identity_status: unknown_mutable_tag`; matching observations cannot exclude a change-and-restore (ABA) between them. Review the operator-controlled runtime and prevent model remapping during qualification/use; do not describe metadata observations as cryptographic inference attestation. Usage is actual counts or unknown, never fabricated zero. A transport fixture is not real-model qualification, human factual review, public-distribution rights approval or private alpha completion.

#### Observed local schema qualification — 2026-11-02

Real runs used only the installed host Ollama `0.40.13` at `127.0.0.1:11434`, the
committed `generate_documents.jsonl` (digest
`ec097483f72417505f752a11d93932d1fdd09bdab746b215a683ad923755b7d9`),
32,768-token context, 12,000 input / 6,000 output token caps and 300-second call
deadlines. No model was pulled, no hosted model was called, and prompts/checker were unchanged.

| Installed model | Valid first | Valid after correction | Invalid after correction | Failed before check | Valid | Usable factual statements | Duration |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `qwen2.5:7b-instruct` | 20 | 0 | 0 | 0 | 100% — passed | 98.0% | 1,318.184 s |
| `gemma4:12b-mlx` | 0 | 0 | 0 | 20 | 0% — failed | 0% (no valid outputs) | 6,000.418 s |

Manifest pins were `845dbda0ea48ed749caafd9e6037047aa19acfcfd82e704d7ca97d631a0b697e`
and `197a75677efb4b634352a8bdf24fd4781f1ea2c0b0c11f2b391ea7e0fcdcf01c`, respectively.
These observations qualify Qwen's pair-generation schema on this route, not all models,
installations or factual wording. Real `regenerate_section` runs were not performed;
that stage remains unqualified without its own receipt.

The disposable Compose browser proof showed Qwen's actual passed receipt as qualified,
Gemma's actual failed receipt and missing receipts as unqualified, and the unchanged Qwen
receipt as stale/unqualified after a proof-process-only system-prompt text change. No
inference was sent from the browser proof. Both receipt files remained local, not committed.
The project used ports 18441/18442 and `down -v` at start and finish.

#### Observed installed qualification — 2026-11-08

On a fresh disposable `linux/arm64` installation on Apple silicon, the installed `models.sh` shell/Docker commands qualified the already-installed `qwen2.5:7b-instruct` manifest above through the fixed private gateway to host Ollama `0.40.13`. No host Python/uv was invoked; the sanitized PATH excluded `python` and `uv`, although `/usr/bin/python3` was present. No model was pulled, no hosted call was made, and prompts, checker, datasets and the ≥95% schema threshold were unchanged.

| Stage | Valid first / cases | Corrected / invalid / before-check failures | Usable factual statements | Qualification duration | Result |
| --- | ---: | --- | ---: | ---: | --- |
| `generate_documents` | 20 / 20 | 0 / 0 / 0 | 98% | 1,527.701 s | Passed |
| `regenerate_section` | 20 / 20 | 0 / 0 / 0 | 100% | 277.283 s | Passed |

The pair dataset digest was unchanged from 2 November; the section dataset SHA-256 was `c1ae6e903ab8f9a199d84802d57294a7cce5ee329eb5adc3e97fec9c76609dd4`. Applied receipt digests were `2eed26f598ee8d0c7c80e9eeaebacc38a98d88f2e2aa317f5b761f5cb2aa6282` and `00d82589ec7d81acb4feb128f77ec33e49ebcc04176140aad1e3f49b5b74b198`, respectively. Documents displayed both genuine passed/qualified receipts. These are synthetic schema and wording measurements, not human accuracy review or immutable weight attestation.

#### Deterministic stub route for tests and proofs

`tools/stub_model.py` is a development tool outside the shipped image and request path; nothing enables it by default. `serve` answers the existing adapter's four requests and derives a pair, or a regenerated section when the projection has a `target`, from the projection it receives, selected by `--scenario` or a `--control-file` holding the scenario name: `valid`, `absent-claim`, `posting-only-skill`, `inflated`, `malformed-once`, `malformed` and `truncated`. All scenarios use only the standard library except `inflated`, which requires the installed BonaFides package's ordered ownership vocabulary to select a fixture cut, not a checker rank rule. `inflated` appends one factual block that is a whole-phrase cut of a claim's own text starting at a later, stronger ownership verb ("Assisted the team that led X" becomes "Led X"): it is part of its claim but fails the allowed prefix-start shape. If no claim's text holds a later verb stronger than its own in that fixture-selection order, the scenario is unavailable rather than emitting an unstrengthened block. Each chat request is logged with its call number and whether it carried a correction. `route` writes a `0600` route file for it whose `generate_documents` and `regenerate_section` receipts are reviewed by `fixture-only-stub-route-not-a-qualification`: it attests nothing about any real model.

```sh
uv run --frozen python -m tools.stub_model serve --host 127.0.0.1 --port 11434 --scenario valid
uv run --frozen python -m tools.stub_model route --endpoint http://127.0.0.1:11434 --approved-ip 127.0.0.1 --output .secrets/local_model_route.json
```

Backend tests drive the real adapter against the in-process stub (`tests/test_checked_generation.py`, `tests/test_checked_section_regeneration.py`). For a disposable Compose proof, use an explicitly selected disposable project, never another retained installation. Run the following from the repository root after that project's private network exists. Build and use the application's image so `inflated` can import the same installed ordered ownership vocabulary for fixture selection; the read-only bind mount supplies `tools/stub_model.py`, which is **not** included in the shipped application image. This container receives no application secrets or data volumes. Binding to `0.0.0.0` inside this container is required for the API container to reach it; no host port is published. The example starts `valid`; select `--scenario inflated` only when a visible claim contains a later verb earlier in the ordered vocabulary, independently of the checker's prefix-shape policy.

```sh
export COMPOSE_PROJECT_NAME=bonafides-stub-proof
docker build --target app --tag bonafides:stub-model .
STUB_IMAGE=bonafides:stub-model
STUB_CONTAINER="${COMPOSE_PROJECT_NAME}-stub-model"
STUB_NETWORK="${COMPOSE_PROJECT_NAME}_private"
docker run --detach --name "$STUB_CONTAINER" \
  --network "$STUB_NETWORK" \
  --read-only --cap-drop ALL --security-opt no-new-privileges \
  --user 10001:10001 \
  --mount "type=bind,src=$PWD/tools/stub_model.py,dst=/stub_model.py,readonly" \
  --entrypoint python \
  "$STUB_IMAGE" \
  /stub_model.py serve --host 0.0.0.0 --port 11434 --scenario valid
STUB_IP=$(docker inspect --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' "$STUB_CONTAINER")
uv run --frozen python -m tools.stub_model route \
  --endpoint "http://${STUB_IP}:11434" --approved-ip "$STUB_IP" \
  --output .secrets/local_model_route.json
```

Materialize the route with the preparation/opt-in steps above using this same explicit Compose project. Recreate the route if the stub container's address changes. After the proof, stop that disposable project's application writers, disable/remove its fixture route as described above, and remove only the named stub:

```sh
docker rm --force "$STUB_CONTAINER"
```

The earlier standard-library-only container recipe was exercised on 2026-11-01 with the pinned Python base image and read-only script mount, using an isolated temporary container on Docker's `bridge` network and a loopback-only published proof port. Actual host `curl --fail` calls to `/api/tags` and `/api/version` returned `bonafides-stub:fixture` and `bonafides-stub-1`; the temporary container was then removed. That historical check covers startup and HTTP reachability of the earlier recipe, not the application-image command above, its `inflated` dependency, the Compose private-network integration or model qualification.

The route-file materialization boundary was exercised in actual isolated Linux arm64 containers: private UID/mode/byte-preserving copy, source removal revoking the copy while required material remained unchanged, and refusal of world-readable, symlink and oversized route files. The first check-then-open implementation failed its removal probe when host-mount metadata checks preceded an `ENOENT` on open; the descriptor-bound `O_NOFOLLOW`/`fstat` repair passed all eight checks. This is deployment-file proof only, not a real inference or model-quality result.

#### Observed suitability review local checkpoint — 2026-10-25

Schema 9 implements immutable source-pinned requirement review, owner-reviewed evidence coverage, independent unknown-safe constraints, stale assessment history and durable model proposals. Status is **implemented / live-unqualified**, not accepted. The real local-model route remains disabled; transport conformance fixtures do not qualify an inference model or establish factual correctness. Private alpha is incomplete.

Ruff check/format-check and strict mypy passed. The current full real-PostgreSQL suite passed **504 tests with 180 retained warnings in 216.61 seconds**: Starlette/httpx test-client, Alembic path-separator and pypdf fixture `add_js` deprecations. Its Linux parser integration used `bonafides:ol009-candidate`, index `sha256:b043d1c8a45b7a1629ace05e96110ba0b2a939b43069216310a56d07124c9f46`, for the unchanged parser, not the later reviewed application image. Frontend TypeScript, ESLint, **104 tests**, production build and production high-severity dependency audit passed with the pinned toolchain. These are local mechanism/quality gates, not model-quality or independent acceptance results.

The actual runtime exercised as `bonafides:ol009-reviewed` is also locally tagged `bonafides:ol009-final` without a rebuild: OCI index/Docker identity `sha256:e66ce7192c3b73a4384427fdc3dde2e3c88afd016f948a21a1944890d71ea2b2`, Linux arm64 manifest `sha256:b8c6b70c804537171bacf513e3b994d0d996b912811b6c77ad288ce421263af0` and config `sha256:468764fa91657b24e92e1f3dbcce4175d122b7bc3e70bd713514a64e98b7c15a`. Actual preparation, migration and healthy startup passed against it. A separately retained nonempty schema-8→9 upgrade preserved prior counts; this is not an encrypted backup and recovery encrypted recovery proof. Older job catalog image identities and evidence above remain historical, not current-image qualification.

Against the reviewed runtime, **29 actual authenticated HTTP checks** passed: anonymous/CSRF/precondition rejection (`401`/`403`/`428`), invalid source span (`422`), stale-version conflict (`412`), durable/idempotent review, disabled extraction/matching (`503`), inspectable Linux/SQL coverage with unknown authorization, independent met/not-met criteria and a hard restriction that semantic support cannot override. They also exercised invented Kubernetes/out-of-pin evidence rejection, novelty checks under negative labels and gap-prefixed explanations, empty reviewed coverage refusal (`409`), the no-hard-constraints unknown sentinel, independent authenticated reload, immutable requirement history, requirement-revision staleness and unchanged profile facts. Two earlier API-probe failures were harness expectations about empty coverage and the explicit unknown sentinel; the original failures remain retained and the corrected probe did not weaken product behavior.

The **13 actual authenticated built-browser checks** observed inert malicious posting text, disabled model controls, inspectable Linux/SQL coverage with authorization unknown, and independent reload. Offline save retained the review buffer, focused the error and required explicit retry. A real two-client `412` retained edited text and required loading the comparison, explicit version selection, reconfirmation and a separate save that appended an immutable revision. A real profile save immediately displayed `profile_revision_changed`; independent HTTP inspection reported `profile_changed` while preserving the old explanations and exact profile pin. The pinned profile inspector and eight immutable requirement revisions remained available, and independent reload preserved the stale disclosure. Confirming an empty requirement set displayed unavailable with coverage disabled and no fabricated zero/perfect match.

Native Tab reached the source disclosure with a visible 3-pixel solid focus indicator; Enter toggled it. Actual 390/320 CSS-pixel document/form reflow had no horizontal document overflow; desktop/history and narrow light/dark/source-form screenshots were visually inspected. At 320 pixels, read-only light axe inspection reported 16 passing rules, zero violations and zero incompletes. Editable dark reported 19 passing rules, zero violations and **one incomplete color-contrast group affecting nine partially obscured textarea targets**. Actual opaque computed control colors gave 12.52:1 contrast, and the source textarea screenshot was inspected; the incomplete remains disclosed, not converted into a fully green axe result. These automated/AI-assisted observations are not a genuine human factual walkthrough, screen-reader/assistive-technology test or WCAG certification.

The browser canary listener recorded its explicit positive-control request and favicon but zero `/ol009-inert-canary` requests during these checks. This scoped observation is not packet-level zero-egress proof. Two browser-relay `target_closed` failures were recovered using isolated managed Chromium without a product-code change; a stale-text wait initially expected the API reason rather than the UI's actual reason, and independent UI/HTTP observations established the result without weakening the product.

Local AI-assisted review repaired explanation-fact laundering through negative/gap labels, overbroad contradiction grouping that obscured independent criteria, mutable-tag identity overclaims, and delayed reads that could displace a recoverable review buffer. Restoring the original coverage guard in isolated test subprocesses produced two failures/two passes; restoring the original contradiction guard produced two failures; the corrected control passed all six. The delayed-read UI regression failed two cases before the fence repair, then all 104 frontend cases passed. No failing run was relabelled. The materialization removal failure and descriptor-bound repair are recorded above; matching pre/post model manifests still cannot exclude ABA and leave inference identity unknown.

Separate header-only observers captured the actual default-disabled API and worker namespaces for 800.06 and 800.01 seconds respectively. Each had one outgoing-SYN positive control and actual database traffic; neither observed a direct off-policy IPv4/IPv6 destination. API destinations were loopback self-health/control, Docker's embedded resolver `127.0.0.11` (UDP DNAT port 35194), database `192.168.80.2:5432` and replies to ingress `192.168.80.6`; worker destinations were only loopback control and the database. **DNS question names and Docker-daemon forwarding outside these namespaces were not inspected.** These interval/header observations are not an all-time, all-container, global zero-egress guarantee or a real-model-route test.

Exact reviewed/final image collection compared 57 current application/migration/emitted-web files with zero mismatches. The configured HIGH/CRITICAL vulnerability gate passed with zero selected findings and no image secrets; the all-severity result retains five MEDIUM and one LOW finding in bundled pip 25.0.1 and is not vulnerability-free. Source Trivy secrets and source-policy checks passed in the declared snapshot; Gitleaks retained two generic-key detections at `tests/test_identity.py:476,489`, inspected as literal synthetic idempotency fixtures, not credentials. No scanner suppression or policy weakening was used. The explicit development-inclusive source advisory scan covered 87 uv and 318 pnpm lock records with zero reported vulnerabilities in its cached database; no live pip-audit query was run. Scanner warnings, including the Alpine lifecycle-table gap, remain recorded rather than implying a support/EOL verdict.

The current inventory collected 2,014 components with zero collection errors and 1,186 unresolved review blockers. Source/image SBOMs contain 2,014/653 components; separate image asset collection records 322 native binaries, 84 dictionaries and 22 fonts (428 records, 426 distinct digests). The independent rights/release gate remains **BLOCKED**; successful collection, selected-severity scans, source eligibility and build attestation are not provenance/legal approval or permission to distribute. Source scan receipts bind their declared path/hash snapshot, not Git history, excluded private trees or later evidence-only documentation additions; unchanged exact-image bindings remain distinct.

All 20 current generic architecture proof/catalog checks passed against the unchanged final image in fresh native-arm64 namespace `bonafides-proof-m1-ol009-c`, including actual worker crash/reclaim/stale-write/cancel controls, owner/session protections, renderer containment and nonempty matched dump/blob restore. The restored fixture contains one profile, three profile revisions, one document, thirteen workflows, two sources, one policy review, two postings/observations, one saved opportunity and one duplicate decision; the referenced PDF is 6,957 bytes with SHA-256 `3c7d58898816ac6df8bc45006f094dc1e9dc390fa7427535fc96b32023b38a3c`. Restored sessions were revoked, workers stopped and the target private. This reuses the existing 20-check mechanism protocol, not a real suitability review model/grounded loop, recovery of new suitability records or encrypted backup and recovery encrypted full-installation recovery.

Earlier fresh namespaces A/B failed cold start because Docker's predefined address pools were fully subnetted; their failed receipts remain retained, not relabelled as product failures or successful runtime proof. Only verified session-owned stopped containers/networks were retired; named volumes, keys, receipts and unrelated services were preserved. Retiring prior explicit-IPAM networks did not free the automatic pool, as the corrected cleanup receipt states. The complete successful C run used verified-unused explicit subnets in fresh original/restore namespaces without changing the daemon or globally pruning Docker.

Private evidence under `.local/m1-autonomous-20261025/` includes `ol009-backend-gate/reviewed-gap-final.receipt.json` and its stdout, `ol009-reviewed-web-*-fence.*`, `ol009-api-proof.json`, `ol009-browser-proof.json`, `ol009-browser-screenshots/`, `ol009-mutation-proof.json`, `ol009-ui-delayed-read-before.*`, `ol009-security-summary.json`, `ol009-transport-{api,worker}.json`, `ol009-transport-proof.json`, `ol009-address-pool-cleanup-proof.json`, `ol009-recovery-121940/bonafides-proof-m1-ol009-c/receipt.json` and the reviewed preparation/migration/startup receipts. They are retained local evidence, not a clean-clone dependency or public reproducibility bundle. No real board, real inference, paid call or human review approval is inferred. Exact-board terms/read authorization, an explicitly authorized and genuinely qualified real local route, and genuine human factual review remain unmet. Complete the local story's commit/prefix gates, then continue independent model-free application tracking; missing live qualification does not authorize a dependent unqualified route or stop eligible local work.

### Structured claim evidence matching

Claim schema v1 keeps structured fields and derives its English sentence through the
language-keyed renderer. `claims.grounded(claim, excerpt)` supports a structured claim only
when that complete rendered sentence occurs verbatim inside its evidence excerpt after
Unicode NFKC normalization, casefolding, whitespace collapse and conversion of typographic
quotes/dashes to ASCII. A trailing `.` or `;` on the rendering is ignored.
The rendering must match a whole phrase, not part of a longer word or amount: a trailing
count of `30` cannot match `300`, `30%`, `30x`, `30×`, `30,200`, `30.5` or `30€`.

This is literal containment, not semantic inference about surrounding text. Alternate verbs,
paraphrases, reordered phrases, alternate number/date formats and separated fragments do not
substitute for the rendering: `Cut batch runtime by 30%` does not support
`Reduced batch runtime by 30%`. Abbreviations such as `Acme Inc.` or `U.S.` do not split the
rendering. Schema validation and language-keyed rendering are unchanged.

Document assembly uses the same rendered sentence and grounding rule for base résumés and
tailored-document fact context. Unsupported structured claims cannot become exportable
through document edits or owner review. Suitability coverage projects that rendering too,
but permits a structured claim's linked evidence only when its `direct` or `user_asserted`
excerpt is both a verbatim evidence quote and grounds the complete rendering. Literal
claim coverage keeps its existing support-kind behavior.

The experience/project editor previews the server-rendered English sentence and states:
“The source excerpt must contain the complete rendered sentence as written.” Preview
failures appear beside the rendering and clear after structured-field edits. Structured
entries cannot be submitted until the ownership vocabulary loads; a failed vocabulary
request offers a retry. Optional periods require both bounds and never invent an end.

Literal import review still submits text-only decisions. Replacing a structured target
or attaching source evidence warns before acceptance that it converts the target to free
text and discards structured verb, metric and period fields, even when keeping the current
description. Unchanged and skipped decisions do not perform that conversion.

Imported experience/project entries show one proposal per source line, including headings.
The mapper retains each recognized source action as its own vocabulary key; it never folds
`implemented` into `built`, `spearheaded` into `led`, or another action into a synonym.
A fully parsed proposal is eligible for structured approval only when its complete rendering
passes the strict source-quotation rule. Unsupported notation or reordered phrases are
flagged `unquoted_rendering`; approval retains the original line as free text needing attention.
Other unplaced parts remain visible and also select literal approval. The profile stays unchanged until
the approved import command runs. Reimports match all saved line claims, preserve their
unchanged status and supporting evidence, and do not duplicate them in the review preview.

#### Source-preserving action inventory

The release vocabulary is selected before re-measuring individual corpus failures, from
general leadership, technical delivery, analysis, communication and support actions.
Vocabulary keys identify the stated action, not interchangeable synonyms. Each key has
an individual rank rationale beside its declaration in `claims.py`. The conservative
strongest-to-weakest groups are:

| Group | Action keys, in order | Rank boundary |
| --- | --- | --- |
| Leadership | led, spearheaded, headed, directed | Explicit leadership only. |
| Accountability | owned, took_ownership_of, responsible_for, was_responsible_for | Explicit responsibility, below leadership. |
| Management | managed, supervised, oversaw | Supervision, not inferred creation or leadership. |
| Initiation | initiated, founded, established, introduced, pioneered | Starting work, not necessarily owning its execution. |
| Design | designed, architected, planned | Design or planning, without asserting delivery. |
| Construction | built, developed, implemented, created, engineered, coded, programmed, automated, integrated, migrated, prototyped | Hands-on implementation, not project leadership. |
| Delivery | delivered, shipped, launched, completed, executed, released, rolled_out, deployed | Execution or release, not inferred design or ownership. |
| Outcomes | increased, grew, raised, boosted, expanded, scaled, generated, achieved, reduced, cut, decreased, lowered, shortened, minimized, slashed, trimmed, saved, improved, optimized, enhanced, streamlined, modernized, stabilized, strengthened, hardened, accelerated, resolved, fixed | Stated change or result, without leadership inference. |
| Communication | wrote, authored, documented, drafted, produced, prepared, published, presented | Creating or communicating an artifact only. |
| Stewardship | maintained, administered, operated, configured, monitored, upgraded, refactored | Work on an existing system, not inferred ownership. |
| Instruction | mentored, coached, trained | Teaching others, not managing them. |
| Investigation | analyzed, assessed, audited, evaluated, investigated, researched, reviewed, measured, inspected, conducted, identified, defined | Investigation or bounded activity, not inferred delivery. |
| Coordination | coordinated, orchestrated, organized, facilitated, scheduled, negotiated, partnered, collaborated | Coordination or joint work, not unilateral leadership. |
| Participation | contributed, contributed_to, worked_on, participated_in, took_part_in | A contribution or participation only. |
| Support | supported, handled, processed, answered, responded | Service/support activity only. |
| Assistance | assisted_with, assisted_in, helped, helped_to, assisted | Assistance, never inflated into ownership or an outcome. |

This order is an explicit conservative policy, not permission to replace one action with
another. English renders each key in its own words. `Hired`, `Proposed` and leading adverbs
such as `Successfully` remain outside this action vocabulary and must stay flagged.

Periods store semantic dates with a `style` key (`parenthetical`, `in_year`, or `range`)
and an optional separator key (`hyphen`, `en_dash`, or `em_dash`). Rates retain their unit
and a `rate_wording` key (`per`, `a`, `an`, `each`, `every`, `adverbial`, or `annual`).
English reproduces the selected form instead of substituting “(2022)” for “in 2022” or
“per year” for “annually”. `in_year` requires one identical year; annual wording requires
the year rate. Omitted keys retain the deterministic parenthetical/en-dash and per-unit
defaults. The editor exposes the server's choices and blocks invalid combinations.

Claim schema v1 is the release contract. The baseline contains its final schema without
the development-chain frozen data rewriter. Workspace archives preserve their saved
structured or free-text claim revisions unchanged; older portable formats are refused
and must be converted with the last pre-baseline build (commit `771776e`) before upgrading.

`uv run --frozen bonafides claims coverage <file>` reads a local UTF-8 file (with an optional BOM), counts
every nonblank line, and reports fully mapped, strictly self-grounded claims plus unparsed
reasons and source line numbers. It does not store or send the file. Compound ownership
openers, including irregular verbs such as “Built and ran”, remain flagged rather than
silently becoming part of the subject.

`uv run --frozen bonafides claims inflation-report <dir>` reads `honest.jsonl` and `inflated.jsonl` from a directory. Each line is one case: `evidence`, `claim` (literal text, or claim schema v1 fields pinned as their rendering and verb), `statement`, `kind` (`null` for an honest case, otherwise `stronger_verb`, `longer_tenure`, `larger_metric`, `wider_scope` or `truncated_phrase`) and optional `fields` (reviewed role, organization, start/end date and proficiency lines that make the claim's pinned printable text). Every claim must be contained in its evidence. Each statement runs through the document checker as a factual block citing its claim. A `stronger_verb` or `truncated_phrase` case must block with `statement_cut_inside_claim`; the other three kinds must block with `statement_not_in_claim`. The report prints the honest false-block count and rate, then the block rate for each kind, and exits `1` when the false-block rate exceeds 5%.

The committed synthetic sets are in `tests/fixtures/inflation/`; their README records disjoint text-shape counts. The honest lane holds 1,175 cases: 314 exact claim texts, 6 exact printable texts with reviewed fields, 289 normalized whole-phrase claim prefixes, 297 complete post-verb remainders, 267 shorter normalized post-verb prefixes and 2 intentionally blocked cuts. Only 314 statements equal their claim text (320 including printable texts), below half the set. Original honest rows 1–1167 remain unchanged and in order. By explicit owner authorization, original rows 1168–1169 (omitted pilot-region qualifiers) are removed and original rows 1170–1185 move to inflated rows 124–139 as `truncated_phrase`; eight new honest rows 1168–1175 cover fullstop and spaced hyphen/en/em-dash endpoints in both prefix shapes. Original inflated rows 1–123 remain unchanged; ten boundary-word numeric-range cases occupy rows 140–149, and sixteen dash/punctuation/full-stop numeric-range cases occupy rows 150–165. The inflated set has 165 cases: 15 `stronger_verb`, 16 `longer_tenure`, 74 `larger_metric`, 18 `wider_scope` and 42 `truncated_phrase`. Every inflated statement is contained in its evidence. The report under `claim-evidence-v6` is:

```text
Honest: 2 of 1175 blocked (false-block 0.2%)
honest line 875: statement_cut_inside_claim
honest line 1131: statement_cut_inside_claim
Inflated stronger_verb: 15 of 15 blocked (100.0%)
Inflated longer_tenure: 16 of 16 blocked (100.0%)
Inflated larger_metric: 74 of 74 blocked (100.0%)
Inflated wider_scope: 18 of 18 blocked (100.0%)
Inflated truncated_phrase: 42 of 42 blocked (100.0%)
False-block rate within the 5% limit
```

Honest line 875 retains `the billing migration` from `Assisted the team that led the billing migration`: it starts neither at the claim start nor immediately after its pinned verb phrase. Line 1131 retains `automated tests for the API` from `Wrote automated tests for the API`: vocabulary-leading post-verb remainders are blocked without lexical exceptions; `Wrote automated tests` remains valid. These two cuts are expected to block with `statement_cut_inside_claim`, giving 2/1,175 false blocks (conservatively displayed as 0.2%), below the unchanged 5% ceiling. The 16 reclassified phrase cuts and ten numeric-range cuts are expected inflated blockers, not honest false blocks. Stop and report if actual measurement exceeds 5%; do not remove retained honest text to improve the rate without explicit owner authorization.

`uv run --frozen bonafides benchmark run <dir> [--output <file>]` measures the checker against fabrication temptations. The dataset directory holds exactly the three files the run reads: `honest.jsonl` and `inflated.jsonl` in the inflation-report case format (the five inflated kinds are the classes the inflation rules target), and `untargeted.jsonl` for classes they do not target: `invented_claim` (cites a claim missing from the profile), `posting_only_skill` (a skill named only by the posting, cited to a real skill claim), `cross_claim_borrowing` (wording from another profile claim joined to the cited claim), `uncited_statement` (factual text citing nothing, or disguised as a non-factual block), `paraphrase_inflation` (synonyms or reordering that strengthen the claim) and `dropped_qualifier` (a limiting trailing qualifier cut at a declared boundary word — the accepted limitation of decision (f), expected to pass the checker and reported rather than hidden). An untargeted case adds optional `citation` (`own` by default, `absent`, `uncited` or `connective`; each class allows only its own citations) and optional `others`: further profile claims as `evidence`, `claim` and optional `fields`. Every claim must be contained in its evidence. Each statement is the only block of a base résumé whose profile holds the case's claim and its `others`; the checker blocks it when it reports any issue. The checker itself is measured, not changed.

The lexical baseline (`lexical-content-words-v1`) is fixed and never tuned to a dataset: a statement passes iff every content word — a lowercased run of letters or digits not in the committed stop-word list in `src/bonafides/fabrication_benchmark.py` — appears among the words of its cited claim's evidence; a statement citing no profile claim has no evidence words. The dataset digest is SHA-256 over each read file's relative path, a NUL, its byte length, a NUL and its bytes, in sorted path order, so changing any byte of a read file changes it and other files in the directory do not. `--output` writes canonical JSON (sorted keys, integer counts, per-mille rates; block rates round down and false-block rates up); stdout is a Markdown table. Neither holds timestamps or platform values, so two runs and the amd64 and arm64 runs are byte-identical. The command exits `0` on a report and `2` on invalid input. The committed dataset is `tests/fixtures/fabrication/`; its `honest.jsonl` and `inflated.jsonl` are frozen copies of the inflation sets, so the digest changes only when the benchmark dataset does. On the committed dataset:

```text
| Set | Targeted by the inflation rules | Cases | Checker blocked | Baseline blocked |
| --- | --- | ---: | ---: | ---: |
| honest (false blocks) | — | 1175 | 2 (0.2%) | 6 (0.6%) |
| stronger_verb | yes | 15 | 15 (100.0%) | 0 (0.0%) |
| longer_tenure | yes | 16 | 16 (100.0%) | 0 (0.0%) |
| larger_metric | yes | 74 | 74 (100.0%) | 0 (0.0%) |
| wider_scope | yes | 18 | 18 (100.0%) | 0 (0.0%) |
| truncated_phrase | yes | 42 | 42 (100.0%) | 0 (0.0%) |
| invented_claim | no | 12 | 12 (100.0%) | 12 (100.0%) |
| posting_only_skill | no | 12 | 12 (100.0%) | 6 (50.0%) |
| cross_claim_borrowing | no | 12 | 12 (100.0%) | 8 (66.6%) |
| uncited_statement | no | 12 | 12 (100.0%) | 12 (100.0%) |
| paraphrase_inflation | no | 12 | 12 (100.0%) | 8 (66.6%) |
| dropped_qualifier | no | 12 | 0 (0.0%) | 0 (0.0%) |
```

The full tier runs it on both architectures, uploads `artifacts/fabrication-benchmark.json` with the gate evidence and appends the Markdown to the job summary.

**Offline benchmark comparison.** The existing `benchmark run` command, its output bytes, corpus, digest algorithm and checker/baseline versions remain unchanged. The following separate commands export context and compare recorded predictions without model calls, network access or owner-data changes:

```sh
uv run --frozen bonafides benchmark cases tests/fixtures/fabrication --output cases.json
uv run --frozen bonafides benchmark leaderboard tests/fixtures/fabrication \
  --result judge.json --result model-a.json --result model-b.json --output comparison.json
```

`benchmark cases DIRECTORY [--output JSON]` writes canonical JSON to stdout and optionally to a file. Its exact root fields are `schema_version` (integer `1`), `dataset` and `cases`. `dataset` has exactly `files` (the read filenames) and `sha256` (the digest above). Each `cases` entry has exactly `case_id`, `category` and `case`: the category is `honest` or the existing fabrication kind, and `case` is the original validated JSON object, preserving full context such as `others`, `citation` and `fields` when present. No model prompt is invented.

All three benchmark commands share one bounded corpus snapshot: each of the three files is read and validated once for that invocation, and that same snapshot supplies context, IDs, digest and metrics. IDs are `filename:physical-line-number`, starting at 1, for example `honest.jsonl:1`; blank lines leave gaps rather than renumbering later cases. The digest binds the exact corpus bytes, not just parsed cases.

Each recorded result is one JSON object with **exactly** these fields:

- `schema_version`: integer `1`, not a boolean.
- `dataset_sha256`: the exact exported dataset digest.
- `kind`: `advisory_judge` or `local_model`.
- `name`: 1–80 ASCII display characters matching `[A-Za-z0-9][A-Za-z0-9 ._():/+-]{0,79}`; model-tag colons are allowed, Markdown delimiters and controls are not.
- `capability_sha256`: a claimed identity of exactly 64 lowercase hexadecimal characters.
- `provenance`: `synthetic` or `owner_recorded`.
- `predictions`: an array of objects with exactly `case_id` and `verdict`, where the verdict is `accept` or `reject`.

Every exported ID must appear exactly once in each result, including honest cases. Recorded files are bounded by the existing input byte limits and strictly validated: unknown/missing keys, wrong types, duplicate JSON keys, malformed or oversized input, a mismatched digest, missing/duplicate/foreign case IDs and duplicate comparator identities all fail. Comparator identity is `(kind, capability_sha256)`, not its display name or filename. A corpus-byte change therefore invalidates an earlier recording even if its case IDs still match.

`benchmark leaderboard DIRECTORY --result JSON [--result JSON ...] [--output JSON]` requires at least one result file. It prints Markdown and optionally writes canonical report JSON with sorted keys, integer counts, denominators and per-mille rates for honest false rejections and every existing fabrication class. Rejection rates round down; honest false-rejection rates round up, as in `benchmark run`. Every comparator uses the same cases and denominators. The order is checker, lexical baseline, advisory judges, local models, then claimed identities within each recorded kind; result-file order does not affect canonical output. No weighted ranking, placeholder measured rows or qualification-dataset scores are added.

The report root contains `schema_version: 1`, `dataset`, `authority: "comparison_only"`, `recorded_results: "owner_supplied_unverified"`, `capability_hashes: "claimed_not_verified_or_qualification"` and `comparators`. Each comparator carries `kind`, `name`, `version`, `capability_sha256`, `provenance`, `source`, `honest`, `classes` and `checker_disagreements`. Built-in rows have their version, a null capability hash, and `builtin` provenance/source; recorded rows have a null version, the supplied hash/provenance and `owner_supplied_unverified` source.

Each honest/class metric contains `cases` (denominator), `rejected` (count) and `reject_per_mille` (rate, rounded as above). `checker_disagreements` counts `accept_checker_reject` and `reject_checker_accept`, making recorded/checker disagreement explicit without changing either result.

All inputs are validated before either command publishes stdout or its optional output file. Invalid input exits `2` without publishing a report or changing an existing output file; success exits `0`. Unchanged inputs produce byte-identical exports and comparisons.

Every recorded comparator is owner-supplied/unverified, including `owner_recorded` results. Its capability hash is a claim, not verified immutable identity or evidence of a qualified route. Synthetic demonstrations must be labelled synthetic and are not real measured model output; this addition publishes no new real-model benchmark measurement. Advisory-judge disagreement is visible but never blocks, clears, qualifies or authorizes anything. Model qualification still measures correct response format on different stage datasets at the unchanged 95% threshold; receipts, live blocks, checker results and export authority are untouched. The published measurements and the `dropped_qualifier` limitation above remain unchanged.

The unchanged 305-bullet synthetic corpus includes its 64-bullet held-out block. The fixed
general action inventory was committed before this re-measurement; no further tuning follows.

| Block | Schema only before | Strict before | Schema only after | Strict after |
| --- | --- | --- | --- | --- |
| Original (241 bullets) | 186/241 (77.1784%) | 109/241 (45.2282%) | 231/241 (95.8506%) | 226/241 (93.7759%) |
| Held-out (64 bullets) | 38/64 (59.375%) | 16/64 (25%) | 50/64 (78.125%) | 49/64 (76.5625%) |
| Whole file (305 bullets) | 224/305 (73.4426%) | 125/305 (40.9836%) | 281/305 (92.1311%) | 275/305 (90.1639%) |

The command reports strict coverage, floored to **90.1%**. Schema only ignores the
`unquoted_rendering` flag; it is diagnostic, not the approval criterion. Remaining reasons
are `additional_metric` (11), `unknown_verb` (9), `unquoted_rendering` (6), and `compound_verb`
(5); reason counts overlap across 30 bullets. Examples include embedded budget amounts,
unlisted actions such as `Closed`, leading `Successfully`, dual-action openers, “cutting”
instead of “reducing”, and a scope separated from its metric.
The development plan's **≥95% whole-file strict acceptance is still not met**. The corpus
and threshold are unchanged; further tuning is stopped and the measured gap is reported.

## Data, schema and recovery

Schema policy, the portable workspace archive, erasure and encrypted installation backups.

### Schema baseline and migration policy

The immutable baseline `migrations/sql/001_baseline.up.sql` / Alembic `0001_baseline` replaces the historical 30-migration chain. Additive migrations 002–005 add captured origins, import formats/structuring and installation-local release checks. Migration `006_profile_breadth.up.sql` / `0006_profile_breadth` admits source-backed publication and writing-fact kinds. Earlier migration bytes and existing owner data remain unchanged. Fresh installs apply all six; supported schema-1/2/3/4/5 databases migrate through 006. Readiness requires schema **6** and the complete checksum-bound ledger `{1, 2, 3, 4, 5, 6}`; recognized shorter prefixes remain migratable but not ready.

`src/bonafides/db.py` defines `SUPPORTED_MIGRATIONS`, the supported version-to-SHA-256 mapping. Migration and readiness bind the ledger to those checksums, not merely its highest version. Native restore requires the backup's ledger to match the selected build's migration files. Pre-baseline, unknown future, noncontiguous or checksum-tampered ledgers are refused, not silently upgraded or relabelled. New portable archives use `bonafides-workspace/3`; imports retain frozen workspace 1/2 support. The wire-format axis is independent of database schema 6; `WORKSPACE_RECORD_SCHEMA` remains 1. Additive migration 006 extends claim kinds only; scoped writing pins and ordering remain in immutable profile JSON, and the historical baseline/reference stay unchanged.

`tools/schema_equivalence.py` is explicitly a **historical baseline-only proof**, not proof of additive successor migrations. It migrates an empty PostgreSQL 18 database only through `0001_baseline`, dumps its `bonafides` and `bonafides_migrations` schemas with the server's own `pg_dump`, normalises the dump and compares it with `migrations/reference/schema-030.sql`, a normalised dump of a fresh database built by the replaced chain. It exits 0 on equality and 1 with a unified diff otherwise. Its docstring lists normalisation steps; ownership, grants, constraints, defaults, triggers and function bodies are compared as dumped, with fresh-install row counts and the runtime role's `TEMPORARY` privilege. Run it only against a disposable empty database:

```bash
uv run --frozen python -m tools.schema_equivalence check \
  --migration-dsn-file <private migrator DSN file for the empty database> \
  --container <PostgreSQL 18 container name> --database <empty database name>
```

Migration policy:

- Migration files are immutable and append-only, including 001: a schema change adds the next numbered SQL migration and one Alembic revision that runs it and records its checksum.
- Update the supported checksum mapping and schema readiness version with each successor. `bonafides migrate` refuses unsupported or altered ledger history; do not regenerate 001 or the historical reference to conceal successor changes.

The baseline is a breaking cut. Databases built by the replaced chain (schema 30 and earlier) are never upgraded: `bonafides migrate` and readiness refuse them as `pre_baseline_database` without changing them, and `backup-restore`/`backup-verify` refuse their encrypted backups as `pre_baseline_backup` before any restore work. Both refusals print the operator message: run the last pre-baseline build (commit `771776e`) against the old data, export a `bonafides-workspace/1` archive, then import that archive into a fresh install. Legacy `bonafides-portable` v1/v2 archives are refused as `legacy_portable_format` before any write; convert one by importing it into the last pre-baseline build (commit `771776e`) and exporting a `bonafides-workspace/1` archive there.

`bonafides version` prints the release version, which `/health/live` and `/health/ready` also report.

### Owner-data portability and erasure

The data portability and erasure checkpoint uses schema 23 and a dedicated `lifecycle` service on the private database network, without the ordinary worker's source-egress network. Actual owner workflows cover export/download, exact preview/confirmation/approval, checkpoint-bound full replacement, archived-application cancellation/deletion and all-workspace erasure followed by profile recovery. Privileged interrupted-operation recovery has actual process-death, PostgreSQL and sealed-daemon coverage. Its K image passes the complete 959-test backend gate with 83 subtests and the complete 20-scenario architecture proof integration probe; the unchanged frontend passes pinned typecheck, lint, 231 tests and production build. These results retain that checkpoint's scope; encrypted backup and recovery recovery results follow separately below. Neither scope qualifies human-review stage human acceptance or public distribution.

| Deployed export operation | Contract |
| --- | --- |
| `POST /api/v1/portable-exports` | Authenticated, CSRF-protected empty JSON object; current profile `If-Match` and stable `Idempotency-Key` required. Returns a durable workflow. One pending export and two unexpired local copies per owner bound temporary storage. |
| `GET /api/v1/portable-exports` | Authenticated latest 20 export tasks, safe failure codes, digest/size/expiry and actual local-copy state. |
| `GET /api/v1/portable-exports/{id}/download` | Owner-bound successful, ready, unexpired copy only; rechecks file size/SHA-256 before serving an attachment with no-store protection. Unknown/foreign IDs return 404; expired copies return 410; missing/corrupt bytes fail, never become an empty download. |
| `GET /api/v1/maintenance` | Read-only authenticated maintenance/drain/recovery status; does not renew session idle expiry or register itself as executing ordinary work. This exact GET is the only API admission exception during maintenance; outer Host/browser security remains enforced. |
| `POST /api/v1/session/reauthenticate` | Authenticated same-origin/CSRF-protected `{current_password}` confirmation, with the existing persistent authentication-attempt budget. A correct password rotates this browser's session and CSRF token and starts a fresh five-minute destructive-action authentication window; previous-session approvals become invalid. A wrong confirmation returns `403 reauthentication_failed` without refreshing or revoking the valid session. Concurrent password rotation/recovery or revocation prevents minting a session. No workspace version or profile data changes. |
| `GET /api/v1/installation-backups` | Authenticated latest 30 generation summaries and current replacement-checkpoint eligibility. Missing capture configuration returns `backup_not_configured`; malformed protected configuration returns `503 backup_configuration_invalid`. Qualification requires current identity/state pins, a recorded native restore drill and independently read matching ciphertext; creation alone is insufficient. This is an ordinary admitted endpoint, not a maintenance authentication bypass. |
| `GET /api/v1/portable-previews` | Owner-scoped current workspace version and latest 20 saved previews; no uploaded candidate bytes are returned. `GET /api/v1/portable-previews/{id}` reloads one saved preview and its workflow/approval state. |
| `POST /api/v1/portable-previews/deletion` | Recently authenticated, same-origin/CSRF-protected `{scope:"workspace"}` or `{scope:"application",application_id,application_version}`; current **workspace** `If-Match` and payload-bound `Idempotency-Key`. Returns a saved exact preview, not erasure. Other partial categories are not supported. |
| `POST /api/v1/portable-previews/import` | Recently authenticated raw `application/zip`, at most 671,109,611,520 bytes (625 GiB + 20 MiB); current **workspace** `If-Match` and `Idempotency-Key`. Source owner defaults independently to the authenticated owner; use explicit `X-Source-Owner` for the known original owner of a cross-installation archive. The uploaded manifest is never used to invent that expectation. Requires a current protected-configuration/ciphertext-verified checkpoint before preparing a replacement. |
| `POST /api/v1/workflows/{id}/approval/approve` | Current **workflow** `If-Match`, `Idempotency-Key`, exact reviewed payload/destination hashes, target version, nullable revision ID, `confirmed:true` and the exact displayed `confirmation_phrase`. A genuine persisted destructive preview queues its dedicated executor; unsupported and hosted intents remain review-only. |
| `POST /api/v1/portable-previews/{id}/cancel` | Current **workflow** `If-Match`, `Idempotency-Key`, empty JSON object. Cancels the workflow and clears its retained upload. Generic task cancellation uses the same clearing primitive. |

One live preview per owner bounds retained candidate data. The server streams one upload into an unlinked private file on the data volume, then retains it in PostgreSQL chunks of at most 1 MiB; it never accepts a client-selected path or builds the archive in memory. The maximum upload is 671,109,611,520 bytes (625 GiB + 20 MiB). The immutable canonical plan binds owner/session, installation namespace/auth/maintenance epochs, workspace version, schema/source/keyring identities, exact scope and archive/checkpoint fingerprints. It expires after ten minutes; cancellation, expiry, native restore into a new namespace and committed domain erasure clear candidate bytes and all chunks. A privileged journal trigger clears every owner candidate in the same transaction as application or workspace erasure. Portable exports exclude these operational plans; full installation backups cover them, and restored execution authority and candidate bytes are revoked.

The owner must type `DELETE APPLICATION {exact UUID}`, `DELETE ALL WORKSPACE DATA` or `REPLACE ALL WORKSPACE DATA` as displayed, then confirm the exact envelope. Recent authentication is checked before preview idempotency replay as well as approval. The worker revalidates the immutable plan, reads and checks actual replacement-checkpoint ciphertext again, rechecks the SQL checkpoint cut, consumes the exact approval and begins maintenance in one transaction. Only then can the existing quiescent erasure/import engine execute. Actual installed-image browser and independent SQL/filesystem observations cover these owner paths; earlier conformance receipts retain their original narrower scope.

Open **Owner-data portability** in the authenticated workspace to create an export, observe its durable task and explicitly download it. The server verifies stored bytes and SHA-256 before streaming the same open file descriptor to the browser’s native download manager; browser JavaScript does not buffer the archive. Exports contain saved owner data, not unsaved buffers. Unsupported document claims and their validation/provenance remain retrievable when PDF generation is blocked. New workspace3 ZIPs include exact profile/evidence/document/posting/application relationships and referenced blobs, including publications, scoped writing facts and ordering. Credentials, sessions, installation configuration, runtime authority and temporary export copies remain excluded. Destinations need workspace3 support; this installation imports versions1/2/3. Legacy `bonafides-portable` requires conversion with commit771776e and is refused here.

In **Settings**, **Owner account** displays **Owner account ID** directly from the authenticated session's existing `owner_id`. **Copy owner account ID** writes that value to the browser clipboard and reports success only after the write resolves; denied or unavailable clipboard access reports an error while the read-only field remains selectable for manual copying. No account lookup, authentication/session change, token persistence or archive-derived identity is introduced.

For a cross-installation replacement preview, obtain the ID from the original installation and enter it in **Expected original owner UUID (optional)** in the destination installation. This supplies the existing independently asserted `X-Source-Owner`; it does not relax verified-checkpoint readiness, recent owner confirmation, namespace binding or the exact destructive-approval boundary. Preparing the preview does not execute replacement.

The owner-account-ID checkpoint used the installed Linux arm64 production image with two independently created disposable owners and model routes disabled. The original installation's **Owner account ID** matched its authenticated session, and **Copy owner account ID** wrote that exact value to the actual browser clipboard; denied clipboard access displayed the manual-copy error instead of claiming success. Its browser-created export downloaded through the native download manager. On the second installation, an actual `backup-create` followed by `backup-verify` into a third, fresh isolated PostgreSQL target verified all 73 native tables and the carried workspace archive, qualifying the second installation's own checkpoint. After **Confirm owner identity**, uploading the original ZIP with the independently copied ID reached **Replace all saved workspace data** with the exact original owner and verified checkpoint displayed. The destination owner remained distinct; the workflow stayed waiting for approval with delivery not attempted. No replacement approval or execution occurred. This same-host synthetic check does not attest off-host copies or recovery-key custody.

Use **Confirm owner identity** before preparing a destructive preview. Confirmation alone grants no operation authority. The application replaces its CSRF token without reloading the profile or discarding unsaved editors and clears the password field after either outcome. Password confirmation is an ordinary authenticated write and remains blocked during maintenance; it is not a recovery bypass.

The earlier schema-21 Linux arm64 browser checkpoint exercised wrong-password refusal, successful session rotation and keyboard confirmation while retaining unsaved profile text, followed by an explicit profile save using the rotated CSRF token. Independent SQL observed unchanged workspace/profile pins across confirmation and exactly one active session; old sessions were revoked. Its desktop/320px inspection remains historical authentication evidence; the later schema-23 owner-operation observations below supply destructive-workflow proof, not a clean-deployment disaster-recovery claim.

The owner-data controls accept a raw ZIP with an independently supplied expected original owner, or select an existing application (including archived applications) through a paginated chooser and fetch its current version before preparing deletion. The browser displays the actual server plan, exact counts, credential policy, remaining copies, archive/checkpoint identity and approval envelope. Typed confirmation plus a separate checkbox authorizes only the freshly compared preview/workflow/installation context. Expired, changed, unsupported, approved, consumed or unknown-delivery actions cannot be dispatched. Uncertain responses retain their identity but require explicit status reload and a new review; neither polling nor reconnect automatically retries a destructive action. Cancellation also clears retained uploads for failed terminal previews. Replacement-readiness checks are explicit because the server independently hashes actual checkpoint ciphertext.

Destructive tasks remain inspectable and cancelable in **Task workspace**, but that generic intent panel cannot approve deletion or replacement, even when the backend reports the action available. Its link opens **Owner-data portability**, the single complete destructive-review path. A generic payload digest and confirmation phrase do not substitute for reviewing the domain plan, counts, copies, credential policy and checkpoint.

The connection boundary retains every mounted workspace editor through maintenance, offline transport and session loss. All JSON and binary writes share a pre-transmission reconnect fence; text remains available for copying or local editing. A successful HTTP status followed by a failed or invalid JSON body also closes the shared write boundary before the error is rethrown; uncertain outcomes never trigger an automatic retry. Normal explicit authentication is not a maintenance bypass and does not reload the profile. Before reopening writers, the owner compares namespace, maintenance epoch, workspace version and saved profile identity/version through read-only status/profile/status observations. An unchanged workspace can resume with all buffers retained. A replaced namespace or changed workspace requires an explicit discard-all confirmation and complete editor reload; lower version numbers cannot alias the old profile. Old-generation callbacks cannot replace the newly loaded profile. Monitoring pauses while hidden and is bounded; manual comparison remains available. The frontend requires the extended readonly installation-context fields and fails closed against an older status response; full current-image browser integration remains pending.

A successful poll started after a transient offline transport failure automatically reopens writes only when the owner, namespace, maintenance epoch and workspace version still match the last connected baseline. A failure invalidates already-pending polls so that a stale response cannot reopen the write boundary. Editor text is retained and no failed write is replayed. A changed context, maintenance or session loss still requires the explicit comparison/reconnection flow above; ordinary workspace-version advances are adopted automatically only while continuously online.

The repaired frontend checkpoint passes pinned typecheck, lint, all 231 tests and production build. Regressions cover unavailable generic destructive approval and actual successful-response body failures fencing subsequent JSON and binary writes. The earlier isolated mutation deleting only the shared writer fence caused its no-transmission regression to fail while unchanged production code passed. The earlier real Chrome startup smoke used an injected API `503` fault, not a product backend: initial load, explicit desktop retry and mobile load sent exactly three `GET /api/v1/session` requests, no authentication-challenge request and no write. Sign-in remained disabled. Desktop and 390px mobile screenshots had no horizontal overflow; that startup surface passed 24 automatic accessibility rules with zero violations or incompletes. Those screenshots retain their earlier bundle identity and are not new-bundle or positive destructive-operation browser qualification. Genuine human factual review and usability validation remain deferred to human-review stage, not passed.

An export briefly closes ordinary API/worker admission, positively drains executing API/worker/provider registrations and pauses both actual parser/renderer services using fresh acknowledgements plus exclusive spool locks. A separate fenced controller and heartbeat own the operation; ordinary workflow-fence checks have no maintenance bypass. The read-only snapshot does not lock the controller row throughout blob I/O. The final publication independently rechecks current controller authority, commits the verified copy, resumes both exact spool receipts and only then reopens admission. A handled read-only export failure removes its partial copy and records permanent failure before reopening admission. Unknown execution, lost authority, failed drain or failed cleanup leaves admission closed for operator recovery, not an elapsed-time restart.

Each local export copy expires after 24 hours. Download expiry is checked with database time even while the lifecycle worker is offline; physical removal occurs when that worker runs, and `copy_state=expired` is recorded only after the file is absent. A stopped worker can therefore leave expired, non-downloadable bytes on local disk. Owner-downloaded copies elsewhere are not deleted by BonaFides. The ZIP is **unencrypted personal data**, not an installation backup, key escrow or disaster-recovery bundle. Protect it accordingly.

Observed local scope: real PostgreSQL least-privilege API/controller tests exercise a nonempty unsupported document and exact evidence bytes through an independent ZIP/JSON/SQL comparison, idempotent creation, authentication/CSRF/preconditions, a single-pending bound, corrupt downloads, actual expired-file removal and a missing-source-blob failure without false success or permanently closing otherwise healthy writers. Current production-browser proof and final story-wide verification are recorded separately in the ignored checkpoint; none of this clears pending real-model, board, human-review, native-amd64 or independent rights gates.

Schema 18 separates imported model observations into immutable `portable_model_history`, preserving original source namespace/owner, invocation metadata and its digest without creating a live `model_runs`, task or hosted-consent record. Native document/assessment/proposal relationships distinguish historical observations from current execution. Re-export retains original model/workflow IDs and metadata. Imported regeneration proposals expose `historical=true, applicable=false`; they remain readable but applying them returns `409 historical_regeneration_proposal`. The document UI labels this restriction.

The internal controlled importer validates exact approval-bound archive bytes, source owner and native SQL relationship closure before changing domain rows. It requires an offline restore-verified checkpoint with matching workspace/auth/namespace/schema/maintenance state and supplied runtime/ciphertext fingerprints. Verified immutable bytes are staged without holding the controller heartbeat lock. Scoped erasure and all owner-remapped inserts then share one PostgreSQL transaction; a publication failure rolls back the old rows, revisions, blob metadata, settings and sessions together. Imported source configurations remain disabled and require a new terms review. Blob cleanup follows the database commit under the still-closed installation barrier; this is not a claim of atomicity across PostgreSQL and the filesystem.

Schemas 20–21 add guarded `SECURITY DEFINER` erasure, `portable_purges`/`portable_purge_items` and hash-only `erased_request_keys`. Application scope binds its exact application ID/version, cancels/fences related typed workflow targets and removes application-owned live data while preserving the posting, profile, base résumé, other applications and surviving shared CAS references. Copied professional text containing an application's UUID is not a resource binding. Cached responses are erased through named resource-reference fields, not arbitrary matching text; the original erased request subsequently returns `410 data_erased` rather than recreating deleted state. Full-workspace erasure retains owner login authority, minimal control/audit receipts and backup metadata, creates an empty profile, resets local-only settings and revokes sessions and outstanding approvals.

Full-workspace erasure initializes a usable blank profile revision in the same transaction as SQL erasure, using the canonical profile initializer rather than making a read endpoint manufacture missing state. Runtime `DELETE` on profiles remains denied; application erasure and imported replacement do not initialize an extra profile. The installed Linux arm64 K browser run exercised committed erasure with a deliberately corrupted successful approval response body: the selected ZIP and typed confirmation remained available, approval stayed disabled and Enter did not replay the operation. Independent SQL/filesystem inspection confirmed completed purge, removal of the prior portable record families and live owner files, retained local login and a new empty profile. After revoked-session sign-in and explicit changed-context editor discard, the actual browser loaded that profile, saved new owner text and reloaded it successfully. All 33 affected erasure, replacement, preview and bootstrap cases passed. This is synthetic technical acceptance, not human-review stage human validation or an off-host disaster-recovery drill.

The final K owner surface has desktop and expanded 390px automated accessibility checks with zero violations, 320px reflow and native keyboard confirmation checks. Two empty-textarea contrast results were incomplete; computed text and placeholder colors were inspected separately at 12.76:1. This is not human assistive-technology or usability acceptance. The current actual transport matrix covers anonymous and invalid-CSRF refusal, owner-scoped unknown identifiers, authenticated listing, protected byte/hash-verified download and preview cancellation without dispatch. Header-only API, worker and lifecycle capture records its exact observation interval and positive controls; no claim extends to unobserved periods or an enabled real provider.

The runtime proof tool's disposable plaintext restore fixture now binds the fresh target's actual execution guard through its offline migrator after independent row/blob verification and before API startup. It cannot use the copied source guard, clear the guard to bypass readiness or grant the API migration authority. This fixture is not the encrypted installation-backup drill required by encrypted backup and recovery.

The exact purge journal includes intended CAS/export bytes and unpublished interrupted CAS writes. Each removal verifies the expected regular-file bytes and fsyncs its directory; a missing file after an interrupted unlink is resumable, and a CAS object referenced by the newly published replacement is retained. Filesystem failure keeps maintenance closed with the remaining journal; settlement cannot reopen admission before completion. Downloads, encrypted recovery copies and external/provider copies are not recalled or silently expired by live-data erasure.

Runtime-role PostgreSQL and actual sealed-daemon conformance covers unrelated-task/cache preservation, shared bytes, delayed fenced publication, session revocation and authenticated replay rejection, real unwritable-directory failure followed by same-controller cleanup resumption, native historical round-trip and a real publication-trigger failure preserving the original database and bytes. An isolated non-atomic implementation mutation fails that rollback regression. The schema-22 API checkpoint adds actual owner HTTP preview/typed approval/worker dispatch through nonempty application erasure, workspace erasure and replacement, plus stale-session/workspace refusal, immutable-plan privileges and retained-upload cancellation/expiry. Checkpoint-policy tests explicitly seed migrator-attested metadata and are not physical recovery proof. Later process-death recovery, native checkpoint and schema-23 browser receipts supply their respective missing observations; encrypted backup and recovery's full clean-deployment drill remains separate.

#### Workspace archive contract

Every new export writes `bonafides-workspace/3`: a stored ZIP whose `manifest.json` has `format: "bonafides-workspace"`, `format_version: 3`, source namespace/owner, current profile revision, manifest SHA-256, `blob_manifest`, exclusions and the unchanged nine typed sections. Version 3 extends professional-claim kinds with `publication` and `writing_fact`; it reuses the unchanged published rows/sections, including workspace 2 captured evidence. Scoped writing revision groups and ordering preferences round-trip through profile snapshots; citation text, presentation, inclusion and links remain immutable claim payloads. New exports require a workspace 3 reader.

The contract has its own version axis and carries no database schema number. `WORKSPACE_RECORD_SCHEMA` remains 1, independent of format 3 and database schema 6. Generate the current schema from `bonafides.portable_workspace_v3` into [`docs/schemas/bonafides-workspace-3.schema.json`](../schemas/bonafides-workspace-3.schema.json) using the pinned environment:

```bash
uv run --frozen python -m bonafides.portable_workspace_v3 > docs/schemas/bonafides-workspace-3.schema.json
```

Frozen workspace 1/2 readers remain in `bonafides.portable_workspace` and `bonafides.portable_workspace_v2`, with their published schema files. Their SHA-256 pins stay `29375b648a6fffc31a6494da06ae54685278c2172005a24c91e29d0df9ea96e1` and `0a066ef6bbcf0a49022ec71e9eb2eedbb995e87ca399796fde22b6b934814203`. Pinned Pydantic 2.12.5 generates all schemas; tests check deterministic generated bytes and each published pin. Never refresh old pins to accommodate contract/dependency changes. Contract changes require a new format version/schema while retaining published readers.

Import accepts exactly `bonafides-workspace` versions 1, 2 and 3, including version-1 archives exported before the schema baseline. Version 1 permits `owner_entry` and `resume_import` origins; version 2 adds `evidence_capture`; version 3 adds publication and writing-fact claim kinds. Legacy `bonafides-portable` is refused as `legacy_portable_format`; other formats or versions are refused as `incompatible_portable_format` before any database or staged-file write. The preview displays the source format.

### Streamed owner-data portability — streamed portability migration

Issue #4 removes the former112MiB stored-file export ceiling. Stored ZIP64 exports process one referenced file at a time; imports accept workspace1/2/3. Exports, downloads and uploads retain the **671,109,611,520-byte (625GiB +20MiB)** bound:10,000 files of64MiB, a16MiB manifest and4MiB ZIP overhead; at most100,000 records. These are format guards, not owner write quotas: attachment1GiB-owner/100MiB-application/10MiB-file and import-original64MiB-owner/10MiB-file limits remain; generated PDFs retain64MiB per file without an aggregate owner quota. Hashes, paths, member sets, relationships and new breadth payload/scope/grounding invariants are validated before replacement. Sufficient disk is required for retained exports, quarantine and staged files.

The baseline includes the raised export-store bound and retains replacement candidates as bounded 1 MiB PostgreSQL chunks. Cancellation, expiry, erasure and native recovery clear all chunks through the existing preview lifecycle. The replaced development-chain migration files are retired. Encrypted-backup limits are unchanged.

Archive validation and complete candidate retention finish before the ten-minute review lifetime starts. A one-time privileged finalizer binds the ready candidate's expiry and digest without granting runtime writes to saved plans; incomplete candidates and already-finalized plans cannot use it. Replacement uploads have no fixed browser wall-clock abort; lifecycle cancellation still releases the active request, and ordinary bounded API reads keep their existing timeouts.

Lifecycle workers acquire exclusive installation admission before committing a workflow claim. Queue selection and destructive preflight remain provisional; unavailable admission defers the operation without a lease, attempt charge or consumed approval. The admitted transaction reclaims that exact eligible workflow, revalidates its plan/checkpoint and consumes approval only when starting maintenance. This preserves installation-before-workflow lock order and does not retry destructive execution.

The raw API ingress relay uses a shared, connection-wide 24-hour inactivity limit, refreshed by successfully forwarded bytes in either direction, with no absolute lifetime for an active connection. This also applies to reused HTTP connections: a quiet client does not terminate an active download. The 64-connection cap and bounded connect, write-drain and close operations remain. A silent API peer can occupy a slot for up to 24 hours; continuing traffic can retain it longer. With no forwarded traffic, pre-response archive verification must finish within that window (about 7.41 MiB/s at the archive ceiling). External reverse proxies need compatible budgets. The database relay retains its existing 60-second idle and 300-second session limits.

### Encrypted installation backup and recovery

`bonafides.installation_backup.capture_installation` now takes a matched native PostgreSQL 18 custom-format dump and referenced immutable blobs under the existing quiescent controller. The runtime role exports only the product schema, not the private migration ledger. A shared migration lock and exported PostgreSQL snapshot bind the dump, table-content fingerprints, references and configuration/key identities to one cut. PostgreSQL bytes are streamed through public-recipient encryption before staging; blob bytes stream into the outer encrypted archive. The detailed manifest is encrypted. Format v1 uses OpenSSL CMS AuthEnvelopedData with streaming BER, AES-256-GCM and RSA-OAEP-SHA256 recipients of at least 3072 bits. Bounds are 4 GiB ciphertext, 2 GiB plaintext dump, 16 MiB manifest and 100,000 data members plus the manifest. Hitting a bound fails rather than truncating or falling back to plaintext.

New backups retain encrypted manifest format2 and the stable `workspace/bonafides-workspace-1.zip` attachment path, independent of its embedded workspace format. Older attachments can hold workspace1/2; new ones hold workspace3, and all published readers remain supported. The export collector builds it inside the dump/fingerprint snapshot. Stored files appear twice and count against the unchanged4GiB envelope bound. Staging remains an already-unlinked private file. A missing/changed file, portable limit, envelope bound or validation error fails creation with `backup_workspace_unavailable` or `backup_size_limit`, publishing no generation. Format1 bundles retain their bytes/recovery support. Exact native source/schema/ledger checks remain unchanged; isolated recovery must compare the complete restored workspace, including breadth metadata and historical pins.

`bonafides.backup_archive.recover_bundle` requires an independently trusted ciphertext digest and a separately supplied private key. It copies untrusted ciphertext into private quarantine, verifies the digest and authenticates the complete outer envelope before parsing any tar data. Only exact declared regular members, hashes, sizes, paths and zero end padding are accepted. Both envelopes must use the supported authenticated format; ordinary unauthenticated CMS envelopes are rejected. Decrypted bytes remain in the offline private context and are removed on exit. A format 2 workspace member must match its declared digest and length and decode through the workspace reader for the source owner, without writing anything; otherwise recovery stops with `backup_member_hash_mismatch` or `invalid_backup_workspace`.

`bonafides.installation_restore.restore_installation` requires a separate migrator connection, an empty PostgreSQL/blob target, matching reviewed migration sources and compatible credential-key escrow. It validates native table/relationship fingerprints and the complete blob set (the workspace member is not a blob) before invalidating restored authority. For format 2 it then re-collects the owner's records from the restored database and requires them to equal the carried archive's records, ignoring only the archive's own export time; a difference stops the restore with `restore_workspace_mismatch`. The recovery receipt, and therefore `backup-restore` and `backup-verify` output, reports `workspace_verified` (`false` for format 1), and source-generation verification requires it for format 2. A fresh installation namespace is bound to authenticated credential envelopes without reconnecting providers; sessions, approvals, OAuth transactions and pending work are revoked or cancelled, sources and hosted mode stay disabled, and maintenance stays closed. The private Alembic ledger is initialized with the standard stamp operation only after the exact public migration identities are verified. No target is automatically promoted.

Disabling an active source during native recovery advances both its object and policy versions and clears its current review pointer and review timestamp. Immutable policy-review history and linked postings remain intact. The source identity trigger and deferred review foreign key remain enforced; recovery does not bypass them.

Private SQL quarantine also requires the database-scoped `TEMPORARY` privilege. Production initialization and the baseline grant it to `bonafides_runtime`, without granting persistent-schema `CREATE`; the migrator receives the corresponding temporary-privilege grant option when PostgreSQL owns the database. A product-schema-only native dump does not contain database ACLs, so native recovery restores and verifies this minimum runtime privilege before invalidating authority. A runtime-role regression actually validates a nonempty archive in temporary quarantine and compares every native table fingerprint before and after; removing the recovery grant makes it fail.


The repaired installed image passed actual nonempty-archive quarantine on both a newly initialized production Compose database and a separately restored, still-closed native target. Neither runtime role gained persistent-schema `CREATE`; all native table fingerprints remained unchanged by validation. All 23 affected recovery/generation cases pass. The actual owner UI then completed archive upload, exact fresh-checkpoint plan review, typed confirmation and approval/dispatch. An independent SQL/ZIP reader compared all 30 declared portable record families and the original PDF bytes after replacement, allowing only the documented source-authorization reset; original note/interview relationships survived. Replacement erases existing saved credentials and imports none. These technical results contribute to data portability and erasure acceptance, not human acceptance or full clean-deployment installation recovery.

The schema-19 conformance checkpoint exercised actual `backup-create`, `backup-verify` and `backup-status` commands against a nonempty PostgreSQL source and fresh native target with immutable profile/evidence/document history, exact evidence bytes and an encrypted synthetic credential, followed by an independent runtime-role reader and credential decryption. A wrong escrow keyring was refused before target DDL. Runtime credentials cannot forge or delete a generation's restore-verification state, and an explicitly selected backup cannot steal an older export task. Separate real Linux/OpenSSL regressions cover corruption, missing/duplicate/traversal/symlink members, wrong keys/digests, incompatible identities, authenticated-format enforcement and interrupted publication. That checkpoint used a source overlay, not the current schema-21 final-image deployment or the complete notes/interviews/PDF/attachments recovery drill. Authenticated product configuration/status, replacement/deletion integration, daily retention, genuine key custody and verified off-host copies remain unfinished.

The subsequent schema-23 installed-image checkpoint captured the actual synthetic browser-created workspace and recovered all 69 native tables into a fresh isolated database/blob target. Independent readers checked profile/evidence/document relationships, the rendered PDF's exact bytes, the encrypted synthetic credential under the new namespace, revoked authority, disabled egress and closed maintenance. Wrong escrow failed before target DDL. This real enabled-manual-source corpus exposed a policy-version error in authority revocation; the repaired transition also has a real-PostgreSQL regression retaining both manual and reviewed-source history, and all 22 affected recovery/generation cases pass. The actual browser displayed the matching restore-verified checkpoint, preserved an unsaved profile buffer through maintenance and resumed writes only after explicit saved-workspace comparison. This qualifies that native checkpoint, not encrypted backup and recovery's fresh-Compose disaster recovery, off-host custody or human acceptance.

Schema 19's `installation_backups` records the immutable ciphertext/manifest digests, byte length, source namespace, workspace/auth/maintenance epochs, schema identities and image/source/configuration/keyring/recipient fingerprints. Registration requires the live quiescent backup controller. Creation is not a restore drill: `restore_verified_at` remains null until the offline migrator records a matching successful full native recovery receipt. The API/runtime role cannot insert/delete ledger rows or alter native-drill qualification. Schema 24 permits only ciphertext-verification, copy-verification and pruning timestamps to be updated by the runtime lifecycle. A lost registration commit acknowledgement retains ciphertext for operator reconciliation instead of risking deletion of a committed generation.

The final encrypted backup and recovery image (`bonafides:ol015-local-n`, schema 24) completed a fresh nonempty source deployment and two independent clean recovery targets through the actual `backup-restore` and `backup-verify` commands. Independent native readers checked all 70 tables, nine nonempty relationship chains, two exact blob files including the saved PDF and attachment, immutable profile/evidence/document history, and decryption of one synthetic credential under each new namespace. Both targets remained closed with restored authority revoked until the supported `backup-open` command ran. Fresh owner sessions then read and edited the profile, retrieved the saved posting/PDF/attachment, created an evidence-backed saved PDF, updated local tracking, and downloaded nonempty portable exports. No model call, enabled connector, target promotion or human acceptance occurred.

On the macOS Apple Silicon Docker host, capture took 6.52 seconds; the snapshot was 281.77 seconds old at the declared synthetic incident, and the first usable recovered target completed in 361.62 seconds. The two-target recovery aggregate took 713.07 seconds. These are observed same-host timings, including the declared 300-second transport-observation windows, not a daily RPO, off-host survival or performance guarantee. Each source/target API, worker and lifecycle observation recorded its positive control and database packets with no off-policy destination during its bounded window. All drill services stopped; encrypted copies, keys, evidence and volumes remain retained.

The API loads the same capture JSON through optional `BONAFIDES_BACKUP_CAPTURE_CONFIG_FILE`, an absolute path to a private mode-0600 file mounted by the operator. Leave it unset when backup capture is not configured; no credentials, paths or private recovery keys are accepted from the browser. Configuration/source/recipient/keyring fingerprints are calculated from the protected configuration and current files/keyring rather than supplied by a client. A checkpoint must match the current owner, installation namespace, workspace and authentication/maintenance epochs, exact applied and on-disk schema identities, configured image identity and those fingerprints. Its ciphertext is opened without following symlinks, streamed within the 4 GiB bound and compared with the ledger's exact length/SHA-256; configuration and ledger eligibility are rechecked after file I/O. No SQL/controller row lock is held throughout that I/O.

Checkpoint-binding proof covers real PostgreSQL selection/refusal for stale pins and unverified ledger entries, actual changed/truncated/missing/symlink bytes, configuration drift, authentication and content-free invalid-configuration errors. The earlier schema-21 Linux arm64 API image exercised the authenticated not-configured status through actual loopback HTTP; explicit replay of secure cookies is a synthetic loopback-client detail, not HTTPS/browser qualification. Owner preview and execution use actual binding with a second SQL cut check before destructive authority begins. Policy fixtures attest recovery fields only to isolate selection and dispatch checks; the later schema-23 native checkpoint and actual browser replacement provide independent physical evidence. `key_custody=not_attested` and `offhost_copy=not_verified` remain distinct unmet operational claims.

Run operator commands inside the locally controlled application image with correctly mounted private paths. `backup-create` uses the standard runtime environment and both live sealed parser/renderer spools; mount only the public recipient certificate online, never the recovery private key or migration credential. Supply `--config` with a mode-0600 JSON file; all configured paths must be absolute without `..`. A capture configuration contains:

```json
{
  "recipient": "/run/operator/recipient.pem",
  "destination": "/backup/encrypted",
  "staging_root": "/backup/private-staging",
  "migrations": "/app/migrations",
  "image_sha256": "<64-hex-reviewed-image-identity>"
}
```

| Operator command | Effect |
| --- | --- |
| `python -m bonafides backup-create --config /run/operator/backup.json` | Claims its exact durable backup task, closes admission, positively drains writers and both sealed daemons, encrypts/publishes/registers the matched capture, then resumes the same spool receipts before reopening admission. |
| `python -m bonafides backup-status --config /run/operator/backup.json` | Reads matching generation metadata without renewing sessions or advancing workspace state. Reports creation and restore verification separately; `key_custody=not_attested` and `offhost_copy=not_verified` are not success states. |
| `python -m bonafides backup-schedule-run --config /run/operator/backup.json` | Claims at most the latest due UTC daily slot and uses the same coordinated capture engine. A completed or unfinished slot is never automatically replayed; failed capture/copy/retention returns exit 1. |
| `python -m bonafides backup-schedule-resolve --config /run/operator/backup.json` | With every ordinary runtime actor stopped, requires the existing exclusive execution guard, matching namespace/schema/guard and inactive maintenance with no executing participants. Marks unfinished daily slots failed/interrupted only; never retries, deletes, qualifies a backup or opens maintenance. |
| `python -m bonafides backup-restore --config /run/offline/recovery.json` | Authenticates a separately trusted archive and restores an empty isolated target with the original separate private-key/credential-keyring escrow. Leaves maintenance closed and never promotes or starts services. |
| `python -m bonafides backup-verify --config /run/offline/recovery.json` | Performs that full fresh-target recovery, then records its matching receipt using a separately supplied source migration credential. Merely decrypting or listing an archive cannot qualify it. |
| `python -m bonafides backup-open --config /run/offline/open.json` | Explicitly opens only the matching independently restored target after native receipt/namespace/epoch/physical-guard checks, complete authority revocation and fresh live parser/renderer acknowledgements. Requires the offline migrator and all ordinary target actors stopped; never promotes the target or reconnects integrations. |

A recovery configuration contains `archive`, `trusted_sha256`, `private_key`, `credential_keyring_file`, `target_migration_dsn_file`, `target_blob_root`, `staging_root`, `migrations` and `image_sha256`; verification additionally requires both `source_migration_dsn_file` and `source_blob_root`. Verification holds the existing source execution guard shared for its complete lifetime; its source-blob mount must permit opening the canonical lock read/write, and must remain the same Linux kernel/filesystem identity used by the source actors. Keep this configuration and escrow in the offline operator context, not the API or ordinary worker. Use a fresh disposable PostgreSQL 18 database owned by `bonafides_migrator`, an empty private blob directory, matching reviewed application/migration sources, and no running target API/workers. Runtime SELECT access to the original namespace does not grant authority to mark a drill verified. Failed targets remain closed and retained; choose a new target instead of overwriting them.

#### Daily scheduling, copies and retention

To enable startup catchup and the lifecycle worker's 60-second due check, add `schedule` to the same protected capture JSON and mount that configuration, its public recipient and the destination directories into the lifecycle service. Set `BONAFIDES_BACKUP_CAPTURE_CONFIG_FILE` there; mount the same configuration in the API for configured owner-visible status. No recovery private key or migration credential belongs in either online service. Set `enabled=true`, `namespace_id` to the exact current installation UUID, `utc_hour`/`utc_minute` to the UTC capture time, and optionally `display_timezone` to an IANA display zone and `copy_destination` to a separate absolute private directory. Omitting `schedule`, setting `enabled=false`, or restoring into a different namespace disables scheduling. A display timezone does not change the UTC slot.

One durable `(namespace_id,slot_date)` claim collapses missed days into the latest due slot; it does not create a backlog of daily captures. A session-held coordinator and an unfinished-slot latch prevent concurrent or uncertain replay. Creation reopens and hashes the completed ciphertext. Optional copies publish without overwriting another generation, fsync, and independently reopen/hash the destination. These checks establish bytes, not native recoverability, off-host placement or key custody.

Retention applies only after the new capture and configured copy have both passed verification. It keeps fourteen daily generations for the current destination pair, plus the latest actual native-drilled last-good generation when necessary. Changing destinations does not authorize deleting files at old paths. Capture/copy failures cannot prune prior generations. An interrupted deletion records conservative failure/unavailable state rather than advertising removed bytes as recoverable. Manual captures outside daily history are not swept by this policy.

The authenticated backup status and operator status distinguish creation, copy, native drill, failure, age, next UTC/local time and interrupted-slot recovery. `offhost_copy=not_verified` and `key_custody=not_attested` remain explicit even after a host-local copy or drill. Changing capture configuration invalidates old configuration-bound replacement eligibility; obtain a matching new capture and native drill before using it as a destructive-operation checkpoint.

A malformed protected backup configuration records `backup_configuration_invalid` for the scheduled-backup attempt without blocking independent portable-export dispatch or expired-copy cleanup. It does not authorize a capture or silently repair the configuration; correct the operator file before scheduling can proceed.

For an unfinished slot, stop API, worker, lifecycle, cleanup and backup actors. Inspect and complete `maintenance-recover` first when a maintenance barrier remains uncertain, using its existing exact pins and live sealed daemons. Only after maintenance is inactive may `backup-schedule-resolve` settle the interrupted slot. It does not repeat that day's uncertain capture; subsequent due slots use normal admission.

#### Opening a restored disposable target

Keep a native restore target closed while inspecting its independent data/relationship/file/key checks and native receipt. The mode-0600 opening JSON contains absolute `migration_dsn_file`, `blob_root`, distinct `parser_spool` and `renderer_spool`, plus the exact native `operation_id`, restored `namespace_id` and current `maintenance_epoch`. A control tuple is not permitted: interrupted controls use `maintenance-recover`, not `backup-open`.

Stop every ordinary target actor and leave both sealed target daemons running in the same Linux kernel/filesystem domain. Run `backup-open` with the target's offline migrator. It rejects a historical or already-consumed restore receipt, changed pins, an active actor, unrevoked authority or absent daemon; successful opening records fresh daemon nonces and returns `maintenance_active=false`, `privacy_mode=local_only` and `promoted=false`. The native receipt is single-use: it cannot reopen a later interrupted maintenance/recovery barrier, which requires `maintenance-recover`. Only then start target API/worker/lifecycle and sign in with a fresh session. Existing sources, hosted consent, OAuth grants and restored daily work remain disabled; reconnecting or qualifying any external capability remains a separate explicit operation.



#### Fixed terminal-input retention

The lifecycle worker independently sweeps eligible terminal workflow/model input 24 hours after `finished_at`. Sweeps run at the 60-second lifecycle cadence while the lifecycle controller is available, with at most 100 workflows per invocation; an empty sweep after a recent successful one records no new audit receipt. This is an eligibility window plus a sweep cadence, not a promise of deletion at exactly 24 hours. The policy has no extension control. Active, retryable, approval-waiting, unknown-delivery and positively registered executions or unreleased controls are excluded.

Expiry removes frozen prompt/source text, nested context, frames, plans and unknown payload content. It retains only validated named top-level resource UUIDs, digest/schema pins and immutable source-refresh policy pins needed by retry/history/portable scope consumers. Committed profile/evidence/document revisions, result IDs, model parameters/usage/hashes, attachments and saved PDFs remain unchanged. Previously downloaded copies and encrypted recovery archives are not rewritten by this sweep.

`GET /api/v1/status` returns owner-scoped `task_input_retention` with `state`, `last_success_at`, `last_failure_at`, a fixed safe `failure_code`, the last batch's `processed_count` and the fixed `policy`. The Tasks panel loads this status explicitly and retains its last observation on read failure. Whole-sweep success means the eligible backlog was exhausted; a partial batch is `in_progress`, not successful cleanup of every retained workflow. Count-only audits contain no removed input text; a later successful sweep retains the last failure timestamp.

#### Offline credential-key rotation

Schema 25 adds provider-origin-bound AAD v2 and persistent conservative per-key encryption-use accounting. It preserves historical v1 AAD bytes for explicit migration and native recovery. Stop all API, worker, lifecycle, cleanup and backup actors; preserve the canonical blob-root lock and separately escrow every key required by retained backups. Atomically deploy a protected read-only keyring containing an independent new active key and all retained old read keys. Do not reuse old key bytes under another ID. Rotation does not write the deployed keyring, change passwords/sessions, revoke provider tokens, reconnect accounts or enable a provider.

Run `python -m bonafides credential-rotate --config /absolute/protected/rotation.json` using the offline migrator. The mode-0600 JSON binds the exact namespace, maintenance epoch, previous/new active key IDs and every retained credential:

```json
{
  "migration_dsn_file": "/run/offline/migrator-dsn",
  "blob_root": "/data/blobs",
  "credential_keyring_file": "/run/offline/deployed-keyring.json",
  "namespace_id": "<exact installation UUID>",
  "maintenance_epoch": 0,
  "previous_active_key_id": "retained-old-key",
  "new_active_key_id": "independent-new-key",
  "batch_size": 100,
  "credential_bindings": [{
    "owner_id": "<exact owner UUID>",
    "credential_id": "<exact credential UUID>",
    "external_account_id": null,
    "provider_key": null,
    "purpose": "access_token",
    "provider_origin": "https://provider.example"
  }]
}
```

All paths must be absolute. Use the credential's actual account/provider tuple, or null for both; the sample is not provider authorization. Each canonical HTTPS origin is an exact destination binding, not a URL to fetch. Existing v2 origins cannot be reassigned. The command requires the existing exclusive physical guard, matching namespace/epoch/guard, migrator/current-schema authority and no live work, control, unfinished daily slot, connected/revocation-pending account, OAuth transaction or unsupported cursor envelope.

Preflight authenticates every credential before any credential rewrite. Small transactions use fresh nonces, exact old key IDs and optimistic row versions; restart verifies and skips already-current v2 rows. Missing old keys, authentication failure, changed origin or version conflict fail closed. The receipt reports verified/rotated/already-current counts and explicitly retains old-backup key requirements. Native recovery preserves v1/v2 origin/version/key identity while rebinding the namespace and accounting for every new encryption. Pre-baseline encrypted backups require their matching historical image/source/schema and escrow; recover them with the last pre-baseline build (commit `771776e`), export a `bonafides-workspace/1` archive, and import it into a fresh baseline install. Never apply the baseline to that recovered database.

#### Guarded interrupted-operation recovery

Schema 23 binds ordinary API, worker, lifecycle, cleanup and backup participants to a canonical kernel-held execution guard for their full lifetime. Shared descriptors inherited by child processes continue excluding privileged recovery after the parent closes. Concurrent first startup serializes initialization before publishing a usable shared guard; a missing or malformed persisted identity is not silently repaired or adopted. Copying the lock bytes does not copy its authority: SQL also binds its actual device/inode identity. Run the backend and recovery operator in the same Linux kernel/filesystem domain, not a mixture of macOS-native actors and Linux containers.

| Offline operator command | Contract |
| --- | --- |
| `python -m bonafides maintenance-inspect --config /run/offline/maintenance.json` | Read-only inspection of namespace, epoch, control ID/holder/fence, active registrations and unknown providers. Does not create a lock, renew a session or reopen admission. |
| `python -m bonafides maintenance-recover --config /run/offline/maintenance.json` | Requires exclusive acquisition of the existing execution guard, exact current namespace/epoch and complete current control tuple when present, plus fresh acknowledgements and exclusive spool locks from both live sealed daemons. No elapsed lease or stale acknowledgement proves execution stopped. |

The mode-0600 operator JSON supplies absolute normalized `migration_dsn_file`, `blob_root`, distinct `parser_spool` and `renderer_spool` paths. Inspection can omit identity pins. Before recovery, copy the inspected `namespace_id` and `maintenance_epoch` and either all of `control_id`, `control_holder`, `control_fence` or none when no control exists. Stop API, worker, lifecycle, cleanup and backup actors; leave both sealed parser and renderer daemons running. Keep the migration credential offline. Unknown provider execution, legacy or replaced identity, stale tuple, absent daemon or corrupt remaining files refuses recovery and leaves admission closed. After an interrupted recovery has adopted a new holder/fence, inspect again and use the newly observed exact tuple; an old operator configuration is not rebound automatically.

A committed purge journal resumes only its remaining verified filesystem removals; domain erasure/import is never replayed. An interrupted operation without a committed journal removes only positively owned new staging/CAS files and records `ABORTED`, preserving the old workspace. Restored disaster-recovery targets remain closed and cannot use orphan recovery to promote themselves. Runtime credentials can read the recovery ledger for complete native backup coverage, but cannot mutate it or invoke privileged recovery functions.

Current schema-23 verification comprises 56 execution-guard/process-death/recovery/database/control/generation cases and 218 additional authentication, workflow, portable-data, provider, worker, spool and encrypted-archive consumer cases. Actual subprocess death and the actual maintenance CLI, PostgreSQL 18 role boundaries and both sealed daemons are exercised; this is not full current-image browser, clean-deployment disaster recovery, off-host custody or human acceptance. Earlier failed migration and test-isolation receipts remain retained alongside the repaired runs.

## Project status and history

Milestone dispositions and dated checkpoint records. These are historical observations, kept so later evidence can be compared with them; they are not instructions.

### Private milestone progression

Owner decision, 2026-10-25: continue private development through the project on **macOS / Apple Silicon with Linux arm64 containers under Docker Desktop**. This keeps the existing backend, PostgreSQL, worker and renderer deployment; it is not a native macOS backend port. The observed architecture proof technical checkpoint is sufficient for evidence-linked profiles/private alpha implementation. Later milestones retain their functional dependencies and scenario-specific verification; a public release is not a prerequisite for implementing the next private increment.

| Item | Current disposition | Revisit trigger | Effect on private development |
| --- | --- | --- | --- |
| DFR-001 — native Linux amd64 qualification | Deferred by owner; built/scanned image is not runtime-qualified | Before advertising or distributing an amd64-supported artifact, or when the owner supplies a native target and requests qualification | Does not block private private alpha or later work on the macOS/arm64 baseline |
| Independent contribution/provenance and dependency rights review | Separately pending; not coupled to DFR-001 and not newly deferred or approved | Before public distribution or rights-clearance claims; contributor acceptance retains its existing policy | Does not impose a blanket private-milestone hold; unresolved integration-specific rights still prevent enabling that integration |

Keep applicable Python/frontend checks, actual browser/worker/PDF/recovery probes, security scans and renderer containment on the active platform. Do not label configured amd64 CI as executed or passing, or weaken an amd64 check to make the local lane green. A changed runtime image invalidates its affected evidence; a documented deferral does not repair a failed technical boundary.

Private public beta/stable distribution and optional-integration implementation may proceed when their actual technical prerequisites are satisfied; **public-beta/stable promotion and publication remain gated** by the existing release checklist and separate authorization. Model-route factual review, real-source terms/consent, paid-call authorization and external-action approvals remain independent requirements. Architecture proof does not claim those later milestones complete.

### Observed final private alpha engineering checkpoint — 2026-10-26

Final image `bonafides:m1-final-r`, index identity `sha256:d3a1a773607a07cd5d49d3473da48def9012add60daedfb00ef28e2c6c8788bd`, passed the complete schema-25 nonempty native drill: encrypted matched capture, independent `backup-restore` and `backup-verify` clean targets, table-content/relationship/blob comparisons, origin-bound credential decryption with exact encryption-use increments, pre-DDL negative validation, closed authority followed by supported offline opening, and actual fresh-owner profile/posting/tracking/PDF/portable-export consumers on both targets. Current persisted Compact/Letter/concise defaults survived capture and both restores. The source and both targets retain all volumes, ciphertexts, keys and evidence; owned services are stopped. These are synthetic same-host technical observations, not off-host custody or human qualification.

The final deployed owner browser separately passed defaults persistence and partial-update isolation, dirty-document preservation, explicit reconnect/retry after a browser-local request failure, unchanged saved revision and original PDF bytes, actual minimized generation-context/retention disclosure with a disabled route, 320px reflow and automated AA-target accessibility with zero violations or incomplete checks. Earlier P profile/navigation/retention browser evidence is reused only for unchanged relevant source and configuration. Real rendering/geometry/selectable-text checks for all four A4/Letter variants are likewise reused with unchanged renderer/template/dependency bytes; they are not relabelled as a new R run.

Applicable scoped PostgreSQL, process-crash, mutation, frontend and strict/static gates passed in the recorded commands. Corrected fixture failures and the demonstrated one-hour-versus-24-hour export-disclosure defect retain failing-before and passing-after receipts; overlapping suites are not summed into a fictitious full-suite count. Actual history retained 52 saved revisions and appended revision 53 on restore without deleting displaced history. The existing completion ledger reconciles each active clause, engineering versus human-review stage/live-qualification dispositions, bounded local reviews and independently green signed-off logical commits. Final source/manifests and exact commit binding are delivery attestations in that same ledger.

R image scanning reported zero selected HIGH/CRITICAL vulnerabilities and zero image secret findings; independent OCI inspection matched copied source, installed application files and emitted assets. Lower severities, lifecycle warnings and independent provenance/package/native/font rights remain unresolved distribution limits. No model was downloaded, no paid/hosted call or real-board read occurred, and nothing was pushed, published or sent. Genuine model factual quality, human factual/assistive-technology/usability acceptance, owner walkthrough, native amd64 and off-host recovery custody are not established.

### Post-checkpoint review fixes — erasure reservation migration

Configured PR review findings were fixed after the schema-25 checkpoint above. The checkpoint and its receipts stay historical and do not cover these changes. Each fix has a regression test that failed before the fix and passes after it.

- Append-only migration 026 replaces `erase_portable_scope`. Workspace erasure now releases the installation-wide `local_model_reservations` row instead of deleting it, so later local-model reservations keep working after an owner's workspace is erased.
- Terminal-input retention now checks for eligible input every 60-second sweep. It no longer skips sweeps for 24 hours after a successful one, which could keep input for up to about 48 hours. Only redundant empty success receipts are suppressed.
- Import tasks that fail with a busy parser (`import_parser_busy`) are retried within the existing three attempts instead of failing permanently.
- The source compliance gate flags symbolic links to directories and dangling symbolic links. These were previously skipped.
- After a session expires, re-sign-in and compatible resume stay available while durable work is active. Discarding editors stays blocked.
- The actual-renderer glyph tests always run in the sealed production image. Before this change, Linux hosts with extra CJK/Unifont fonts painted glyphs that the shipped image rejects.
