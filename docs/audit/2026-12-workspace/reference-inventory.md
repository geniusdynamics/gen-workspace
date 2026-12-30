# Protocol and UX observations · 29 December 2026

**Read-only reference:** the Inbuxa Webmail reference, `d34063d692c2c60a6f31725dea465540f415eb8a` (`LICENSE:1–3`, AGPL-3.0). All paths on this page refer to that checkout. The inventory records behaviors to verify using public standards and original synthetic tests. No source, styles, templates, assets or fixtures may cross this boundary. A reference client cannot establish what any particular deployed Inbuxa server supports.

## Identity and routing

| Observation | Evidence | Workspace consequence |
| --- | --- | --- |
| Domain-specific server configuration supports a separate admin destination. Empty, duplicate normalized domains and invalid URLs are error cases. | `.env.example:145`, `server/src/config.ts:249–288` | Use a verified-domain registry tied to the selected organization. Reject unknown domains, wrong audiences and unsafe redirects before sending a bearer. Do not guess a default server for an ambiguous address. |
| The login flow uses OAuth metadata, state, PKCE, refresh and revocation. Session backends include a cookie mode and a persisted mode; legacy credentials can appear in the reference design. | `README.md:70–77,97`, `server/src/oauth.ts:9–21,70–78`, `server/src/app.ts:58–61`, `server/src/sessions.ts:14,34–35,77–95` | Prove Zitadel OIDC independently. Require authenticated access tokens or authorized exchange per audience and a revocable, tenant-bound session. No password escrow. Test revoked sessions and organization switches during a pending request. |
| Client attribution depends on both ingress validation and deliberate forwarding to a cooperating upstream. Local budgets have distinct session and client keys. | `.env.example:32–38`, `server/src/clientip.ts:6–10`, `server/src/clientcontext.ts:13,26–34`, `server/src/app.ts:62–92,120`, `server/src/config.ts:413,437–446` | Configure narrow trusted peers on both sides. Test forged headers, missing peers, two proxies, per-IP and tenant/subject limits, 429 behavior, replica consistency and two independent clients. |

## Mail

| Capability | Reference locations | Independent acceptance scenario |
| --- | --- | --- |
| Session discovery, authorized accounts and templates | `.env.example:4`, `server/src/upstream.ts:7–19,162`, `web/src/jmap/client.ts:157` | Discover `/.well-known/jmap`, verify endpoints, choose an authorized account and honor request limits. Reject unapproved upload/download origins. |
| Mailbox, Email, Thread and change hydration | `web/src/store/mail/index.ts:143,1042–1060,1242–1264,1433–1436` | Initial query/get, thread expansion and mailbox counts remain consistent through multi-page changes, updates, deletion, lost push and invalid state. Persist `Mailbox/changes` separately: a mailbox refresh in this client does not establish a server-side cursor. |
| Push | `web/src/jmap/push.ts:14–18,75,118–119`, `server/src/app.ts:1423,1755,1789` | EventSource is evidenced. Reconnect without leaking tokens; poll changes on missed notifications. WebSocket is optional, separately negotiated and unverified in the inspected client. |
| Submission and attachment ownership | `web/src/store/compose.ts:1099–1100,1243–1251,1276–1280`, `server/src/upstream.ts:11–13` | Upload a synthetic attachment, create a draft and submit with a reference in one request. Simulate creation success plus submission refusal. Preserve the draft, report the failing step, never duplicate a send or auto-export to Drive. |
| Sieve | `README.md:21,29`, `web/src/views/mail/FilterFromMessage.tsx:3–13`, `web/src/store/sieve.ts:121,255,278–294` | Support account-scoped listing, creating, editing, validation by uploaded blob, activation and deletion. Include a message-derived rule, an unsupported capability, syntax errors and shared-mailbox permission denial. |
| S/MIME verification | `README.md:34`, `web/src/lib/smime/verify.ts:2–29`, `web/src/views/mail/SignatureBanner.tsx:4–6` | Distinguish signature integrity from certificate trust and sender match. Test intact, modified, untrusted, unverifiable and unsigned messages. Preserve the original signed bytes. Signing and decryption are outside this request. |

## Administration

| Surface | Evidence | Boundary |
| --- | --- | --- |
| Dashboard, accounts, aliases, groups, mailing lists, domains, roles, tenant and quota views | `README.md:37–38`, `web/src/lib/admin/adminDirectory.ts:53–75`, `web/src/lib/admin/adminTenants.ts:39–55`, `web/src/views/admin/ListsAdmin.tsx:23`, `web/src/views/admin/DomainsAdmin.tsx:123–124`, `web/src/views/admin/TenantsAdmin.tsx:155–157` | These screens use vendor-specific registry extensions. The authorized protocol list gives no permission to reproduce those calls. Verify SCIM users/groups and separately document support for aliases, lists, domains and quotas. Distinguish local policy from confirmed upstream state. Unsupported operations need a guarded SSO handoff or a recorded delivery blocker. |
| Permission gating and separate admin console | `.env.example:97–100`, `server/src/adminGate.ts:2–26`, `server/src/app.ts:1245`, `web/src/views/settings/AboutSettings.tsx:36,63–64` | Enforce server authorization on every operation as well as hiding unavailable controls. Use an allowlisted `inbuxa-admin` SSO destination for DLP/legal holds; test direct navigation as member, Org Admin and Super Admin. A link alone does not establish SSO support. |

## Scope limits

The reference describes a JMAP-centered client (`README.md:21–22`). It does not prove candidate CalDAV/CardDAV paths, standards-based delegated writes, Zitadel token acceptance, a Drive REST schema or native WebDAV multipart behavior. Discover and test each against its actual service. The shared architecture contract governs conflicts with historical examples.
