import assert from "node:assert/strict";
import { readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import ts from "typescript";
import { missingPluginDependencies } from "../scripts/fetch-plugins-utils.mjs";
import { SDK_NAMES } from "../scripts/plugin-sdk-names.mjs";
import { importViolation, validateSdkRanges } from "../scripts/resolve-plugins-utils.mjs";
import { hostAlias, hostAliases } from "./helpers/host-alias.mjs";

const root = join(import.meta.dirname, "..");
const sdk = join(root, "src/plugins/sdk");
const manifest = JSON.parse(readFileSync(join(sdk, "package.json"), "utf8"));
const surface = JSON.parse(readFileSync(join(sdk, "host-surface.json"), "utf8"));
const [canonical, legacy] = SDK_NAMES;

test("both private SDK names resolve every export to the same source in Node and TypeScript", () => {
	assert.equal(manifest.name, canonical);
	assert.equal(manifest.private, true);
	const config = ts.getParsedCommandLineOfConfigFile(join(root, "tsconfig.json"), {}, ts.sys);
	const importer = join(root, "tests/plugin-sdk-fixture.ts");
	const entries = Object.entries(manifest.exports).flatMap(([entry, target]) => entry === "./host/*"
		? surface.map((path) => [`/host/${path}`, target.replace("*", path)])
		: [[entry.slice(1), target]]);
	for (const [entry, target] of entries) {
		const expected = realpathSync(join(sdk, target));
		for (const name of SDK_NAMES) {
			const specifier = name + entry;
			assert.equal(fileURLToPath(import.meta.resolve(specifier)), expected);
			const result = ts.resolveModuleName(specifier, importer, config.options, ts.sys).resolvedModule;
			assert.equal(realpathSync(result.resolvedFileName), expected);
		}
	}
});

const fixture = (name) => `
	import { definePlugin } from "${name}";
	import { encodeAddress } from "${name}/mime";
	import { newId } from "${name}/host/lib/ids";
	export { definePlugin, encodeAddress, newId };
`;

test("esbuild shares one implementation across legacy and canonical plugins", async () => {
	const sources = [fixture(legacy), fixture(canonical)];
	for (const options of [{}, { alias: hostAliases() }, { plugins: [hostAlias] }]) {
		const { outputFiles } = await build({
			...options,
			absWorkingDir: root,
			stdin: {
				contents: `
					import * as oldSdk from "./legacy";
					import * as newSdk from "./canonical";
					export const same = Object.keys(oldSdk).every((key) => Object.hasOwn(newSdk, key) && oldSdk[key] === newSdk[key]);
				`,
				resolveDir: root,
			},
			plugins: [...(options.plugins ?? []), {
				name: "mixed-sdk-fixtures",
				setup(builder) {
					builder.onResolve({ filter: /^\.\/(legacy|canonical)$/ }, ({ path }) => ({ path, namespace: "fixture" }));
					builder.onLoad({ filter: /.*/, namespace: "fixture" }, ({ path }) => ({
						contents: sources[path === "./legacy" ? 0 : 1],
						resolveDir: root,
					}));
				},
			}],
			bundle: true,
			format: "esm",
			platform: "node",
			write: false,
		});
		const { same } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`);
		assert.equal(same, true);
	}
});

test("private linking preserves SDK version, declaration and import rules", () => {
	const app = { dependencies: [], app: true, isolated: true, coreDependencies: SDK_NAMES };
	for (const name of SDK_NAMES) {
		assert.equal(importViolation(name, app), null, "old plugins can use the implicit entry points");
		for (const entry of ["/mime", "/host/lib/ids"]) {
			assert.match(importViolation(name + entry, app), /not one of its dependencies/);
			assert.equal(importViolation(name + entry, { ...app, dependencies: [name] }), null);
		}
		assert.match(importViolation("@/lib/ids", { ...app, dependencies: [name] }), /isolated app uses the plugin SDK only/);
	}
	assert.match(importViolation("@genius/unrelated", app), /not one of its dependencies/);
	const plugins = [{ id: "legacy-fixture", sdk: "^1.4.0" }, { id: "canonical-fixture", sdk: ">=1.4.0 <2.0.0" }];
	assert.doesNotThrow(() => validateSdkRanges(plugins, manifest.version));
	assert.throws(() => validateSdkRanges([{ ...plugins[1], sdk: "^2.0.0" }], manifest.version), /canonical-fixture needs plugin SDK \^2.0.0; this build has 1.4.0/);
	const dependencies = { [legacy]: "*", [canonical]: "*", "@mailflare/plugin-app-email": "*", "@genius/unrelated": "^1.0.0" };
	assert.deepEqual(missingPluginDependencies(join(root, "tests", "no-npm-install"), dependencies), ["@genius/unrelated@^1.0.0"]);
});
