# Dependency license policy

## Inventory before incorporation

Every framework, SDK, direct/transitive package, native library, container/base-image OS package, build tool, bundled font/icon/image/template, model weight, tokenizer, evaluation dataset and remote service needs a record. Minimum fields: component and package URL, exact version and source/artifact digest, official upstream and license/terms URL, detected and concluded SPDX expression (or `LicenseRef` plus text), expression branch selected if applicable, copyright/notices, use and distribution scope, dependency edges, modifications, source/relink obligations, decision owner/date/status, and evidence location. A remote service is subject to terms/privacy review even if no software is redistributed.

Resolve backend, frontend and platform-specific graphs from locked clean installs; inspect actual wheels/bundles/images, not just top-level metadata. Native libraries bundled inside wheels can differ from OS-linked versions. Review development dependencies and whether their code/assets enter runtime output. Re-run when version, extras, platform, packaging, model or terms change. No complete graph exists in this design session.

## Decision classes

| Class | Treatment |
| --- | --- |
| MIT, Apache-2.0, BSD variants, ISC, PostgreSQL | Candidate routine review: verify exact text, copyright, notices, modifications and patent conditions; not blanket automatic approval |
| LGPL, MPL or other weak copyleft | Conditional legal review of combined work, file boundaries, source availability, modifications, replacement/relink/debugging rights and distribution form; obligations must be demonstrably satisfiable |
| GPL, AGPL, strong/network copyleft combined with project work | Do not incorporate into distributable product by default; require qualified analysis or select an alternative; separate process is not an automatic exemption |
| OFL/fonts and other asset terms | Review exact font/asset, reserved names, bundling/subsetting/embedding and required notices separately from document output rights |
| Model/dataset/custom, noncommercial, research-only or field-of-use terms | Separate rights/privacy/acceptable-use review; not presumed open source or compatible; no weights bundled by default |
| Missing/ambiguous/disputed/no license | Quarantine; block incorporation and release until resolved or replace |

A component with `A OR B` permits an appropriate branch choice; `A AND B` requires both. Do not infer a branch from the shortest scanner label. Detection confidence is not legal permission. A dependency under its own terms need not and generally cannot be relabeled as original `MIT OR Apache-2.0`.

## Future CI and evidence

At architecture proof define locked dependencies, license declaration/header checks and secret scanning. Generate SPDX or CycloneDX SBOMs for source dependencies and built images; scan licenses with an evidence-preserving tool such as ScanCode and reconcile with lockfiles/OS inventory. Scan vulnerabilities separately (e.g. OSV/pip-audit and image Trivy) and retain scanner versions/database timestamps, exact artifact digests, reports, notices and human dispositions. Unknown coverage or scanner crash fails closed. High/critical exploitable findings block release unless a documented time-limited security disposition justifies non-applicability; licensing uncertainty requires rights resolution, not risk acceptance alone.

Psycopg's LGPLv3, WeasyPrint's native Pango libraries, Pyphen's alternative licenses and bundled dictionaries require specific review. Prefer system-linked replaceable libraries with complete source/license availability over opaque static bundles when practical, but do not claim this alone satisfies LGPL. A qualified fallback client/renderer may be selected only after contract, security and performance qualification. Record exact component reviews and unresolved obligations through the [release compliance checklist](release-compliance-checklist.md); private design notes do not confer distribution clearance.

