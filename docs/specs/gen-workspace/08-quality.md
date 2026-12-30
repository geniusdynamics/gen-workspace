# 08 · Verification and release evidence

## Release

Run the [execution protocol](../../prd/EXECUTION.md) with independent review and fail-before/pass-after evidence. The [audit](../../audit/2026-12-workspace/README.md) defines GP-1 through GP-9. Retain working native controls C01–06. Retire C07–16 only with approved behavioral replacements; marker presence earns no delivery credit. A real-service requirement needs deployed-version evidence. Missing Docker, issuer, endpoints or browser remains unverified and blocks the affected release.

Use synthetic organizations A/B with an overlapping subject, distinct grants, repeated remote IDs and two domains. Test each privilege at UI, HTTP and worker boundaries; include direct APIs, streams, caches, public links, AI and MCP. Replay delivery, revoke a grant during sync, switch while an upload runs, restart workers at each commit boundary, inspect logs for secrets and test deny-by-default behavior. Prove native regressions green after each phase. Record exact commits, versions, fixture hashes, sanitized evidence and rollback outcome.

For NFR-01 record the repository, exact tag and resolved commit for tagged releases, or the reviewed commit and tree for commit-only snapshots. Record `LICENSE` or equivalent notices at that commit and build inclusion for every shipped plugin. Check downloads, build inputs, and final package/image separately, including the Docker `full` preset. Review changed provenance every wave and the complete inventory at each release gate. AGPL or unverified inputs block the MIT-only release until resolved under DR-05. A catalog entry, default-branch license or green technical gate is not proof of release provenance. See [GW-12](../../audit/2026-12-workspace/README.md#gw-12--plugin-provenance-and-shipped-rights-require-release-verification) and the [latest evidence](../../audit/2026-12-workspace/evidence/workspace-pins-2026-12-30.md).

Compare starter ID, repository, version and commit across catalog and lock; verify the downloaded tree against the lock. Reject substitution of a same-version tag, mismatched alias or excluded skeleton. Exercise both SDK import names against the approved host range. Inventory nested notices, models, dependencies and assets independently of root licenses.

## Migrations

Inventory old and new tables. For **each** schema change include `src/db/schema/index.ts`, new SQLite/D1, PostgreSQL and MySQL migrations, regenerated bundles and any trigger equivalents for JMAP, trash, FTS and DAV. Never edit applied migrations. Run all `db:generate` variants and `npm run db:bundle` in a disposable checkout. Check which generated outputs are tracked and stage only approved tracked artifacts; never force-add ignored files. Verify backup table order, internal exclusions, one group per backed-up table, `DatabaseBackupTable` types and old/new restore. Derived projections and cursors need an explicit rebuild rule. Exercise `tests/database-dialects.test.mjs`, native Node tests, every available `db:smoke` dialect and independent clean install, upgrade, failed backfill and restore tests against all three engines before release.

Tenant safety requires no null-owned rows after cutover, no orphan grants, exact per-owner counts and rollback to a verified snapshot. Quarantine unresolved ownership. If a generated change exceeds the card budget stop and re-scope the atomic migration with the owner; do not separate schema from required dialect and backup changes.

## Targets

Proposed pilot thresholds require owner confirmation in DR-07. Record seed, hardware, concurrency, service latency and build revision. Test a warm 10,000-message mailbox, 1,000 contacts and 500 events per fixture organization. For 100 authorized requests per read surface, require zero upstream list queries and p95 ≤ 500 ms excluding model inference. Sort timings and choose rank `ceil(0.95 × 100) = 95`. For 100 changes per healthy stream, p95 visibility ≤ 60 s. Reject required availability older than 60 s. A 65 MiB fixture tests multipart boundaries; a 1 GiB transfer must complete with bounded memory (proposed process RSS growth ≤ 128 MiB over warmed baseline at concurrency one). A test with 20 concurrent independent booking attempts for one slot must produce one receipt.

## Primary references

Consulted 29 December 2026. Standard behavior is the design basis; deployed versions, capability advertisements, claim hooks, exchange, signed FinaBill events, JIT, REST routes and WOPI origins remain **unverified** until the decision and live acceptance tasks close.

| Area | Source |
| --- | --- |
| Authentication | [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html), [PKCE](https://www.rfc-editor.org/rfc/rfc7636.txt), [OAuth token exchange](https://www.rfc-editor.org/rfc/rfc8693.txt) |
| Organization claims | Zitadel [Scopes](https://zitadel.com/docs/apis/openidoauth/scopes), [Claims](https://zitadel.com/docs/apis/openidoauth/claims), [Actions migration](https://zitadel.com/docs/guides/integrate/actions/migrate-from-v1), [function manipulation](https://zitadel.com/docs/guides/integrate/actions/testing-function-manipulation) |
| Provisioning | [P1 FinaBill delivery, OIDC JIT and revision checks](../../prd/phases/P1-zitadel-tenancy.md#shared-entitlement-contract) |
| Directory reference outside P1 | SCIM 2.0 [schema](https://www.rfc-editor.org/rfc/rfc7643.txt) and [protocol](https://www.rfc-editor.org/rfc/rfc7644.txt) |
| Mail | [JMAP](https://www.rfc-editor.org/rfc/rfc8620.txt), [JMAP Mail](https://www.rfc-editor.org/rfc/rfc8621.txt), [WebSocket](https://www.rfc-editor.org/rfc/rfc8887.txt), [Sieve Scripts](https://www.rfc-editor.org/rfc/rfc9661.txt), [S/MIME 4.0](https://www.rfc-editor.org/rfc/rfc8551.txt) |
| DAV | [WebDAV](https://www.rfc-editor.org/rfc/rfc4918.txt), [service discovery](https://www.rfc-editor.org/rfc/rfc6764.txt), [collection sync](https://www.rfc-editor.org/rfc/rfc6578.txt), [CalDAV](https://www.rfc-editor.org/rfc/rfc4791.txt), [CardDAV](https://www.rfc-editor.org/rfc/rfc6352.txt) |
| Data formats | [iCalendar](https://www.rfc-editor.org/rfc/rfc5545.txt), [automatic scheduling](https://www.rfc-editor.org/rfc/rfc6638.txt), [vCard 3.0](https://www.rfc-editor.org/rfc/rfc2426.txt), [vCard 4.0](https://www.rfc-editor.org/rfc/rfc6350.txt) |
