# ARCHITECTURE-DECISIONS.md — Gen-Workspace & Gen-Drive Ecosystem

**Binding target · 30 December 2026 · Applies to the three MIT product repositories.** Every specification, requirement, task and release inherits §§1–7. A failing boundary check blocks delivery even if a feature works. Examples describe the intended deployment. “Observed” identifies checkout evidence; capabilities of a deployed third-party service require a contract test before activation.

Canonical copy: [Gen Workspace architecture decisions](https://github.com/geniusdynamics/gen-workspace/blob/main/ARCHITECTURE-DECISIONS.md).

## 1. Repository & licensing topology

Local paths below are relative to the directory containing the sibling checkouts. Unprefixed source paths refer to files in the Gen Workspace checkout. Each product has its own Git root, local phase numbers, releases and quality gates.

| Local path / deployment | Repository or origin | License | Responsibility and boundary |
| --- | --- | --- | --- |
| `genspace/` | [gen-workspace](https://github.com/geniusdynamics/gen-workspace), derived from [Mailflare](https://github.com/coworkinc/mailflare) | MIT | P1–P4: TypeScript suite, launcher, mail, DAV, booking, calls, Drive, AI, MCP and administration. |
| `gendrive/server/` | [gen-drive](https://github.com/geniusdynamics/gen-drive), derived from [OxiCloud](https://github.com/AtalayaLabs/OxiCloud) | MIT | Ecosystem phase 5, local P1–P2: Rust/Axum, storage, sharing, WOPI, REST and DAV. |
| `gendrive/desktop/` | [gen-drive-desktop](https://github.com/geniusdynamics/gen-drive-desktop), derived from [OxiCloud Desktop](https://github.com/AtalayaLabs/OxiCloud-desktop) | MIT | Ecosystem phase 6, local P1: Flutter client for macOS, Linux, Windows, iOS and Android. |
| `gen-workspace-extensions/` | [gen-workspace-extensions](https://github.com/geniusdynamics/gen-workspace-extensions), derived from [Cowork.inc's catalog](https://github.com/coworkinc/extensions) | MIT catalog; plugin licenses are separate | Active public listing metadata and review. Workspace reads this repository’s `main/extensions.json`; [catalog commit `83878df`](https://github.com/geniusdynamics/gen-workspace-extensions/commit/83878df) records the verified starter snapshots. |
| `inbuxawebmail/inbuxa-webmail/` | Local reference only | AGPL-3.0 | Read-only protocol, UX and edge-case research. Never ship or import this tree. |
| `inbuxa-server` and `inbuxa-admin` | Separate, unmodified containers | AGPL-3.0 | Mail/groupware authority and privileged administration; no linkage, embedded components, shared database or patched images. |

Keep upstream notices. Preserve `genspace/mailflare/`, `gendrive/server/oxiCloud-server/`, `gendrive/desktop/oxicloud-desktop/` and the entire reference checkout untouched; exclude them from build inputs, scans that modify files, staging and packaging. No copying AGPL code, CSS, assets, fixtures, templates or snippets, including translations or generated derivatives. Record only behavioral observations and public protocol references. Implement independently under MIT from standards and original synthetic tests; review provenance and dependency licenses before merging.

The only application boundary to Inbuxa is standard network interoperability: JMAP (RFC 8620/8621 and advertised standard extensions), CalDAV, CardDAV, SMTP, IMAP, SCIM 2.0 and OIDC. Use JMAP Sieve only when advertised. An SSO link or hardened edge route opens the separate admin application for unsupported operations (including DLP and legal holds). No private management API, HTML scraping or credential replay. If a required operation lacks a standard interface, expose that limitation and block its integrated rollout pending evidence.

## 2. Docker internal network & service hostnames

Run services on the private Docker bridge `genworkspace_net`. Caddy or Traefik terminates HTTPS and sanitizes forwarding headers. Keep databases and internal API ports unpublished. Internal HTTP examples assume an isolated, trusted single-host segment; protect bearer traffic with TLS across untrusted hops. Configure explicit egress and network ACLs; only the edge and designated mail listeners accept external traffic.

| Internal target | Public endpoint | Role |
| --- | --- | --- |
| `http://zitadel:8080` | `https://genius.africa` | Genius ID public issuer and sign-in; internal address for private transport only |
| `http://gen-workspace:3000` | `https://workspace.${ROOT_DOMAIN}` | Web suite and native protocols |
| `http://inbuxa:8080` (alias `inbuxa-server`) | `https://mail.${ROOT_DOMAIN}` | JMAP and DAV; TCP 25 (SMTP), 465 (TLS submission), 993 (IMAPS) where enabled |
| `http://inbuxa-admin:8081` | `https://mail-admin.${ROOT_DOMAIN}` | Restricted SSO administration |
| `http://gen-drive:8086` | `https://genius.africa` | Hosted Drive service for files, DAV and WOPI |
| `http://wopi-office:9980` | `https://office.${ROOT_DOMAIN}` | Collabora or compatible OnlyOffice configuration; verify discovery and browser URLs |
| `postgres:5432` | None | Separate `zitadel`, `genworkspace`, `gendrive`, `inbuxa` databases and least-privilege roles; no cross-service queries |

**Shared origin.** At `https://genius.africa` allowlist trusted host and normalized path pairs. Route OAuth, OIDC discovery and issuer keys exclusively to Zitadel; send disjoint file API, DAV discovery, DAV and WOPI paths to Drive. Deny unknown or overlapping routes and keep provisioning private. Separate API audiences, redirect allowlists, cookies and session keys. Strip unrelated credentials. Browser privileges span paths: isolate active user content on a separate origin or force inert downloads. Block activation until routing, script access, service-worker scope, CSRF and session isolation pass live tests. Independent installations may retain a separate Drive host.

**Discovery.** Resolve `/.well-known/caldav` and `/.well-known/carddav` from the verified tenant domain registry, then reconcile authenticated membership before servicing requests. Publish one public HTTPS discovery destination per verified host/service. A shared host that cannot identify a tenant must authenticate and disambiguate or reject the request. Reject unknown hosts, conflicting assignments, forged forwarded hosts and redirect loops. Preserve DAV verbs, `Depth`, validators and request bodies through the proxy. Never forward credentials across a redirect to an unapproved origin.

| Edge target | Routing rule |
| --- | --- |
| `inbuxa` | Serve the discovered Inbuxa principal when its DAV authority is selected. |
| `mailflare` | Route to Workspace’s retained native DAV endpoint for that tenant. |
| `gen-drive` | Route to Drive’s `/caldav` or `/carddav`; enforce its locked mode below. Proxy directly to the approved upstream to avoid recursion. A native Drive collection is separate unless an explicit interoperability contract makes it authoritative. |

These are **edge destinations**. `gen-drive` is never a third `PROVIDER_DAV` value. Do not advertise two independent collections as one writable calendar. Drive `/webdav/` remains active in both modes. Resolve SMTP port ownership before deployment: one ingress routes by recipient domain, with no simultaneous competing host-port 25 bindings.

## 3. Genius ID identity contract

**Cloud P1** · [Workspace contract](https://github.com/geniusdynamics/gen-workspace/blob/main/docs/prd/phases/P1-zitadel-tenancy.md) · [Gen Drive](https://github.com/geniusdynamics/gen-drive) counterpart pending publication at `docs/prd/zitadel-tenancy.md`. These shared `GID/` decisions supersede prior integrated issuer, claim, lifecycle and routing targets. Preserve independent self-hosted and native operation without FinaBill. Each customer maps to one Zitadel organization. Workspace, Drive, SchoolPilot and other clients share Genius ID with separate registrations.

**GID/DR-01.** Discover `https://genius.africa/.well-known/openid-configuration`; require metadata issuer and `iss` to equal `https://genius.africa` exactly. Preserve the public origin over private transport. Use code + PKCE S256, exact redirects, state and nonce. Verify deployed Actions v2 hooks `preaccesstoken` and `preuserinfo`. Only `flattenGeniusEntitlements` filters raw project grants by authorized active org and project. Require this claim on the access JWT and matching UserInfo:

```json
{"genius_entitlements":{"org_id":"7301","org_name":"Lake Studio","context":"business",
"apps":["workspace","drive"],"roles":["workspace:admin","drive:member"],
"quotas":{"drive_gb":100,"workspace_seats":8,"bonga_handle":"lake","bonga_tier":"team"},
"rev":10}}
```

- Preserve string IDs and types as shown. Require exact nonnegative integer limits and positive monotonic integer `rev` per organization. Bind `sub` to verified active membership, domain and email; home org alone is insufficient. Require the relevant app (`workspace` with seat, or `drive`). Customer roles never confer platform authority; require explicit platform grants and audited targets.
- Every service verifies active membership, trusted issuer, signature/JWKS rotation, audience, expiry, validity window, project, roles and resource permissions. ID tokens establish sign-in; APIs use access tokens. Forward a bearer only to its intended audience or exchange for a short-lived, down-scoped token; fail closed when neither works. No stored user passwords, Basic-auth fallback, secrets in URLs, logs or client bundles. Limit browser sessions to secure HTTP-only cookies with CSRF defenses. For background access require revocable scoped authorization.

**GID/DR-03.** FinaBill Software Controller (`https://account.genius.ke`) signs `create`, `suspend`, `unsuspend` and `changePackage` with HMAC-SHA256. `module-gen-workspace` posts to `/api/provisioning`; `module-gen-drive` posts to `/api/internal/provisioning`. Verify sender, freshness, target and original body. On first OIDC login provision users just in time with `UNIQUE (genius_org_id, genius_user_id)` and confirm resources before access. No SCIM sync in P1.

**GID/DR-04.** Persist `organizations.last_applied_rev BIGINT NOT NULL DEFAULT 0`. Handlers and queue workers commit receipt, state and work atomically only for `incoming.rev > local.last_applied_rev`; record stale no-ops and deduplicate retries. Suspend before create blocks admission. Reconcile gaps before allowing access; package changes cannot lift suspension. Only a newer unsuspend restores eligibility. Current grants and equal revision govern authorization and ordinary jobs. Resume accepted work by matching receipt and checkpoint; fence superseded effects. Block future grants until signed reconciliation. Preserve retained bytes and only authorized restricted Drive read/export during suspension.

**GID/DR-06.** The `@genius/topbar` 9-dot launcher treats `?org_id=` as a hint. `onSwitchOrg` cancels JMAP/DAV requests and subscriptions, clears caches and fences pending writes. Use `prompt=none` and scope `openid profile email urn:zitadel:iam:org:id:{targetOrgId}` with the target audience. Rotate sessions only after verification; require interactive login on failure. Partition desktop Drift databases, secure tokens, checkpoints and uploads by issuer, subject and org. Discard late replies.

## 4. Super Admin provider policy

**GID/DR-05.** For multi-tenant cloud, require the `gen-drive` DAV edge target. The Workspace storage plugin proxies files, file attachments, WebDAV, CalDAV and CardDAV directly to Drive with the active user’s approved Drive-audience Zitadel bearer. Drive owns quotas and DAV routing, including any onward Inbuxa proxy. No local fallback, parallel writable state or substitution of system grants. Keep original mail blobs at source; explicit Save to Drive creates an authorized copy. Retain the provider inventory below for compatibility; reject combinations that bypass this boundary.

| Key | Allowed values | Default | Authority |
| --- | --- | --- | --- |
| `PROVIDER_MAIL` | `inbuxa`, `mailflare` | `inbuxa` | External JMAP client or native Drizzle + JMAP server |
| `PROVIDER_DAV` | `inbuxa`, `mailflare` | `inbuxa` | External CalDAV/CardDAV with advertised JMAP support or retained Workspace DAV |
| `PROVIDER_DRIVE` | `gen-drive-rest`, `gen-drive-webdav`, `mailflare-local` | `gen-drive-rest` | Drive REST, standard WebDAV CRUD, or separate native storage |
| `GEN_DRIVE_DAV_MODE` | `gen-drive-native`, `proxy-to-inbuxa` | `proxy-to-inbuxa` | Drive calendar/contact endpoints only; file WebDAV always active |

Super Admin sets installation defaults and may override each value at provisioning. Validate capabilities, resolve and persist an immutable versioned snapshot per tenant, and audit it. Changing defaults affects only future tenants. Ordinary edits, environment changes, stale requests and Org Admin calls cannot unlock existing tenants. Inventory existing installations and preserve their native settings and data during upgrades. Never silently reroute on upstream failure.

Any optional migration is an explicit one-way operation: authorize, dry-run, back up, freeze writes, replay idempotently, compare counts/content/grants, then atomically switch the snapshot and reseed cursors. Abort before cutover on discrepancy. After cutover require an audited recovery plan; no live flip or dual authority. Preserve all built-in Workspace JMAP, DAV and storage paths and Drive’s native DAV implementations.

## 5. Storage, Drizzle cache and client IP rules

**Ownership.** Gen Drive alone accesses its disk, S3/R2 buckets, PostgreSQL blob references, BLAKE3 content addresses and Zstd compression. Tenant scope covers object prefixes, deduplication, chunks, references, deletion, quotas and derived previews. Workspace and desktop use only authenticated REST or WebDAV. No shared bucket credentials, direct object URLs into Drive’s backing store or cross-tenant deduplication side channels. `mailflare-local` retains dedicated Workspace S3/R2/local storage isolated from Drive.

| Data | Allowed path and identity |
| --- | --- |
| Personal files, picker and explicit exports | Tenant/user-authorized Drive REST (shares, versions, thumbnails and short-lived WOPI launches when supported), WebDAV CRUD with unsupported controls hidden, or the locked native provider |
| Avatars, branding, backups and fallback native system blobs on Drive | Separate restricted `/webdav/orgs/{org_id}/_system/` namespace using a tenant-bound service grant; exclude from picker, ordinary shares and personal exports; test server-side denials |
| External mail attachments | Inbuxa JMAP blobs only. Save to Drive creates a separate, authorized copy on explicit action. No automatic mirroring into the system bucket. |

**Cache.** Retain Drizzle tables, indexes and native behavior. In external mode authoritative writes go upstream; `Mailbox/changes`, `Email/changes` and DAV `sync-token` feeds update tenant/account/collection-scoped read models. Commit each page, deletions and cursor together with idempotent upserts. Reconcile invalid states by bounded full sync, staging a fresh generation before swapping. Replay safely after crashes; serialize competing writers. Expunge revoked data, including derived indexes. AI Assistant, MCP, search and public booking consume permission-filtered cache results without per-query upstream fan-out. Expose lag and errors; unknown/stale availability cannot confirm bookings. Revalidate conflicts before committing a reservation.

**Network attribution.** At ingress discard spoofed forwarding headers, derive the original address from a validated proxy chain and pass a canonical `X-Forwarded-For` to trusted upstreams. Walk right to left only through configured trusted peers. Ignore unsolicited headers from other peers; reject malformed chains. Configure Inbuxa to trust only actual forwarding hops. Rate-limit by client IP and authenticated tenant/subject with separate budgets for login, discovery and expensive requests. Return `429` with retry guidance. Prove one abusive client is throttled without banning the Workspace container or another client. Keep audit logs minimal and redact tokens, addresses where unnecessary, and message bodies.

## 6. Standardized environment examples

**Target examples only.** Resolve `${ROOT_DOMAIN}` before deployment. Inject credentials from protected runtime secrets; never commit a populated file. Example private ranges illustrate syntax only. Replace `TRUSTED_PROXIES` with the narrow addresses of controlled hops before use.

### Genius ID dictionary

Use exactly these identity keys per product deployment. Names and semantics are common; registrations, secrets, audiences and redirect allowlists are separate. Client IDs below are registration labels; deploy the actual issued identifiers. The audience is the intended resource’s registered identifier, not an arbitrary domain or an automatic copy of the client ID.

| Key | Contract |
| --- | --- |
| `GENIUSID_ENABLED` | `true` for integrated operation. False or incomplete settings block integrated startup and never enable a password fallback. |
| `GENIUSID_ISSUER_URL` | `https://genius.africa`; sole public OIDC issuer. |
| `GENIUSID_INTERNAL_URL` | `http://zitadel:8080`; optional server transport only, omitted on public clients. |
| `GENIUSID_CLIENT_ID` | Separate registration per product and environment. |
| `GENIUSID_CLIENT_SECRET` | Confidential clients only, injected at runtime and rotated independently. Forbidden on desktop, mobile and browser bundles. |
| `GENIUSID_AUDIENCE` | Intended API audience for access tokens; validate the ID token against the client registration separately. |
| `GENIUSID_ORG_CLAIM` | `genius_entitlements.org_id`, verified active organization string. |
| `GENIUSID_ROLE_CLAIM` | `genius_entitlements.roles`, active project and organization grants only. |

Register `gen-workspace-web` and `gen-drive-server` as separate confidential clients. Register `gen-drive-desktop` as a public PKCE client with platform-specific callbacks and the Drive API audience. Provide separate registrations for Inbuxa, its admin console and future applications, scoped to their own callback origins and grants. Use supported external configuration for unmodified services. Never share a client secret between products or tenant-specific service grants.

Common integrated server settings (read adjacent blocks together):

```dotenv
ROOT_DOMAIN=example.com
GENIUSID_ENABLED=true
GENIUSID_ISSUER_URL=https://genius.africa
GENIUSID_INTERNAL_URL=http://zitadel:8080
```

```dotenv
GENIUSID_ORG_CLAIM=genius_entitlements.org_id
GENIUSID_ROLE_CLAIM=genius_entitlements.roles
TRUSTED_PROXIES=172.16.0.0/12,10.0.0.0/8,192.168.0.0/16
```

Workspace:

```dotenv
DATABASE_URL=postgresql://genworkspace:<secret>@postgres:5432/genworkspace
GENIUSID_CLIENT_ID=gen-workspace-web
GENIUSID_CLIENT_SECRET=<workspace-runtime-secret>
GENIUSID_AUDIENCE=<workspace-api-audience>
INBUXA_INTERNAL_URL=http://inbuxa:8080
```

```dotenv
INBUXA_ADMIN_PUBLIC_URL=https://mail-admin.${ROOT_DOMAIN}
GEN_DRIVE_INTERNAL_URL=http://gen-drive:8086
GEN_DRIVE_PUBLIC_URL=https://genius.africa
```

```dotenv
DEFAULT_PROVIDER_MAIL=inbuxa
DEFAULT_PROVIDER_DAV=inbuxa
DEFAULT_PROVIDER_DRIVE=gen-drive-rest
MAILFLARE_STORAGE=oxicloud-webdav
```

Drive server:

```dotenv
OXICLOUD_BASE_URL=https://genius.africa
OXICLOUD_DB_CONNECTION_STRING=postgresql://gendrive:<secret>@postgres:5432/gendrive
GENIUSID_CLIENT_ID=gen-drive-server
GENIUSID_CLIENT_SECRET=<drive-runtime-secret>
GENIUSID_AUDIENCE=<drive-api-audience>
```

```dotenv
OXICLOUD_WOPI_ENABLED=true
OXICLOUD_WOPI_DISCOVERY_URL=http://wopi-office:9980/hosting/discovery
GEN_DRIVE_DAV_MODE=proxy-to-inbuxa
INBUXA_INTERNAL_URL=http://inbuxa:8080
```

Desktop and mobile (complete public settings):

```dotenv
GENIUSID_ENABLED=true
GENIUSID_ISSUER_URL=https://genius.africa
GENIUSID_CLIENT_ID=gen-drive-desktop
```

```dotenv
GENIUSID_AUDIENCE=<drive-api-audience>
GENIUSID_ORG_CLAIM=genius_entitlements.org_id
GENIUSID_ROLE_CLAIM=genius_entitlements.roles
```

The storage connector requires a new release and tenant-aware binding. Workspace recognizes `DATABASE_URL` and `MAILFLARE_STORAGE`; `COWORKINC_STORAGE` takes precedence (`genspace/src/lib/storage/selection.ts:26–30`). Provider defaults and Drive proxy mode are planned settings.

### Legacy transition mapping

Observed Workspace `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` and preferred `COWORKINC_` variants (`genspace/src/lib/auth/sso-env.ts:1–8`) map to the Genius ID issuer, client and confidential secret. Existing Drive `OXICLOUD_OIDC_ENABLED`, `OXICLOUD_OIDC_ISSUER_URL`, `OXICLOUD_OIDC_CLIENT_ID` and `OXICLOUD_OIDC_CLIENT_SECRET` (`gendrive/server/example.env:1303–1313`) map to the same dictionary. No runtime rename is made during planning.

Inventory existing installations and require approval before migrating each behavior. Stage DNS, TLS, public issuer, callback allowlists and distinct registrations together. In an approved compatibility window only, translate a legacy-only configuration after validation and warn without values. Identical aliases resolve to the canonical key; conflicting values, missing audience, unexpected claim keys, untrusted issuer or a secret on a public client fail closed. Migrate issuer-bound identities using verified subject and organization evidence; never link by email alone. Rotate grants, invalidate sessions and caches, and require fresh sign-in. Roll back the entire configuration and trust boundary together if preflight fails. Never accept two issuers simultaneously. Remove transitional readers only with owner approval.

## 7. Gen Workspace plugin adapter specifications (Inbuxa sync-cache mode)

| Surface | Native | Integrated | Authorization |
| --- | --- | --- | --- |
| Email app (`app-email`) | Built-in Drizzle/JMAP and configured native delivery | Planned [Inbuxa mail adapter](https://github.com/geniusdynamics/gw-plugin-email-inbuxa) and scoped Drizzle index | Subject + linked account, mailbox grant, upstream audience |
| `plugin-app-calendar` + Booking | Built-in DAV and event storage | CalDAV event projection and cache-backed free/busy | Collection ACL; public booking sees availability only |
| `plugin-app-contacts` | Native address books | CardDAV and local authorized lookup | Subject + address book read/write grants |
| Drive app and picker | `mailflare-local` | REST or WebDAV selected per tenant | User token, file grant and destination authorization |
| [Gen Drive storage adapter](https://github.com/geniusdynamics/gw-plugin-storage-gendrive) | Existing system bucket remains selectable | Restricted WebDAV adapter for R2-shaped system storage | Scoped service token, organization and system prefix; never a user password |

### 7.1. Email

The MIT [Inbuxa mail skeleton](https://github.com/geniusdynamics/gw-plugin-email-inbuxa/tree/ef1182fc3d31996a20fde2378706345c437f933d) is unreleased and not installable. Under the current resolver, `geniusdynamics/gw-plugin-email-inbuxa` would use manifest ID `gw-plugin-email-inbuxa`; the tenant policy value stays `inbuxa`. The existing `./mail` SDK contract covers transport, intake and domain setup, not JMAP mailbox synchronization. Verify the host interface and SDK range before declaring an installable manifest.

1. Map verified domains to approved servers (a `MAIL_SERVERS_FILE` equivalent). Bearer `GET /.well-known/jmap`; validate the discovered `apiUrl`, `uploadUrl`, `downloadUrl`, `eventSourceUrl`, capabilities and authorized `accountId`. Bind endpoint allowlists to the selected tenant; reject unsafe redirects and confused-account responses.
2. Bootstrap Mailbox, Thread and Email queries/gets. Treat SSE or advertised WebSocket push as invalidation hints; reconnect with backoff and poll for missed changes. Track independent opaque cursors per organization/account/type. Drain `Mailbox/changes` and `Email/changes`, hydrate with `Email/get`, update Drizzle and remove destroyed records. Deduplicate replay and recover from `cannotCalculateChanges`.
3. Upload attachments to the advertised template and use the returned `blobId` only within Inbuxa. For one send batch `Email/set` and `EmailSubmission/set` with creation references. Inspect per-object and method errors independently: draft creation may succeed while submission fails. Preserve the draft and reconcile ambiguous delivery before retry. No transactional guarantee across JMAP methods.
4. Gate Sieve list, edit, validate, activate and delete on advertised `SieveScript` support; preserve edits on errors and keep the active script intact on failed validation. Verify incoming S/MIME over original MIME bytes with vetted libraries, expose valid, invalid, unknown trust and unsigned states, and avoid treating unavailable verification as success.

### 7.2. Calendar and Booking

Discover current principal, home set and collections via `PROPFIND` (including `Depth: 1` collection enumeration). `/dav/cal/{user}/` is only a candidate; use advertised URLs. Store collection metadata, ETags and sync tokens. Round-trip RFC 5545 `VEVENT` `.ics` resources, stable UID, `RRULE`, exceptions, `TZID`, attendees and video links. Create with `If-None-Match: *`, update with `PUT If-Match`, surface `412` without overwriting a newer revision. Use `REPORT sync-collection` and fetch changed resources; apply §5 to booking availability. When RFC 6638 automatic scheduling is active (`calendar-auto-schedule`, referred to as `schedule-auto` behavior), suppress duplicate local ICS delivery and verify one invitation.

### 7.3. Contacts

Discover principal and address books before using any `/dav/card/{user}/` candidate. Preserve vCard 3.0/4.0 names, multiple email addresses, unknown properties, UIDs and ETags. `REPORT sync-collection` feeds the cache. Before authorized recipient auto-harvesting issue `REPORT addressbook-query` on `EMAIL`; compare normalized matches, avoid duplicates and use conditional `PUT` only on confirmed absence. Ambiguous results, offline lookup and permission errors never justify blind creation.

### 7.4. Storage adapter and delivery

**Packaging evidence.** `genspace/implementations/` contains documentation. `scripts/plugin-dirs.mjs` resolves active `extensions/plugin-<id>` folders. `scripts/resolve-plugins-utils.mjs` validates exact versions and SDK ranges. `scripts/resolve-plugins.mjs` discovers the `package.json` → `mailflare` metadata and `exports["./platform"]` and generates a server-only default import. The [Gen Drive storage](https://github.com/geniusdynamics/gw-plugin-storage-gendrive) and [Inbuxa mail](https://github.com/geniusdynamics/gw-plugin-email-inbuxa) repositories are planned skeletons explicitly rejected by `scripts/workspace-plugin-sources.mjs`. For Gen Drive, verify the repository key, manifest ID and runtime `StorageConnector.id = "oxicloud-webdav"` separately before release. Never edit an operator’s `mailflare.config.json`.

Use `@genius/workspace-plugin-sdk/platform` (`src/plugins/sdk/platform-types.d.ts`): `type: "storage"`, `id`, `name`, synchronous `open(env): R2Bucket | null`, diagnostics and redacted status. Resolve the tenant before opening a bucket, including jobs and health checks. Add a reviewed host boundary if the current environment cannot carry a verified tenant; never use process-global mutable identity. Require explicit selection, fail closed if missing, and keep system storage independent of personal Drive mode.

| R2 surface (`cloudflare-env.d.ts:2044–2065`) | WebDAV obligations |
| --- | --- |
| `put(key, value, options?)`, `get(key, options?)`, `head(key)` | Stream PUT/GET with backpressure and HEAD metadata. Preserve content type, size, validators, conditional and Range behavior including partial responses and misses. Reject unsupported semantics explicitly. |
| `delete(string \| string[])`, `list(options?)` | DELETE missing objects idempotently on confirmed 404 only. Parse bounded namespace-aware XML `PROPFIND` multistatus, reject external entities, preserve prefix/delimiter/limit and stable tenant-bound paging cursors. |
| `createMultipartUpload(key, options?)` → promise; `resumeMultipartUpload(key, uploadId)` → synchronous handle | Bind upload IDs and metadata to tenant, key and grant. Store staged parts through Drive APIs; protect them from normal listings. |
| `uploadPart(partNumber, value, options?)`, `complete(uploadedParts)`, `abort()` | Persist checksummed parts and ETags, validate ordered parts and ownership, stream assembly to staging then safely publish once. Resume after restart, abort idempotently and expire abandoned data. Prove partial failure never publishes a truncated object. |

Encode validated path segments once; reject dot segments, encoded separators, absolute URLs and prefix escapes. Build missing parents with `MKCOL`; cache only confirmed directories in a bounded per-tenant LRU. On 404/409 invalidate and re-discover before a bounded retry. Never buffer whole files or expose backing storage credentials. `src/lib/drive/utils.ts:9–15` defines **64 MiB** default parts, **16 MiB** on Vercel, a three-day resume interval and 10,000 parts. These are application constants, not a WebDAV multipart standard or a universal 64 MB network limit. Test boundaries, cancellation, resource ceilings and failure recovery.

**Release evidence required.** Verify the pin survives updates and rebuilds, generated registry and Docker runtime inclusion (`Dockerfile:12–32,42–45`). With a scoped principal run `GET /api/v1/storage` for sanitized status and `POST /api/v1/storage` for write/read/delete (200 or 502); compare MCP `manage_storage` actions `status` and `test`. Test missing scope, cross-tenant access, cleanup after failures and absent plugins (`src/app/api/v1/storage/route.ts:8–21`, `src/lib/mcp/admin-tools.ts:129–139`, `src/lib/storage/health.ts:6–20`). These existing entry points require integration tests against the new connector.

### 7.5. Repository names and existing plugin IDs

Published host [`b2e37b1`](https://github.com/geniusdynamics/gen-workspace/commit/b2e37b1) locks 30 verified Genius Dynamics starter commits with MIT root licenses in `scripts/workspace-plugin-lock.json`. The standard build selects 26: 25 listed in `DEFAULT_CONFIG` plus required `storage-s3`. The environment can require additional providers. The lock controls the repository, exact commit and tree used by the build. The public catalog supplies discovery metadata and must agree with the lock for starter entries.

Workspace maps known repository names explicitly: `geniusdynamics/gw-plugin-app-mail` → `app-email`, `geniusdynamics/gw-plugin-storage-r2` → `storage-r2` and `geniusdynamics/gw-spamml` → `email-spamml`. Existing manifest IDs, bare IDs and former starter repository aliases still resolve to the locked Genius Dynamics source. Explicit third-party plugins use their own exact release tags.

The host provides the private `@genius/workspace-plugin-sdk` 1.4.0 from `src/plugins/sdk`, including the `host` facades. `@mailflare/plugin-sdk` and its subpaths resolve to that same SDK for existing plugins. See `docs/releasing-a-plugin.md` for the authoring and release workflow.
