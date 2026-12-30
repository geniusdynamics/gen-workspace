import { createHash } from "node:crypto";
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync } from "node:fs";
import { join } from "node:path";
import { isWorkspaceId, workspaceSource } from "./workspace-plugin-sources.mjs";

/** The folder of a downloaded release: `plugin-<id>@<version>`. */
export const downloadFolder = (id, version, commit) => `plugin-${id}@${version}${commit ? `+${commit}` : ""}`;

/** Compute a Git tree ID from plain files, including executable modes. The locked trees contain no symlinks or submodules. */
export function workspaceTree(directory) {
	const hash = (type, data) => createHash("sha1").update(`${type} ${data.length}\0`).update(data).digest();
	const tree = (path) => {
		const entries = readdirSync(path, { withFileTypes: true }).map((entry) => ({
			entry, sortKey: Buffer.from(entry.name + (entry.isDirectory() ? "/" : "")),
		})).sort((a, b) => Buffer.compare(a.sortKey, b.sortKey));
		return hash("tree", Buffer.concat(entries.map(({ entry }) => {
			const child = join(path, entry.name);
			const stat = lstatSync(child);
			if (!stat.isFile() && !stat.isDirectory()) throw new Error(`${child} is not a plain file or directory`);
			const mode = stat.isDirectory() ? "40000" : stat.mode & 0o100 ? "100755" : "100644";
			const object = stat.isDirectory() ? tree(child) : hash("blob", readFileSync(child));
			return Buffer.concat([Buffer.from(`${mode} ${entry.name}\0`), object]);
		})));
	};
	if (!lstatSync(directory, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`${directory} is not a plain directory`);
	return tree(directory).toString("hex");
}

export function verifyWorkspaceDownload(directory, id, pin) {
	if (workspaceTree(directory) !== pin.tree) throw new Error(`${directory} does not match the verified tree for ${id} at ${pin.commit}; preserve any edits and move it out of extensions before retrying`);
	const manifest = JSON.parse(readFileSync(join(directory, "package.json"), "utf8"));
	if (manifest.mailflare?.id !== id || manifest.version !== pin.version || manifest.license !== "MIT" || !existsSync(join(directory, "LICENSE"))) {
		throw new Error(`${id}: expected the MIT package at exact version ${pin.version}`);
	}
}

/**
 * The plugin folders of `extensions/` that can be built. `extensions/plugin-<id>` is either your own development folder
 * or a link to the downloaded release in use, so the versioned folders (any name with `@`) are left out: several
 * versions may lie side by side. `checkout` is true for a Git checkout, which is a development folder.
 */
export function pluginFolders(root, { includeWorkspace = true } = {}) {
	const parent = join(root, "extensions");
	if (lstatSync(parent, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error("extensions/ must be a local directory");
	return (existsSync(parent) ? readdirSync(parent).sort() : []).filter((name) => !name.includes("@")).flatMap((name) => {
		const directory = join(parent, name);
		const source = workspaceSource(name.startsWith("plugin-") ? name.slice(7) : "");
		if (source) {
			if (!includeWorkspace) return [];
			const folder = downloadFolder(source.id, source.version, source.commit);
			if (!lstatSync(directory).isSymbolicLink() || readlinkSync(directory) !== folder) {
				throw new Error(`extensions/${name} is not the locked Workspace plugin; preserve local changes and run node scripts/fetch-plugins.mjs`);
			}
			verifyWorkspaceDownload(join(parent, folder), source.id, source);
		}
		const manifest = join(directory, "package.json");
		if (!existsSync(manifest)) return [];
		const pkg = JSON.parse(readFileSync(manifest, "utf8"));
		if (!source && isWorkspaceId(pkg.mailflare?.id)) throw new Error(`extensions/${name} cannot claim Workspace plugin id "${pkg.mailflare.id}"`);
		return [{ name, directory, manifest: pkg, checkout: !lstatSync(directory).isSymbolicLink() && existsSync(join(directory, ".git")) }];
	});
}

/** The folder of every plugin in `extensions/`, by plugin id. */
export function pluginDirectories(root) {
	return new Map(pluginFolders(root).filter(({ manifest }) => manifest.mailflare?.id).map(({ manifest, directory }) => [manifest.mailflare.id, directory]));
}
