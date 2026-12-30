# Gen Workspace specification

**Version 1.0 · Updated 30 December 2026 · Draft · Owner: Genius Dynamics**

[Canonical architecture decisions](../../../ARCHITECTURE-DECISIONS.md) · [Audit](../../audit/2026-12-workspace/README.md) · [PRD](../../prd/README.md) · [Execution](../../prd/EXECUTION.md)

| Document | Responsibility |
| --- | --- |
| [01 · Identity and tenancy](01-identity.md) | Active organization, access, Drizzle, provisioning |
| [02 · Mail](02-mail.md) | JMAP client, native server, cache, Sieve and S/MIME |
| [03 · DAV and booking](03-dav.md) | Collection sync, calendar, contacts and availability |
| [04 · Files](04-drive.md) | Personal Drive, attachments, WOPI, storage connector |
| [05 · Administration](05-admin.md) | Locked provider policy and delegated directory |
| [06 · Deployment](06-edge.md) | Docker, discovery, address trust, environment |
| [07 · Experience](07-experience.md) | Accessibility, errors, localization and suite continuity |
| [08 · Verification](08-quality.md) | Release evidence, metrics, migrations and references |

## Vision

A member signs in once, searches a thread, books a meeting and saves a chosen attachment to a shared file space. An organization can use the suite without learning which system owns each object. Operators can tell exactly where a write went and which grants authorized it.

## Binding boundaries

These rules and 01–08 apply the [public ecosystem contract](https://github.com/geniusdynamics/gen-workspace/blob/main/ARCHITECTURE-DECISIONS.md) in this repository. **Every FR, NFR, acceptance criterion and task inherits them**, even in a standalone checkout. A violation blocks release. Resolve contradictions with the owner before editing.

1. [Gen Workspace](https://github.com/geniusdynamics/gen-workspace), [Gen Drive](https://github.com/geniusdynamics/gen-drive) and [desktop](https://github.com/geniusdynamics/gen-drive-desktop) maintain the MIT product boundary and original notices. New TypeScript, Rust and Dart work is independently authored. No AGPL code, CSS, templates, assets, tests, translations, generated derivatives or packaging inputs. Verify each snapshot commit/tree or release tag/resolved commit, its license and included artifacts. [Current pins](../../audit/2026-12-workspace/evidence/workspace-pins-2026-12-30.md) replace historical AGPL starter tags. [Gen Workspace Extensions](https://github.com/geniusdynamics/gen-workspace-extensions) supplies metadata; the host lock selects starters and [release review](08-quality.md#release) checks shipped rights.
2. `inbuxa-server` and `inbuxa-admin` are separate unmodified AGPL-3.0 containers. Inbuxa Webmail is a read-only AGPL-3.0 behavioral reference. Only standard JMAP (including advertised standard extensions), CalDAV, CardDAV, SMTP, IMAP, SCIM 2.0 and OIDC cross this boundary. No vendor registry methods, scraping, shared databases or patched images. Unsupported capabilities stay unavailable until a permitted path is proven.
3. The [P1 cloud contract](../../prd/phases/P1-zitadel-tenancy.md#shared-entitlement-contract) uses Genius ID at `https://genius.africa`, shared Zitadel and the [GENIUSID_* dictionary](06-edge.md#genius-id-dictionary). Verify organization, subject, audience, app, revision, seat, role and resource grant on every path, including automation and background work. No stored user passwords. P1 uses signed FinaBill events and JIT; standalone installations retain their original features and independence.
4. Resolve each tenant's providers once at provisioning. Retain Workspace JMAP, CalDAV/CardDAV and native S3/R2/local storage. Drive keeps native DAV and always serves file WebDAV. Upstream outages cannot change data authority.
5. Retain Drizzle as the native source and as a read/index projection in external mode. User writes go to the selected authority first. Apply authorization on cached reads, including Assistant, MCP, search and Booking.
6. Drive alone owns its buckets, disk, BLAKE3 addresses, Zstd compression, references and quotas. Use REST and WebDAV for files. Cloud CalDAV and CardDAV also go through Drive. Separate system objects, personal files and external mail blobs. Each byte transfer needs a grant on both ends.
7. Follow `AGENTS.md`: preserve `mailflare.config.json` and its Git flags, prior decisions, public contracts, release pins and the protected `mailflare/` clone. Never modify sibling clones or the reference tree. Treat new routes, providers and variables here as targets until demonstrated. A past decision can change only with its own explicit recorded approval.

## Scope and users

The [proposed pre-P1 mailbox experiment](../../prd/INBUXA-PILOT.md) would test authorization and remote JMAP independently. It grants no production access and leaves all phase exits intact.

| Person | Job and frequency | Context |
| --- | --- | --- |
| Super Admin | Provision tenant, verify locks and delegated rights on onboarding | Desktop, privileged |
| Member | Read, send, search, schedule and share daily | Desktop and mobile browser |
| Invitee | Reserve one available slot | Public link, no directory access |
| Org Admin | Manage people and allocations weekly | One active organization |
| Operator | Deploy, investigate sync errors and restore after incidents | Docker, redacted diagnostics |

P1 delivers the provisioning pilot. P2 delivers usable mail, P3 integrated scheduling, P4 files and delegated administration. Preserve Calls and Launcher throughout. Excluded: changing Inbuxa, new desktop/server implementation here, user-password fallback, unattended live migrations, a new meeting engine, signing/decrypting mail and direct blob access. The Drive server must separately prove its phase 5 contracts before live P4 release; desktop phase 6 must isolate issuer/subject/org tokens, queues and Drift databases on switches.

## Glossary and outcomes

- **Organization / tenant:** one customer identified by a verified Genius ID `org_id` string, mapped to one Zitadel Organization. A domain is a verified alias, never authority.
- **Membership:** a subject's active grant in one organization. **Provider snapshot:** immutable effective choices for that tenant at a revision.
- **Authority:** the only destination accepting a write. **Projection:** an authorized local representation rebuilt from that authority. **Cursor:** opaque upstream state scoped to one stream.
- **Account:** one provider's authorized JMAP account. **Mailbox:** a JMAP folder or a native Workspace mailbox, mapped explicitly. **Collection:** a DAV calendar or address book with its own token.
- **System object:** service-owned metadata or backup outside the personal picker. **Booking hold:** an expiring claim used to serialize competing selections.

Success means two isolated organizations, no duplicate side effects on replay, no upstream list calls for warm local reads, one winning booking per contested slot and no unsupported Drive actions. [08](08-quality.md) defines the tests and proposed service targets.
