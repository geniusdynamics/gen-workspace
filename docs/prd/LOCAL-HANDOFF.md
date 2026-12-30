# Gen Workspace planning handoff

**30 December 2026 · Developer review checkpoint.** This review publishes the PRD, specifications, pilot proposal and evidence alongside the Workspace rebrand. The [starter and SDK evidence](../audit/2026-12-workspace/evidence/workspace-pins-2026-12-30.md) supersedes earlier packaging assumptions. The [scorecard](SCORECARD.md) has 0 verified delivery tasks. Publication is for review; it does not authorize implementation, sandbox access or release. Preserve the [original planning record](workflow-log/000-planning-2026-12-29.md) and its dated results.

## 0. Resume here

**Genius ID is planned, not deployed.** [Inbuxa first](INBUXA-PILOT.md) proposes offline JMAP fixtures, followed only with explicit sandbox approval by one read-only connection using Inbuxa OAuth code + PKCE. Verify server support, audience, subject, account and current local session binding. Otherwise remain offline. No probe, implementation, send or release is authorized. Review UI packaging and controlled send separately. The main ledger still opens at P1-W1.

Read the [tracked architecture contract](../../ARCHITECTURE-DECISIONS.md) ([public canonical copy](https://github.com/geniusdynamics/gen-workspace/blob/main/ARCHITECTURE-DECISIONS.md)), [Workspace boundaries](../specs/gen-workspace/README.md#binding-boundaries), [intake](workflow-log/decisions/2026-12-29-intake.md), [audit](../audit/2026-12-workspace/README.md), [PRD](README.md) and [execution rules](EXECUTION.md). Run from the Workspace root:

```bash
git status --short --branch
test ! -f ../ARCHITECTURE-DECISIONS.md || cmp ARCHITECTURE-DECISIONS.md ../ARCHITECTURE-DECISIONS.md
node scripts/prd/prd.mjs check
node scripts/prd/trace.mjs
node scripts/prd/prd.mjs status
node scripts/prd/prd.mjs wave P1-W1
```

The [first wave](phases/P1-zitadel-tenancy.md) has five decision cards: P1-A01 Genius ID token verification, P1-B01 ownership and overrides, P1-C01 downstream capabilities, P1-D01 plugin compatibility and P1-E01 proxy and targets. All are `todo`, with no implementation branches or commits. Obtain implementation approval, then collect owner decisions and independent evidence before activating any dependent work. Later phases are waiting. Do not make product changes in the planning session.

**30 December cloud target:** the [P1 contract](phases/P1-zitadel-tenancy.md#shared-entitlement-contract) supersedes older issuer, claim, provisioning and cloud routing guidance. Verify FinaBill delivery, JIT and revision fencing before admission. [Genius ID](../specs/gen-workspace/06-edge.md#genius-id-dictionary) uses `GENIUSID_ISSUER_URL=https://genius.africa` only. `GENIUSID_INTERNAL_URL=http://zitadel:8080` is private server transport. Keep distinct registrations, no public-client secrets, Zitadel URNs and stable phase filenames.

## 1. One-time setup

Use a disposable Linux checkout with Git, npm, a Node runtime supporting native type stripping and `node:sqlite` (CI: Node 22.22.0; discovery: Node 26.15.1), build prerequisites for native modules, access to the locked GitHub snapshots and room for a temporary dependency copy. Do not use a customer installation or share `node_modules` links between worktrees. Keep `mailflare.config.json`, its index flags, preserved clones and AGPL references untouched.

```bash
npm ci
npm run db:bundle
git diff --exit-code -- src/lib/migrations
node scripts/prd/gate.mjs task --base HEAD --allow-empty
node scripts/prd/gate.mjs phase --base b2e37b1ca4ccc3f5954e39fd1b0ca77296cb95ae
```

`--allow-empty` is for setup smoke testing only. Use a disposable checkout with the planning files and the published comparison base above in its history. For real tasks use the reviewed wave start or `--base HEAD` on the uncommitted squash without that flag. Retain gate reports under `scripts/prd/.reports/` before another run overwrites them.

## 2. Known constraints

The offline discovery probe exits 1 with six passing controls and ten target gaps ([capture](../audit/2026-12-workspace/evidence/probe-2026-12-29.md)). These are individually tracked. Require live two-tenant proof for external protocols, browser UX, three-dialect service restore, signed-off plugin releases and Drive interoperability. No standing override, test waiver, scope widening or execution budget was granted.

The [Workspace 0.7.2 snapshot addendum](../audit/2026-12-workspace/evidence/plugin-snapshots-0.7.2-2026-12-29.md) records the approved disposition of the former GW-12 starter inputs and the published type-only fix for Email. Admin and release checks now read [Gen Workspace Extensions](https://github.com/geniusdynamics/gen-workspace-extensions); the local lock controls downloads. NFR-01 remains open for the final image, bundled rights and outstanding DR-05 checks.

The [storage](https://github.com/geniusdynamics/gw-plugin-storage-gendrive/tree/961c63b68851e7b99f5addf9f5e83f4465d976fe) and [Inbuxa mail](https://github.com/geniusdynamics/gw-plugin-email-inbuxa/tree/25bc88d1ba07b9ae66a5f05110f321864593438f) skeletons are explicitly excluded by the resolver and catalog. Preserve planned manifest IDs `gw-plugin-storage-gendrive` and `gw-plugin-email-inbuxa`, runtime `oxicloud-webdav` and policy `inbuxa`. A reviewed release, approved eligibility change and compatible host interface are prerequisites. Keep the two architecture copies byte-identical wherever both are present.
