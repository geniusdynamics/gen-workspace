---
name: gen-workspace-deploy
description: Deploy or update geniusdynamics/gen-workspace on Cloudflare, Docker or Vercel. Use to put Gen Workspace online, upgrade a running deployment, or install a verified extension.
---

# Deploy Gen Workspace and install plugins

The person wants their own Gen Workspace online, or a plugin added to it. You do the work; they make the choices and enter the secrets.

Read the docs for the version you're deploying, from the Gen Workspace folder or the [repository](https://github.com/geniusdynamics/gen-workspace). Never edit an installation's `mailflare.config.json` or its Git index flags.

## How to talk

- Plain words. Say what will happen and what it costs, not how it works inside.
- Name the real things: the host, the accounts, the tokens and what each can do.

## Secrets

- Ask for tokens and passwords with a secret input only.
- Never print them, commit them, put them in a file Git tracks, or type them in a command.
- Give each token the fewest permissions. Say what each permission is for.
- The person makes the first admin password themselves, in the browser.

## Deploy

1. **Ask where.** Only if they have not said. Cloudflare is the simplest. Docker runs on their own server. Vercel needs more services.
2. **Read the guide:** `README.md` ("Deploy with an AI agent"), then one of `docs/deploy-cloudflare.md`, `docs/deploy-docker.md`, `docs/deploy-vercel.md`. `docs/deployment.md` covers storage and updates.
3. **Say the plan, then wait for a yes.** What gets created, what they must provide (domain, accounts, tokens), what it may cost, and that it goes live.
4. **Do it** as the guide says. Keep the names the guide says to keep. Do not run database migrations by hand: the `/setup` page does it.
5. **Hand over.** Give the address and what is left. They open `/setup` and make the admin account. Use `gen-workspace-manage` for help with domains and the rest of setup.

If a step fails, read the guide's troubleshooting section and `docs/troubleshooting.md`. Say what failed in plain words.

## Update

Follow "Updating Gen Workspace" in `docs/deployment.md` (Cloudflare, Vercel) or "Update" in `docs/deploy-docker.md`. Back up first. Ask before updating a live site.

## Install a plugin

1. **Check the target build.** Use its [extension source and catalog guidance](../gen-workspace-create/references/publish.md#verify-the-extension-source). The catalog a running installation reads can differ from the Genius Dynamics catalog.
2. **Check the extension.** For a starter, verify the repository, version, commit and tree in the target host's lock. For a third-party extension, verify the release and manifest, including its capabilities, requirements and compatibility with the host and SDK. Explain what the code can access before installing it.
3. **Use the supported install action.** When the verified version is available in Admin → System → Library, use **Actions → Install**, or the documented `manage_plugins` action of `gen-workspace-manage` if supported by the target installation. Get approval for the deployment and check that the build went live. A prebuilt image can only run plugins packaged in it; installing a missing plugin requires a supported source build.

If the release is unavailable through the target installation's supported actions, report the repository, ID, version and blocker. Never edit the installation's `mailflare.config.json` or its Git index flags.
