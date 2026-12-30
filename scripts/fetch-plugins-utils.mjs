import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, renameSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { downloadFolder, pluginFolders, verifyWorkspaceDownload } from "./plugin-dirs.mjs";
import { SDK_NAMES } from "./plugin-sdk-names.mjs";
import { parsePinnedPlugins } from "./resolve-plugins-utils.mjs";
import { workspaceSource } from "./workspace-plugin-sources.mjs";

/** Where a pinned plugin's repository is cloned from. `owner/name` is GitHub; a local path or URL is for tests and mirrors. */
export const repositoryUrl = (repo, base = process.env.MAILFLARE_PLUGIN_REPOSITORY_BASE) => `${(base || "https://github.com").replace(/\/$/, "")}/${repo}.git`;

/** Private SDK names and legacy linked plugin packages never come from npm. */
export function missingPluginDependencies(root, dependencies = {}) {
	return Object.entries(dependencies)
		.filter(([name]) => !SDK_NAMES.includes(name) && !name.startsWith("@mailflare/") && !existsSync(join(root, "node_modules", name)))
		.map(([name, range]) => `${name}@${range}`);
}

/**
 * Selects the locked Workspace trees and exact release tags of other plugins.
 * The active link is switched only after the corresponding download is verified.
 */
export function fetchPinnedPlugins({ root, pins, clone = defaultClone, base }) {
	const extensionsDir = join(root, "extensions");
	const changed = { added: [], updated: [] };
	if (isLink(extensionsDir)) throw new Error("extensions/ must be a local directory");
	const resolvedPins = parsePinnedPlugins(pins);
	mkdirSync(extensionsDir, { recursive: true });
	for (const [id, pin] of Object.entries(resolvedPins)) {
		if (pin.commit) {
			const action = fetchWorkspacePlugin(extensionsDir, id, pin, clone, base);
			if (action) changed[action].push(id);
			continue;
		}
		const active = join(extensionsDir, `plugin-${id}`);
		if (isCheckout(active)) continue;
		const previous = isLink(active) ? readlinkSync(active) : null;
		if (previous && (basename(previous) !== previous || !previous.startsWith(`plugin-${id}@`))) {
			throw new Error(`${active} is an unmanaged link; preserve it before installing ${id}`);
		}
		const before = readManifest(active);
		adoptPlainFolder(extensionsDir, id, active, before, pin);
		const unqualified = downloadFolder(id, pin.version);
		let folder = unqualified;
		let target = join(extensionsDir, folder);
		if (lstatSync(target, { throwIfNoEntry: false }) && !matchesTaggedDownload(target, id, pin)) {
			folder = `${unqualified}+${pin.repo.replace("/", "~")}`;
			target = join(extensionsDir, folder);
		}
		const matches = matchesTaggedDownload(target, id, pin);
		if (!matches) {
			if (lstatSync(target, { throwIfNoEntry: false })) throw new Error(`${target} is an unverified cache; preserve it before retrying`);
			// The `@` keeps an interrupted download out of the build; it is renamed only when complete.
			const staging = mkdtempSync(join(extensionsDir, ".download@"));
			const release = join(staging, "release");
			try {
				clone(repositoryUrl(pin.repo, base), `v${pin.version}`, release);
				const manifest = readManifest(release);
				if (!manifest) throw new Error(`${pin.repo} v${pin.version} has no package.json at its root`);
				rmSync(join(release, ".git"), { recursive: true, force: true });
				if (manifest.mailflare?.id !== id) throw new Error(`${pin.repo} v${pin.version} is plugin "${manifest.mailflare?.id}", not "${id}"`);
				if (manifest.version !== pin.version) throw new Error(`${pin.repo} tag v${pin.version} holds version ${manifest.version}`);
				rewriteTestPaths(join(release, "tests"));
				writeFileSync(join(release, ".workspace-tag-source"), pin.repo, { flag: "wx" });
				try {
					renameSync(release, target);
				} catch (error) {
					if (!["EEXIST", "ENOTEMPTY"].includes(error.code) || !matchesTaggedDownload(target, id, pin)) throw error;
				}
			} finally {
				rmSync(staging, { recursive: true, force: true });
			}
		}
		pointLink(active, folder);
		if (!before) changed.added.push(id);
		else if (!matches || before.version !== pin.version || (previous && previous !== folder)) changed.updated.push(id);
	}
	return changed;
}

const isLink = (path) => !!lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink();
const isCheckout = (path) => !isLink(path) && existsSync(join(path, ".git"));

function matchesTaggedDownload(directory, id, pin) {
	if (!lstatSync(directory, { throwIfNoEntry: false })?.isDirectory() || isCheckout(directory)) return false;
	const source = join(directory, ".workspace-tag-source");
	if (!lstatSync(source, { throwIfNoEntry: false })?.isFile() || readFileSync(source, "utf8") !== pin.repo) return false;
	const manifest = readManifest(directory);
	return manifest?.mailflare?.id === id && manifest.version === pin.version;
}

