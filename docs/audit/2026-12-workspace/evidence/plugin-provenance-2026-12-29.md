# GW-12 · Pinned plugin provenance · 29 December 2026

[Audit](../README.md#gw-12--pinned-plugins-conflict-with-the-mit-only-release-boundary) · [NFR-01](../../../prd/README.md#non-functional) · [Release verification](../../../specs/gen-workspace/08-quality.md#release)

**Scope:** Workspace core `0.7.2`, generated default catalog `696f6874e515ffca`; there was no installation `mailflare.config.json`. This is a separate snapshot from the earlier discovery probe. The pin source and Docker packaging files are byte-identical to public commit [`41274c2`](https://github.com/geniusdynamics/gen-workspace/blob/41274c2b204417dc7c75b8b8349cd1ef479dccf7/scripts/resolve-plugins-utils.mjs#L52-L103).

- [`DEFAULT_PLUGINS`](https://github.com/geniusdynamics/gen-workspace/blob/41274c2b204417dc7c75b8b8349cd1ef479dccf7/scripts/resolve-plugins-utils.mjs#L64-L68) names 30 downloaded releases. [`DEFAULT_CONFIG`](https://github.com/geniusdynamics/gen-workspace/blob/41274c2b204417dc7c75b8b8349cd1ef479dccf7/scripts/resolve-plugins-utils.mjs#L74-L103) selects 25; [`ALWAYS_BUILT`](https://github.com/geniusdynamics/gen-workspace/blob/41274c2b204417dc7c75b8b8349cd1ef479dccf7/scripts/resolve-plugins-utils.mjs#L207-L216) adds `storage-s3`. The generated `src/plugins/catalog.json` (`available` and `included`) confirmed 30 available and 26 selected. The other four downloads are explicitly shown below.
- For each resolved `coworkinc/plugin-<id>` `v<version>` ref, verified the GitHub tag (peeling annotated refs) and read its immutable `LICENSE` by commit. Compared complete bytes with `extensions/plugin-<id>@<version>/LICENSE`; all 30 matched. Checked each installed manifest's version, ID and license declaration: `AGPL-3.0-only` for the 29 GNU AGPL v3 texts, `MIT` for `storage-s3`. No package source or license text was copied into the audit.
- [`Dockerfile:12–32`](https://github.com/geniusdynamics/gen-workspace/blob/41274c2b204417dc7c75b8b8349cd1ef479dccf7/Dockerfile#L12-L32) downloads the starter set and defaults to `MAILFLARE_PLUGINS_PRESET=full`. [`Dockerfile:39–49`](https://github.com/geniusdynamics/gen-workspace/blob/41274c2b204417dc7c75b8b8349cd1ef479dccf7/Dockerfile#L39-L49) copies the build's `extensions/` directory into the runtime image. The `Selected` column is for the local default build; it is not the Docker `full` boundary. No Docker image or deployed installation was examined for this audit.
- The [Genius Dynamics catalog snapshot](https://github.com/geniusdynamics/gen-workspace-extensions/blob/87a206bc88cc94b334cfd234f10b6c7d2c237355/extensions.json) is a distinct MIT metadata repository: 31 listings, and 19 entries show versions older than their Workspace starter pins. Catalog and default-branch licenses, or a GitHub release title, do not prove the license in a pinned artifact.

**Outcome:** 29 of 30 downloaded pins and 25 of 26 default-selected pins have AGPL v3 license text. The sole MIT pin is `storage-s3@0.1.0`. All checked AGPL files had SHA-256 `8c119bf0349b3424a00587ab959cd656c7c490ffc70494219c0e0887f919735b`; the MIT file had SHA-256 `a4a020453899f4cea94e3113550f7b80eadf2b36ffee40dc3c0a650bc0313f45`.

| Plugin | Pin | Selected in default build | License at immutable tag commit |
| --- | --- | --- | --- |
| `app-booking` | `v1.1.0` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-app-booking/blob/b8bab30c90cf9035647677bff3a56edaf5de86b5/LICENSE) |
| `app-calendar` | `v1.1.1` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-app-calendar/blob/54b1b0b75029472989781448b7e67937230991e0/LICENSE) |
| `app-calls` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-app-calls/blob/e31a179aff436e5b7c37940b6ae98311b4be2a11/LICENSE) |
| `app-contacts` | `v1.1.0` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-app-contacts/blob/9db5a60e18c93073d52249e8bab8c796a6d70b83/LICENSE) |
| `app-drive` | `v1.1.0` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-app-drive/blob/e3ef1ba9095a62042be40e4a3a832c6f41d3baca/LICENSE) |
| `app-email` | `v1.1.1` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-app-email/blob/a9c43c82c825686184fa2112d6b653dd6abf3bf0/LICENSE) |
| `app-launcher` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-app-launcher/blob/d039a2ea84be7a1706f8995535235f57b2557b99/LICENSE) |
| `calls-cloudflare` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-calls-cloudflare/blob/9545bcea54dd79ef75e12bbfb9824c42a46dac57/LICENSE) |
| `calls-jitsi` | `v1.0.2` | No (downloaded) | [AGPL-3.0](https://github.com/coworkinc/plugin-calls-jitsi/blob/14214017e34a11a7d8231be8f0697813ca2b7d77/LICENSE) |
| `db-d1` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-db-d1/blob/6702d94f86df5a77a4b6901158bfc1c2a775c818/LICENSE) |
| `db-libsql` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-db-libsql/blob/9eead010391124d018b4fc277e295033f7c643f3/LICENSE) |
| `db-mysql` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-db-mysql/blob/724c51cfdd2912e796e8b7105ac4625e4c7a712d/LICENSE) |
| `db-neon` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-db-neon/blob/3227cbd59c3d5b02bcc962c5389dfe2a2ff3339f/LICENSE) |
| `db-pglite` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-db-pglite/blob/325bbbdf602138db40ece957eabe3ddc4c9b37a8/LICENSE) |
| `db-planetscale` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-db-planetscale/blob/e597db022e163d4e4c1bd039e52ef067842edd67/LICENSE) |
| `db-postgres` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-db-postgres/blob/9d37b2db4830a3a19178b78019fb4be4849fe00c/LICENSE) |
| `db-postgres-js` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-db-postgres-js/blob/28098883bef83fea02bb0e63b9bd19dd8e10661e/LICENSE) |
| `email-client` | `v1.1.0` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-email-client/blob/39e2d152b1f9a2056e42ddc5bc00e6b40fc50533/LICENSE) |
| `email-cloudflare` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-email-cloudflare/blob/2fe97cb258f8e3ab5c8dbdf3dec4431de52fec39/LICENSE) |
| `email-imap` | `v1.0.2` | No (downloaded) | [AGPL-3.0](https://github.com/coworkinc/plugin-email-imap/blob/db60d46e1b32596b08ea4b3a4079dc9ae5e5b294/LICENSE) |
| `email-notes` | `v1.0.0` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-email-notes/blob/6b74d50467575767469632813768de87bdf95774/LICENSE) |
| `email-resend` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-email-resend/blob/7c54c13b04c3fb4dded6c9f77abc53a70963f776/LICENSE) |
| `email-ses` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-email-ses/blob/cb1f01eea330c3f84583230873e844d2da9b15bf/LICENSE) |
| `email-smtp` | `v1.0.2` | No (downloaded) | [AGPL-3.0](https://github.com/coworkinc/plugin-email-smtp/blob/beabd44afb9d647eb3d62963187d4fc7482ba96a/LICENSE) |
| `email-spamlite` | `v0.1.0` | No (downloaded) | [AGPL-3.0](https://github.com/coworkinc/plugin-email-spamlite/blob/e2ac74816011aa10f83d97eef50af1323f22a996/LICENSE) |
| `email-spamml` | `v0.2.1` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-email-spamml/blob/73c2bc662a19f97e8f409bf869d13b95dd252789/LICENSE) |
| `email-tracking` | `v1.1.0` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-email-tracking/blob/47bad322cb8a2b1608348c45e1e94f4b240666d5/LICENSE) |
| `email-unified-inbox` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-email-unified-inbox/blob/ffde631a497f43bca283d6a06cf84a4bb9c6e629/LICENSE) |
| `storage-r2` | `v1.0.2` | Yes | [AGPL-3.0](https://github.com/coworkinc/plugin-storage-r2/blob/996481b1cd8aa2b0fa8e1e366ddc2594e36ff3f2/LICENSE) |
| `storage-s3` | `v0.1.0` | Yes | [MIT](https://github.com/coworkinc/plugin-storage-s3/blob/38c5f528d8af7326f5b31e20e39a70f7aa31a544/LICENSE) |

**Release disposition:** The exact pins above do not satisfy the project's MIT-only packaging acceptance as currently documented. DR-05 must record the approved resolution for affected release inputs, and phase acceptance must verify the actual shipped inventory. This audit does not determine legal rights, obligations or whether any previous artifact was distributed. It does not certify dependencies inside the plugins or other release components.

**Upstream 0.7.3 follow-up:** At [`a4c853c2`](https://github.com/coworkinc/mailflare/commit/a4c853c240389f9d01507cc4311b26c4dc45d2f3), Mailflare's resolver and starter pins are byte-identical to [`5ee2dfeb`](https://github.com/coworkinc/mailflare/commit/5ee2dfeb092b882a4d237f759b6cc84f17213dc1). Each of the 30 package repositories' GitHub latest release still names the exact tag in this table. Their default branches all report MIT; direct examples include [Email](https://github.com/coworkinc/plugin-app-email/blob/f2f50e159852849c9beb190097f23028f7991db3/LICENSE), [R2](https://github.com/coworkinc/plugin-storage-r2/blob/4d969910d700f9ba5675187032d1a38c7fd8e6c0/LICENSE) and [the SpamML adapter](https://github.com/coworkinc/plugin-email-spamml/blob/89cb8ec843eb13922b5ef49f9f42e86c3cef0983/LICENSE). This does not alter the tagged artifacts or close GW-12. [SpamML v0.4.0](https://github.com/coworkinc/spamml/blob/5714407978e524c8c2dd96bbe84bfed97ba5cb01/LICENSE) is a separate model repository with an MIT license and separate third-party notices; it does not replace the adapter's tag-license evidence.
