# Execution Protocol — Gen Workspace

How every PRD task is built, verified, committed, logged and — if needed — continued by hand.
Binding for every contributor. Integration branch: **`main`**. Planning is local only; no implementation, automation launch, publication or merge is authorized by this document. The future workflow below requires owner approval.

## 1. Units of work

| Unit | Example | Meaning |
| --- | --- | --- |
| **Phase** | `P1` | Release-level outcome with exit criteria ([phases/](./phases)) |
| **Wave** | `P1-W2` | Parallel tasks with disjoint files and satisfied dependencies |
| **Lane** | `C` | Accountable owner for a set of files in a wave |
| **Task** | `P1-C03` | One concern, test first, **one commit** |

Task ids `<phase>-<lane><nn>`. Statuses: `todo`, `in_progress`, `review`, `done`, `blocked`, `deferred`.

## 2. Golden rules

1. **One task → one commit** on the wave branch (task branches are squashed at integration); the ledger update rides in it or in the next `chore(prd): record <id> commit [<id>]` commit.
2. **The gate decides.** `node scripts/prd/gate.mjs task --task <id> --base HEAD` must print `GATE PASSED` on the integrated result before the commit. FAIL blocks; WARN is recorded.
3. **Test first.** A source change without a test needs `--no-test-reason "<why>"`, recorded in the commit and wave log.
4. **Never weaken the bar.** No `--no-verify`, no skipped or deleted tests, no edits to `gate-baseline.json` except `gate.mjs baseline --update` (only tightens), no loosened lint rules.
5. **Stay in your lane.** Edit only the card's `files` (plus new tests/fixtures). Blocked only by ownership → apply the owner's widening rule if recorded in `workflow-log/decisions/`, otherwise stop and report.
6. **Independent verification** before `done`; unreviewed work is `review`.
7. **Small diffs** (< 400 changed lines per task).
8. **Publish only with owner authorization.** Once approved, push each integrated task to its wave branch and protect outstanding branches before stopping. Never push directly to the integration branch.
9. **Log as you go**; keep [LOCAL-HANDOFF.md](./LOCAL-HANDOFF.md) current.
10. Apply the [binding boundaries](../specs/gen-workspace/README.md#binding-boundaries), [migration checklist](../specs/gen-workspace/08-quality.md#migrations) and `AGENTS.md` before work. Review history and record each owner-approved override separately before editing. Preserve config and index flags; never stage installation config, downloaded plugins, upstream clones or unrelated changes. Name files explicitly. Never reset a shared checkout or discard another contributor’s work.

## 3. Branches and commits

```
main ──●─────────────────────────────●──▶      (one merge commit per wave PR)
              \                           ↑ merge commit
                  prd/P1-W1 ──●──●──●──●──●──┘           (one squashed, gated commit per task)
                            ↑ squash
                 prd/P1-A01 (worktree)  prd/P1-A01-fix1
```

- Task branch `prd/<id>` from the wave tip (worktree). Fix rounds `prd/<id>-fix<n>`; re-implementation `prd/<id>-retry`.
- Wave branch `prd/<wave>`; one PR per wave into `main`; **merge with a merge commit** (never squash/rebase — ledger commit ids must stay valid).
- Integrate directly in the wave checkout. Do not move `main` to a wave tip. Resolve the wave start and verification base to full SHAs. A branch name is never evidence of what was tested.

Commit message:

```
<type>(<scope>): <imperative summary> [<task-id>]

<what changed and why, 2–6 lines>

Findings: <ids or none>
Requirements: <ids or none>
Gate: task PASS — <one-line summary of the checks>
Reviewed: verifier APPROVE (<model>) | Not yet independently reviewed; status=review
Test waiver: <reason>            (only if used)
Widened: <files> (owner rule)    (only if used)
```

`type` ∈ `fix feat refactor test chore docs perf build ci revert`.

## 4. Gates

| Gate | When | Command | Blocking |
| --- | --- | --- | --- |
| **Task** | Before every commit (task branch, and again after the squash) | `node scripts/prd/gate.mjs task --task <id>` (`--base HEAD` after squash) | every configured task check (see `prd.config.json → gate.checks`) |
| **Wave** | After the last task of a wave | `node scripts/prd/gate.mjs task --base <wave start sha>` | all task checks over the wave diff |
| **Phase** | Phase exit | `node scripts/prd/gate.mjs phase --base <phase-start-sha>` | full native and plugin suite, build, probe ratchet and independent exit review |
| **Baseline** | After each phase | `node scripts/prd/gate.mjs baseline --update --full` | writes lower numbers only |

Report: `scripts/prd/.reports/report.md` (ignored); preserve its table plus test summaries in the wave/phase log.
Blocking issues (do not commit): any gate FAIL; an unmet acceptance criterion; a new console error on a touched page; a data migration without rollback; an unresolved blocking verifier finding.

| Check | Contract |
| --- | --- |
| G1, G7 | Local `tsc` with the repository config inherited by `scripts/prd/tsconfig.json`; the protected clone is excluded. `vp lint` uses existing project rules. Tool exits must succeed and warnings cannot increase. |
| G2 | C01–06 are hard controls. C07–16 are individually ratcheted discovery gaps. A measured gap of 1 remains open; reducing it requires actual behavioral proof at phase exit. |
| G3–G4 | Run native unit, migration, DAV, storage and identity tests plus changed Node tests. Product changes require accompanying tests; approval and reason are required for a waiver. Browser acceptance runs separately on disposable services. |
| G5–G6, G10 | Inspect additions for encoding damage, prohibited shortcuts, private methods, direct Drive storage variables and test suppression. Also review licenses, assets and authorization by hand. |
| G8–G9 | Enforce ledger consistency, mirrored PRD and phase tables, requirements in their delivery phase, ownership, evidence, migration and baseline safeguards. G9 requires the tracked architecture contract and compares its exact bytes with the sibling copy when present. |
| G11–G12 | Verify the Genius ID issuer `https://genius.africa`, nested entitlement selectors, shared `GENIUSID_*` keys, three registrations and public-client secret exclusion. Reject naming regressions in planning targets and added deployment settings. |
| P1–P2 (gate IDs) | Run all core and selected plugin Node tests in a temporary copy normalized like upstream CI, compare tracked SQL bundles, then run the production build in a fresh copy. Retain reported skips; any failure blocks. |

Baseline capture measures all metrics with `--full`. Command checks additionally run in task and phase modes. Never count a missing tool or failed measurement as zero. A clean checkout smoke test may use `--allow-empty` only when no task is being approved. Real commits and pull requests require a nonempty verified base, including in CI. Use the existing Playwright and `db:smoke` commands in [08](../specs/gen-workspace/08-quality.md) separately with authorized disposable services. An unavailable service remains unverified.

Technical gate passes do not clear release provenance. Apply [NFR-01 release checks](../specs/gen-workspace/08-quality.md#release) to the exact bundled versions and build inputs; keep phase exit open when that evidence fails.

## 5. Lanes and file ownership

- A file appears in at most one task per wave. Shared hot spots are owned by one task or by the wave's integration task (lane `Z`).
- New files belong to the task that creates them.
- Strings for large locale files go to `workflow-log/pending-i18n/<task>.json`, merged by the integration task.
- Lockfile changes only in tasks with `deps_install: true`, at most one per wave.

## 6. Roles (sub-agents)

| Role | Isolation | Responsibility |
| --- | --- | --- |
| Orchestrator | Main checkout | Picks the wave, runs workflows, resolves blocked tasks, pushes, keeps the handoff current |
| Implementer | Worktree | Branch, failing test, implementation, task gate, commit on branch |
| Verifier | Worktree (detached) | Adversarial check of criteria, scope, test quality, regressions; runs the gate |
| Fixer | Worktree | One round on blocking findings |
| Integrator | Main checkout, one at a time | Squash, gate `--base HEAD`, commit, record, push |
| Logger | Main checkout | Wave log, PROGRESS, scorecard, cleanup |

The optional `.claude/workflows/` templates require an approved runner and model policy. Manual operation is the default. Workflows require the `ownerApproved` flag after approval. Reviewers independently verify each criterion, file scope, test quality, failure on base, passing result at the actual head, gate output and restoration safety. One fix round, then a different reviewer. Record disagreement as `review`. Use `verify-import` only with dated, attributable evidence. No phase closes on partial or unverified criteria.

## 7. Logging

| File | Written | Content |
| --- | --- | --- |
| `workflow-log/PROGRESS.md` | After every integration (`prd.mjs progress`) | Status table, last commit, next runnable per lane |
| `workflow-log/<wave>-<date>.md` | End of each wave | Results, gate tables, verifier notes, deviations, blocked items, scorecard delta, next steps |
| `workflow-log/<phase>-phase-complete-<date>.md` | Phase exit | Exit criteria evidence, gate/probe reports, baseline before/after, deferred items |
| `workflow-log/decisions/<date>-<slug>.md` | Each decision / standing approval | Context, rule, conditions, applied, consequences |
| `SCORECARD.md` | After each wave and before phase exit | Requirements vs implementation |

## 8. Resuming manually (runbook)

1. Check `git status --short --branch` and the newest handoff. In a clean isolated checkout, branch from the reviewed wave tip.
2. `node scripts/prd/prd.mjs status`; read the newest wave log's *Next steps*.
3. `node scripts/prd/prd.mjs show <id>`.
4. Create `prd/<id>`; show a failing test first, implement and run the task gate against the recorded base. Stage only named owned paths. Commit with task ID and evidence.
5. Independent reviewer checks the branch against that same base. Record each criterion, including negative tests.
6. In a clean wave checkout, `git merge --squash prd/<id>`, review `git diff --cached`, then run the task gate with `--base HEAD`. Stop on failure. Commit precisely the reviewed files. Record SHA and verification in the ledger, gate that update and commit it separately. The generic integration shortcut is disabled here to prevent broad staging or destructive recovery.
7. Run the wave gate against its start, regenerate progress and scorecard, log exceptions and obtain approval before publication. At phase exit run the phase gate and each numbered verification, then obtain an independent challenge and tighten the baseline.

## 9. Handling problems

| Situation | Action |
| --- | --- |
| Gate FAIL on the task branch | Fix within the task; pre-existing and outside the lane → record and stop |
| Gate FAIL after squash | Preserve the checkout and branch. Stop integration, record failing checks, and request a scoped recovery plan. |
| Merge conflict at integration | Resolve only mechanical conflicts; else abort, `blocked: conflict with <task>` |
| Verifier and implementer disagree after one fix round | `review`; escalate |
| Committed task is wrong | `git revert <sha>` (`revert: <summary> [<id>]`), status `todo`, log it |
| Flaky test | Rerun once alone to confirm; record; open a `Q` task; never retry until green |
| Spec ambiguity | Conservative option; record the question; decision task if it affects others |
| Owner overrides the process | Do it; record the deviation (status `review`, note, commit line, wave log) |
