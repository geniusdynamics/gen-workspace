# 06 · Docker and edge routing

## Topology

Use `genworkspace_net`, a private bridge behind Caddy or Traefik. Explicitly isolate PostgreSQL, service ACLs and outbound destinations. Keep private ports unpublished; encrypt any hop crossing a trust boundary. External HTTP uses HTTPS. A single SMTP ingress owns host port 25 and routes native versus external domains. Preserve the existing standalone deployment and MX behavior; add a separate reviewed profile.

| Internal service | Public destination |
| --- | --- |
| `http://zitadel:8080` | Genius ID at `https://genius.africa`; internal address is server transport only |
| `http://gen-workspace:3000` | `https://workspace.${ROOT_DOMAIN}` |
| `http://inbuxa:8080` (alias `inbuxa-server`) | `https://mail.${ROOT_DOMAIN}`; TCP 25/465/993 as configured |
| `http://inbuxa-admin:8081` | Restricted `https://mail-admin.${ROOT_DOMAIN}` |
| `http://gen-drive:8086` | `https://genius.africa` (hosted Drive service) |
| `http://wopi-office:9980` | `https://office.${ROOT_DOMAIN}`; verify Collabora or OnlyOffice discovery |
| `postgres:5432` | Private only; distinct `zitadel`, `genworkspace`, `gendrive` and `inbuxa` databases and grants |

## Routing

For the proposed shared origin `https://genius.africa`, enforce a trusted allowlist of exact hosts and normalized paths. Send OIDC discovery, OAuth and issuer keys only to `http://zitadel:8080`; route disjoint Drive API, DAV discovery, DAV and WOPI paths only to `http://gen-drive:8086`. Reject ambiguous, unmatched or spoofed routes; never expose internal provisioning. Verify separate audiences, redirect allowlists, cookie names and session keys. Strip unrelated cookies and credentials at the edge.

Browsers share origin privileges across paths. Isolate untrusted previews and uploads on a separate origin or force inert downloads. Test cross-service script access, cookie confusion, CSRF, service-worker scope and credential forwarding. Block activation unless both services demonstrate safe coexistence. An independent deployment may retain its own Drive host.

Resolve `/.well-known/caldav` and `/.well-known/carddav` per verified, normalized host. Publish a versioned allowlist atomically; reject ambiguous hosts, conflicting routes, forged forwarding headers and open redirects. On a common domain authenticate and resolve the authorized tenant first. Match signed context to the registry before routing credentials. Preserve authentication to the intended audience only, DAV method/body, `Depth`, ETags and multistatus responses. Avoid credential loss on authenticated discovery. Reject recursive proxy chains.

| Edge target | Destination and guard |
| --- | --- |
| `mailflare` | Workspace native `/dav/` and advertised homes, only for a native DAV tenant |
| `inbuxa` | Direct approved upstream discovery, only for an external DAV tenant |
| `gen-drive` | `/caldav` and `/carddav`, according to Drive’s confirmed native or proxy mode. Proxy internally to Inbuxa without returning to public discovery. Do not expose a divergent writable collection as the Workspace calendar. |

The edge target is independent of `PROVIDER_DAV`. Cloud tenants require `gen-drive` for DAV; only Drive can proxy onward. The Drive file mount `/webdav/` remains active in either mode. Once a domain is revoked, remove its route, terminate old streams and block cached links. Test two hosts through the selected proxy, including direct HTTP attempts bypassing its listener.

## Attribution

Trust only configured socket peers. The edge overwrites client forwarding headers. Parse IPv4/IPv6 and walk right-to-left while the immediate hop is trusted. Ignore spoofed headers from other peers; reject invalid and overlong chains. Set canonical `X-Forwarded-For` only on approved upstream calls tied to the request; jobs use service identity. Configure Inbuxa to trust only designated forwarders. Avoid cross-request IP leakage on pooled connections.

Partition login, API, discovery and streaming budgets by validated IP and, where authenticated, tenant and subject. Use bounded per-stream concurrency and shared accounting across replicas or enforce the total at ingress. Proposed pilot budget: 20 login attempts per 60 seconds per IP, then 429 and `Retry-After`; verify a second IP can still log in. Coordinate limiter outages explicitly with current fail-open/fail-closed policy before any override. Preserve public booking's fail-closed behavior.

## Environment

Examples describe target wiring. Expand host variables before launch; inject secrets at runtime. The broad private ranges below illustrate parsing only. Require actual trusted hop CIDRs, reject an unreviewed broad trust list and test effective configuration.

