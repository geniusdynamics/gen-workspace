# P1 · Genius ID and tenancy

Provision two organizations with verified access, native continuity and immutable choices. External mail synchronization is reserved for P2.

[Audit](../../audit/2026-12-workspace/README.md) · [Specification](../../specs/gen-workspace/README.md) · [PRD](../README.md) · [Execution](../EXECUTION.md) · [Ledger](../tasks.json)

**Requires:** Owner approval to start · **Unblocks:** P2 · **Estimate:** 5–7 weeks with two implementers and an independent reviewer, excluding external waits.

Genius ID is planned for shared Zitadel. P1-A01 needs a deployed test issuer to verify claims and grants. Preserve [existing account and mailbox permissions](../../specs/gen-workspace/01-identity.md#current-workspace). Any separately approved [Inbuxa sandbox](../INBUXA-PILOT.md) tests mailbox access only; repeat authorization and isolation checks against the production identity design.

## Exit criteria

1. GP-1 and GP-2: Genius ID discovery and both token issuers match https://id.${ROOT_DOMAIN}. An authorized subject switches organizations; invalid, stale and wrong-audience grants fail on HTTP, socket and worker entry points.
2. GP-3: two tenants retain separate snapshots after a default change. Provisioning retries create one resource of each kind and suspension wins over replay.
3. Re-run C01–C08 with migrated fixture identities and equivalent behavioral checks: no unscoped sampled rows, cross-org directory action denied and native triggers preserved.
4. The isolated Docker profile passes dependency, ingress and secret checks; live provisioning receipts exist for both organizations.
5. Task and phase gates pass on the integrated revision; independent review upholds native regression, provenance, accessibility, backup and tenant evidence.
6. Verify snapshot commit/tree or tag/resolved commit, licenses and built artifact inventory against NFR-01; unresolved inputs block release.

## Finding to task map

| Finding | Tasks in this phase | Discovery |
| --- | --- | --- |
| GW-01 · Sign-in stops at a linked local identity | P1-A01, P1-C01, P1-B02, P1-A02, P1-E02, P1-A03, P1-A04, P1-C03, P1-A05, P1-U01, P1-D04, P1-B07, P1-C04, P1-C05, P1-V01, P1-Z01 | C09 |
| GW-02 · Database and cache identity lack tenant scope | P1-B01, P1-B02, P1-D02, P1-B03, P1-B04, P1-B05, P1-D03, P1-B06, P1-D04, P1-A07, P1-B08, P1-B09, P1-V01, P1-Z01 | C01, C07 |
| GW-03 · Existing delegation is installation-wide | P1-B01, P1-C01, P1-A02, P1-B03, P1-A05, P1-E05, P1-A06, P1-A07, P1-V01, P1-Z01 | C08–09 |
| GW-04 · Installation settings do not lock tenant provider choices | P1-B01, P1-C02, P1-B07, P1-B08, P1-A08, P1-C04, P1-U02, P1-Z01 | C10 |
| GW-05 · Single-process deployment and proxy trust do not cover the shared edge | P1-E01, P1-E02, P1-E03, P1-E04, P1-E05, P1-Z01 | C13, C16 |
| GW-06 · Native JMAP change tracking cannot stand in for upstream replication | P1-D01, P1-D02, P1-B04 | C02, C05, C11 |
| GW-07 · Local send and attachment durability assume Workspace owns bytes | P1-B04 | C11, C15 |
| GW-08 · Native DAV tokens and booking routes do not establish external free/busy | P1-D01, P1-B05 | C03, C14 |
| GW-10 · Personal Drive requires capabilities beyond a bucket | P1-B06 | C06, C15 |
| GW-11 · The proposed storage plugin needs a release and a tenant-aware host | P1-D01 | C06, C15 |
| GW-12 · Plugin provenance and shipped rights require release verification | P1-D01, P1-Z01 | [Current pin evidence](../../audit/2026-12-workspace/evidence/workspace-pins-2026-12-30.md) |

## Wave plan and lanes

```text
P1-W1  Resolve integration and approval prerequisites
       A01 │ B01 │ C01 │ D01 │ E01
P1-W2  Establish membership, environment and claims
       B02 │ A02 │ E02 │ D02
P1-W3  Bind resources, login and provider resolution
       B03 │ A03 │ C02 │ E03
P1-W4  Introduce scoped mail data and authentication
       B04 │ A04 │ E04 │ C03
P1-W5  Scope scheduling and enforce actor boundaries
       B05 │ A05 │ D03 │ E05
P1-W6  Protect storage, directories and organization switching
       B06 │ A06 │ U01 │ D04
P1-W7  Persist locks and validate authorization coverage
       B07 │ A07
P1-W8  Backfill, lock and reconcile
       B08 │ A08 │ C04
P1-W9  Enforce cutover, suspension and administration
       B09 │ C05 │ U02
P1-W10  Verify tenant isolation and rollback
       V01
P1-W11  Integrate and challenge release evidence
       Z01
```

**Critical path:** A01 / B01 → B02–B07 → B08 / C04 → B09 / C05 → V01 → Z01. **Highest risk:** B02–B09: scope backfill, triggers and rollback across all dialects.

- **A** — Authorization and policy
- **B** — Persistence and recovery
- **C** — Provisioning and directory
- **D** — Plugin interfaces
- **E** — Edge and operations
- **U** — User experience
- **V** — Verification
- **Z** — Integration and evidence

## Ownership highlights

Earlier waves must close first. Same-wave files are disjoint; the ledger lists every permitted path. `(new)` denotes a proposed path. Tests are task-specific. Migration paths marked new permit only newly generated migrations.

| Wave | First owned path per card | Owner |
| --- | --- | --- |
| P1-W1 | `docs/prd/workflow-log/decisions/DR-01.md (new)` | P1-A01 |
| P1-W1 | `docs/prd/workflow-log/decisions/DR-02.md (new)` | P1-B01 |
| P1-W1 | `docs/prd/workflow-log/decisions/DR-03.md (new)` | P1-C01 |
| P1-W1 | `docs/prd/workflow-log/decisions/DR-05.md (new)` | P1-D01 |
| P1-W1 | `docs/prd/workflow-log/decisions/DR-07.md (new)` | P1-E01 |
| P1-W2 | `src/db/schema/index.ts` | P1-B02 |
| P1-W2 | `src/lib/auth/oidc/tenant-claims.ts (new)` | P1-A02 |
| P1-W2 | `src/lib/auth/sso-env.ts` | P1-E02 |
| P1-W2 | `src/lib/plugins/context.ts` | P1-D02 |
| P1-W3 | `src/db/schema/index.ts` | P1-B03 |
| P1-W3 | `src/app/api/auth/oidc/start/route.ts` | P1-A03 |
| P1-W3 | `src/lib/tenancy/provider-policy.ts (new)` | P1-C02 |
| P1-W3 | `deploy/workspace/compose.yml (new)` | P1-E03 |
| P1-W4 | `src/db/schema/index.ts` | P1-B04 |
| P1-W4 | `src/app/api/auth/oidc/callback/route.ts` | P1-A04 |
| P1-W4 | `deploy/workspace/edge/** (new)` | P1-E04 |
| P1-W4 | `src/app/api/provisioning/route.ts (new)` | P1-C03 |
| P1-W5 | `src/db/schema/index.ts` | P1-B05 |
| P1-W5 | `src/lib/auth/session.ts` | P1-A05 |
| P1-W5 | `src/db/index.ts` | P1-D03 |
| P1-W5 | `src/lib/tenancy/audit.ts (new)` | P1-E05 |
| P1-W6 | `src/db/schema/index.ts` | P1-B06 |
| P1-W6 | `src/lib/auth/admin.ts` | P1-A06 |
| P1-W6 | `src/components/auth/org-switcher.tsx (new)` | P1-U01 |
| P1-W6 | `server/runtime/queue.ts` | P1-D04 |
| P1-W7 | `src/db/schema/index.ts` | P1-B07 |
| P1-W7 | `src/lib/plugins/host.ts` | P1-A07 |
| P1-W8 | `src/lib/migrations/tenant-backfill.ts (new)` | P1-B08 |
| P1-W8 | `src/app/api/admin/providers/route.ts (new)` | P1-A08 |
| P1-W8 | `src/lib/tenancy/provision.ts (new)` | P1-C04 |
| P1-W9 | `src/db/schema/index.ts` | P1-B09 |
| P1-W9 | `src/lib/tenancy/reconcile.ts (new)` | P1-C05 |
| P1-W9 | `src/app/(admin)/providers/page.tsx (new)` | P1-U02 |
| P1-W10 | `tests/fixtures/tenant-matrix/** (new)` | P1-V01 |
| P1-W11 | `tests/e2e/zitadel-tenancy.spec.ts (new)` | P1-Z01 |

## Implementation notes

A01 must verify actual Actions v2 functions and prove both token types. B01 records separate approvals for specific past decisions. No card may infer authority from a legacy admin flag alone.

Apply the [binding boundaries](../../specs/gen-workspace/README.md#binding-boundaries) to every task. No override or widening without explicit owner approval. Use the [migration checklist](../../specs/gen-workspace/08-quality.md#migrations) and [experience rules](../../specs/gen-workspace/07-experience.md). Re-scope before exceeding the 400-line limit. All numbered exits require recorded independent evidence.

## Tasks

Acceptance summaries below are a snapshot. Use `node scripts/prd/prd.mjs show <id>` for the complete card; status lives in the ledger.

### P1-W1 · Resolve integration and approval prerequisites

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-A01 | A | Verify Genius ID token functions and grants (DR-01) | — | S | FR-01, FR-02, FR-03 | Confirm Genius ID discovery at https://id.${ROOT_DOMAIN}, deployed Zitadel functions, filtered claims in both tokens and denied wrong audiences. Record no tokens. |
| P1-B01 | B | Inventory tenant ownership and past decisions (DR-02) | — | M | FR-04, FR-05, NFR-03 | Map tenant, derived and installation data plus raw SQL, plugins, queue consumers and backups. Record role, entitlement, migration and rollback choices with source history. |
| P1-C01 | C | Validate lifecycle and directory capabilities (DR-03) | — | S | FR-07, FR-40 | Record supported SCIM, worker and SSO paths per resource; require an authorized service principal and identify blockers for every unsupported operation. |
| P1-D01 | D | Confirm external plugin ownership and compatibility (DR-05) | — | S | NFR-01, NFR-04, FR-36 | List compatible pinned Email, Inbuxa mail, Booking, Calendar, Contacts, Drive and system connector deliverables, independent release owners, SDK ranges and required host exports. |
| P1-E01 | E | Approve proxy and pilot budgets (DR-07) | — | S | FR-09, FR-21, NFR-06, NFR-07, NFR-08 | Compare Caddy and Traefik against verified host reloads, listener ownership, retry behavior, benchmark environment and rollback. |

### P1-W2 · Establish membership, environment and claims

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-B02 | B | Introduce organization membership and identity scope | P1-B01, P1-A01 | L | FR-04, FR-02, NFR-03 | Separate global identity from org membership and scoped sessions while preserving legacy IDs and passwordless sentinel compatibility. |
| P1-A02 | A | Normalize signed active organization and project claims | P1-A01, P1-B01 | M | FR-02, FR-05 | Only verified membership and matching project/domain produce normalized string IDs; reject unsigned, missing or ambiguous claims. |
| P1-E02 | E | Validate the common Genius ID environment and migration | P1-A01, P1-E01 | M | FR-09, FR-01 | Validate GENIUSID_* keys and https://id.${ROOT_DOMAIN} as sole issuer. Reject conflicting aliases, a second issuer or a secret in a public client. |
| P1-D02 | D | Expose scoped SDK request and job contexts | P1-D01, P1-B01 | M | FR-04, NFR-04 | Native published signatures remain compatible; new interfaces reject tenantless external calls and late cross-org responses. |

### P1-W3 · Bind resources, login and provider resolution

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-B03 | B | Scope domains, mailbox grants and API credentials | P1-B02 | L | FR-04, FR-05, NFR-03 | Bind domain ownership, mailbox aliases, keys and grants to scoped identities and quarantine unresolved relationships. |
| P1-A03 | A | Request active-org authorization with PKCE | P1-A02, P1-E02 | M | FR-01, FR-02 | Bind state, nonce, PKCE and requested audience to one organization; reject mismatch before ticket issuance. |
| P1-C02 | C | Validate effective provider combinations | P1-B01, P1-C01, P1-D01 | M | FR-06 | Defaults resolve deterministically, incompatible choices explain refusal and existing native tenants retain their authorities. |
| P1-E03 | E | Define a separate private Docker integration profile | P1-E02, P1-E01 | M | FR-09 | Resolve all seven target hostnames on genworkspace_net, separate DB users and verify readiness dependencies without changing standalone Compose. |

### P1-W4 · Introduce scoped mail data and authentication

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-B04 | B | Partition messages, folders and delivery state | P1-B03 | L | FR-04, NFR-04, NFR-03 | Include attachments and jobs; tenant-leading keys preserve native FTS, trash and JMAP trigger semantics. |
| P1-A04 | A | Validate tickets and audience-bound access grants | P1-A03, P1-B02 | M | FR-03, FR-01, FR-02 | Validate issuer, audience, time, nonce, keys and membership; issue a tenant-bound ticket only for authorized identities. Exchange narrowly or refuse. |
| P1-E04 | E | Authorize the edge origin and single SMTP owner | P1-E03 | M | FR-09 | Chosen proxy enforces HTTPS and trusted origins; recipient domain selects one ingress; direct private DB access is denied. |
| P1-C03 | C | Authenticate lifecycle events and detect replay | P1-C01, P1-B02 | M | FR-07, FR-08 | Reject invalid signatures, stale revisions and unauthorized SCIM clients. Require a durable receipt interface; without storage refuse acknowledgement and dispatch. |

### P1-W5 · Scope scheduling and enforce actor boundaries

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-B05 | B | Partition DAV, calendar, contact and booking rows | P1-B04 | L | FR-04, NFR-03 | Scope events, overrides, attendee state, books, cards, slugs, holds and reservations; preserve local recurrence and DAV triggers. |
| P1-A05 | A | Bind session and API access to ready membership | P1-A04, P1-B03 | L | FR-03, FR-05 | Reject foreign grants before a resource read; retain origin checks and legacy native entry points. Deny non-ready memberships and mark old sessions invalid. |
| P1-D03 | D | Partition repositories and background database contexts | P1-D02, P1-B04 | M | FR-04 | Require an explicit scoped handle for integrated data and reject an unclassified read or bypass from an SDK job. |
| P1-E05 | E | Record scoped privileged audit decisions | P1-B03 | M | NFR-09, FR-05 | Actor, tenant, resource, outcome and correlation ID survive; secrets and message content are absent. Only eligible readers see each record. |

### P1-W6 · Protect storage, directories and organization switching

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-B06 | B | Scope Drive, operation logs and remaining tenant rows | P1-B05 | L | FR-04, NFR-03 | Scope items, parts, grants, logs and remaining classified rows; make all global exceptions explicit. |
| P1-A06 | A | Enforce organization and platform roles on account paths | P1-A05, P1-E05, P1-D03 | M | FR-05, NFR-09 | Apply grants in server filters and mutations; prevent platform promotion by tenant roles and preserve separately approved native entitlement rules. |
| P1-U01 | U | Switch organization with fresh authorization | P1-A05 | M | FR-03, NFR-02, NFR-05 | Show verified org choices, rotate sessions, discard stale data, stop streams and reject pending writes from the old context. |
| P1-D04 | D | Guard asynchronous work and realtime subscriptions | P1-D03, P1-A05 | M | FR-04, FR-08 | Validate membership revision before every side effect, reject cross-tenant fan-out and stop revoked subscribers. |

### P1-W7 · Persist locks and validate authorization coverage

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-B07 | B | Persist immutable provider revisions and lifecycle steps | P1-B06, P1-C02, P1-C03 | L | FR-06, FR-07, NFR-03 | One effective revision and one receipt per event/resource survive restart. Unready jobs cannot expose a partially provisioned tenant. |
| P1-A07 | A | Enforce scoped lookup, export and plugin access | P1-A06, P1-D04, P1-B06 | L | FR-04, FR-05 | Classified entry points require scoped handles; fail closed on legacy external plugin paths until compatible releases are available. |

### P1-W8 · Backfill, lock and reconcile

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-B08 | B | Backfill legacy owners and reconcile scope gaps | P1-B07 | M | FR-04, FR-06 | Use stable native ownership, reconcile counts and foreign keys, quarantine ambiguity and refuse cutover with unresolved rows. |
| P1-A08 | A | Persist locked provider settings through Super Admin API | P1-B07, P1-A06 | M | FR-06, FR-42, NFR-09 | Only authorized platform users can set future defaults and create snapshots. Existing revision remains immutable; audit all results. |
| P1-C04 | C | Provision service roots with durable checkpoints | P1-B07, P1-C03, P1-D04 | L | FR-07 | One mailbox, calendar, address book and root are confirmed through approved protocols before readiness; permanent denials remain visible and blocked. |

### P1-W9 · Enforce cutover, suspension and administration

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-B09 | B | Enforce final scoped constraints and restore checks | P1-B08, P1-A07 | L | FR-04, NFR-03 | Refuse incomplete migration, enforce scoped uniqueness after reconciliation, and prove rollback without orphaned rows. |
| P1-C05 | C | Suspend and reconcile tenant lifecycle revisions | P1-C04, P1-A08 | M | FR-08, NFR-09 | Revocation wins over stale events; sessions, jobs and active streams lose access while retention rules protect existing data. |
| P1-U02 | U | Show Super Admin defaults, overrides and locks | P1-A08 | M | FR-42, FR-06, NFR-05 | Render all four keys, verified Drive mode, source and lock revision; preview overrides and show immutable status after provisioning. |

### P1-W10 · Verify tenant isolation and rollback

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-V01 | V | Exercise two-organization tenancy and recovery matrix | P1-B09, P1-C05, P1-U02, P1-U01, P1-E04 | L | NFR-02, FR-04, FR-07, NFR-03 | Fresh install, upgrade, suspend, cached reads and recovery have zero wrong-owner results; fail if release dependencies are missing. |

### P1-W11 · Integrate and challenge release evidence

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-Z01 | Z | Validate identity pilot and native upgrade | P1-V01 | M | FR-01, FR-06, FR-07, FR-09, NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-09 | Inspect actual claims, service receipts, deny controls and unchanged provider locks after a default update. |
