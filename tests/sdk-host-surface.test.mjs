import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pluginDirectories } from "../scripts/plugin-dirs.mjs";
import { SDK_HOST_IMPORT } from "../scripts/plugin-sdk-names.mjs";
import test from "node:test";

const root = join(import.meta.dirname, "..");
const surface = JSON.parse(readFileSync(join(root, "src/plugins/sdk/host-surface.json"), "utf8"));
const apps = [...pluginDirectories(root)].filter(([id]) => id.startsWith("app-")).map(([, directory]) => directory);
const walk = (dir) => readdirSync(dir).flatMap((name) => { const path = join(dir, name); return statSync(path).isDirectory() ? walk(path) : /\.(ts|tsx)$/.test(name) ? [path] : []; });

test("every app is isolated and imports no core code directly", () => {
	for (const app of apps) {
		const manifest = JSON.parse(readFileSync(join(app, "package.json"), "utf8")).mailflare;
		assert.equal(manifest.isolated, true, `${app} is not marked isolated`);
		for (const file of walk(join(app, "src"))) assert.doesNotMatch(readFileSync(file, "utf8"), /(?:from\s+|import\(\s*|import\s+)["']@\//, `${file} imports core directly`);
	}
});

test("every module apps use is on the host surface, and every listed module has its facade", () => {
	const listed = new Set(surface);
	for (const app of apps) for (const file of walk(join(app, "src"))) for (const [, path] of readFileSync(file, "utf8").matchAll(SDK_HOST_IMPORT)) assert.ok(listed.has(path), `${path} (used by ${file}) is not in host-surface.json`);
	for (const path of surface) assert.ok(existsSync(join(root, "src/plugins/sdk/host", `${path}.ts`)), `facade for ${path} is missing; run node scripts/generate-sdk-host.mjs`);
});

test("host adoption emits the canonical name and rebuild still recognizes both names", (t) => {
	const fixture = mkdtempSync(join(tmpdir(), "workspace-sdk-adoption-"));
	t.after(() => rmSync(fixture, { recursive: true, force: true }));
	const scripts = join(fixture, "scripts");
	const app = join(fixture, "extensions/plugin-app-sdk-fixture");
	const sdk = join(fixture, "src/plugins/sdk");
	for (const path of [scripts, join(app, "src"), sdk]) mkdirSync(path, { recursive: true });
	for (const name of ["generate-sdk-host.mjs", "plugin-dirs.mjs", "plugin-sdk-names.mjs", "workspace-plugin-sources.mjs", "workspace-plugin-lock.json"]) {
		copyFileSync(join(root, "scripts", name), join(scripts, name));
	}
	writeFileSync(join(app, "package.json"), JSON.stringify({ mailflare: { id: "app-sdk-fixture" } }));
	writeFileSync(join(fixture, "src/adopted.ts"), "export default 1;\n");
	writeFileSync(join(fixture, "src/legacy.ts"), "export default 2;\n");
	const importer = join(app, "src/index.ts");
	const legacyImport = 'import legacy from "@mailflare/plugin-sdk/host/legacy";';
	writeFileSync(importer, `import adopted from "@/adopted";\n${legacyImport}\n`);
	const generate = (mode) => execFileSync(process.execPath, [join(scripts, "generate-sdk-host.mjs"), mode]);
	generate("--adopt");
	assert.equal(readFileSync(importer, "utf8"), `import adopted from "@genius/workspace-plugin-sdk/host/adopted";\n${legacyImport}\n`);
	generate("--rebuild");
	assert.deepEqual(JSON.parse(readFileSync(join(sdk, "host-surface.json"), "utf8")), ["adopted", "legacy"]);
	for (const path of ["adopted", "legacy"]) assert.ok(existsSync(join(sdk, "host", `${path}.ts`)));
});
