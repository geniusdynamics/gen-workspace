---
name: gen-workspace-publish
description: Publish or list a Gen Workspace extension. Use for GitHub plugin releases, MIT starter snapshot listings, or listing and version-update pull requests to geniusdynamics/gen-workspace-extensions.
---

# Publish a Gen Workspace extension

Submit listings to `extensions.json` in [Gen Workspace Extensions](https://github.com/geniusdynamics/gen-workspace-extensions). The catalog and build lock serve different purposes. Check the target build's [catalog source and source verification rules](../gen-workspace-create/references/publish.md#verify-the-extension-source) before saying a listing will appear in Admin.

## How to talk

- Short, plain words. Say what you will do, then wait for a yes before each public step.
- Public steps include pushing the extension, publishing a release, creating a public fork of the catalog, pushing a branch, and opening the pull request. Anyone can see them.

## Choose the release

1. **Find the plugin.** Use the current folder if its `package.json` has a `mailflare` block, else `extensions/plugin-*` in the Gen Workspace folder. If several, ask which.
2. **Check the catalog.** Read `extensions.json` from `geniusdynamics/gen-workspace-extensions` (`gh api repos/geniusdynamics/gen-workspace-extensions/contents/extensions.json --jq .content | base64 -d`). If the same ID belongs to an unrelated repository, stop and say which one uses it. Check the host lock before treating a legacy starter repository as unrelated.
3. **Select the workflow.**
   - **List a Workspace starter.** Coordinate with the host maintainer. Use a reviewed MIT snapshot and match all fields in `scripts/workspace-plugin-lock.json`, including its mapped repository and full `sourceCommit`. A snapshot does not require or imply a tag. Preserve notices and don't offer a version the target host lock does not accept.
   - **Publish an existing third-party extension.** Follow [A new version](../gen-workspace-create/references/publish.md#a-new-version) to choose the next SemVer version and publish its GitHub release. Continue with the library pull request below. If the release was already published for this same update, reuse it.
   - **Publish a third-party extension for the first time.** Follow [First release](../gen-workspace-create/references/publish.md#first-release), then open a pull request for the new entry.
   - **List an already released version.** Use the requested published release. If that version is already listed, report it and stop.

## Open the library pull request

1. **Confirm the source.** For a starter, use `package.json` and `README.md` at the locked commit and verify the full Git tree against the lock. Use the lock's canonical repository in the listing even if the manifest preserves the legacy repository. For a third-party plugin, check `mailflare.repository` and use `gh release view v<version> --repo <repository>` with the public repository. Use `package.json` and `README.md` from that tag and verify the package version matches it.
2. **Find the entry.** Read the catalog if you have not already. The same ID and repository means an update. Use the lock to check an older starter listing's repository identity. Stop if a different source owns the ID. If the same version and source are already listed or a pull request for them is open, report that and stop.
3. **Check the version.** A third-party update uses a newer version. A starter lists exactly the version and commit approved in the target host lock.
4. **Ask once:** "I will open a pull request on geniusdynamics/gen-workspace-extensions that lists <name> <version>. Anyone can see it. OK?"
5. **Make the entry** from `package.json` and the release. Nothing left out:

```json
{
	"id": "<mailflare.id>",
	"name": "<mailflare.name>",
	"kind": "<app | feature | provider | database>",
	"description": "<mailflare.description, one short sentence>",
	"author": "<mailflare.author, only if set>",
	"icon": "https://raw.githubusercontent.com/<owner>/<repo>/<default branch>/icon.png",
	"content": "<README.md text, trimmed, one JSON string>",
	"repository": "<owner>/<repo>",
	"version": "<version>",
	"publishedAt": "<release publishedAt>",
	"notes": "<release notes>",
	"mailflare": "<mailflare.mailflare range>",
	"sdk": "<mailflare.sdk range>",
	"requires": {}
}
```

   - `icon`: for an app the `app.icon` address if it starts with `https://`, else `icon.png` in the repository if it exists, else `null`.
   - `requires`: copy it; a list of ids becomes an object with `"*"` for each.
   - Add `oldNames` only if the plugin was renamed, and the app address claims (`app`) only for an app, copied as the other app entries show.
   - For a starter, include `sourceCommit` from the lock. Follow the catalog's snapshot entry format for dates and notes; do not invent release metadata.
   - For a third-party release, take `publishedAt` and `notes` from `gh release view v<version> --repo <repository> --json publishedAt,body`.
6. **Open the pull request.**
   - Use a clone of `geniusdynamics/gen-workspace-extensions` in a temporary folder outside the plugin folder. If the contributor cannot push a branch to the catalog, use `gh repo fork geniusdynamics/gen-workspace-extensions --clone` after approval. Branch from the catalog's `main` as `add-<id>` or `update-<id>-<version>`.
   - Put the entry in the `plugins` array, ordered by `id`, tabs for indentation, same layout as the other entries. Do not touch any other entry.
   - Commit the listing, push the branch to the catalog or contributor's fork, then open a pull request against `geniusdynamics/gen-workspace-extensions:main`. Describe what it does, where its release lives, and what it needs (keys, settings, data that leaves Gen Workspace).
7. **Report** the verified release or snapshot link and the pull request link. A merge updates the public catalog; tell the operator which host versions can use the entry and link the [supported install workflow](../gen-workspace-deploy/SKILL.md#install-a-plugin).

## Rules

- Edit only the entry for the extension the person asked you to publish or list.
- Never put keys, addresses or personal data in the entry; look in the README text and release notes first.
- The manifest must match the requested ID and version, and its source must match the starter lock or the verified third-party tag.
