# Architecture basis · 29 December 2026

**Owner:** Genius Dynamics · **Scope:** P1–P4 · **Status:** requested design constraints; no permission to change existing behavior. [Binding rules](../../../specs/gen-workspace/README.md#binding-boundaries)

| Decision | Alternatives and trade-off | Required safeguard |
| --- | --- | --- |
| Genius ID, one Zitadel instance | App-local credentials avoid an IdP dependency but duplicate account lifecycle. Central OIDC supports consistent membership and revocation at the cost of issuer availability. | Require only `https://id.${ROOT_DOMAIN}` and the common `GENIUSID_*` dictionary, separate registrations and no public-client secrets. |
| Drizzle projection alongside native operation | Live upstream calls avoid synchronization state but make AI/search/booking availability depend on repeated network calls. Local projection costs replay and freshness handling. | Retain native tables, partition cursors and block stale booking. |
| REST preferred, WebDAV supported | REST supplies shares, thumbnails and WOPI with version coupling; WebDAV simplifies mounting but lacks these native capabilities. | Pin contract, hide unsupported actions and keep local fallback explicitly selectable before provisioning. |
| Separate system connector | Reusing Drive buckets would bypass compression, reference counts, authorization and quota tracking. An authenticated WebDAV adapter adds streaming and recovery work. | Prove multipart semantics, isolated system namespace and release identity. |
| Locked provider policy | A live switch is convenient but can orphan cursors and split writes. Immutable snapshots require a deliberate migration. | Keep existing tenants on their known authority; test cutover and recovery before any migration. |
| Edge and lifecycle choices pending | Caddy simplifies static deployments; Traefik supports dynamic Docker routing. SCIM offers interoperable user/group operations; an event worker handles orchestration when services lack direct provisioning. | DR-03 and DR-07 require tested support, verified domain updates and no nonstandard Inbuxa calls. |
