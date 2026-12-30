# Gen Workspace integration audit · 29 December 2026

**Base:** `91d0740367e1a574931ce942150a299d2541f87b` (`main`) · **Environment:** Linux, Node v26.15.1, in-memory SQLite · **Auditor:** architecture planning session.

**Scope:** checked-out Workspace source plus the [read-only protocol inventory](reference-inventory.md). Concurrent branding edits affected packaging and documentation. Findings concern the working files on this base; confirm line locations after that work lands. [Intake](../../prd/workflow-log/decisions/2026-12-29-intake.md) · [Probe results](evidence/probe-2026-12-29.md) · [Probe source](../../../scripts/prd/workspace-probe.mjs)

## 1. Verdict

The native message and DAV change logs work on a freshly migrated SQLite database. The first blocker for a shared deployment is tenant isolation: none of nine sampled tables carries `org_id`, and the existing delegated account predicate has no organization boundary. Current OIDC support links a user to an issuer; delivering an upstream bearer to a selected tenant needs a separate authorization design. Several visible routes delegate to independently released apps, so their presence does not prove external synchronization or service compatibility.

The later [pinned release audit](evidence/plugin-provenance-2026-12-29.md) established a separate packaging blocker (GW-12). It does not change the original probe results below.

The [Workspace 0.7.2 snapshot addendum](evidence/plugin-snapshots-0.7.2-2026-12-29.md) records the verified replacement of the old starter inputs and the checks still required for release.

