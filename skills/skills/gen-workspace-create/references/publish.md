# Publish and install

A source build of Gen Workspace fetches plugin sources from GitHub. Verify which sources and versions the target host accepts before offering an install.

Ask before each public step, in plain words. For example: "To use this on your live Gen Workspace, I need to put it in a public GitHub repository under your account. Anyone can see its code. OK?"

Before publishing, look for keys, addresses and personal data in the files and in the git history.

## Verify the extension source

- For shipped starters, read `scripts/workspace-plugin-lock.json` in the exact target [Gen Workspace](https://github.com/geniusdynamics/gen-workspace) checkout. The MIT starter lock records each original ID, mapped repository, exact version, commit and Git tree. For example, `app-email` maps to [`geniusdynamics/gw-plugin-app-mail`](https://github.com/geniusdynamics/gw-plugin-app-mail) and `email-spamml` to [`geniusdynamics/gw-spamml`](https://github.com/geniusdynamics/gw-spamml). Do not derive a repository from the ID. Verify applicable licenses and preserve all notices; the catalog's own MIT license does not cover the entries.
- [Gen Workspace Extensions](https://github.com/geniusdynamics/gen-workspace-extensions) is the Genius Dynamics listing catalog, not the build lock. The starter listing uses the lock's repository, exact package version and full `sourceCommit`. Merging a catalog listing does not change an existing build or create a GitHub release. Inbuxa and GenDrive connector skeletons are not installable.
- Check the target host's actual catalog source. Older public builds can still read `coworkinc/extensions`; a Genius Dynamics listing appears only on builds configured in code to read that catalog and compatible with its entry.
- For a third-party plugin, check the exact `v<version>` tag and its `mailflare.id`, package version, host and SDK ranges, and review the contents and licenses of that tagged tree. Use the real `owner/repository`. The resolver still strips `coworkinc-` for conventional third-party repositories such as `<owner>/coworkinc-email-example`; it does not strip `gw-plugin-` for arbitrary repositories. Verify the target host resolves the chosen repository to the manifest ID.

## First release

1. For a new third-party project, choose a repository on the person's own GitHub account that the target host resolves to the manifest ID. Set `mailflare.repository` to that exact `owner/repository`. For a starter, follow the lock process in `docs/releasing-a-plugin.md` instead.
2. Check that `README.md`, the screenshots it uses, and `tests/` are in the folder (see [finish.md](finish.md)). Use the same three-part version in `package.json` and `src/index.ts`, such as `1.0.0`.
3. Commit, push, tag that commit `v<version>`, and publish a release for the tag. Administrators see the release notes, so say what the plugin does.

```bash
gh repo create "$EXTENSION_REPOSITORY" --public --source . --push
```

```bash
git tag v1.0.0 && git push origin v1.0.0
```

```bash
gh release create v1.0.0 --title "1.0.0" --notes "What it does, in one or two sentences."
```

Set `EXTENSION_REPOSITORY` to the verified `owner/repository` before running the example. The tag and `package.json` version must match; the manifest ID must match what the host resolves from the repository.

## Tell them how to install it

Follow the [deploy skill's install workflow](../../gen-workspace-deploy/SKILL.md#install-a-plugin). Give the actual repository, ID and verified version, the host versions supported, any settings the extension needs and what to check in Admin → System. For an app, also use the two paths in [finish.md](finish.md#app-installation). If that release is not available through supported install actions, say so. Never give instructions to edit the installation's `mailflare.config.json` or its Git index flags.

## A new version

1. Read the latest published version and review the changes since its tag. Choose the next version using Semantic Versioning. Use a major bump for a breaking change, a minor bump for a backward-compatible feature, or a patch bump for a backward-compatible fix. Use the highest bump that applies.
2. Set the same version in `package.json`, `src/index.ts` and any other tracked release version fields. Commit the release changes, push, and publish a GitHub release tagged `v<new version>` at that commit. Follow the repository's release workflow and keep the notes short. Check the tag and release before creating them so a retry can reuse a release already published for the same work.
3. Open the [catalog pull request](../../gen-workspace-publish/SKILL.md#open-the-library-pull-request) in [`geniusdynamics/gen-workspace-extensions`](https://github.com/geniusdynamics/gen-workspace-extensions) for the new version. Report both the GitHub release and the pull request.
