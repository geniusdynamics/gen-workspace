# P4 · Gen Drive bridge and administration

Deliver personal Drive adapters, tenant-restricted system storage and delegated administration. External plugin, Drive and Inbuxa implementation belongs to their owners.

[Audit](../../audit/2026-12-workspace/README.md) · [Specification](../../specs/gen-workspace/README.md) · [PRD](../README.md) · [Execution](../EXECUTION.md) · [Ledger](../tasks.json)

**Requires:** P3 · **Unblocks:** Integrated pilot after live acceptance · **Estimate:** 5–8 weeks with two implementers and an independent reviewer, excluding external waits.

## Exit criteria

1. GP-8: all three provider modes pass their advertised file operations; cross-org and system-path probes fail closed, including direct calls.
2. Save and compose transfers preserve bytes after retry. The 1 GiB memory budget, cancellation, multipart recovery, WOPI editor permissions and revoked-share checks pass.
3. GP-3 and GP-9: scoped directory operations and restricted SSO pass. A clean Docker upgrade preserves the connector, native data, API and MCP diagnostics.
4. Task and phase gates pass on the integrated revision; independent review upholds native regression, provenance, accessibility, backup and tenant evidence.
5. Verify snapshot commit/tree or tag/resolved commit, licenses and built artifact inventory against NFR-01; unresolved inputs block release.

## Finding to task map

| Finding | Tasks in this phase | Discovery |
| --- | --- | --- |
| GW-03 · Existing delegation is installation-wide | P4-C01, P4-C02, P4-B01, P4-C03, P4-C04, P4-C05, P4-U01, P4-U02, P4-U03, P4-V01, P4-Z01 | C08–09 |
| GW-04 · Installation settings do not lock tenant provider choices | P4-U03 | C10 |
| GW-07 · Local send and attachment durability assume Workspace owns bytes | P4-B01, P4-T06, P4-T07, P4-Z01 | C11, C15 |
| GW-10 · Personal Drive requires capabilities beyond a bucket | P4-F01, P4-F02, P4-F03, P4-F04, P4-F05, P4-F06, P4-D01, P4-U04, P4-T06, P4-T07, P4-V01, P4-Z01 | C06, C15 |
| GW-11 · The proposed storage plugin needs a release and a tenant-aware host | P4-F01, P4-T01, P4-T02, P4-T03, P4-T04, P4-T05, P4-V01, P4-Z01 | C06, C15 |
| GW-12 · Plugin provenance and shipped rights require release verification | P4-T02, P4-Z01 | [Current pin evidence](../../audit/2026-12-workspace/evidence/workspace-pins-2026-12-30.md) |

## Wave plan and lanes

```text
P4-W1  Verify external contracts and delegated access
       F01 │ C01 │ C02 │ B01
P4-W2  Introduce file selection and downstream operations
       F02 │ T01 │ C03 │ C04 │ C05
P4-W3  Implement file protocols and directory views
       F03 │ F04 │ T02 │ U01 │ U02
P4-W4  Test system streams and expose file features
       T03 │ F05 │ F06 │ D01 │ U03
P4-W5  Exercise multipart recovery and explicit file selection
       T04 │ U04 │ T06
P4-W6  Verify diagnostics and compose imports
       T05 │ T07
P4-W7  Validate installed releases and external services
       V01
P4-W8  Integrate and challenge release evidence
       Z01
```

**Critical path:** F01 → T01 → T02 → T03 → T04 → T05 → V01 → Z01. **Highest risk:** T03/T04: partial uploads, recovery and forbidden system access. F06: editor grants.

- **F** — Drive files
- **C** — Provisioning and directory
- **B** — Persistence and recovery
- **T** — Transfers and object storage
- **U** — User experience
- **D** — Plugin interfaces
- **V** — Verification
- **Z** — Integration and evidence

## Ownership highlights

Earlier waves must close first. Same-wave files are disjoint; the ledger lists every permitted path. `(new)` denotes a proposed path. Tests are task-specific. Migration paths marked new permit only newly generated migrations.

