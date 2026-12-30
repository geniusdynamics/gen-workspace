# 04 · Drive bridge and object storage

## Personal files

In the [multi-tenant cloud profile](../../prd/phases/P1-zitadel-tenancy.md#shared-entitlement-contract), the storage plugin proxies user files, file attachments, WebDAV, CalDAV and CardDAV directly to Gen Drive. Require the active user's Drive-audience Zitadel access token, verified organization, `drive` entitlement and current revision. Drive enforces quotas and DAV policy. No duplicate Workspace authority or fallback to `_system`. Keep user operations separate from the R2-shaped system interface; require a reviewed user-context adapter before activation. Local mode remains available outside this profile.

Resolve the locked provider, verify a user grant, and return explicit capabilities for listing, pagination, reading, range requests, creating folders, uploading, renaming, moving and deleting. Verify the server enforces tenancy and per-object rights even if a client fabricates a capability or knows another tenant’s ID. Preserve native names and data. Access failures never select another provider.

| Mode | User-facing contract |
| --- | --- |
| `gen-drive-rest` | Preferred. Bind typed DTOs to a versioned server OpenAPI export. Support CRUD and, when granted and advertised, native sharing/revocation, version history, thumbnails and WOPI. Require evidence of tenant isolation on each endpoint. |
| `gen-drive-webdav` | Use standard PROPFIND, MKCOL, GET/HEAD, PUT, MOVE and DELETE with conditional headers. Preserve validators and handle locks. Hide native share, version, thumbnail-service and WOPI actions; reject direct attempts server-side. |
| `mailflare-local` | Retain the existing Workspace S3/R2/local storage, upload resume and native share paths on isolated resources. Never connect this mode to Drive’s bucket. |

Obtain the actual versioned OpenAPI contract from the Drive maintainers (DR-06). Use original synthetic fixtures until live checks are available; no guessed REST routes. Map quota to an actionable error, stale versions to refresh, missing grants to denial and transient unavailability to bounded retry. Use an explicit idempotency key or reconcile destination state before retrying a mutation.

## Transfer

The authenticated picker shows authorized personal and shared destinations, pagination and clear empty/denied states. Reject `_system` and cross-organization targets at the server. “Save attachment to Drive” verifies source access, active tenant, destination write permission, quota and filename policy again on confirmation. Stream from the scoped mail provider into a staged Drive upload. Publish only after length and integrity checks. Cancel, expire or retry incomplete transfers without a visible partial file. Deduplicate retried intent IDs and preserve both files on a naming conflict unless replacement is explicitly confirmed.

A Drive attachment in compose is downloaded with current file permission and uploaded to the selected mail provider under a separate grant. If the user chooses a share link, confirm the audience and expiry first and permit the action only when supported. Never adapt a system bucket URL into a personal share or attach an Inbuxa `blobId` directly to another account.

## Office

Only the server creates a WOPI launch for a specific file, version, actor, action and expiry. Verify read-only versus edit access, approved browser origin, one-use or short-lived session, expiry, revocation and lock conflicts. Never expose persistent secrets in navigation, logs or browser storage. Cancel launch on missing discovery, unsupported file type, WebDAV mode or permission loss. Test two permitted editors, one read-only viewer and a revoked share against a compatible Collabora or OnlyOffice installation.

## Connector

System objects use a separate scoped WebDAV grant under `/webdav/orgs/{org_id}/_system/` for avatars, branding, backups and fallback native blobs. Reserve the prefix in the Drive server; deny listing, ordinary picker, sharing and personal exports. Verify the expected tenant on every job. External mail content stays in Inbuxa. `MAILFLARE_STORAGE=oxicloud-webdav` names a **system connector**, independent of personal `PROVIDER_DRIVE`. Do not change env variables per request. Give SDK calls an immutable request/job context and cache wrappers by that context. Fail closed on missing context or conflicted names.

`implementations/` contains documentation. [Gen Drive storage](https://github.com/geniusdynamics/gw-plugin-storage-gendrive/tree/961c63b68851e7b99f5addf9f5e83f4465d976fe) is an MIT skeleton [excluded by the resolver and catalog](../../audit/2026-12-workspace/evidence/workspace-pins-2026-12-30.md#what-the-host-selects). The owner-qualified key `geniusdynamics/gw-plugin-storage-gendrive` would derive manifest ID `gw-plugin-storage-gendrive`. Require explicit eligibility approval and an audited exact release pin (DR-05). Its `package.json` must advertise SDK compatibility and export `./platform` as a default `StorageConnector` using `@genius/workspace-plugin-sdk/platform` (private host SDK 1.4.0; `@mailflare/plugin-sdk/platform` remains an alias). Require runtime ID `oxicloud-webdav`, synchronous `open(env): R2Bucket | null`, redacted status/problem diagnostics and explicit selection. `COWORKINC_STORAGE` currently precedes `MAILFLARE_STORAGE`. Refuse conflicting effective settings. Never hand-edit generated registries, downloaded extensions, config or its index flags.

Verify the resolver, release provenance, restored pins, clean Docker fetch, SDK link, generated platform registry, runtime selection and update preservation. A release in an external repository is a dependency; this ledger owns host interfaces, contract tests and integration only. Without the release and service validation the relevant delivery cards remain blocked.

## Bucket

Match `cloudflare-env.d.ts:2044–2065` and the [audited consumers](../../audit/2026-12-workspace/README.md#5-inventories). Use segmented canonical paths, reject empty traversal, dot or encoded slash segments, absolute URLs and repeated decoding. `MKCOL` parents from the verified root; cache confirmed directories in a bounded tenant-specific LRU. Invalidate on 404/409 and retry once after rediscovery. Never use Basic credentials or direct object-store access.

| Surface | Required fidelity |
| --- | --- |
| `put`, `get`, `head` | Backpressured streams, exact lengths, content type and metadata, ETag and conditional status. Validate 206 Content-Range before serving a ranged response. Distinguish missing from forbidden or timeout. |
| `delete`, `list` | Single and array deletion; only confirmed 404 is idempotent success on a missing object. Use bounded namespace-aware PROPFIND XML parsing without external entities. Check every multistatus entry; support prefix, delimiter, limit and scoped pagination without duplicates. |
| Async `createMultipartUpload`, synchronous `resumeMultipartUpload` | Opaque upload ID bound to tenant, authorized actor, key and metadata. Validate ownership on the first operation of a resumed handle and on each mutation. |
| `uploadPart`, `complete`, `abort` | Check part number, expected size, digest and returned ETag. Retry replaces only the specified staged part. On completion validate ordered descriptors and stream assembly with bounded backpressure to temporary storage, then publish atomically if supported. Otherwise block that capability. Abort and stale cleanup are idempotent. |

The default app uses 64 MiB parts (16 MiB on Vercel), up to 10,000 parts with a three-day resume window. A 65 MiB file therefore uses 64 + 1 MiB under the default, never a whole-file buffer. Standard WebDAV does not supply this multipart contract. Require server staging or a tested streaming assembly implementation; test restart, missing parts, out-of-order receipts, interrupted cleanup, corrupt content and attempts to resume another tenant’s upload. Keep native compatibility.

## Diagnostics

Exercise existing scoped `GET /api/v1/storage` status and `POST /api/v1/storage` write/read/compare/delete, plus MCP `manage_storage` actions `status` and `test`. Authorized round trip → 200; mismatch → 502 and cleanup; missing scope → refusal before write or no tool. Report the selected tenant’s redacted provider and latency. No secrets, internal bearer values or other tenants’ bucket paths. Validate separately from personal Drive operations.
