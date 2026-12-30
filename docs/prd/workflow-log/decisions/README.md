# Decisions and standing rules

[Intake](2026-12-29-intake.md) records the requested scope. [Architecture basis](2026-12-29-architecture.md) explains the trade-offs. Both are planning inputs. The [PRD decisions](../../README.md#decisions-required-before-implementation) remain open until a dated record with approval and evidence is added.

## Scope and review

No standing authority to widen files, waive tests, substitute unit evidence for live verification, modify installation config or override prior decisions. Check history, current behavior, published plugin compatibility and tests. Record each override separately with exact old decision, source/commit if known, proposed change, reason and explicit owner approval **before** editing it. Use the PR description prefix in `AGENTS.md` when submitting an approved override. A rejected option blocks or re-scopes the dependent cards.

## Model policy

No execution worker budget is approved. Use human review unless the owner authorizes specific automation. Reviewers must be independent; security, migration, protocol and recovery work requires subject-matter review. Never infer approval from a tool default.

## Record template

`YYYY-MM-DD-<decision>.md` · ID · owner · status · affected tasks · decision and previous behavior · alternatives, costs and risks · evidence and approval reference · constraints and rollback · applied date, task and commit. Append superseding records without rewriting the old decision.
