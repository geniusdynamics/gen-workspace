# Workspace starter and mail checkpoint · 30 December 2026

[Audit](../README.md) · [Earlier snapshot checks](plugin-snapshots-0.7.2-2026-12-29.md) · [Proposed mail pilot](../../../prd/INBUXA-PILOT.md)

**Delivered:** the Genius Dynamics starter sources, catalog and SDK name. **Still open:** authorization for an external mailbox, a mailbox provider interface, both adapter releases and final artifact review. Local planning `ed50486` adds planning files and checks to the [published host `b2e37b1`](https://github.com/geniusdynamics/gen-workspace/commit/b2e37b1ca4ccc3f5954e39fd1b0ca77296cb95ae). Source ranges below refer to that host unless a plugin is named.

## What the host selects

- Compared the [trusted lock](https://github.com/geniusdynamics/gen-workspace/blob/b2e37b1ca4ccc3f5954e39fd1b0ca77296cb95ae/scripts/workspace-plugin-lock.json) with the [catalog at `83878df`](https://github.com/geniusdynamics/gen-workspace-extensions/blob/83878df9523261f29f5c7c271b9a431902264ea0/extensions.json) and local Git objects. All 30 IDs, repositories, package versions and commits agree. Each checkout HEAD and tree match its lock; root license and manifest identify MIT. These are untagged follow-ups to the [verified imports](plugin-snapshots-0.7.2-2026-12-29.md). Package versions stayed fixed. [Email `6b71c36`](https://github.com/geniusdynamics/gw-plugin-app-mail/commit/6b71c366dde021f86e32863f3ff3a1dd5b7a7208) retains `app-email@1.1.1` and the earlier type fix. `gw-spamml` supplies `email-spamml`.
- **30 available, 26 default, 30 full.** The default lists 25 and always includes `storage-s3` (`scripts/resolve-plugins-utils.mjs:70–77,180,528–566`; `scripts/resolve-plugins.mjs:110,150`). Operator selections and runtime enablement are separate. `src/lib/plugins/plugin-index.ts:10` reads Gen Workspace Extensions. Admin fetches a snapshot README by commit (`src/app/api/admin/plugins/[id]/readme/route.ts:19`). The catalog describes offers; only the host lock authorizes starter sources. `scripts/workspace-plugin-sources.mjs:21–54` maps known repositories and aliases; `scripts/plugin-dirs.mjs:29–60` verifies trees and rejects local starter overrides.
- The other two of 32 plugin repositories, [Inbuxa `25bc88d`](https://github.com/geniusdynamics/gw-plugin-email-inbuxa/blob/25bc88d1ba07b9ae66a5f05110f321864593438f/package.json) and [Gen Drive storage `961c63b`](https://github.com/geniusdynamics/gw-plugin-storage-gendrive/blob/961c63b68851e7b99f5addf9f5e83f4465d976fe/package.json), are private `0.0.0` packages without a plugin manifest or exports. Both are [excluded from the catalog](https://github.com/geniusdynamics/gen-workspace-extensions/blob/83878df9523261f29f5c7c271b9a431902264ea0/README.md#excluded-entries). Resolution, pinning and listing explicitly reject their repositories (`scripts/resolve-plugins-utils.mjs:86–96`, `scripts/workspace-plugin-sources.mjs:10–15,37–54`, `tests/plugin-isolation-and-pins.test.mjs:78`). A tag or listing alone cannot enable them.
- New authoring uses private, host-provided `@genius/workspace-plugin-sdk` **1.4.0**. `@mailflare/plugin-sdk` remains a compatibility alias (`src/plugins/sdk/package.json:2–14`, `scripts/plugin-sdk-names.mjs:1`, `tsconfig.json:27–37`). See the [four Gen Workspace skills](../../../../skills/README.md). At the audited host commit, the generator still used the alias in connector imports (`scripts/resolve-plugins.mjs:185–202`).

## Mail protocol observations

The [read-only Webmail reference](../reference-inventory.md) remains at `d34063d` (`inbuxa-v27.1-rc.21`). Its backend discovers the mail server’s OAuth metadata, requests supported `openid` and `offline_access` scopes and can use bearer or legacy credentials (`server/src/oauth.ts:78–93,145–166`; `server/src/app.ts:658,733`). This does not prove that Inbuxa accepts a Genius ID token with the required audience and organization. The client proxy follows discovery redirects, caches sessions and rewrites advertised endpoints for its browser (`server/src/upstream.ts:161–191,437–480`). Workspace must validate destinations independently and contact the approved server directly.

The browser associates `Identity` with submission capability (`web/src/jmap/client.ts:408–420`), batches query/get and consumes email changes (`web/src/store/mail/index.ts:1051–1053,1432–1433`). Draft creation and submission can fail separately (`web/src/store/compose.ts:1243–1251,1276–1283`). Apply the [Workspace recovery rule](../../../specs/gen-workspace/02-mail.md#submission): retain a refused draft and reconcile an uncertain result. These observations identify tests only; no client implementation or private management operations enter the adapter.

## Evidence and limits

The 30 December candidate run on Node 22.24.0 recorded 30 matching trees and both SDK links (`parity.log:1`); install, resolution, parity, types, combined tests, Worker and Node builds exited successfully (`status.log:1–14`). **3,256 total: 3,254 passed, 2 skipped, 0 failed** (`suite.log:20030–20035`). The [catalog review](https://github.com/geniusdynamics/gen-workspace-extensions/blob/83878df9523261f29f5c7c271b9a431902264ea0/README.md#L5-L9) records the build scope. Separately, [GitHub checks 52664867269](https://github.com/geniusdynamics/gen-workspace/actions/runs/52664867269) were reported successful for `b2e37b1`. This review used existing results; it did not rerun CI, builds, the historical probe or a deployed service.

Two quality items remain: npm reported **43 findings** at install (27 moderate, 14 high, 2 critical; `install.log:14`). Triage affected versions and shipped reachability before release. The Node build warned about duplicate `subscriptions.empty` (`node.log:452–461`; `src/lib/i18n/en.json:3270,3279`). Resolve the intended translations separately. The earlier 3,251-pass run and Podman inventory apply to their earlier pins. GW-12 stays open for bundled rights, downloaded and shipped contents, and DR-05 ownership and SDK checks. No mailbox grant, delivery or production readiness follows from these runs.

## Wording corrections from the audit

Keep the binding controls and both architecture copies identical. This dated checklist informed the subsequent rebrand and authoring update:

- `ARCHITECTURE-DECISIONS.md:16,193,210–212,227`: identify the active catalog, delivered starter mappings, current skeleton exclusions and SDK alias. Distinguish future manifest names from installable sources; update resolver references to `scripts/resolve-plugins-utils.mjs:86–96,633–646` and the checks above.
- `README.md:229`, `CLAUDE.md:15,89`, `docs/releasing-a-plugin.md:3–5,15,62,112,119,131`: reconcile the catalog, checkout and SDK examples with the locked `extensions/` rules at `docs/releasing-a-plugin.md:159–164`. Separate untagged starters from tagged third-party releases. Retain compatibility names and generated imports until individually reviewed.

## Unapplied schema comment proposals

These four wording-only changes are available for review. They are not applied
in this publication. Include them with the next actual schema migration under
the repository's three-dialect migration rule. Check the zero-context patch
with `git apply --check --unidiff-zero` before using it.

```diff
diff --git a/src/db/schema/index.ts b/src/db/schema/index.ts
index 2a1823f..0b39133 100644
--- a/src/db/schema/index.ts
+++ b/src/db/schema/index.ts
@@ -804 +804 @@ export const domainDeliverability = sqliteTable("domain_deliverability", {
-	/** The `_dmarc` record text Mailflare created because none existed, so turning reports off can remove it again (only while it is unchanged). */
+	/** The `_dmarc` record text Gen Workspace created because none existed, so turning reports off can remove it again (only while it is unchanged). */
@@ -1095 +1095 @@ export const calendarEvents = sqliteTable(
-		/** Id of the master row of the CalDAV resource this row belongs to; null for events made in Mailflare. */
+		/** Id of the master row of the CalDAV resource this row belongs to; null for events made in Gen Workspace. */
@@ -1201 +1201 @@ export const davCollections = sqliteTable(
-		/** JSON object of properties a client stored that Mailflare does not model, capped at 16 KiB by the writer. */
+		/** JSON object of properties a client stored that Gen Workspace does not model, capped at 16 KiB by the writer. */
@@ -1833 +1833 @@ export const appSettings = sqliteTable("app_settings", {
-	/** JSON: the shared SES inbound resources Mailflare created (bucket, topic, rule set, webhook token). */
+	/** JSON: the shared SES inbound resources Gen Workspace created (bucket, topic, rule set, webhook token). */
```