### Genius ID dictionary

Use these eight keys across all current and future Genius Dynamics products. Genius ID is planned for one shared Zitadel instance. Client labels represent distinct target registrations; deploy their actual issued identifiers and authorized callbacks. Verify each audience against its registered API.

| Key | Contract |
| --- | --- |
| `GENIUSID_ENABLED` | `true` for the integrated suite. Missing, disabled or incomplete settings block integrated operation; never fall back to passwords. |
| `GENIUSID_ISSUER_URL` | `https://genius.africa`, the sole public issuer. |
| `GENIUSID_INTERNAL_URL` | `http://zitadel:8080`, optional private server transport only; omit from public clients. |
| `GENIUSID_CLIENT_ID` | Per-product, per-environment registration. |
| `GENIUSID_CLIENT_SECRET` | Confidential server clients only. Runtime injection and independent rotation; never ship to browsers, desktop or mobile. |
| `GENIUSID_AUDIENCE` | Intended registered API resource identifier for access tokens. Check ID-token audience against client ID separately. |
| `GENIUSID_ORG_CLAIM` | `genius_entitlements.org_id`, verified active organization string. |
| `GENIUSID_ROLE_CLAIM` | `genius_entitlements.roles`, filtered to the selected project and organization. |

Register `gen-workspace-web` and `gen-drive-server` as separate confidential clients. Register `gen-drive-desktop` as a public PKCE client using platform-specific callbacks. Use separate authorized registrations for Inbuxa, its console and each future application through their supported configuration. Never share credentials or reuse a Workspace access token for the Drive API without the correct audience.

Read adjacent blocks together for each client. Dotted selectors address members of the claim object. Reject top-level aliases.

Workspace server:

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
DATABASE_URL=postgresql://genworkspace:<secret>@postgres:5432/genworkspace
```

```dotenv
GENIUSID_CLIENT_ID=gen-workspace-web
GENIUSID_CLIENT_SECRET=<workspace-runtime-secret>
GENIUSID_AUDIENCE=<workspace-api-audience>
INBUXA_INTERNAL_URL=http://inbuxa:8080
INBUXA_ADMIN_PUBLIC_URL=https://mail-admin.${ROOT_DOMAIN}
```

```dotenv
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
GENIUSID_ENABLED=true
GENIUSID_ISSUER_URL=https://genius.africa
GENIUSID_INTERNAL_URL=http://zitadel:8080
```

```dotenv
GENIUSID_CLIENT_ID=gen-drive-server
GENIUSID_CLIENT_SECRET=<drive-runtime-secret>
GENIUSID_AUDIENCE=<drive-api-audience>
GENIUSID_ORG_CLAIM=genius_entitlements.org_id
GENIUSID_ROLE_CLAIM=genius_entitlements.roles
```

```dotenv
OXICLOUD_WOPI_ENABLED=true
OXICLOUD_WOPI_DISCOVERY_URL=http://wopi-office:9980/hosting/discovery
GEN_DRIVE_DAV_MODE=proxy-to-inbuxa
INBUXA_INTERNAL_URL=http://inbuxa:8080
```

Desktop and mobile (public client):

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

### Legacy transition mapping

Observed Workspace `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` and preferred `COWORKINC_` variants (`src/lib/auth/sso-env.ts:1–8`) map to the Genius ID issuer, client and confidential secret. Existing Drive `OXICLOUD_OIDC_ENABLED`, `OXICLOUD_OIDC_ISSUER_URL`, `OXICLOUD_OIDC_CLIENT_ID` and `OXICLOUD_OIDC_CLIENT_SECRET` map to the corresponding keys. Preserve `DATABASE_URL`, `MAILFLARE_STORAGE` with preferred `COWORKINC_STORAGE` and existing `TRUST_PROXY` behavior pending review. Target settings require future implementation; no runtime rename is authorized here.

Inventory current clients and require individual approvals. Preflight DNS, TLS, issuer discovery, audience, callback allowlists and organization bindings together. Only during an approved compatibility window may a legacy-only setup be translated after validation; warn without values. Identical settings resolve to the new key. Reject conflicting aliases, unsigned or foreign issuer values, unexpected claim names, missing audience or any public-client secret. Map old identities using verified issuer/subject and membership evidence, never email alone. Rotate grants, clear caches and require fresh authorization. Roll back the complete configuration on failed preflight. Never accept two issuers. Remove old readers only with owner approval.
