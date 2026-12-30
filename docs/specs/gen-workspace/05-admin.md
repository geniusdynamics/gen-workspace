# 05 · Provider policy and administration

## Policy

Only platform-granted Super Admins may edit versioned installation defaults and provision overrides. Use strict enums, reject unknown values and check dependencies. Defaults are suggested until a provisioning transaction validates and freezes one effective policy revision per organization. Reject subsequent edits through UI, API, MCP, replayed worker events and environment reloads. Show effective value, source, lock time and revision. A new default affects future tenants only. Existing tenants preserve the observed native authority until explicitly migrated.

| Key | Allowed | Default |
| --- | --- | --- |
| `PROVIDER_MAIL` | `inbuxa`, `mailflare` | `inbuxa` |
| `PROVIDER_DAV` | `inbuxa`, `mailflare` | `inbuxa` |
| `PROVIDER_DRIVE` | `gen-drive-rest`, `gen-drive-webdav`, `mailflare-local` | `gen-drive-rest` |
| `GEN_DRIVE_DAV_MODE` | `gen-drive-native`, `proxy-to-inbuxa` | `proxy-to-inbuxa` |

Drive owns enforcement of the last key. Workspace records the expected mode and checks the confirmed effective revision; no guessed write API. Mismatch blocks affected activation. File `/webdav/` stays available. Check all 24 combinations for deterministic resolution and explicit refusals where deployment capabilities are missing. The cloud profile requires Drive file and DAV endpoints. Reject local storage, competing DAV writers and direct upstream routes there. Keep the existing enums for other profiles.

An optional one-way migration requires specific approval. Dry-run counts and permissions, capture a recoverable backup, stop writes, copy with repeat-safe IDs, reconcile counts, checksums and grants, then switch the revision and rebuild projections. Abort before cutover on mismatch. Recovery after cutover requires a separate approved restore procedure. No live switch or destructive source cleanup in this release.

## Directory

| Principal | Permitted work | Always denied |
| --- | --- | --- |
| `member` | Granted resources and personal settings | Directory writes, provider controls and privileged links |
| `org_admin` | Granted accounts, aliases, groups, lists, verified domains and quotas in the active organization | Other tenants, platform grants, changing locked policy |
| `super_admin` | Installation defaults and provisioning, explicit audited cross-org administration | Unscoped queries, silently changing existing locks or evading resource policy |

Use the existing `admin` and primary-owner behavior for native compatibility. Approve role mapping and entitlement interactions per DR-02 before modifying any existing semantics. Bind authenticated organization to all list filters, pagination, autocomplete, direct object lookups, bulk edits, exports and jobs. A `member` request to a hidden button’s API must still fail. Redact whether another organization’s object exists.

P4 external directory operations require a separately verified standard interface or approved worker. Validate domain ownership and alias uniqueness, recipient membership, list cycles and nonnegative quota units. Prevent removing the last authorized administrator accidentally. Present desired state, pending operations, individual results and last confirmed authoritative state. An unsupported update stays disabled with an explanation. Only report success after authoritative confirmation; an acknowledged job is pending. Example: 768 MiB used against 1 GiB leaves 256 MiB available before concurrent writes. Both usage and limits are tenant-specific.

## Delegation

The reference’s vendor-specific management methods are outside the allowed protocol set. Prove downstream capability for each operation (DR-03); missing evidence blocks the corresponding acceptance. Provide a server-authorized, allowlisted HTTPS SSO handoff through the edge to unmodified `inbuxa-admin` for DLP, legal holds and unsupported advanced tasks. Require the console to authorize the selected tenant independently. Never inject credentials into a link or render privileged data in a Workspace frame. Record who initiated the handoff and the authorization result. Server-side denial is required even when navigating directly.

## Audit

Record actor and active/target org, operation, resource identifier, normalized decision, revision, time and correlation ID on provisioning, policy changes, grants, denials, transfers and migration attempts. Redact tokens, passwords, message data and sensitive query parameters. A failed batch records per-item results. Limit readers by tenant; reserve installation-wide review for explicit platform grants.