function fetchWorkspacePlugin(extensionsDir, id, pin, clone, base) {
	const name = `plugin-${id}`;
	const active = join(extensionsDir, name);
	const existing = lstatSync(active, { throwIfNoEntry: false });
	const previous = existing?.isSymbolicLink() ? readlinkSync(active) : null;
	if (existing && (!previous || !previous.startsWith(`${name}@`) || basename(previous) !== previous)) {
		throw new Error(`${active} is a local folder or an unmanaged link; move it to a safe location before installing the verified Workspace plugin`);
	}
	const folder = downloadFolder(id, pin.version, pin.commit);
	const target = join(extensionsDir, folder);
	if (lstatSync(target, { throwIfNoEntry: false })) {
		verifyWorkspaceDownload(target, id, pin);
	} else {
		const staging = mkdtempSync(join(extensionsDir, ".download@"));
		const release = join(staging, "snapshot");
		try {
			clone(repositoryUrl(pin.repo, base), pin.commit, release);
			const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: release, encoding: "utf8" }).trim();
			if (head !== pin.commit) throw new Error(`${pin.repo}: expected commit ${pin.commit}, received ${head}`);
			rmSync(join(release, ".git"), { recursive: true, force: true });
			verifyWorkspaceDownload(release, id, pin);
			try {
				renameSync(release, target);
			} catch (error) {
				if (!["EEXIST", "ENOTEMPTY"].includes(error.code)) throw error;
				verifyWorkspaceDownload(target, id, pin);
			}
		} finally {
			rmSync(staging, { recursive: true, force: true });
		}
	}
	if (previous === folder) return null;
	const staging = mkdtempSync(join(extensionsDir, ".link@"));
	try {
		// The staged link has the same relative target once renamed into extensions/.
		const link = join(staging, name);
		symlinkSync(folder, link, "dir");
		renameSync(link, active);
	} finally {
		rmSync(staging, { recursive: true, force: true });
	}
	return existing ? "updated" : "added";
}

/** Tests of releases made before the rename name their own files as packages/plugin-<id>. */
function rewriteTestPaths(tests) {
	if (!existsSync(tests)) return;
	for (const entry of readdirSync(tests, { withFileTypes: true })) {
		const path = join(tests, entry.name);
		if (entry.isDirectory()) rewriteTestPaths(path);
		else if (entry.isFile() && /\.(mjs|ts|tsx|js)$/.test(entry.name)) {
			const text = readFileSync(path, "utf8");
			const next = text.replaceAll("packages/plugin-", "extensions/plugin-");
			if (next !== text) writeFileSync(path, next);
		}
	}
}

function readManifest(directory) {
	const file = join(directory, "package.json");
	return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
}

/** Restore a known tagged cache that was materialized at the test path. Other local folders stay put. */
function adoptPlainFolder(extensionsDir, id, active, manifest, pin) {
	if (isLink(active) || !existsSync(active)) return;
	const version = manifest?.version;
	if (typeof version !== "string" || !/^\d+\.\d+\.\d+(?:-[\w.]+)?$/.test(version) || !matchesTaggedDownload(active, id, { ...pin, version })) {
		throw new Error(`${active} is a local folder; preserve it before installing ${id}`);
	}
	const folder = downloadFolder(id, version);
	const target = join(extensionsDir, folder);
	if (lstatSync(target, { throwIfNoEntry: false })) throw new Error(`${active} is a local folder; preserve it before installing ${id}`);
	renameSync(active, target);
	pointLink(active, folder);
}

function pointLink(link, folder) {
	if (isLink(link)) {
		if (basename(readlinkSync(link)) === folder) return;
		unlinkSync(link);
	}
	// Relative, so the link survives a copy of the whole folder (the Docker image).
	symlinkSync(folder, link, "junction");
}

/**
 * Links every plugin in use into `node_modules` under its package name, under `node_modules/@mailflare`.
 * Plugins are not npm workspaces (the lock file would list them), so without this they could not be imported.
 */
export function linkPlugins(root) {
	const folders = pluginFolders(root);
	const names = new Set();
	for (const { manifest } of folders) {
		if (!/^(?:@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/.test(manifest.name)) throw new Error(`Invalid plugin package name "${manifest.name}"`);
		if (names.has(manifest.name)) throw new Error(`Multiple plugins use npm package "${manifest.name}"`);
		names.add(manifest.name);
	}
	for (const { directory, manifest } of folders) {
		const link = join(root, "node_modules", ...manifest.name.split("/"));
		if (existsSync(link)) {
			if (workspaceSource(manifest.mailflare?.id) && (!isLink(link) || resolve(dirname(link), readlinkSync(link)) !== resolve(directory))) {
				throw new Error(`${link} does not point to ${directory}; preserve the existing entry before linking the Workspace plugin`);
			}
			continue;
		}
		// A link left pointing at a removed folder.
		if (lstatSync(link, { throwIfNoEntry: false })) rmSync(link, { force: true });
		mkdirSync(dirname(link), { recursive: true });
		symlinkSync(directory, link, "junction");
	}
}

function defaultClone(url, ref, destination) {
	if (ref.startsWith("v")) {
		execFileSync("git", ["clone", "--quiet", "--depth", "1", "--branch", ref, url, destination], { stdio: ["ignore", "inherit", "inherit"] });
		return;
	}
	mkdirSync(destination);
	const git = (...args) => execFileSync("git", ["-c", "core.autocrlf=false", "-c", "core.hooksPath=/dev/null", ...args], { cwd: destination, stdio: ["ignore", "inherit", "inherit"] });
	git("init", "--quiet");
	git("fetch", "--quiet", "--depth", "1", "--no-tags", url, ref);
	git("checkout", "--quiet", "--detach", "FETCH_HEAD");
}