Sources reviewed 2026-10-24: [SPDX expressions](https://spdx.github.io/spdx-spec/v2.3/SPDX-license-expressions/), [Psycopg license](https://raw.githubusercontent.com/psycopg/psycopg/master/LICENSE.txt), [WeasyPrint dependencies](https://doc.courtbouillon.org/weasyprint/stable/first_steps.html), [Pyphen terms](https://pyphen.org/).

## pypdf security update — 2026-10-31

At this historical checkpoint, the runtime dependency was pinned to **pypdf 6.21.3**
in `pyproject.toml` and `uv.lock`, replacing 6.21.2 to address CVE-2026-119206, CVE-2026-119207,
CVE-2026-119208 and CVE-2026-119209. Package identity:
`pkg:pypi/pypdf@6.21.3`; [official upstream](https://github.com/py-pdf/pypdf/tree/6.21.3),
[license text](https://github.com/py-pdf/pypdf/blob/6.21.3/LICENSE).
The upstream declaration is BSD-3-Clause, not an application dual-license grant.
The locked wheel SHA-256 is
`c8ca4d9a360dbd5d4b9bb7a8389e2a9ae6a106bee722b496f918040ba2daa17e`;
the source archive SHA-256 is
`11e1ca6d6cc8ca322558a3a974078d5ebc0f3a2104b8e673eee25621ee97abd8`.
This update adds no dependency edges or local upstream modifications.
Source/binary redistribution must retain the BSD copyright, conditions and
disclaimer; exact-artifact notice reconciliation and concluded license review
remain pending with the dependency reviewer, not approved by this security update.

The [6.21.3 changelog](https://github.com/py-pdf/pypdf/blob/6.21.3/CHANGELOG.md)
adds validated decrypted page counts, cross-reference stream entry limits and
bounded error reporting. Import rejects encrypted PDFs and already maps
`LimitReachedError` to its content-limit failure. The CID font indirect-width
fix affects layout metrics used by `import_parser.py`; import and render PDF
regressions cover that integration. Page-label, named-destination and outline
performance changes do not change the import API. No parser adaptation is needed.

The committed `compliance/locked-components.json` remains the historical
exact-image collection, not a current 6.21.3 inventory. CI generates a fresh
inventory under `artifacts/`; the historical image and its records are not
rewritten by this source-only dependency update.

## pypdf 6.21.4 security update — 2026-10-31

The current runtime pin is **pypdf 6.21.4**, replacing 6.21.3 after the merged
main CI advisory report identified CVE-2026-119203, CVE-2026-119204 and
CVE-2026-119205 (GHSA-5849-834g-hvw5, GHSA-cggf-277g-3q54 and
GHSA-mfr5-77xh-9j7h). Package identity: `pkg:pypi/pypdf@6.21.4`;
[official upstream](https://github.com/py-pdf/pypdf/tree/6.21.4),
[license text](https://github.com/py-pdf/pypdf/blob/6.21.4/LICENSE).
The upstream declaration remains BSD-3-Clause. Locked wheel SHA-256:
`33e4fb41ca352810eb4e9838aa0d82d6888a5f8bf682f43e99cce5faa666255c`;
source archive SHA-256:
`c8817e3f888d47a087872ded69812c1ef30cacb871d6e053e0c00bbaf0bc2163`.
There are no new dependency edges or local upstream modifications. Runtime
scope, BSD notice obligations and pending dependency-reviewer rights/notice
reconciliation remain as recorded above; this update grants no legal approval.

The [6.21.4 changelog](https://github.com/py-pdf/pypdf/blob/6.21.4/CHANGELOG.md)
limits copied page attributes during flattening, detects EOF while reading an
incomplete standard cross-reference trailer, and fixes dictionary-cloning loop
detection. Page-tree limits and incomplete-trailer rejection affect PDF import;
existing `LimitReachedError` and invalid-PDF mappings handle those boundaries.
Dictionary cloning also affects PDF-producing test fixtures. No public parser
API changes or application adaptations are needed. The previous 6.21.3 entry
and committed exact-image inventory remain historical; CI collects current
artifacts separately.

## Tooling and image security update — 2026-12-24

Advisories published since November flagged the packages below in the web, Python
and image audits. None adds a dependency edge or a local upstream modification, and
no declared license changed. Artifact hashes are in `web/pnpm-lock.yaml` and `uv.lock`.

| Component | From | To | Declared license | Scope |
| --- | --- | --- | --- | --- |
| vite | 7.3.7 | 7.3.8 | MIT | Web build and test |
| cross-spawn (through eslint) | 7.0.6 | 7.1.2 | MIT | Web lint |
| ws (through jsdom) | 8.22.0 | 8.23.4 | MIT | Web test |
| parse5 (through jsdom) | 8.0.1 | 8.1.1 | MIT | Web test |
| entities (through parse5) | 8.1.0 | 9.0.0 | BSD-2-Clause | Web test |
| semver (through typescript-eslint and @babel/core) | 7.8.5, 6.3.1 | 7.8.6, 6.3.2 | ISC | Web lint and build |
| filelock (through pip-audit) | 4.2.4 | 4.7.0 | MIT | Python audit tooling |

The runtime image additionally requires at least `busybox`, `busybox-binsh` and
`ssl_client` 1.37.0-r35 and `sqlite-libs` 3.54.1-r1 from Alpine 3.24. The base image
already contained these packages, so their existing notice and source obligations are
unchanged. CI collects the current image inventory; this update grants no legal approval.

The runtime pin moves from pypdf 6.21.4 to **pypdf 7.4.2** to address CVE-2026-150312
(GHSA-vxwm-8m4v-3m2w), where a crafted PDF could use large amounts of memory before an
oversized character map was rejected. It is fixed from 7.2.0 onward; 7.4.2 adds further
limits on malformed input. Package identity: `pkg:pypi/pypdf@7.4.2`;
[official upstream](https://github.com/py-pdf/pypdf/tree/7.4.2),
[license text](https://github.com/py-pdf/pypdf/blob/7.4.2/LICENSE). The upstream declaration
remains BSD-3-Clause, and there are no new required dependencies or local modifications.
Pending dependency-reviewer reconciliation remains as recorded above.