| Wave | First owned path per card | Owner |
| --- | --- | --- |
| P4-W1 | `docs/prd/workflow-log/decisions/DR-06.md (new)` | P4-F01 |
| P4-W1 | `src/lib/tenancy/directory.ts (new)` | P4-C01 |
| P4-W1 | `src/app/api/admin/mail-console/route.ts (new)` | P4-C02 |
| P4-W1 | `src/db/schema/index.ts` | P4-B01 |
| P4-W2 | `src/lib/drive/provider.ts (new)` | P4-F02 |
| P4-W2 | `src/lib/storage/index.ts` | P4-T01 |
| P4-W2 | `src/lib/tenancy/directory-users.ts (new)` | P4-C03 |
| P4-W2 | `src/lib/tenancy/directory-groups.ts (new)` | P4-C04 |
| P4-W2 | `src/lib/tenancy/directory-limits.ts (new)` | P4-C05 |
| P4-W3 | `src/lib/drive/rest-client.ts (new)` | P4-F03 |
| P4-W3 | `src/lib/drive/webdav-client.ts (new)` | P4-F04 |
| P4-W3 | `scripts/resolve-plugins-utils.mjs` | P4-T02 |
| P4-W3 | `src/app/(admin)/organization/page.tsx (new)` | P4-U01 |
| P4-W3 | `src/components/admin/org-groups.tsx (new)` | P4-U02 |
| P4-W4 | `tests/fixtures/system-connector/webdav/** (new)` | P4-T03 |
| P4-W4 | `src/lib/drive/rest-features.ts (new)` | P4-F05 |
| P4-W4 | `src/lib/drive/office.ts (new)` | P4-F06 |
| P4-W4 | `src/app/api/drive/upload/route.ts` | P4-D01 |
| P4-W4 | `src/components/admin/org-overview.tsx (new)` | P4-U03 |
| P4-W5 | `tests/fixtures/system-connector/multipart/** (new)` | P4-T04 |
| P4-W5 | `src/components/drive/workspace-picker.tsx (new)` | P4-U04 |
| P4-W5 | `src/app/api/drive/attachments/route.ts` | P4-T06 |
| P4-W6 | `src/app/api/v1/storage/route.ts` | P4-T05 |
| P4-W6 | `src/lib/drive/compose-attachment.ts (new)` | P4-T07 |
| P4-W7 | `tests/fixtures/drive-contract/live/** (new)` | P4-V01 |
| P4-W8 | `tests/e2e/gendrive-bridge-admin.spec.ts (new)` | P4-Z01 |

## Implementation notes

No task may modify an ignored release folder. Contract fixtures can precede external delivery; activation and final verification wait for compatible releases and live service proofs. A mock response cannot close DR-06.

