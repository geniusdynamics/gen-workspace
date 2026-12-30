export const WORKSPACE_SDK_NAME = "@genius/workspace-plugin-sdk";
export const SDK_NAMES = [WORKSPACE_SDK_NAME, "@mailflare/plugin-sdk"];

export const SDK_HOST_PREFIXES = SDK_NAMES.map((name) => `${name}/host/`);
export const SDK_HOST_SPECIFIER = new RegExp(`^(${SDK_HOST_PREFIXES.join("|")})(.+)$`);
export const SDK_HOST_IMPORT = new RegExp(`["'](?:${SDK_HOST_PREFIXES.join("|")})([^"']+)["']`, "g");

/** The core path behind a host facade, or undefined for other imports. */
export function sdkHostPath(specifier) {
	return SDK_HOST_SPECIFIER.exec(specifier)?.[2];
}
