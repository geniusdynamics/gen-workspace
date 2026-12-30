# Releasing a plugin

Every plugin and app lives in its own git repository and is installed at an exact release. This page is for plugin authors and administrators.

Gen Workspace ships the private `@genius/workspace-plugin-sdk` v1.4.0 in `src/plugins/sdk`. Develop against a checkout of the target host; the SDK and its subpaths resolve through that checkout and are not installed separately from npm. Existing plugins can still import `@mailflare/plugin-sdk` and its subpaths. Use that alias only if your plugin must also support older hosts that lack the canonical name.

Declare `"@genius/workspace-plugin-sdk": "*"` in the plugin's `dependencies`. Set `mailflare.sdk` to the SDK range you tested (for example `^1.4.0`) and `mailflare.mailflare` to the host release range you support. Keep the package import name consistent with the declared dependency.

Starter sources are pinned to exact Git commits in [`scripts/workspace-plugin-lock.json`](../scripts/workspace-plugin-lock.json), for example `geniusdynamics/gw-plugin-app-booking`. The [Gen Workspace extensions catalog](https://github.com/geniusdynamics/gen-workspace-extensions) supplies public listing metadata; the host lock determines which starter sources are downloaded. The `mailflare` manifest keys and `mailflare.config.json` remain the supported names.

## What a plugin repository holds

The repository root is the plugin package: `package.json`, `src/`, and `migrations/{sqlite,pg,mysql}/` for a plugin that owns tables. The `mailflare` block of `package.json` is the manifest:

| Field | Meaning |
| --- | --- |
| `id`, `name`, `kind` | Identity. `kind` is `app`, `feature`, `provider` or `database` |
| `description` | Short text, shown on the plugin's card |
| `author` | Optional plain text for the plugin page: who made it (up to 80 characters, for example `Genius Dynamics`). The catalog records the author from the published release or locked starter snapshot. The plugin page displays the source's `README.md` as markdown |
| `repository` | `owner/repository` where releases are published. Needed for Admin → System to offer upgrades |
| `mailflare` | Range of Gen Workspace versions it works with, for example `>=0.5.0` |
| `sdk` | Range of the plugin SDK it works with, for example `^1.0.0` |
| `requires`, `uses` | Other plugins, as id to version range. `requires` is hard, `uses` is a soft link |
| `tables`, `files` | Owned tables, and the columns that hold object-storage keys (so a backup can list them) |
| `isolated` | Apps only: the resolver refuses any import of core code (`@/…`) |
| `app` | Apps only: how it opens, see [An app with its own page](#an-app-with-its-own-page-and-menu-entry) |

An app never imports another app. It talks to others through services (`getService(env, "calendar.v1")`, null when absent) or register entries.

## Plugin-owned tables

List persistent tables in `mailflare.tables` in foreign-key order, with parent tables first. Ship a numbered SQL file that creates each table in `migrations/sqlite`, `migrations/pg` and `migrations/mysql`. Use the same numbered filenames in all three directories. Separate SQL statements with `--> statement-breakpoint`. Each table has a single owner. Plugin-only tables are included in backups without entries in the core schema.

An existing app that inherits tables from Gen Workspace’s core migrations keeps its generated `0000_baseline.sql`. Add plugin-only tables in later numbered files for that app. Plugins whose entire schema lives in their package can start with a numbered migration or ship their own `0000_baseline.sql`. Add new files for changes to an already released schema.

## An app with its own page and menu entry

An app is found by Gen Workspace from its own `package.json` and `mailflare.config.json` alone. Nothing inside Gen Workspace names it: no file in `src/app`, no list.

```json
"mailflare": {
	"id": "app-notes",
	"name": "Notes",
	"kind": "app",
	"app": {
		"href": "/notes",
		"menu": true,
		"order": 70,
		"icon": "icon.png",
		"pages": ["/n"],
		"routes": ["notes-api"]
	}
}
```

| `app` field | Meaning |
| --- | --- |
| `href` | Where it opens. The app owns this address and everything below it |
| `name` (the plugin's own) | The name in the menu and the page title. Used when there is no `labelKey` |
| `labelKey` | Optional. A translation key of Gen Workspace, for the official apps. An unknown key shows as it is |
| `icon` | An image in the package (default `icon.png`) or an https address |
| `menu`, `order` | Listed in the app menu and the Launcher, lowest `order` first (default 100) |
| `pages` | More address prefixes the app owns, each with everything below it |
| `routes` | Folders under `/api` the app owns |

**Screens.** `exports["./pages"]` is a file with `"use client"` whose default export maps an address to a screen. The key is the address without its first slash: `notes` is `/notes`, `notes/[id]` is `/notes/5`, `notes/[...rest]` is any depth. The values of `[id]` arrive in the `params` prop. A key `layout` is the frame around every screen: put `AuthGuard` in it (from `@genius/workspace-plugin-sdk/host/components/auth/auth-guard`; `mode="public"` for pages anyone may open), the header, the sidebar. Without a `layout` the screens are shown to signed-in accounts only, on a plain page. `settings` is the app's settings screen in Admin → System, not an address. An address with no screen shows "not found".

**Settings.** An app owns its settings and registers them in `mailflare.app.settings`; Gen Workspace only draws the menu and frame around them, and shows them while the app is on.

```json
"settings": [
	{ "scope": "admin", "page": "admin/general", "label": "General", "icon": "settings", "permission": "primary" },
	{ "scope": "user", "page": "settings/general", "label": "General", "icon": "settings" }
]
```

| Field | Meaning |
|---|---|
| `scope` | `admin` (listed in Admin) or `user` (listed in Settings), under the app's name |
| `page` | Key of the screen in `exports["./pages"]`, starting `admin/` or `settings/`. Pages below it (`admin/general/[id]`) come with it |
| `label` | A translation key or a plain name |
| `icon` | `bell`, `calendar`, `drive`, `inbox`, `key`, `mail`, `route`, `settings`, `shield-alert`, `shield-check`, `users`, `webhook`; otherwise the plugin icon |
| `permission` | `primary`, `domains`, `users`, `mailboxes` or `none`. Default: `primary` for admin, `none` for user. The screen's own API must check too |
| `description` | Admin only: adds a card on the admin overview |
| `search` | Translation key prefixes the settings search looks through |
| `children`, `mainPage` | User only: sub pages of the entry |
| `address` | Only for an address Gen Workspace already serves for this app. Leave it out: the screen is then at `/admin/apps/<id>/general`, or `?settings=apps/<id>/general` |

**Admin page of a plugin that is not an app.** `exports["./ui"]` fills the `admin.plugins` slot and names the page in `settings.title`. It is listed under the app the plugin requires, at `/admin/plugins/<id>`, for the primary admin. Set `sdk` to `^1.3.0`.

An app's `admin/…` and `settings/…` screens are drawn inside Gen Workspace's admin page and settings window, without the app's `layout`. Core versions that predate this feature ignore the field, so set `mailflare` in the manifest to a version that has it if the app needs these screens.

**API.** `exports["./routes"]` is a file whose default export maps a path below `/api` to a module of handlers (`GET`, `POST`, …): `"notes-api/items/[id]": itemRoute`. The path must be inside one of the `routes` folders. Each handler checks who is asking itself, like any Gen Workspace route; a switched-off app answers 404 for all of them.

**Addresses: first in, first served.** The app that is already there keeps its address; the newcomer is refused with a message that names who has it. An address is taken when Gen Workspace serves it itself (`/login`, `/settings/…`, `/admin`, `/api`, a file in `public`, …), when another app claims it or a page inside it, or when another app uses the same first word for its API routes (a page `/jmap` while Email serves `/jmap`). The same rule is applied three times: `npm run db:bundle` stops with the message; Admin → System lists a release that takes a used address as "does not fit" with the reason, and the only option is to cancel; and Admin → System refuses to install such an app. Admin → System also keeps a health line, "App addresses are free", for apps waiting to be installed. The Genius Dynamics catalog carries declared app addresses for Admin's preflight checks; the build checks the plugin manifests directly. The app is shown to an account only while it is on (`Admin → System`).

Gen Workspace's own apps keep small files in `src/app` that open their screens; they are not needed for a new app.

## Activity types

A plugin can add kinds of activity to Admin → Activity (needs `"sdk": "^1.4.0"`). Each one is **off** until the primary administrator switches it on.

Register them:

```ts
registers: {
	activities: [{ type: "drive.link_created", label: "Public link created" }],
}
```

`type` is dotted and lower case, and starts with your plugin's area. A name already used by Gen Workspace or another plugin is ignored. `label` is plain text or a core translation key; `description` is optional.

Record one after the action succeeded:

```ts
import { recordActivity } from "@genius/workspace-plugin-sdk/host/lib/activity/record";

await recordActivity(env, { type: "drive.link_created", actorUserId: user.id, metadata: { fileName: item.name }, request });
```

Nothing is written while the switch is off, and the call never throws. `request` adds the location and device. Metadata may hold ids, counts, file names, domain names, mailbox addresses, account emails, key or webhook names and role names. Never subjects or bodies, file contents, event titles, contact details, secrets, tokens, key values or link addresses.

To show your switches on your settings screen, render `<ActivitySwitches app="<your id>" />` from `@genius/workspace-plugin-sdk/host/components/activity/activity-switches`. They are also all listed under Admin → Activity → Activity settings.

## Judging incoming mail

A plugin with the `messages:content` capability may implement `email:spamSignals`. It is given the subject, From, Reply-To, text, HTML and the attachment names and types of an incoming message, and returns a list of `{ id, score, reason, metadata? }`. Gen Workspace prefixes each id with the plugin id, reads at most 10 signals, and keeps a plugin's total between -10 and +40. It waits at most 5 seconds; a plugin that fails or is slow adds nothing, and mail is delivered either way. The hook is not called when the account has spam protection off or the sender is blocked. Added in plugin SDK 1.1.0; `mailboxId` in 1.2.0.

The same capability allows `email:spamFeedback`, called after someone marks a received message "Spam" or "Not spam" (once per change, not per click). It is given the message and mailbox ids, the choice, subject, From, text, HTML and the ids and points of the signals the message arrived with. Added in plugin SDK 1.2.0.

## A mail service, a database or file storage

None of these needs a change to Gen Workspace. The plugin is listed in `mailflare.config.json` like any other and found by what it exports.

- **Mail service.** `kind: "provider"`, `sends: true`, and `exports` has `"./mail"` with `defineMailConnector` from `@genius/workspace-plugin-sdk/mail`. The provider id is the plugin id without `email-`, or `mailflare.provider`. Domains save that id as their sending or receiving provider. The connector sets its name, `check`, `setup`, `send` and the `inbound` and `events` routes; settings are environment variables. Example: `extensions/plugin-email-smtp`.
- **Database.** `kind: "database"`, `mailflare.driver` and `exports` `"./driver"` with `defineDatabaseDriver`. Besides `load` (the library) it gives `open(options, library)`, which returns a `SqlExecutor`: run one statement with its parameters and return rows. Selected with `DATABASE_DRIVER`. Check it with `npm run db:smoke -- <DATABASE_URL> <driver>`. Example: `extensions/plugin-db-neon`.
- **File storage.** `exports` `"./platform"` with `defineStorageConnector`: `id`, `name`, `open(env)` returning a bucket (`get`, `head`, `put`, `delete`, `list`, multipart; `src/lib/storage/b2-bucket.ts` shows the shape) and optionally `configured(env)`. Selected with `COWORKINC_STORAGE=<id>`. Example: `extensions/plugin-storage-r2`.

## Publish a release

For a Workspace starter plugin, review the source and its notices, publish the approved source snapshot, and update `scripts/workspace-plugin-lock.json` in Gen Workspace alongside the catalog listing. The listing must use the original plugin ID, exact package version, the mapped `geniusdynamics/<repository>`, and the full `sourceCommit` from the lock. List only snapshots compatible with the core and SDK. A catalog update alone cannot change what an existing Workspace release installs. Use the steps below for plugins distributed by release tag.

1. Set `version` in `package.json` and add migrations for new columns or tables (new numbered files in all three dialects; never edit `0000_baseline.sql`).
2. Tag the commit `v<version>` (for example `v1.2.0`) and publish a GitHub release for the tag. The release notes are shown to the administrator.
3. Keep the version in `package.json` equal to the tag. A tag that holds another version, or another plugin id, is refused when installed.
4. To list it in the Genius Dynamics catalog, open a pull request to [Gen Workspace Extensions](https://github.com/geniusdynamics/gen-workspace-extensions) with the actual repository, version and compatibility ranges.

Verify the plugin's license at the release tag before bundling or redistributing it. The catalog's MIT license covers its metadata, and the plugin repository's default branch may use a different license than the listed release.

## Install a release

`mailflare.config.json` lists every plugin to build, each at one exact version:

```json
{
	"plugins": {
		"app-email": "1.1.1",
		"acme/app-other": "2.0.1"
	}
}
```

- A starter ID such as `app-email` selects its source from the Workspace lock. The corresponding mapped repository name and former `coworkinc/plugin-*` name are accepted as aliases for the same snapshot. For example, `geniusdynamics/gw-plugin-app-mail` keeps the ID `app-email`, and `geniusdynamics/gw-spamml` keeps the ID `email-spamml`.
- Use `owner/name` for a third-party download or a bare ID for a local third-party checkout.
- Versions are exact (`1.2.0`), never a range or `latest`.
- Without the file, `DEFAULT_CONFIG` in `scripts/resolve-plugins-utils.mjs` selects 25 starters, plus required plugins such as `storage-s3`. A config file replaces that selection. If its `plugins` map is empty, the resolver selects all available plugins, including the entire locked starter set. A non-empty selection builds the listed plugins plus required plugins and selected dependency or feature providers.

The build downloads the whole starter set, the listed third-party plugins and any plugin the environment requires. It fetches each starter by exact commit into `extensions/plugin-<id>@<version>+<commit>` and checks the complete Git tree before linking `extensions/plugin-<id>` to it. A previous cache named only by version cannot satisfy the lock. A starter pin at an unsupported version stops the build; review its data and upgrade path before changing the installation's selection. A starter checkout or a conflicting link blocks the build and is left in place. Third-party downloads still use exact tags. If a cache at that version has no recorded source or belongs to a different repository, the build downloads to a separate repository-qualified cache and leaves the old folder in place.

The list decides what is built, not what is downloaded: a starter plugin the list leaves out is downloaded but not built. A plugin that is not in the starter set and owns tables can only be removed together with its data, because Gen Workspace could not find that data afterwards. Besides the list, the build adds what its environment cannot do without: `db-d1` unless `DATABASE_URL` or `DATABASE_DRIVER` names a database, and the storage plugin `COWORKINC_STORAGE` or the storage variables name (`storage-r2` on Workers). A connector for a database you name is not guessed: if it is not in the list, the build stops and says which plugin to add (for example `db-postgres`). A plugin that `requires` another one that the list lacks stops the build the same way. `npm run db:bundle` does the download, and the dev, build and test commands run it first.

## Change a plugin

Develop a starter plugin in its own repository. Gen Workspace only uses the verified tree in its lock for that ID. For third-party development, clone the repository into `extensions/plugin-<id>`, without a version in the name. If a download link of that name is there, remove the link first (`rm extensions/plugin-<id>`). Versioned folders hold downloads.

- For a selected third-party plugin, its local Git checkout takes precedence over a download. The build prints the local checkouts it uses. A version mismatch or an explicit `owner/name` entry for a local checkout stops CI; use the bare ID for local development.
- `npm run plugins:update` fast-forwards only third-party Git checkouts. It skips folders with uncommitted changes or branches without an upstream. Starter snapshots are updated through the host lock.
- To go back to the downloaded release, move your folder out of `extensions/`.

Commit and publish your release from your folder.

### Docker

`docker build` downloads the listed plugins itself, so the list file is all you change. The image build installs `git`, downloads the plugins into `extensions/`, installs whatever they need, and ships `extensions/` in the final image. `extensions/` on your computer is not copied into the image (`.dockerignore`): the image always follows the list, so local changes to a plugin are not in it. If a build cannot reach GitHub, point it at a mirror that holds `<owner>/<repository>.git`:

```bash
docker build --build-arg MAILFLARE_PLUGIN_REPOSITORY_BASE=https://git.example.com .
```

## Renaming a plugin

A plugin may change its name, its source or its id. In the plugin's `package.json`:

```json
"mailflare": { "id": "email-tracking", "oldNames": ["tracking"] }
```

- Add the old id to `mailflare.oldNames` and keep **every** old id, not only the last. Raise the version and publish a release.
- The plugin list (`extensions.json`) carries `oldNames`. It refuses a name that belongs to two plugins, or that is the id of a plugin in the list.
- Admin → System compares installed plugins with the list by id and by `oldNames`, and shows a rename as an **update**. Updating replaces the entry in `mailflare.config.json` (new id, source and version) in the same save. Until then the installation keeps building the old id and version.
- A plugin whose `requires` or `uses` names an old id keeps working: the build reads it as the new id.
- After the id changed, what is stored under the old id moves to the new one before plugin migrations run: the on/off state (`plugin_states`), the migration ledger (`plugin_migrations`, so no migration runs twice) and the plugin's records (`plugin_records`). It is safe to run twice, works on SQLite, PostgreSQL and MySQL, and a row the new id already has is kept. Backups made under the old id still restore. Object storage is not keyed by plugin id.
- List every former id in `mailflare.oldNames`: Gen Workspace routes an old id to the plugin that lists it, including routes, pages, settings, the landing app and `entry` in `mailflare.config.json`. Require a core version that understands `oldNames` in the manifest's `mailflare` range so older versions refuse the renamed plugin.
- Starter IDs are reserved by the lock. Changing a starter's ID needs a coordinated Gen Workspace change; an external listing or an `oldNames` alias cannot take it over.
- `tracking` → `email-tracking` is built in (`RENAMED_PLUGINS`) from before plugins carried `oldNames`; a new rename never adds to that list.

## Install, update and remove (Admin → System)

Submit listing changes to [Gen Workspace Extensions](https://github.com/geniusdynamics/gen-workspace-extensions). Admin and release checks read its public `extensions.json`. Starter entries must match the built Workspace lock before Admin offers them. The Inbuxa and GenDrive repository skeletons are not installable.

In **Library**, tick one or more plugins and choose an action:

| Action | What it does |
| --- | --- |
| Install | Adds the listed plugins at their latest release, together with what they need. |
| Update | Moves installed plugins to the newest listed release. A rename is an update. |
| Remove | Takes plugins out of the list. Apps with data ask: keep it (default) or delete it after the save succeeded. |
| Turn on / Turn off | At once, no deploy. |

A selection can mix plugins: what an action does not apply to is skipped, and the menu says why.

Before saving, a confirmation lists what will be in the list, what else is needed, what does not fit (Gen Workspace, SDK or dependency versions, address clashes) and what is skipped. The whole set is judged together, so installing a plugin together with the one it needs works. Install, update and remove are **one save and one deploy**, however many plugins are ticked.

**How a save works.** The screen starts `.github/workflows/plugin-update.yml` in the installation repository (the same `GITHUB_UPDATE_TOKEN`, `GITHUB_UPDATE_REPO`, `GITHUB_UPDATE_REF` and `MAILFLARE_UPDATE_TOKEN` as the update button). The workflow reads its inputs through `env` and validates the resulting pins against the host lock. For a changed starter pin, it downloads the locked commit and verifies its tree; for a changed third-party pin, it downloads the exact `v<version>` tag. Both must match the requested ID and version. The workflow then updates `mailflare.config.json`, keeps settings such as `entry`, and commits and pushes once to deploy. The screen shows **Deploying** until the new build is live and links to failed runs. If the file changed after the screen read it, the workflow stops before writing it.

- If the repository does not have the workflow yet, the screen asks you to update Gen Workspace first (one time).
- Self-hosted, or without the token: the screen shows the file to copy by hand.
- The admin's saved list is final. The background job only adds a plugin that this build has and uses but the file does not name; it never removes or changes an entry, and does nothing while a save is being deployed.
- The plugin list is saved after every read; when GitHub cannot be reached the last good copy is shown and marked as old.

## Upgrade and go back (Admin → System)

Once a day, and on **Check for updates**, Gen Workspace looks up public release metadata. A starter shows only the snapshot verified by the current host lock; a new upstream tag or catalog listing does not expand that selection. A third-party plugin with a repository lists its releases with **Fits** or **Does not fit**.

Published builds read one `extensions.json` from the Genius Dynamics catalog. If a starter is missing from the catalog, release checks use its locked source commit. **Show older versions** can only offer snapshots trusted by this Workspace build; it never queries former starter tags. For third-party plugins, the admin can still check the source repository's published releases. Catalog metadata describes the plugin and its declared compatibility; Workspace verifies starter identity, version and commit against its own lock.

The "update available" line uses the same sources: the latest published release of Gen Workspace, the verified snapshot for each starter, and published releases for third-party plugins.

- **Upgrade a third-party plugin**: choose a release. If it needs a newer Gen Workspace, SDK or plugin, the screen names both sides and offers to update that first, or cancel. Otherwise choosing it is one save through the same workflow as above: it writes the exact version to `mailflare.config.json`, the deploy fetches it and its new migrations run afterwards, while the plugin is on. Without `GITHUB_UPDATE_TOKEN` the screen shows the file to change by hand.
- **Go back to an older third-party release**: if the plugin applied a migration the older release does not know, the screen offers to stay, go back anyway (the newer columns stay), restore a backup made on that version, or cancel. There are no undo migrations.
- **Rollback of Gen Workspace itself**: when the running build is older than the version that last ran a plugin's install step, Admin → System shows a warning and the install step does not run again.

`.github/workflows/deploy-update.yml` keeps `mailflare.config.json` when an installation updates from upstream, so the chosen versions survive.
