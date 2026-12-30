# 01 · Genius ID and tenant data

## Current Workspace

The host supports multiple users and domains. Each domain belongs to a user and carries sending and receiving choices; mailboxes have an owner and domain (`src/db/schema/index.ts:9–25,80–125`, `src/lib/domains/service.ts:42–52`). Enabled shared mailboxes can grant read-only, send-on-behalf, send-as or full access to a particular user. The owner has full access and disabled mailboxes are denied (`src/db/schema/index.ts:232–245`, `src/lib/mailboxes/access.ts:9–18,46–65`). Preserve those checks.

The additional P1 boundary is a customer organization spanning several users and domains. The local session resolves a user (`src/lib/auth/session.ts:21–35,38–52`); the account-management predicate tests primary/delegated administration and target role (`src/lib/auth/admin.ts:13–51`). The [historical C07/C08 probe](../../audit/2026-12-workspace/evidence/probe-2026-12-29.md) found nine sampled tables without `org_id` and the same delegated result for synthetic targets in A and B. This tested a helper, not an HTTP exploit. The reviewed paths do not verify selected organization membership or scope administrators, jobs and caches to that organization. A mailbox grant or domain match alone cannot provide that assurance.

## Authorization

**WS1.1. Production target.** Genius ID is planned for one shared Zitadel instance. [Configure the shared dictionary](06-edge.md#genius-id-dictionary) and register confidential web client `gen-workspace-web` with exact redirect origins. Start code + PKCE S256 with a one-use state, nonce, browser binding and short expiry. Request `openid profile email`, the configured project audience and `urn:zitadel:iam:org:id:{id}` for an authorized selection. Reject unsolicited responses, nonce reuse and unapproved redirects. Discover `https://id.${ROOT_DOMAIN}/.well-known/openid-configuration`. Require metadata issuer and token `iss` to equal `https://id.${ROOT_DOMAIN}` exactly. Pin key rotation to that issuer. `http://zitadel:8080` is private transport only; preserve the public origin and reject internal issuer values.

The [sandbox proposal](../../prd/INBUXA-PILOT.md) keeps mail authorization separate from Workspace sign-in. An approved short-lived Inbuxa test grant cannot authenticate a Workspace user, confer organization roles or satisfy WS1.1.

The owner’s `complementToken` / `preAccessTokenCreation` intent requires a signed Actions v2 integration. The migration guide names `preaccesstoken` and `preuserinfo`; verify the deployed functions, payload version, client configuration and ID-token path before choosing bindings (DR-01). A successful userinfo call alone cannot pass. Demand these normalized values in **both** tokens for an authorized test user:

```json
{
  "sub": "subject-7",
  "org_id": "28491047291048291",
  "org_domain": "acme.com",
  "roles": ["member", "org_admin"],
  "email": "user@acme.com",
  "email_verified": true
}
```

Verify the selected session organization against active membership. `ctx.v1.org.id` and `urn:zitadel:iam:user:resourceowner:id` are candidate sources only; a home organization can differ from an authorized active one. Require explicit selection proof in that case. Bind the verified primary domain and filter `urn:zitadel:iam:org:project:roles` by project and organization. Never flatten another organization’s roles. Establish `super_admin` only from an approved platform grant.

Validate issuer, audience, signature, allowed algorithm, expiry, not-before, authorized party when applicable, subject, verified email, grant and token purpose. Use ID tokens only at sign-in. Pass access tokens to an intended audience or exchange for narrower short-lived access; reject unknown scopes and unsupported exchange. Require separately revocable, tenant-scoped background grants. Store no user password or raw bearer in browser storage, logs or URLs. Protect session cookies with Secure, HttpOnly, SameSite, session rotation and mutation-origin checks. Existing local keys and legacy sessions must never be interpreted as Genius ID tokens.

Switch A → B by fresh authorization. Stop A streams, drain or quarantine queued writes, rotate cookies, evict A query and tool caches and discard late replies. A stale tab must reauthorize; revocation invalidates both interactive and background access.

## Persistence

**WS1.2.** Bind `(issuer, sub)` to a principal; membership uses `(org_id, principal_id)` and its own role revision and readiness. Record verified domain ownership, provisioning checkpoint, policy revision and audit events. Carry `org_id` as text on tenant-owned rows. Use tenant-leading indexes for lookups, composite parent checks for writes and explicit scoped repositories. Unscoped access is reserved for reviewed platform inventory with an audited reason. Never derive write scope from request JSON.

Inventory users and sessions, mailbox access and aliases, messages, attachments, queues, FTS joins, calendar/DAV resources, bookings, contacts, files, shares, quotas, keys, jobs, logs, backup manifests and plugin tables. Separate global installation metadata and rebuildable indexes explicitly. Add nullable scope, inventory duplicates, backfill a verified native owner, reconcile counts/relationships, then enforce required scope and scoped uniqueness. Unknown owners stop migration before activation. Preserve externally visible IDs, native triggers and old backup imports. A duplicate provider ID in A and B must yield two disjoint lookups; a mixed parent/child write fails before enqueue.

Use [08 migration controls](08-quality.md#migrations) for every persisted change. A SQL tenant predicate by itself cannot secure an object retrieved later through a global cache. Partition sessions, prepared access contexts, query keys, User/MCP grants, export jobs, cursors and streams by the verified tenant and applicable actor.

## Provisioning

**WS1.3.** Authenticate and authorize SCIM 2.0 or signed lifecycle delivery with replay windows. Persist `(issuer, org, event ID, resource revision)` and serialize changes per resource. Acknowledge durable receipt. Repeated deliveries return their existing state. Reject stale revisions and reconcile gaps. Never trust a webhook to supply arbitrary upstream URLs or permissions.

`pending → policy locked → provisioning → ready` requires verified domains, current membership, mailbox, calendar, address book and Drive root grants. Use only supported downstream operations. Retry transient failures with bounded exponential backoff, respect `Retry-After`, record failed steps and expose operator retry. A permanent denial remains blocked. Retry from the last confirmed step; never delete an unrelated pre-existing resource during recovery. A repeated create after a failed calendar operation should reuse the mailbox and create exactly one calendar.

Suspension overrides queued creates: invalidate sessions, stop streams and jobs, revoke grants and retain or delete data only under an approved policy. Reconcile desired and actual state after outages. Reject access until readiness, including account-linked OIDC callbacks. Use the native passwordless sentinel only where compatibility requires a non-null field. Never seed a credential.
