import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SDK_HOST_PREFIXES, SDK_HOST_SPECIFIER, sdkHostPath } from "../../scripts/plugin-sdk-names.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/**
 * An app reaches system code through either SDK name's `host/<path>`, which is `@/<path>`. Tests that bundle app code and
 * stub or alias `@/…` use this: `alias: hostAliases(root)` for plain builds, `hostAlias` first in `plugins` when other
 * plugins match `@/…` specifiers (the specifier is resolved again as `@/<path>` so those stubs still apply).
 */
export const hostAliases = () => Object.fromEntries(SDK_HOST_PREFIXES.map((prefix) => [prefix.slice(0, -1), join(root, "src")]));
export const hostAlias = {
	name: "mailflare-host-alias",
	setup(build) {
		// Plugin fixtures stub imports by their active extensions/plugin-<id> path.
		build.initialOptions.preserveSymlinks = true;
		build.onResolve({ filter: SDK_HOST_SPECIFIER }, (args) => build.resolve(`@/${sdkHostPath(args.path)}`, { kind: args.kind, resolveDir: args.resolveDir, importer: args.importer }));
	},
};