Apply the [binding boundaries](../../specs/gen-workspace/README.md#binding-boundaries) to every task. No override or widening without explicit owner approval. Use the [migration checklist](../../specs/gen-workspace/08-quality.md#migrations) and [experience rules](../../specs/gen-workspace/07-experience.md). Re-scope before exceeding the 400-line limit. All numbered exits require recorded independent evidence.

## Tasks

Acceptance summaries below are a snapshot. Use `node scripts/prd/prd.mjs show <id>` for the complete card; status lives in the ledger.

### P4-W1 · Verify external contracts and delegated access

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P4-F01 | F | Pin Drive REST, DAV and WOPI contracts (DR-06) | P3-Z01 | M | FR-32, FR-35, FR-38 | Record actual OpenAPI revision and route coverage for CRUD, grants, previews, versions, launches, DAV, atomic staging and system namespace. Identify unsupported operations. |
| P4-C01 | C | Authorize scoped directory reads and pagination | P3-Z01, P1-C01 | M | FR-40, FR-05 | Query only permitted accounts, aliases, groups, lists, verified domains and quotas; reject unscoped IDs even for direct requests. |
| P4-C02 | C | Authorize the external administration handoff | P3-Z01, P1-C01 | M | FR-41, NFR-09 | Issue only an approved tenant-aware HTTPS destination after role checks. Prove independent console authorization and no credentials in URLs. |
| P4-B01 | B | Persist authorized transfer and directory operation receipts | P3-Z01 | M | FR-34, FR-40, NFR-03 | Reject mismatched scope, deduplicate identical requests, record state and correlation without storing bearer material. |

### P4-W2 · Introduce file selection and downstream operations

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P4-F02 | F | Select a user-scoped Drive provider and capability set | P4-F01 | M | FR-31, FR-33 | Keep native operation and quota paths. Refuse missing providers, forged grants and reserved paths; never fall back automatically. |
| P4-T01 | T | Bind system storage to a scoped platform connector | P4-F01, P1-D01 | M | FR-36 | No bucket wrapper or grant crosses tenants. Reject unconfigured, unnamed or contradictory settings before access; native installs retain existing selection. |
| P4-C03 | C | Provision authorized accounts and aliases | P4-C01, P4-B01 | M | FR-40, NFR-09 | Only confirmed upstream receipts show success; reject foreign domains, duplicate aliases and unsupported writes. Keep native entitlements. |
| P4-C04 | C | Manage organization groups and mailing lists | P4-C01, P4-B01 | M | FR-40 | Reject cycles and unauthorized members; verify one authoritative change, record per-item failures and mark unavailable capabilities. |
| P4-C05 | C | Enforce verified domains and quotas | P4-C01, P4-B01 | M | FR-40 | Validate domain ownership and byte units. Show 256 MiB available for 768 MiB of 1 GiB and require confirmed upstream limits. |

### P4-W3 · Implement file protocols and directory views

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P4-F03 | F | Integrate typed REST CRUD and ranged reads | P4-F02 | L | FR-32 | Map folder and file CRUD, stream ranges, validate redirects and map quota, permission, version and retry errors without leaking private endpoints. |
| P4-F04 | F | Support standard personal WebDAV operations | P4-F02 | L | FR-33 | Preserve conditional CRUD and MOVE behavior, reject unsafe destinations and unsupported operations. Never publish WOPI or native-share actions. |
| P4-T02 | T | Verify pinned connector release in the Docker build | P4-T01 | L | FR-36, NFR-01, NFR-04 | Verify the approved MIT connector release, manifest ID, SDK range, ./platform default export, runtime ID, generated registry and Docker inclusion. No operator config or hidden extension edits. |
| P4-U01 | U | Build the scoped account and alias console | P4-C03, P4-C02 | M | FR-40, FR-41, NFR-05 | Filter current-org accounts and aliases, distinguish pending and confirmed changes, and show the DLP/legal hold handoff only to granted actors. |
| P4-U02 | U | Display delegated group, list, domain and quota controls | P4-C04, P4-C05 | M | FR-40, NFR-05 | Render capability-specific controls, authoritative counts, conflict recovery and errors without disclosing another organization. |

### P4-W4 · Test system streams and expose file features

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P4-T03 | T | Verify streaming bucket and WebDAV metadata contracts | P4-T02 | L | FR-37, NFR-08 | Assert GET, HEAD, conditional PUT, missing DELETE, bounded PROPFIND paging, metadata, encoded paths and tenant-specific MKCOL cache invalidation. Stop on external incompatibility. |
| P4-F05 | F | Expose scoped previews, shares and versions | P4-F03 | M | FR-32 | Validate object access on every request, invalidate previews, support native REST share/revoke and version history only when authorized. |
| P4-F06 | F | Issue scoped office launches for compatible documents | P4-F03 | M | FR-35, NFR-05 | Verify server-issued WOPI grants and lock errors; two editors can co-edit while viewer writes fail and no persistent secret enters navigation. |
| P4-D01 | D | Route personal Drive entry points through the host | P4-F03, P4-F04 | M | FR-31, FR-33 | Resolve locked mode before reaching a compatible app; reject incompatible remote releases, preserve native resumed uploads and enforce file grants at every entry. |
| P4-U03 | U | Connect organization controls and policy status | P4-U01, P4-U02 | S | FR-40, FR-42, NFR-05 | Expose permitted group, list and quota controls plus read-only policy status; external failure remains visible and actionable. |

### P4-W5 · Exercise multipart recovery and explicit file selection

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P4-T04 | T | Verify restart-safe multipart operations and memory bounds | P4-T03 | L | FR-38, NFR-08 | Assert synchronous resume, ordered checksummed assembly, abort and expiry, no partial publication, and ≤128 MiB RSS growth while streaming 1 GiB. |
| P4-U04 | U | Expose the authorized Drive picker and capability controls | P4-D01, P4-F05, P4-F06 | M | FR-31, FR-34, NFR-05 | Filter _system, revoke stale selections and hide native features in WebDAV mode. Offer preview, version, share and office actions when granted. |
| P4-T06 | T | Stream explicit attachment saves into Drive | P4-D01, P4-B01 | L | FR-34, NFR-08 | Recheck source and destination, enforce quota and compare bytes before publication. One intent creates one file, conflicts require confirmation and cancellations leave no visible partial object. |

### P4-W6 · Verify diagnostics and compose imports

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P4-T05 | T | Expose scoped API and MCP storage diagnostics | P4-T04 | M | FR-39 | Confirm one tenant-bound write/read/delete, redacted status and 502 on mismatch. Denied calls write nothing; cleanup errors surface independently. |
| P4-T07 | T | Attach a selected Drive file through the mail authority | P4-T06, P4-U04 | M | FR-34, NFR-05 | Bind source and destination independently, transfer only confirmed bytes and require explicit audience and expiry for a link. |

### P4-W7 · Validate installed releases and external services

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P4-V01 | V | Rehearse Drive interoperability and delegated administration | P4-T05, P4-T07, P4-U03 | L | NFR-08, FR-32, FR-35, FR-36, FR-40 | Record live service versions, denied and allowed actions, content equality, WOPI collaboration, preserved plugin pins and no credential or direct bucket access. |

### P4-W8 · Integrate and challenge release evidence

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P4-Z01 | Z | Verify delegated access and end-to-end transfers | P4-V01 | M | FR-31, FR-34, FR-39, FR-40, FR-41, NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-09 | Prove scoped directory results, authorized SSO, storage recovery and server-side denial for every unsupported or cross-org action. |
