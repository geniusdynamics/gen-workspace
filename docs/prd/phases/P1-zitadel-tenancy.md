# P1 · Genius ID and tenancy

Provision two organizations with verified access, native continuity and immutable choices. External mail synchronization is reserved for P2.

[Audit](../../audit/2026-12-workspace/README.md) · [Specification](../../specs/gen-workspace/README.md) · [PRD](../README.md) · [Execution](../EXECUTION.md) · [Ledger](../tasks.json)

**Requires:** Owner approval to start · **Unblocks:** P2 · **Estimate:** 5–7 weeks with two implementers and an independent reviewer, excluding external waits.

Genius ID is planned for shared Zitadel. P1-A01 needs a deployed test issuer to verify claims and grants. Preserve [existing account and mailbox permissions](../../specs/gen-workspace/01-identity.md#current-workspace). Any separately approved [Inbuxa sandbox](../INBUXA-PILOT.md) tests mailbox access only; repeat authorization and isolation checks against the production identity design.

## Shared entitlement contract

**Cloud target · 30 December 2026.** [Gen Drive](https://github.com/geniusdynamics/gen-drive) counterpart pending publication at `docs/prd/zitadel-tenancy.md` · [Architecture](../../../ARCHITECTURE-DECISIONS.md#3-genius-id-identity-contract). The `GID/` prefix distinguishes these decisions from each repository’s own DR numbers. Existing wave approvals and delivery phases still apply. Native and independent self-hosted installations need no FinaBill service.

The hosted Gen Drive service URL and Genius ID issuer are both `https://genius.africa`. P1-E04 must prove [safe shared-origin routing](../../specs/gen-workspace/06-edge.md#routing) before activation: disjoint allowlisted paths, separate audiences and sessions, and no exposure of issuer credentials to Drive content. Paths alone provide no browser isolation.

### GID/DR-01 · Verified claims

Genius ID uses Zitadel at `https://genius.africa`. Register Workspace, Drive, SchoolPilot and other clients separately. The `flattenGeniusEntitlements` Action filters grants to the verified active organization and project. Emit the same `genius_entitlements` object on the access JWT and UserInfo for the same subject and revision:

```json
{"genius_entitlements":{"org_id":"7301","org_name":"Lake Studio","context":"business",
"apps":["workspace","drive"],"roles":["workspace:admin","drive:member"],
"quotas":{"drive_gb":100,"workspace_seats":8,"bonga_handle":"lake","bonga_tier":"team"},
"rev":10}}
```

Require string `org_id` (opaque, nonempty), `org_name` and `context`; `apps` and project-scoped `roles` are string arrays. In `quotas`, `drive_gb` and `workspace_seats` are nonnegative integers; `bonga_handle` and `bonga_tier` are strings. `rev` is a positive, monotonically increasing integer per organization. Reject missing, mistyped, inconsistent or lossy values. Use exact integer arithmetic. No client parses nested Zitadel project roles or trusts a display name.

P1-A01 proves the deployed Action and deny cases; P1-A02 enforces them. Verify signature, issuer, audience, time, `sub`, requested org, verified domain/email and current upstream membership. Bind UserInfo to the same `sub`; ID tokens establish sign-in only. Both cards reject a missing `workspace` in `genius_entitlements.apps` or a `rev` below `organizations.last_applied_rev`. If ahead, block pending signed reconciliation. At equality check readiness, membership, app, assigned seat, roles and resource permissions. An org admin role grants no platform privileges.

### GID/DR-03 · Provisioning and first sign-in

P1-C01 verifies FinaBill Software Controller (`https://account.genius.ke`) delivery from `module-gen-workspace`. P1-C03 accepts `POST /api/provisioning` over TLS. Verify HMAC-SHA256 over the timestamp and original body using the agreed framing, freshness window and module-specific key before dispatch. Validate the target, `event_id`, organization, action, `rev` and limits. Reject unauthorized senders and conflicting reuse of an event ID. Directory sync via SCIM is outside P1.

`create` establishes tenant policy and capacity. `changePackage` updates entitlements without unlocking providers or reactivating a suspension. `suspend` stops sessions, jobs and subscriptions immediately, preserving retained data. Only a newer `unsuspend` may restore a suspended org after readiness and grant checks.

P1-B02 enforces `UNIQUE (genius_org_id, genius_user_id)` with the selected org and verified `sub`. P1-A04 and P1-C04 provision users just in time (JIT) on first OIDC login to an eligible tenant. Atomically allocate one seat within the confirmed `quotas.workspace_seats` cap, even on concurrent callbacks. Reuse existing assignments; refuse additional seats on exhaustion. Recheck allocations on downgrade. Resume mailbox and Drive resource checks from durable checkpoints before issuing access.

### GID/DR-04 · Revision fence

P1-B07 persists `organizations.last_applied_rev BIGINT NOT NULL DEFAULT 0` separately from the locked provider version. Receipts enforce `UNIQUE (genius_org_id, event_id)`. P1-C03, P1-C05 and every P1-D04 queue consumer applying lifecycle changes use these rules:

1. Serialize per org. Apply only when `incoming.rev > local.last_applied_rev`. Commit the conditional update, desired state, receipt and durable work together. An identical duplicate returns its recorded outcome; record stale/equal deliveries as no-ops. A failed transaction advances nothing. Never acknowledge before commit.
2. A suspend arriving before create records a blocked tenant and its revision. On gaps, block access and reconcile signed authoritative state before advancing a permissive or package event. Never skip an unseen suspension. A later package change preserves the block.
3. Retry accepted steps by receipt and checkpoint while their revision still equals the current one. Recheck before each effect and publication, fence superseded writes and reconcile remaining obligations under the newest state. Use bounded retries; expose permanent failures. Ordinary jobs require current grants and matching revision; they never advance it.

### GID/DR-05 · Drive authority

GW-10 and GW-11 are findings. P1-B06 scopes legacy data and P1-D01 verifies the [storage plugin boundary](../../specs/gen-workspace/04-drive.md#connector). For multi-tenant cloud, the plugin proxies files, file attachments, WebDAV, CalDAV and CardDAV directly to Gen Drive with the active user’s approved Drive-audience Zitadel bearer. Require `drive` access too. Reject missing grants; keep system credentials out of user operations. Drive owns quotas and DAV routing. Workspace may cache scoped read projections only. Original mail blobs remain with the mail provider; explicit **Save to Drive** creates a separate authorized copy. Preserve standalone storage. P3 DAV and P4 bridge delivery still require their integration gates.

### GID/DR-06 · Organization switch

P1-U01 keeps `org-switcher.tsx` a thin wrapper around the `@genius/topbar` web component. Its 9-dot launcher passes only `?org_id=` as a selection hint. In `onSwitchOrg`, freeze writes, cancel in-flight JMAP/DAV requests and subscriptions, flush client caches and ignore late results. Start fresh OIDC code + PKCE with `prompt=none` and scope `openid profile email urn:zitadel:iam:org:id:{targetOrgId}` plus the intended audience. Rotate the session and reload only after verifying the returned subject, target and grants. On silent failure keep data hidden and offer interactive sign-in.

**P1-V01 / P1-Z01 evidence:** switch the same subject between 100 GB and 5 GB organizations without leaking files, roles or pending writes. Reject foreign selectors, stale tokens and an extra concurrent seat. Race suspend 11 against create or unsuspend 10, including queue retry after restart and suspend before create. Package 12 must leave the org suspended; a verified unsuspend 13 can restore it.

## Exit criteria

1. GP-1 and GP-2: Genius ID discovery and both token issuers match https://genius.africa. An authorized subject switches organizations; invalid, stale and wrong-audience grants fail on HTTP, socket and worker entry points.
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

A01 verifies Actions v2 on the access JWT and UserInfo. B01 records separate approvals for specific past decisions. No card may infer authority from a legacy admin flag alone.

Apply the [binding boundaries](../../specs/gen-workspace/README.md#binding-boundaries) to every task. No override or widening without explicit owner approval. Use the [migration checklist](../../specs/gen-workspace/08-quality.md#migrations) and [experience rules](../../specs/gen-workspace/07-experience.md). Re-scope before exceeding the 400-line limit. All numbered exits require recorded independent evidence.

## Tasks

Acceptance summaries below are a snapshot. Use `node scripts/prd/prd.mjs show <id>` for the complete card; status lives in the ledger.

### P1-W1 · Resolve integration and approval prerequisites

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-A01 | A | Verify Genius ID token functions and grants (DR-01) | — | S | FR-01, FR-02, FR-03 | Verify https://genius.africa discovery and genius_entitlements on access JWT and UserInfo. Reject missing workspace, stale rev and wrong audience. Record no tokens. |
| P1-B01 | B | Inventory tenant ownership and past decisions (DR-02) | — | M | FR-04, FR-05, NFR-03 | Map tenant, derived and installation data plus raw SQL, plugins, queue consumers and backups. Record role, entitlement, migration and rollback choices with source history. |
| P1-C01 | C | Validate lifecycle and directory capabilities (DR-03) | — | S | FR-07, FR-40 | Verify signed FinaBill delivery and OIDC JIT. Document service grants, SSO paths and blockers for unsupported operations. |
| P1-D01 | D | Confirm external plugin ownership and compatibility (DR-05) | — | S | NFR-01, NFR-04, FR-36 | List compatible pinned Email, Inbuxa mail, Booking, Calendar, Contacts, Drive and system connector deliverables, independent release owners, SDK ranges and required host exports. |
| P1-E01 | E | Approve proxy and pilot budgets (DR-07) | — | S | FR-09, FR-21, NFR-06, NFR-07, NFR-08 | Compare Caddy and Traefik against verified host reloads, listener ownership, retry behavior, benchmark environment and rollback. |

### P1-W2 · Establish membership, environment and claims

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-B02 | B | Introduce organization membership and identity scope | P1-B01, P1-A01 | L | FR-04, FR-02, NFR-03 | Enforce UNIQUE (genius_org_id, genius_user_id) and scoped sessions; preserve global identity, legacy IDs and passwordless sentinel compatibility. |
| P1-A02 | A | Normalize signed active organization and project claims | P1-A01, P1-B01 | M | FR-02, FR-05 | Verify genius_entitlements, membership, project and domain. Reject missing workspace, stale or unconfirmed future rev and unsigned or ambiguous claims. |
| P1-E02 | E | Validate the common Genius ID environment and migration | P1-A01, P1-E01 | M | FR-09, FR-01 | Validate GENIUSID_* keys and https://genius.africa as sole issuer. Reject conflicting aliases, a second issuer or a secret in a public client. |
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
| P1-C03 | C | Authenticate lifecycle events and detect replay | P1-C01, P1-B02 | M | FR-07, FR-08 | Verify module-gen-workspace HMAC-SHA256 on POST /api/provisioning. Fence lifecycle changes by rev; refuse acknowledgement or dispatch without durable receipts. |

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
| P1-U01 | U | Switch organization with fresh authorization | P1-A05 | M | FR-03, NFR-02, NFR-05 | Bind @genius/topbar onSwitchOrg to silent OIDC; stop streams, clear old data and writes, verify target and rotate sessions or require sign-in. |
| P1-D04 | D | Guard asynchronous work and realtime subscriptions | P1-D03, P1-A05 | M | FR-04, FR-08 | Require newer rev for lifecycle mutations and current revision and grants for effects. Reject cross-tenant fan-out and stop revoked subscribers. |

### P1-W7 · Persist locks and validate authorization coverage

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-B07 | B | Persist immutable provider revisions and lifecycle steps | P1-B06, P1-C02, P1-C03 | L | FR-06, FR-07, NFR-03 | Persist immutable policy, organizations.last_applied_rev BIGINT NOT NULL DEFAULT 0, unique org/event receipts and resource checkpoints. Block partial access. |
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
| P1-C05 | C | Suspend and reconcile tenant lifecycle revisions | P1-C04, P1-A08 | M | FR-08, NFR-09 | Apply only incoming.rev > local.last_applied_rev atomically. Suspension survives replay and package changes; stop sessions, jobs and streams and protect retained data. |
| P1-U02 | U | Show Super Admin defaults, overrides and locks | P1-A08 | M | FR-42, FR-06, NFR-05 | Render all four keys, verified Drive mode, source and lock revision; preview overrides and show immutable status after provisioning. |

### P1-W10 · Verify tenant isolation and rollback

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-V01 | V | Exercise two-organization tenancy and recovery matrix | P1-B09, P1-C05, P1-U02, P1-U01, P1-E04 | L | NFR-02, FR-04, FR-07, NFR-03 | Fresh install, upgrade, suspend, cached reads and recovery have zero wrong-owner results; fail if release dependencies are missing. |

### P1-W11 · Integrate and challenge release evidence

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P1-Z01 | Z | Validate identity pilot and native upgrade | P1-V01 | M | FR-01, FR-06, FR-07, FR-09, NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-09 | Inspect actual claims, service receipts, deny controls and unchanged provider locks after a default update. |