**30 December follow-up:** [Published pins, SDK, check results and remaining release risks](evidence/workspace-pins-2026-12-30.md). The original probe and source inventory below retain their dated evidence. See the [proposed mail-only test](../../prd/INBUXA-PILOT.md) for the first live question. The same follow-up records the [unapplied schema comment proposals](evidence/workspace-pins-2026-12-30.md#unapplied-schema-comment-proposals).

| Measure | Observation |
| --- | --- |
| Golden paths | 9 journeys, 18 steps: 5 work within the stated limits, 5 can mislead, 8 blocked |
| Probe | 6 passes; 10 target gaps (2 runtime checks and 8 static indicators), exit 1 as expected during discovery |
| SQLite | 128 migration files applied; 96 tables including SQLite internals. Insert/delete produced 2 JMAP changes; FTS hits went from 1 to 0. Both DAV collections emitted changes. |
| Route inventory | 414 synthetic page/handler paths exercised through the local matcher. Zero unmatched. HTTP pages visited: 0; crashes, redirects and console errors unmeasured. |
| Code scan | 2,055 TypeScript/TSX/MJS files in `src/` and `server/`, excluding generated plugin registries. No external extensions included in that metric. |

## 2. Test scenario

Synthetic member `member@example.test`, one mailbox, one searchable message, one calendar event and one address-book row exercise local SQL triggers. A separate test calls the existing account permission helper with an administrator in A, then targets a regular account in A and B. The plugin test uses an invented release version and an in-memory candidate list; it never downloads a package.

**Works** applies only to the operation named. **Misleads** means a real native feature could be mistaken for the proposed integrated behavior. **Blocked** means a prerequisite for that target is missing or lacks evidence. The IDs below refer to [captured checks](evidence/probe-2026-12-29.md) and the findings below.

| Path | Step 1 | Step 2 |
| --- | --- | --- |
| GP-1 · Install and launch | **Works:** default app pins and local path matching (C04–05). | **Blocked:** private network and domain-aware discovery (C16, GW-05). |
| GP-2 · Sign in | **Misleads:** `openid` login links a local account (C09, GW-01). | **Blocked:** selected-org grant, upstream access and provisioning before admission (GW-01). |
| GP-3 · Provision and delegate | **Misleads:** account administration works from installation roles (C08, GW-02). | **Blocked:** scoped directory and locked defaults (C07–10, GW-02–04). |
| GP-4 · Receive and search | **Works:** native message changes and local FTS (C02). | **Blocked:** external cursor replay into authorized AI, MCP and search reads (C11, GW-06). |
| GP-5 · Send and inspect mail | **Misleads:** local message and outbound job persistence can look like JMAP submission (GW-07). | **Blocked:** scoped submission, Sieve and incoming S/MIME parity (C11–12, GW-07, GW-09). |
| GP-6 · Sync calendar and book | **Works:** event insert emits a local DAV change (C03). | **Blocked:** upstream calendar projection and trustworthy availability (C14, GW-08). |
| GP-7 · Sync recipients | **Works:** card insert emits a local DAV change (C03). | **Blocked:** upstream conditional address-book updates and recipient deduplication (GW-08). |
| GP-8 · Save or choose a file | **Works:** Node selects local files and refuses a missing named connector (C06). | **Blocked:** REST, WebDAV, system adapter and WOPI capability separation (C15, GW-10–11). |
| GP-9 · Operate the stack | **Misleads:** single-hop proxy trust does not establish multi-hop attribution (C13, GW-05). | **Misleads:** system storage health reports one selected bucket, with no personal Drive or per-tenant proof (C06, GW-11). |

## 3. Findings

Severity is measured against the requested multi-tenant deployment. These are planning gaps; the audit makes no claim of unauthorized access to any running service.

### 3.1 P0 · Rollout blockers

#### GW-01 · Sign-in stops at a linked local identity

- **Symptom and cause:** Login reads the existing OIDC config (`src/app/(auth)/login/page.tsx:9–10`, `src/lib/auth/sso-env.ts:1–8`). The authorization request uses `openid` and PKCE. Exchange returns an ID token; verified output is issuer plus subject (`src/lib/auth/oidc/protocol.ts:104–118,151,162–183`). The callback denies unlinked identities, then creates a local ticket (`src/app/api/auth/oidc/callback/route.ts:52–67`). The lookup uses issuer and subject (`src/lib/auth/oidc/identities.ts:7–18`).
- **Impact:** GP-2 cannot rely on an authorized active organization, revocable downstream grants or readiness of provisioned mailbox/calendar/file roots. A bearer on the general cookie path is looked up as a session secret (`src/lib/auth/cookies.ts:15–35`, `src/lib/auth/session.ts:45–52`); native JMAP credentials use local keys (`src/lib/api/key-auth.ts:22–29,51–65`).
- **Direction:** P1 validates Zitadel issuer, audiences, active membership and filtered roles, provisions idempotently before access and binds sessions/jobs to the active organization. Keep SSO-only users passwordless; existing schema supports a non-password sentinel (`src/db/schema/index.ts:14–20`). **Evidence:** C09; live token exchange and SCIM support unverified.

#### GW-02 · Database and cache identity lack tenant scope

- **Symptom and cause:** C07 found no `org_id` on users, sessions, domains, mailboxes, messages, calendar events, contacts, booking events or Drive items. Examples: global user email and booking handle uniqueness (`src/db/schema/index.ts:9–11,76`), contact uniqueness by user/email (`:258–284`), message indexes by mailbox and user (`:453–462,507–514`). No independent active-organization dimension exists in these keys.
- **Impact:** GP-2 through GP-8 cannot prove isolation for shared subjects, imported remote IDs, search, restore or background access.
- **Direction:** P1 inventory every tenant-owned row, bind memberships, backfill safely, enforce scoped keys and query guards across SQLite/D1, PostgreSQL and MySQL. Preserve indexes, triggers, migration bundles and backup classifications (`src/lib/backups/export.ts:10–19,59–92`). Re-run C01–03 and C07 plus two-org restore and negative-access tests.

#### GW-03 · Existing delegation is installation-wide

- **Symptom and cause:** The account screen checks existing flags (`src/app/(admin)/accounts/page.tsx:29–38,78–91`), then calls `/api/accounts`. Its server lists users without an org filter (`src/app/api/accounts/route.ts:14–25`, `src/app/api/accounts/utils.ts:13–34`). The local role model is `admin` or `user`, with a primary administrator and delegated capabilities (`src/lib/auth/types.d.ts:1–18`, `src/lib/auth/admin.ts:17–50`).
- **Impact:** In GP-3, the helper allowed the same synthetic action for targets in A and B (C08); the extra organization attributes are outside its current contract. No HTTP authorization bypass was tested. At the time of the audit, account management also had entitlement checks (`src/lib/api/admin-auth.ts:15–17`). The renamed [`gen-workspace-manage` skill, lines 47–52](../../../skills/skills/gen-workspace-manage/SKILL.md#what-you-can-do), documents the account entitlement.
- **Direction:** P1 establishes organization-bound grants and platform-only authority. P4 scopes accounts, aliases, groups, lists, domains and quotas at the server and UI. Verify standard downstream operations individually; hand privileged unsupported work to a separate SSO console. Preserve existing entitlement decisions pending approval. **Evidence:** C08–09; [reference limits](reference-inventory.md#administration).

#### GW-04 · Installation settings do not lock tenant provider choices

- **Symptom and cause:** `app_settings` has DAV booleans (`src/db/schema/index.ts:1824,1866–1868`); Admin → General persists on/off switches (`src/app/(admin)/general/page.tsx:156–160`). The pre-auth cache is per isolate (`src/lib/dav/settings.ts:6–26`). Storage selection reads environment keys (`src/lib/storage/selection.ts:26–30,51–74`).
- **Impact:** GP-3 cannot freeze independently selected mail, DAV and Drive authorities. Reconfiguring a shared environment could affect existing tenants.
- **Direction:** P1 adds platform-controlled defaults and immutable versioned snapshots at provisioning. Test defaults changing between tenants, simultaneous provisioning, denied mutations, upgrades preserving native data and explicit migration controls. **Evidence:** C10, C06.

#### GW-05 · Single-process deployment and proxy trust do not cover the shared edge

- **Symptom and cause:** `docker-compose.yml:1–14` binds web and SMTP ports on one service. `server/index.ts:68–70,86–95,141–144` uses a boolean trust flag, takes the last forwarded hop, strips supplied headers and starts SMTP. `src/lib/auth/client-ip.ts:12–31` consumes runtime-specific headers. Node binds login/device/DAV/agent budgets (`server/runtime/env.ts:53–57`); limiter errors allow login but deny booking (`src/lib/auth/rate-limit.ts:25–50`).
- **Impact:** GP-1 and GP-9 need verified tenant routing, a single owner for port 25, reliable rate-limit attribution across replicas and a trusted upstream client address. Existing stripping alone does not forward client IP to Inbuxa.
- **Direction:** Establish bridge and issuer boundaries in P1; P2 sanitize the proxy chain, pin trusted peers and relay a canonical client IP with abuse controls; P3 test per-domain DAV discovery and reject loops. **Evidence:** C13, C16. No edge container was run.

#### GW-06 · Native JMAP change tracking cannot stand in for upstream replication

- **Symptom and cause:** Discovery and `/jmap` delegate to `app-email` (`src/app/.well-known/jmap/route.ts:3–6`, `src/app/jmap/[[...segments]]/route.ts:3–6`). Local triggers feed a native sequence (`src/db/schema/index.ts:349–394`); C02 demonstrated insert/delete and FTS. Local AI email reads use mailbox/draft guards and DB search (`src/lib/agent/tools.ts:128–145`, `src/lib/search/conditions.ts:47–56`). Plugin MCP tools check scopes and mailbox IDs (`src/lib/tools/registry.ts:53–68`).
- **Impact:** GP-4 has no demonstrated upstream session, independent opaque cursors, ACL-aware replay or recovery after missed push events. Native changes and provider message IDs cannot identify an external tenant and JMAP account.
- **Direction:** P2 add authenticated discovery, initial Mailbox/Thread/Email loads, SSE and optional WebSocket hints, bounded delta paging, atomic projection and full resync. Test deletion, revocation, duplicate pages, crash recovery and cache-only AI/MCP/search reads. **Evidence:** C02, C05, C11; downloaded plugin behavior unverified.

#### GW-07 · Local send and attachment durability assume Workspace owns bytes

- **Symptom and cause:** `src/lib/email/send.ts:99,143,177–196` stores a message and queues an outbound job. `src/lib/email/attachments.ts:95–118,151–155` reads/writes the bucket; `src/db/schema/index.ts:640–654` requires a unique object key for a native attachment.
- **Impact:** GP-5 and GP-8 cannot use the native flow unchanged for Inbuxa-only `blobId` references. Retrying a partially accepted submission can duplicate delivery; silently copying every attachment violates ownership.
- **Direction:** P2 separate native jobs from external upload/creation/submission, retain failed drafts and reconcile uncertain outcomes. P4 authorize explicit transfer to a chosen destination and protect each endpoint. **Evidence:** C11, C15; [send observations](reference-inventory.md#mail).

#### GW-08 · Native DAV tokens and booking routes do not establish external free/busy

- **Symptom and cause:** Native discovery, HTTPS/app-password checks, REPORT and conditional resource handling occur before framework routes (`src/lib/dav/handler.ts:149–185,207–223`). Local collection keys derive from user IDs and local sequence/epoch state (`src/lib/dav/changes.ts:8–28`). Public booking handlers delegate to an external app (`src/app/api/public/booking/[eventId]/route.ts:3–4`). Contacts have a local address upsert (`src/lib/contacts/service.ts:12`).
- **Impact:** GP-6 and GP-7 need upstream collection tokens, conflict detection and cache freshness. An outdated local calendar can expose a busy slot; a failed lookup must not create duplicate contacts.
- **Direction:** P3 add discovered CalDAV/CardDAV providers, ETag-conditional writes, opaque per-collection cursors, RFC 5545 and vCard preservation, invite deduplication, conflict-aware booking and address-book queries before recipient creation. **Evidence:** C03, C14. The exact booking plugin query is unverified.

### 3.2 P1 · Functional gaps

#### GW-09 · Sieve and S/MIME need explicit integrated behavior

- **Symptom and cause:** The Email app owns the reader and mail settings (`implementations/APP-PLUGINS.md:7,93`). Native routing and message parsing have different responsibilities (`src/lib/email/parse.ts:35`, `src/db/schema/index.ts:474`). C12 found no Sieve set/validate or tested signature MIME marker in the scanned host.
- **Impact:** GP-5 lacks evidence that server filters are editable or signed mail can display integrity and sender trust independently. No conclusion about uninstalled releases follows from the scan.
- **Direction:** P2 capability-gate Sieve CRUD, validation and activation; preserve active rules on errors. Verify original MIME with vetted libraries, render explicit invalid/unknown/unsigned states and pin tests for altered content. **Evidence:** C12; [feature inventory](reference-inventory.md#mail).

#### GW-10 · Personal Drive requires capabilities beyond a bucket

- **Symptom and cause:** The Drive page and upload endpoints delegate to `app-drive` (`src/app/(drive)/drive/page.tsx:6`, `src/app/api/drive/upload/route.ts:3–4`); the browser consumes negotiated part sizes and resume state (`src/lib/drive-client/drive-upload.ts:95–107`). Local storage keys derive from owner/item IDs (`src/lib/drive/utils.ts:29–31`); rows track uploads and shares (`src/db/schema/index.ts:2057–2085`).
- **Impact:** GP-8 lacks proven REST shares, versions, thumbnails and WOPI launches, standard WebDAV fallback capabilities, and an explicit picker/export path separate from system objects.
- **Direction:** P4 use per-tenant providers and a tested server contract. Keep native storage, prohibit Drive bucket access, hide unsupported WebDAV actions, and deny personal access to `_system` on the server. **Evidence:** C06, C15.

#### GW-11 · The proposed storage plugin needs a release and a tenant-aware host

- **Symptom and cause:** `scripts/plugin-dirs.mjs:4–24` discovers `extensions/`. `scripts/resolve-plugins.mjs:28,186–190` generates the registry from package exports. The host caches bucket wrappers by environment and calls synchronous `open` (`src/lib/storage/index.ts:15–38`). C06 demonstrates a supplied connector can be selected but naming one does not install it. A name under `implementations/` cannot register it.
- **Impact:** GP-8 and GP-9 require separate actor context, matching package/manifest/connector identities, safe multipart behavior and a reproducible Docker build. Installation-wide health checks do not prove tenant isolation.
- **Direction:** P4 verify an external pinned MIT release through SDK contracts and a host integration fixture before activation. Bind system grants by tenant, validate WebDAV operations and recovery, and run scoped API/MCP health checks after an update. **Evidence:** C06, C15; [inventory below](#5-inventories).

### 3.3 P0 · Release provenance follow-up

<a id="gw-12--pinned-plugins-conflict-with-the-mit-only-release-boundary"></a>

#### GW-12 · Plugin provenance and shipped rights require release verification

- **Evidence, 29 December 2026:** Verified all 30 starter pins against the `LICENSE` files at their resolved tag commits and compared those bytes with the downloaded package copies. Twenty-nine are AGPL-3.0 and one, `storage-s3@0.1.0`, is MIT. The generated default catalog includes 25 AGPL plugins plus `storage-s3`. Four other AGPL pins are downloaded but not selected in that checkout. See the [exact evidence](evidence/plugin-provenance-2026-12-29.md).
- **Current disposition:** [Thirty reviewed follow-up commits](evidence/workspace-pins-2026-12-30.md) replace those historical tag inputs. Verify the whole downloaded `extensions/` tree copied into the Docker runtime, including the `full` preset, transitive dependencies, assets and notices. This project acceptance check makes no legal determination about a published image.
- **Direction:** Apply [NFR-01](../../prd/README.md#non-functional) through `P1-D01` (DR-05), `P4-T02`, and each phase's `Z01` release review. Require an approved disposition and exact artifact inventory before a pilot or release; leave unresolved inputs blocking. Do not change pins or assume a compatible replacement based on a default-branch license or catalog entry.

## 4. Systemic root causes

| Cause | Findings | Treatment |
| --- | --- | --- |
| Local account and installation scope | GW-01–04 | Establish verified context, storage boundaries and locked policy before provider work. |
| Single ingress and native authority assumptions | GW-05–08 | Separate external protocol clients from retained server paths; reuse scoped projections. |
| External plugin ownership and missing capability proofs | GW-09–11 | Require versioned SDK integration, synthetic provider tests and real cross-service verification. |
| Source and artifact rights require separate evidence | GW-12 | Verify snapshot commits and trees or tags and resolved commits, then review shipped contents under DR-05. |

## 5. Inventories

For the [current starter and adapter inventory](evidence/workspace-pins-2026-12-30.md#what-the-host-selects), use the published lock. The following table describes the original discovery checkout.

| Area | Observed evidence and implication |
| --- | --- |
| Plugins | `scripts/resolve-plugins-utils.mjs:64–103,120–130,207–216` pins `app-email` and `app-calendar` 1.1.1, contacts/booking/drive 1.1.0, launcher/calls 1.0.2, plus mail, database, storage and video plugins. A sender and Email app are separate concerns. `scripts/fetch-plugins.mjs:35–48` treats development checkouts specially. `src/plugins/app-routes.ts:12–20,33–40` returns 404 when an expected handler is absent. Preserve launcher and video routes (`src/app/launch/page.tsx:6`, `src/app/calls/(app)/page.tsx:6`). |
| Migrations | SQLite `drizzle/migrations/0064_add_jmap_changes_and_devices.sql:1–20`; PostgreSQL `drizzle/migrations-pg/0001_triggers_and_seeds.sql:37–58`; MySQL `drizzle/migrations-mysql/0001_triggers_and_seeds.sql:25–44`. New changes must preserve dialect parity, regenerate bundles, update backup group/type lists and restore old snapshots. |
| Calendar, contacts, booking | Models: `src/db/schema/index.ts:1050,1114,1190,1216,1239,1270,1292,1299,1340`. Native homes are `/dav/calendars/` and `/dav/addressbooks/` plus user and `default/` (`src/lib/dav/handler.ts:87–88`, `src/lib/dav/collections.ts:13–14`). App adapters own collection semantics (`src/lib/dav/area.ts:9–17,40–48`). Host recurrence and vCard import exist (`src/lib/calendar/rrule.ts:4–16`, `src/lib/contacts/vcard.ts:5–15`); import alone proves no remote write fidelity. |
| Storage SDK | `src/plugins/sdk/package.json:11`, `src/plugins/sdk/platform-types.d.ts:8–26`, `src/lib/platform/registry.ts:10–17`. C06: synthetic owner-qualified `geniusdynamics/plugin-storage-oxicloud` resolves to manifest ID `plugin-storage-oxicloud`. Proposed connector ID `oxicloud-webdav` is distinct. `COWORKINC_STORAGE` wins over `MAILFLARE_STORAGE`; `storageRequired` returns null on Node (`scripts/resolve-plugins-utils.mjs:639–646`). Docker fetches releases and includes extensions and SDK (`Dockerfile:12–32,42–45`). |
| Multipart | R2 `head/get/put/delete/list`, async create, synchronous resume, uploadPart, complete and abort (`cloudflare-env.d.ts:2044–2065`). Local implementation: `server/runtime/file-bucket.ts:130–187,196–244`. `src/lib/drive/utils.ts:9–15` uses 64 MiB, 16 MiB on Vercel, three days and 10,000 parts. Treat adapters as streaming and resumable, with bounded staging and cleanup. |
| Storage operations | The audit traced `src/app/api/v1/storage/route.ts:8–21` (storage scope for GET status and POST round-trip), `src/lib/storage/health.ts:6–20` (writes, reads, compares and deletes a small object) and `src/lib/mcp/admin-tools.ts:129–139` (maps `manage_storage` status/test to those paths). These were not called against Drive. The renamed `gen-workspace-manage` skill documents the [operator key scopes, lines 32–37](../../../skills/skills/gen-workspace-manage/SKILL.md#their-key), and [storage operations, lines 47–54](../../../skills/skills/gen-workspace-manage/SKILL.md#what-you-can-do). |

## 6. Recommended order

1. P1: resolve user/org membership, provider policy and migration safety. Confirm the external deployment supports the proposed grant and provisioning flows.
2. P2: introduce upstream mail and cache consumers; independently test native continuity, filters, signatures, trusted forwarding and partial send failures.
3. P3: integrate external DAV, booking freshness and domain-aware routing.
4. P4: deliver personal Drive, restricted system storage and delegated administration. A passing mock does not authorize a production rollout before the server contract, pinned plugins and negative cross-tenant tests are verified.

### Post-brand verification · `1d2ed5b84f82c361d510f3d0794acdc78744470d`

The versioned releases became available after the initial probe. The observations below supplement the host-only capture. Paths are relative to `extensions/` after `npm run db:bundle` with the default pins; these folders are build inputs outside Git ownership. Source ranges were rechecked after the branding update. The subsequent test-only revision `f65f5567a611ca16c3091f2267a5467a60906b23` reproduced all 16 probe outcomes.

| Release | Verified behavior | Impact |
| --- | --- | --- |
| `plugin-app-email@1.1.1/src/jmap/processor.ts:14–35`, `plugin-app-email@1.1.1/src/jmap/session.ts:51–54` | Native method dispatch includes Mailbox/Email changes and submission; the session advertises push. | Preserve server mode. A new client must discover the upstream session independently. |
| `plugin-app-calendar@1.1.1/src/index.ts:26`, `plugin-app-contacts@1.1.0/src/index.ts:23` | Both register DAV areas. Calendar also has direct database tools (`plugin-app-calendar@1.1.1/src/tools/calendar-tools.ts:63,143,177`). | A UI provider alone cannot protect external data. Require host and plugin authorization and write-path tests. |
| `plugin-app-booking@1.1.0/src/system/lib/booking/availability.ts:12–18` | Busy times combine host calendars when enabled with Booking reservations. | External calendars must join this union. Guard the no-calendar path against silently claiming an unknown slot. |
| `plugin-app-drive@1.1.0/src/routes/drive/upload/route.ts:41,59,94` | Runtime part sizes feed bucket resume, abort and creation. | Preserve existing sessions under native mode; verify a negotiated provider path for remote files. |

## 7. Reproduction and limits

From the Workspace root with Node 26.15.1 (or compatible Node with native TypeScript stripping and `node:sqlite`):

```bash
node scripts/prd/workspace-probe.mjs
node scripts/prd/workspace-probe.mjs --json
```

Use `--write` to capture dated Markdown. Default output is read-only. Exit 1 means at least one check failed. C07–C08 test existing SQL and a helper in isolation. C09–C16 count missing source markers; comments, renamed options and external apps can affect those signals. Replace each discovery indicator with behavioral evidence as integration proceeds. Never add strings solely to satisfy a scan.

No package installation, build, real API traffic, plugin download, browser, OIDC issuer, mail server, network proxy, PostgreSQL/MySQL service or Drive runtime was needed for the offline probe. The audit cannot attest to those systems, deployed server capabilities, rendered screens, cross-service latency or the current state of a third-party release. Full gate measurements belong to Stage 5.
