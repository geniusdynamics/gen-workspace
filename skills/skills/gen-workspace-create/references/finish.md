# Test, verify, screenshot, README

Run all of this from the Gen Workspace folder. Finish the tests and try the plugin, then document it. Include screenshots when the plugin has a user-facing interface.

## 1. Tests

Tests are `node:test` files in the package's `tests/`. Put logic you want to test in plain files next to `index.ts` (for example `src/rules.ts`) so a test can import it without the rest of Gen Workspace.

Test what can go wrong, not the wiring:

- the plugin is declared with the right id, version and capabilities
- each rule or calculation, including odd inputs
- each hook and route, with a fake `ctx` (storage, settings, `http`, `queue` as plain objects that record calls)
- the case that matters most when the service is down or the input is wrong

```js
import assert from "node:assert/strict";
import test from "node:test";
import { bundle } from "../../../tests/helpers/plugin-bundle.mjs";

const { plugin } = await bundle("email-example", `
	export { default as plugin } from "./extensions/plugin-email-example/src/index.ts";
`);

test("is declared", () => {
	assert.equal(plugin.id, "email-example");
	assert.deepEqual(plugin.capabilities, ["storage"]);
});

test("a hook skips spam", async () => {
	const queued = [];
	const ctx = {
		messages: { get: async () => ({ id: "m1", status: "spam", from: "a@b.c", subject: "Hi" }) },
		queue: { enqueue: async (job, payload) => queued.push([job, payload]) },
	};
	await plugin.hooks["message:afterReceive"].handler({ messageId: "m1", mailboxId: "b1" }, ctx);
	assert.deepEqual(queued, []);
});
```

- `bundle(name, source)` compiles the TypeScript for the test. Real examples: `extensions/plugin-calls-jitsi/tests/`, `extensions/plugin-email-smtp/tests/`.
- Tests must not need a database or the network.
- For a video provider, test `ensureRoom` with a fake `host.fetch`: the same `requestId` gives the same room, and a refused request throws.

## 2. Verify

In order; fix each before the next:

```bash
npm run db:bundle
```

```bash
npx tsc --noEmit
```

```bash
npm run lint
```

```bash
node --test extensions/plugin-<id>/tests/*.test.mjs
```

- `db:bundle` applies the build rules. Your id must appear under "Plugins in this build". Report errors in files you did not touch; do not fix them.
- Then `npm run dev` on a development host that already selects the plugin (restart after changing the plugin's `package.json`). Try the screen, button or message flow using test data. If the host does not select the plugin, report the blocker instead of changing the installation's config.
- Say which part you could not try (a key you do not have, a service you cannot reach).

## 3. Screenshots

Capture the UI in the running app. For an app, capture every distinct screen. For example, capture both the Sheets home and the sheet editor.

- Use a browser or screenshot tool if you have one. If you have none, ask the person to take it and save it.
- Show the part of the interface the plugin adds or changes, such as a settings page, composer button or message panel.
- Use made-up data only. No real mail, addresses, names, keys or tokens in the picture.
- Save a single image as `screenshot.png` in the package folder. For a gallery, use descriptive filenames under `screenshots/`. Keep images at most about 1200 px wide.
- Never invent or edit a picture to look like it works. If you cannot take one, say so.

## 4. README

`README.md` in the package folder. Use short sentences and plain words. Keep it focused on what the extension does and how to use it. Include these in order.

1. **Name** as the title
2. **Version badge**
3. **Description** in one or two sentences
4. **Screenshots** for UI, directly below the description
5. **How to install it**, with the settings it needs

For apps, put screenshots in rows of up to four images. When there are more than two screenshots, put the main screen first as a standalone, full-width Markdown image. Arrange the rest in rows below it. Add more rows until every screenshot is included. Use relative image paths and descriptive alt text. On GitHub, separate rows into HTML paragraphs and size the images to fit each row, for example four `<img>` elements at `width="24%"`.

### App installation

Under **Install**, give both paths in this order.

1. **Install on a fresh deployment.** Give the compatible Gen Workspace and SDK versions, exact app and dependency versions, needed connectors (including a mail sender), setup checks and the app URL. If a dedicated build is required, describe what it must include and report any unsupported step.
2. **Add to an existing Gen Workspace installation.** Identify the verified release and use the [supported Admin install action](publish.md#tell-them-how-to-install-it). Preserve the existing apps and landing page. Never give instructions to edit the installation's config.

### Feature plugin template

Fill in the exact GitHub repository, extension ID and verified release version. Check the repository against the [source rules](publish.md#verify-the-extension-source); do not infer it from the ID.

````markdown
# Example alerts

[![Version](https://img.shields.io/github/v/release/<owner>/<repository>)](https://github.com/<owner>/<repository>/releases)

Posts the sender and subject of each new message to your chat channel. A plugin for [Gen Workspace](https://github.com/geniusdynamics/gen-workspace).

## Install

1. Verify `<id>` and `<version>` from `<owner>/<repository>` against your Gen Workspace and SDK versions.
2. In Admin → System → Library, use **Actions → Install** if that exact release is available. Check that deployment completed.
3. Set what it needs (table below), then check Admin → System for anything missing. If your build cannot offer the release, check with the operator.

| Setting | What it is |
| --- | --- |
| `COWORKINC_EXAMPLE_WEBHOOK_URL` | Where alerts go. Find it in your chat tool under Integrations |
````

Add what it does not do, if people might expect it. Keep it short.

## 5. Done

Before publishing, the package folder holds `package.json`, `src/`, `tests/`, `README.md`, `LICENSE`, `.gitignore`, and any screenshots the README uses. Then follow [publish.md](publish.md). The badge follows the GitHub release.
