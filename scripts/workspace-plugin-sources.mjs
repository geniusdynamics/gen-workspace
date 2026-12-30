import lock from "./workspace-plugin-lock.json" with { type: "json" };

// Coworkinc is retained only for legacy config naming and explicit custom repositories.
export const PLUGIN_ORGANIZATION = "coworkinc";
export const RENAMED_PLUGINS = { tracking: "email-tracking" };
export const WORKSPACE_PLUGIN_VERSIONS = Object.freeze(Object.fromEntries(Object.entries(lock).map(([id, source]) => [id, source.version])));
const sources = new Map(Object.entries(lock).map(([id, source]) => [id, Object.freeze({ id, ...source })]));
const repositories = new Map([...sources.values()].flatMap((source) => [[source.repo, source], [source.legacyRepo, source]]));
const renamedRepositories = new Map([["coworkinc/plugin-tracking", sources.get("email-tracking")]]);
const skeletonRepositories = new Set(["geniusdynamics/gw-plugin-email-inbuxa", "geniusdynamics/gw-plugin-storage-gendrive"]);

export const workspaceSource = (id) => sources.get(id);
export const renamedWorkspaceRepository = (repository) => renamedRepositories.get(repository?.toLowerCase());
export const workspaceRepository = (repository) => repositories.get(repository?.toLowerCase()) ?? renamedWorkspaceRepository(repository);
export const isSkeletonRepository = (repository) => skeletonRepositories.has(repository.toLowerCase());
export const isWorkspaceId = (id) => sources.has(id) || Object.hasOwn(RENAMED_PLUGINS, id);
export const isPluginRepository = (value) => value === value.trim() && /^[a-z0-9][a-z0-9.-]*\/[a-z0-9][a-z0-9._-]*$/i.test(value);

export class PluginSourceError extends Error {}

/** Map only known owner/repository pairs; keep the old convention for explicit third-party sources. */
export function pluginKeyId(key, organization = PLUGIN_ORGANIZATION) {
	const slash = key.indexOf("/");
	if (slash < 0) return key;
	const known = workspaceRepository(key);
	if (known) return known.id;
	const owner = key.slice(0, slash).toLowerCase();
	return key.slice(slash + 1).replace(owner === organization.toLowerCase() ? /^plugin-/ : /^coworkinc-/, "");
}

/** The old repository field is embedded in the byte-identical imported source. */
export function matchesWorkspaceRepository(source, repository) {
	return workspaceRepository(repository) === source;
}

/** Resolve a local selection. Catalog metadata never supplies a download ref. */
export function lockedPluginPin(id, repo, version) {
	const source = workspaceSource(id);
	if (isSkeletonRepository(repo)) throw new PluginSourceError(`${repo} is a skeleton and cannot be installed`);
	if (!source) {
		if (workspaceRepository(repo) || isWorkspaceId(id)) throw new PluginSourceError(`${repo} cannot supply plugin "${id}"`);
		return { repo, version };
	}
	if (!matchesWorkspaceRepository(source, repo)) throw new PluginSourceError(`${repo} cannot supply Workspace plugin "${id}"; use ${source.repo}`);
	if (version !== source.version) throw new PluginSourceError(`Workspace has no verified snapshot of ${id} ${version}; the lock contains ${source.version}. Choose a verified exact version in mailflare.config.json.`);
	return { repo: source.repo, version: source.version, commit: source.commit, tree: source.tree };
}

/** What a public catalog entry can offer. The two repository spellings are only aliases for local config. */
export function isCatalogPluginSource(id, repository, version, sourceCommit) {
	if (!isPluginRepository(repository) || isSkeletonRepository(repository)) return false;
	const source = workspaceSource(id);
	if (source) return repository.toLowerCase() === source.repo && version === source.version && sourceCommit === source.commit;
	return !isWorkspaceId(id) && !workspaceRepository(repository) && pluginKeyId(repository) === id && sourceCommit === undefined;
}
