export type WorkspacePluginSource = { id: string; repo: string; legacyRepo: string; version: string; commit: string; tree: string };
export const PLUGIN_ORGANIZATION: string;
export const RENAMED_PLUGINS: Record<string, string>;
export const WORKSPACE_PLUGIN_VERSIONS: Readonly<Record<string, string>>;
export const workspaceSource: (id: string) => WorkspacePluginSource | undefined;
export const workspaceRepository: (repository?: string | null) => WorkspacePluginSource | undefined;
export const renamedWorkspaceRepository: (repository?: string | null) => WorkspacePluginSource | undefined;
export const isWorkspaceId: (id: string) => boolean;
export const isSkeletonRepository: (repository: string) => boolean;
export const isPluginRepository: (value: string) => boolean;
export class PluginSourceError extends Error {}
export function pluginKeyId(key: string, organization?: string): string;
export function matchesWorkspaceRepository(source: WorkspacePluginSource, repository?: string | null): boolean;
export function lockedPluginPin(id: string, repo: string, version: string): { repo: string; version: string; commit?: string; tree?: string };
export function isCatalogPluginSource(id: string, repository: string, version: string, sourceCommit?: unknown): boolean;
