# Gen Workspace · Product requirements

**v1.0 · Draft for owner review · Genius Dynamics · Updated 30 December 2026**

[Architecture contract](../../ARCHITECTURE-DECISIONS.md) · [Specification](../specs/gen-workspace/README.md) · [Audit](../audit/2026-12-workspace/README.md) · [Probe evidence](../audit/2026-12-workspace/evidence/probe-2026-12-29.md)

| Companion | Purpose |
| --- | --- |
| [Execution](EXECUTION.md) and [decisions](workflow-log/decisions/README.md) | Approvals, review, gate and integration rules |
| [Ledger](tasks.json) and [phase plans](phases/) | Task status, file ownership, acceptance and dependencies |
| [Scorecard](SCORECARD.md) and [progress](workflow-log/PROGRESS.md) | Generated delivery evidence and current open wave |
| [Handoff](LOCAL-HANDOFF.md) and [gate configuration](prd.config.json) | Resume instructions and automated checks |
| [Inbuxa first](INBUXA-PILOT.md) | Proposed sandbox proof before P1, outside the delivery ledger |

## Problem

Workspace already supports [multiple users, domains, owned and shared mailboxes](../specs/gen-workspace/01-identity.md#current-workspace). Native SQLite changes and search worked in the audit. A shared customer deployment also needs a verified active organization governing administration, data, provider choices and background work. The existing delegated-admin check and local OIDC session do not establish those boundaries. Preserve existing permissions while adding organization isolation.

## Goals

| ID | Outcome | Measure |
| --- | --- | --- |
| G1 | A Super Admin provisions two isolated organizations | GP-1–3; zero unauthorized actions or duplicate roots after replay |
| G2 | Members read, filter and send reliably | GP-4–5; one submission per accepted intent, no lost changes on restart |
| G3 | Guests book trustworthy availability | GP-6–7; one winner for 20 same-slot attempts, no stale confirmation |
| G4 | Members save files safely | GP-8; integrity match after resume, zero system objects in picker |
| G5 | Operators upgrade safely | GP-9; native and integrated contract suites plus all three dialect restores pass |

**Cloud target:** [Genius ID entitlements and lifecycle](phases/P1-zitadel-tenancy.md#shared-entitlement-contract) use one Zitadel issuer, `https://genius.africa`; `http://zitadel:8080` is private server transport. Apply the [shared GENIUSID_* dictionary](../specs/gen-workspace/06-edge.md#genius-id-dictionary), with distinct registrations and no public-client secrets. The cloud storage plugin routes user files and all three DAV protocols through Drive. Standalone installs keep their providers.

**Users:** Super Admin is primary for P1. Members, invitees, Org Admins and operators have distinct jobs and contexts in the [persona table](../specs/gen-workspace/README.md#scope-and-users).

**Excluded:** patching Inbuxa, copying AGPL materials, replacing native servers, direct access to Drive buckets, changing customer config, automatic provider migrations, implementing the Drive server or desktop here, signing/decrypting mail and launching deployment from planning.

## Requirements

The [binding boundaries](../specs/gen-workspace/README.md#binding-boundaries) and [quality rules](../specs/gen-workspace/08-quality.md) apply to **every row and task**. An acceptance check never overrides them. All target budgets are proposed release criteria pending DR-07. The phase listed is the delivery deadline; retain coverage afterward. Withdraw retired IDs by decision record and never reuse them.

### Functional

| ID | Requirement | Priority | Phase | Spec | Acceptance |
| --- | --- | --- | --- | --- | --- |
| FR-01 | Sign in through Genius ID with active organization | Must | P1 | [Authorization](../specs/gen-workspace/01-identity.md#authorization) | Genius ID discovery and PKCE callback succeed once; reused state, wrong nonce or issuer other than https://genius.africa fails. |
| FR-02 | Verify genius_entitlements on access JWT and UserInfo | Must | P1 | [Claims](../specs/gen-workspace/01-identity.md#authorization) | Limit grants to the selected org and project; reject domain or email failures, missing workspace, unassigned seats and stale rev. |
| FR-03 | Enforce audience-scoped access and switching | Must | P1 | [Authorization](../specs/gen-workspace/01-identity.md#authorization) | Wrong audience, ID token as bearer and old-tab write after switch all fail. |
| FR-04 | Scope persisted data and derived access by organization | Must | P1 | [Persistence](../specs/gen-workspace/01-identity.md#persistence) | Cross-owner joins, cache reads and writes fail in three dialects; same remote ID works in A and B. |
| FR-05 | Distinguish platform, organization and member grants | Must | P1 | [Directory](../specs/gen-workspace/05-admin.md#directory) | Positive and negative controls on admin API, automation and direct resource lookup. |
| FR-06 | Lock effective policy at tenant provisioning | Must | P1 | [Policy](../specs/gen-workspace/05-admin.md#policy) | Resolve 24 combinations or refuse with a reason; changing defaults leaves A unchanged. |
| FR-07 | Provision downstream resources before admission | Must | P1 | [Provisioning](../specs/gen-workspace/01-identity.md#provisioning) | Retry signed FinaBill create and first-login JIT after failure; confirm one seat, mailbox, calendar, book and root before access. |
| FR-08 | Revoke deactivated membership | Must | P1 | [Provisioning](../specs/gen-workspace/01-identity.md#provisioning) | Suspend 11 defeats create or unsuspend 10, survives package 12 and stops stale jobs and sessions. |
| FR-09 | Deploy the private suite with a verified edge | Must | P1 | [Topology](../specs/gen-workspace/06-edge.md#topology) | Docker profile resolves internal names, isolates DBs and exposes only authorized listeners. |
| FR-10 | Resolve native or external mail per tenant | Must | P2 | [Dispatch](../specs/gen-workspace/02-mail.md#dispatch) | Native JMAP discovery remains callable; absent external service never queues native delivery. |
| FR-11 | Discover authorized JMAP servers by domain | Must | P2 | [Dispatch](../specs/gen-workspace/02-mail.md#dispatch) | Two domains select distinct templates; foreign origin or ambiguous account fails before byte transfer. |
| FR-12 | Bootstrap mailbox, thread and email views | Must | P2 | [Projection](../specs/gen-workspace/02-mail.md#projection) | Paginated fixture respects advertised limits, includes a concurrent insert and preserves private drafts. |
| FR-13 | Apply independent mail deltas atomically | Must | P2 | [Projection](../specs/gen-workspace/02-mail.md#projection) | Duplicate pages, deletes, interrupted commit and invalid state converge to authoritative rows. |
| FR-14 | Recover from lost push | Must | P2 | [Projection](../specs/gen-workspace/02-mail.md#projection) | SSE disconnect catches up by polling; only advertised WebSocket opens; revoke closes both. |
| FR-15 | Serve search, AI and MCP from authorized mail projections | Must | P2 | [Projection](../specs/gen-workspace/02-mail.md#projection) | Same-ID foreign draft hidden across all readers; revocation invalidates warm results. |
| FR-16 | Route external mail changes upstream first | Must | P2 | [Projection](../specs/gen-workspace/02-mail.md#projection) | Rejected move or mark-read leaves no false success; reload reconciles accepted objects only. |
| FR-17 | Keep external attachments in Inbuxa | Must | P2 | [Submission](../specs/gen-workspace/02-mail.md#submission) | Upload and download an authorized blob without a local object copy; reject wrong-account reuse. |
| FR-18 | Submit one message per accepted intent | Must | P2 | [Submission](../specs/gen-workspace/02-mail.md#submission) | Partial creation/submission preserves draft; uncertain response reconciles before retry. |
| FR-19 | Manage Sieve server filters | Must | P2 | [Filters](../specs/gen-workspace/02-mail.md#filters) | Create, validate, edit, activate and delete; invalid script preserves previous active rule. |
| FR-20 | Explain incoming S/MIME signature state | Must | P2 | [Signatures](../specs/gen-workspace/02-mail.md#signatures) | Distinguish trusted, altered, untrusted, unavailable and unsigned synthetic MIME. |
| FR-21 | Preserve trusted client attribution | Must | P2 | [Attribution](../specs/gen-workspace/06-edge.md#attribution) | Trusted multi-hop and untrusted spoof cases yield the correct upstream IP; second client remains usable. |
| FR-22 | Route calendar and contacts by locked provider | Must | P3 | [Discovery](../specs/gen-workspace/03-dav.md#discovery) | Native area registrations work; external principal and collection hrefs follow actual discovery. |
| FR-23 | Synchronize each DAV collection | Must | P3 | [Synchronization](../specs/gen-workspace/03-dav.md#synchronization) | Interrupted multistatus and invalid token recover without erasing unconfirmed resources. |
| FR-24 | Round-trip recurring events and conflicts | Must | P3 | [Calendar](../specs/gen-workspace/03-dav.md#calendar) | DST, all-day, exception, attendees and meeting link survive edits; stale ETag retains draft. |
| FR-25 | Prevent duplicate calendar invitations | Must | P3 | [Calendar](../specs/gen-workspace/03-dav.md#calendar) | Automatic scheduling suppresses local ICS; manual retry sends once. |
| FR-26 | Preserve CardDAV records | Must | P3 | [Address books](../specs/gen-workspace/03-dav.md#address-books) | vCard 3/4 multi-address and extension fields survive edit and reload; stale delete fails. |
| FR-27 | Deduplicate authorized recipient harvesting | Must | P3 | [Address books](../specs/gen-workspace/03-dav.md#address-books) | Two sends produce one card; existing, ambiguous or failed EMAIL query never triggers blind creation. |
| FR-28 | Compute private, fresh free/busy slots | Must | P3 | [Booking](../specs/gen-workspace/03-dav.md#booking) | Union reservations and host calendars; hide titles and deny stale availability. |
| FR-29 | Serialize competing reservations | Must | P3 | [Booking](../specs/gen-workspace/03-dav.md#booking) | Twenty clients requesting one slot yield one receipt and one event; retry returns that receipt. |
| FR-30 | Resolve DAV discovery by verified tenant domain | Must | P3 | [Routing](../specs/gen-workspace/06-edge.md#routing) | Both well-known paths honor all approved edge targets; reject loops and unverified hosts. |
| FR-31 | Resolve personal Drive capabilities per tenant | Must | P4 | [Personal files](../specs/gen-workspace/04-drive.md#personal-files) | All three provider modes report distinct capabilities; denied actions fail on direct API calls. |
| FR-32 | Use typed REST file operations | Must | P4 | [Personal files](../specs/gen-workspace/04-drive.md#personal-files) | Pinned server contract passes CRUD, range, paging, thumbnail, version and share-revocation fixtures. |
| FR-33 | Offer WebDAV and preserve native storage | Must | P4 | [Personal files](../specs/gen-workspace/04-drive.md#personal-files) | WebDAV CRUD and MOVE work; unsupported actions hidden; native resume and shares still work. |
| FR-34 | Pick and export authorized attachments | Must | P4 | [Transfer](../specs/gen-workspace/04-drive.md#transfer) | Explicit save and compose round-trip bytes exactly; cancel and lost grant leave no public partial file. |
| FR-35 | Launch a scoped WOPI session | Must | P4 | [Office](../specs/gen-workspace/04-drive.md#office) | Two editors collaborate; viewer cannot write; expired or revoked launch fails. |
| FR-36 | Pin a tenant-bound system connector | Must | P4 | [Connector](../specs/gen-workspace/04-drive.md#connector) | Docker rebuild and update preserve the exact SDK-compatible release; picker cannot enumerate system objects. |
| FR-37 | Preserve R2 semantics through WebDAV | Must | P4 | [Bucket](../specs/gen-workspace/04-drive.md#bucket) | Conditional streams, ranges, XML paging, parent invalidation and missing-delete tests pass. |
| FR-38 | Resume multipart uploads safely | Must | P4 | [Bucket](../specs/gen-workspace/04-drive.md#bucket) | Interrupted upload resumes after restart; foreign handles, corrupt or incomplete assembly fail safely. |
| FR-39 | Diagnose tenant storage via API and MCP | Must | P4 | [Diagnostics](../specs/gen-workspace/04-drive.md#diagnostics) | Scoped GET/POST and status/test agree; mismatch returns 502 and removes test bytes. |
| FR-40 | Delegate organization directory operations | Must | P4 | [Directory](../specs/gen-workspace/05-admin.md#directory) | Accounts, aliases, groups, lists, domains and quotas show per-item authoritative results and reject foreign targets. |
| FR-41 | Hand advanced mail administration to Inbuxa | Must | P4 | [Delegation](../specs/gen-workspace/05-admin.md#delegation) | Authorized SSO opens the selected organization for DLP/legal holds; member and forged URL denied. |
| FR-42 | Expose locked choices in Super Admin | Must | P1 | [Policy](../specs/gen-workspace/05-admin.md#policy) | Super Admin previews and provisions defaults and overrides; Org Admin receives denial and locked rows stay read-only. |

### Non-functional

| ID | Requirement | Priority | Phase | Spec | Acceptance |
| --- | --- | --- | --- | --- | --- |
| NFR-01 | Maintain MIT and external-service boundaries | Must | P1→P4 | [Boundaries](../specs/gen-workspace/README.md#binding-boundaries) | Review provenance each wave. Verify snapshot commit/tree or tag/resolved commit, licenses, notices and shipped artifacts before release. No AGPL packaging inputs, copied assets, private methods or protected changes. |
| NFR-02 | Isolate tenants and credentials | Must | P1→P4 | [Release](../specs/gen-workspace/08-quality.md#release) | Two-org matrix yields zero unauthorized disclosures, retained user passwords or leaked secrets. |
| NFR-03 | Keep three-dialect migrations and backups recoverable | Must | P1→P4 | [Migrations](../specs/gen-workspace/08-quality.md#migrations) | Fresh, upgrade and restore fixtures match per-owner counts and triggers on each dialect. |
| NFR-04 | Preserve native installs and plugin contracts | Must | P1→P4 | [Acceptance](../specs/gen-workspace/07-experience.md#acceptance) | Upgrade/rollback keeps native protocols, Launcher, Calls and public links; customer config and index flags unchanged. |
| NFR-05 | Provide accessible localized operations | Must | P1→P4 | [Components](../specs/gen-workspace/07-experience.md#components) | Keyboard flows and 360 px layouts pass; zero serious/critical automated findings on changed screens. |
| NFR-06 | Bound projection latency | Must | P2→P3 | [Targets](../specs/gen-workspace/08-quality.md#targets) | Per surface p95 ≤ 500 ms and zero upstream list calls on warm reads; healthy visibility p95 ≤ 60 s. |
| NFR-07 | Contain abuse across proxy hops | Must | P2 | [Attribution](../specs/gen-workspace/06-edge.md#attribution) | Attempt 21 within 60 s returns 429 with retry guidance while independent client succeeds. |
| NFR-08 | Bound transfer memory and protect storage | Must | P4 | [Targets](../specs/gen-workspace/08-quality.md#targets) | 1 GiB stream adds ≤ 128 MiB RSS; no Drive bucket credentials, direct requests or orphaned parts. |
| NFR-09 | Make privileged decisions auditable | Must | P1→P4 | [Audit](../specs/gen-workspace/05-admin.md#audit) | Successful and denied actions correlate to tenant and actor; redaction and restricted reads pass. |

## Release plan

**Proposed first step:** [test a reusable JMAP client and an Inbuxa adapter](INBUXA-PILOT.md). Allow ½–1 working day for offline fixtures. With explicit approval of sandbox-only Inbuxa OAuth and verified server support, allow 2–4 cumulative working days for live read/denial proof or 7–12 for an optional, separately approved read/send app. Native Inbox integration retains P1 and P2 (9–13 weeks plus external waits). The experiment neither starts a wave nor qualifies a production tenant.

```text
P1 identity and policy → P2 mail → P3 scheduling → P4 files and administration
       external readiness checks ──────────────────────────┘
```

| Phase | Outcome | Dependency | Indicative effort |
| --- | --- | --- | --- |
| [P1](phases/P1-zitadel-tenancy.md) | First usable provisioning and identity pilot | Owner decisions and sandbox services | 5–7 weeks |
| [P2](phases/P2-jmap-mail-parity.md) | Members use integrated mail | P1 and Inbuxa capabilities | 4–6 weeks |
| [P3](phases/P3-dav-calendar-contacts.md) | Invitees and members schedule safely | P2 and verified DAV | 3–5 weeks |
| [P4](phases/P4-gendrive-bridge-admin.md) | Integrated file and delegated-admin pilot | P3, pinned plugins and live Drive contracts | 5–8 weeks |

Planning estimate assumes two implementers and an independent reviewer; external release delays are additional. Parallel work is limited to disjoint cards within a wave. Planning proceeds before Drive delivery; production approval requires live server evidence. Mock-only P1 or P4 interoperability remains unverified.

## Definition of done

**Task:** one scoped change and failing-first test, authorized overrides recorded, integrated task gate passes, one task-tagged commit, ledger evidence and independent approval.

**Wave:** all cards verified or explicitly deferred with owner, wave gate green, progress and scorecard regenerated, logged merge-commit PR after publication approval.

**Phase:** phase gate and numbered exits upheld by independent challenge, all Must behaviors verified, approved deferrals logged, baseline tightened and release evidence recorded. A blocked dependency cannot be marked delivered.

## Risks

| Risk | Mitigation |
| --- | --- |
| Cross-tenant reads via existing plugin SQL or cached tools | P1 tenant inventory and negative access tests; require compatible pinned releases before enabling integrations. |
| [GW-12: historical tag licenses](../audit/2026-12-workspace/evidence/plugin-provenance-2026-12-29.md) | [All 30 starter pins now match the Genius catalog](../audit/2026-12-workspace/evidence/workspace-pins-2026-12-30.md). Verify the final image and bundled rights; DR-05 still requires signed-off adapter ownership and compatibility. |
| Inbuxa or Drive lacks a required grant or protocol | DR-01/03/05/06; prove each capability and block unsupported cutovers. |
| Cursor loss or duplicate delivery | Atomic batches, replay fixtures, reconciliation and stale-booking refusal. |
| Provider lock strands existing data | Preserve native authority, require backups, compare counts before cutover. |
| Parallel changes collide | Single owner per file in each wave, isolated worktrees and serial integration. |
| False green through weakened tests or gates | Independent base-failure proof, fixed ratchets, scoped diff and no silent waivers. |

## Decisions required before implementation

Each listed card must record evidence and owner approval, or leave dependent work blocked. See [decision rules](workflow-log/decisions/README.md).

| ID | Question | Due | Card |
| --- | --- | --- | --- |
| DR-01 | Which deployed Zitadel hooks and grant flows produce Genius ID claims and downstream audiences? | P1-W1 | P1-A01 |
| DR-02 | Which existing behaviors need individual approval for tenancy, role mapping, entitlements, migration and edge changes? | P1-W1 | P1-B01 |
| DR-03 | Which approved protocols support each downstream provisioning and directory operation? | P1-W1 | P1-C01 |
| DR-04 | Which vetted S/MIME library and trust anchors meet deployment requirements? | P2-W1 | P2-S01 |
| DR-05 | Who signs off the locked snapshots and MIT adapter releases, source eligibility, SDK ranges and mailbox interface for Inbuxa? | P1-W1 | P1-D01 |
| DR-06 | Which Drive schema revision, DAV behavior, staging and WOPI origins are deployed? | P4-W1 | P4-F01 |
| DR-07 | Which proxy, trust boundaries, pilot budgets and failure policies are approved? | P1-W1 | P1-E01 |
