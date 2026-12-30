# P2 · JMAP mail parity

Provide authorized external mail without changing native JMAP or delivery behavior. Calendar and file exports follow in later phases.

[Audit](../../audit/2026-12-workspace/README.md) · [Specification](../../specs/gen-workspace/README.md) · [PRD](../README.md) · [Execution](../EXECUTION.md) · [Ledger](../tasks.json)

**Requires:** P1 · **Unblocks:** P3 · **Estimate:** 4–6 weeks with two implementers and an independent reviewer, excluding external waits.

The [optional pre-P1 mailbox proof](../INBUXA-PILOT.md) can supply redacted observations and original fixtures only. Recheck the P1 decisions and scoped SDK context before J01/J02. Exercise the approved [mailbox interface](../../specs/gen-workspace/02-mail.md#dispatch) against fixtures in W1–W4; require the actual compatible release at D01 in W5. An unavailable adapter blocks integration. No pilot result satisfies a phase exit.

## Exit criteria

1. GP-4: a cold bootstrap, duplicate delta, deleted object, interrupted page and invalid state converge with the fixture authority. Lost push catches up.
2. GP-5: one delivered submission per intent, recoverable partial failure and verified Sieve and signature fixtures on an authorized account.
3. GP-9: the trusted proxy matrix and limiter isolate two clients across replicas; warm reads meet NFR-06 and no unauthorized draft is returned.
4. Task and phase gates pass on the integrated revision; independent review upholds native regression, provenance, accessibility, backup and tenant evidence.
5. Verify snapshot commit/tree or tag/resolved commit, licenses and built artifact inventory against NFR-01; unresolved inputs block release.

## Finding to task map

| Finding | Tasks in this phase | Discovery |
| --- | --- | --- |
| GW-05 · Single-process deployment and proxy trust do not cover the shared edge | P2-E01, P2-E02, P2-V01, P2-Z01 | C13, C16 |
| GW-06 · Native JMAP change tracking cannot stand in for upstream replication | P2-J01, P2-B01, P2-J02, P2-M01, P2-J04, P2-M02, P2-M03, P2-M04, P2-D01, P2-V01, P2-Z01 | C02, C05, C11 |
| GW-07 · Local send and attachment durability assume Workspace owns bytes | P2-B02, P2-J03, P2-J05, P2-V01, P2-Z01 | C11, C15 |
| GW-09 · Sieve and S/MIME need explicit integrated behavior | P2-S01, P2-S02, P2-S03, P2-U01, P2-U02, P2-Z01 | C12 |
| GW-12 · Plugin provenance and shipped rights require release verification | P2-Z01 | [Current pin evidence](../../audit/2026-12-workspace/evidence/workspace-pins-2026-12-30.md) |

## Wave plan and lanes

```text
P2-W1  Define authority and verification inputs
       J01 │ B01 │ S01 │ E01
P2-W2  Verify upstream discovery, credentials and storage
       J02 │ B02 │ E02 │ S02
P2-W3  Build upstream operations
       M01 │ J03 │ S03 │ J04
P2-W4  Apply changes and reconcile delivery
       M02 │ J05 │ U01 │ U02
P2-W5  Restore cache consistency and integrate applications
       M03 │ M04 │ D01
P2-W6  Prove replay, partial delivery and authorization
       V01
P2-W7  Integrate and challenge release evidence
       Z01
```

**Critical path:** J01 → J02 → M01 → M02 → M03 → V01 → Z01. **Highest risk:** M02 and J05: page/cursor atomicity and ambiguous submission.

- **J** — JMAP and delivery
- **B** — Persistence and recovery
- **S** — Mail integrity and filters
- **E** — Edge and operations
- **M** — Mail projections
- **U** — User experience
- **D** — Plugin interfaces
- **V** — Verification
- **Z** — Integration and evidence

## Ownership highlights

Earlier waves must close first. Same-wave files are disjoint; the ledger lists every permitted path. `(new)` denotes a proposed path. Tests are task-specific. Migration paths marked new permit only newly generated migrations.

| Wave | First owned path per card | Owner |
| --- | --- | --- |
| P2-W1 | `src/lib/mail/provider.ts (new)` | P2-J01 |
| P2-W1 | `src/db/schema/index.ts` | P2-B01 |
| P2-W1 | `docs/prd/workflow-log/decisions/DR-04.md (new)` | P2-S01 |
| P2-W1 | `server/index.ts` | P2-E01 |
| P2-W2 | `src/lib/mail/discovery.ts (new)` | P2-J02 |
| P2-W2 | `src/db/schema/index.ts` | P2-B02 |
| P2-W2 | `src/lib/auth/rate-limit.ts` | P2-E02 |
| P2-W2 | `package.json` | P2-S02 |
| P2-W3 | `src/lib/mail/bootstrap.ts (new)` | P2-M01 |
| P2-W3 | `src/lib/mail/blobs.ts (new)` | P2-J03 |
| P2-W3 | `src/lib/mail/sieve.ts (new)` | P2-S03 |
| P2-W3 | `src/lib/mail/mutations.ts (new)` | P2-J04 |
| P2-W4 | `src/lib/mail/deltas.ts (new)` | P2-M02 |
| P2-W4 | `src/lib/mail/submission.ts (new)` | P2-J05 |
| P2-W4 | `src/components/mail/sieve-editor.tsx (new)` | P2-U01 |
| P2-W4 | `src/components/mail/signature-status.tsx (new)` | P2-U02 |
| P2-W5 | `src/lib/mail/resync.ts (new)` | P2-M03 |
| P2-W5 | `src/lib/search/conditions.ts` | P2-M04 |
| P2-W5 | `src/lib/tools/registry.ts` | P2-D01 |
| P2-W6 | `tests/fixtures/jmap/** (new)` | P2-V01 |
| P2-W7 | `tests/e2e/jmap-mail-parity.spec.ts (new)` | P2-Z01 |

## Implementation notes

Use a separate upstream client. The native log is an independent feed. Reconcile external plugin writes before enabling an account. Never restore signed bytes from a regenerated HTML body.

Apply the [binding boundaries](../../specs/gen-workspace/README.md#binding-boundaries) to every task. No override or widening without explicit owner approval. Use the [migration checklist](../../specs/gen-workspace/08-quality.md#migrations) and [experience rules](../../specs/gen-workspace/07-experience.md). Re-scope before exceeding the 400-line limit. All numbered exits require recorded independent evidence.

## Tasks

Acceptance summaries below are a snapshot. Use `node scripts/prd/prd.mjs show <id>` for the complete card; status lives in the ledger.

### P2-W1 · Define authority and verification inputs

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P2-J01 | J | Route mail by locked snapshot and preserve native JMAP | P1-Z01 | M | FR-10, NFR-04 | Route every call by verified org/account; no external call queues a native send. Existing JMAP server methods still respond. |
| P2-B01 | B | Store tenant-bound remote mappings and stream cursors | P1-Z01 | L | FR-13, FR-12, NFR-03 | Partition account, type, generation, lease and object mapping; no external cursor overwrites native JMAP sequence state. |
| P2-S01 | S | Approve S/MIME verifier and trust model (DR-04) | P1-Z01 | S | FR-20, NFR-01 | Compare two vetted options on detached and opaque signatures, trust configuration, byte fidelity and runtime support. Record selected version and trust source. |
| P2-E01 | E | Resolve original client addresses across trusted hops | P1-Z01 | M | FR-21 | Strip unsolicited headers, reject malformed chains and preserve only the verified client for rate limits and audit. |

### P2-W2 · Verify upstream discovery, credentials and storage

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P2-J02 | J | Discover account-specific JMAP endpoints | P2-J01, P2-E01 | M | FR-11 | Validate all URL templates, account, rights and advertised limits; fail closed on ambiguous mappings. Relay canonical IP only to trusted origins. |
| P2-B02 | B | Persist send intents and external attachment references | P2-B01 | L | FR-17, FR-18, NFR-03 | Account-bound remote references need no fabricated object key; unique intent records survive retry and native attachment restore. |
| P2-E02 | E | Enforce per-client and subject rate budgets | P2-E01 | M | NFR-07, FR-21 | Excess returns 429 and Retry-After; second client succeeds and the Workspace service address stays usable. Test configured outage policy. |
| P2-S02 | S | Validate original signed MIME through the approved library | P2-S01 | M | FR-20 | Separate integrity, sender and trust states; prohibit remote secret fetch and treat decoding or verification errors as unavailable. |

### P2-W3 · Build upstream operations

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P2-M01 | M | Seed authorized Mailbox, Email and Thread projections | P2-J02, P2-B01 | L | FR-12 | Honor server limits and starting state; map membership, rights, thread and draft ownership without creating native side effects. |
| P2-J03 | J | Stream scoped JMAP attachment upload and download | P2-J02, P2-B02 | M | FR-17 | Only approved templates receive the granted bearer; no implicit Drive or local object copy, and cancellation releases resources. |
| P2-S03 | S | Implement permission-aware JMAP Sieve operations | P2-J02 | M | FR-19 | List, validate, set, activate and delete through RFC 9661; preserve prior active state on failure and refuse absent capability. |
| P2-J04 | J | Reconcile upstream moves and flag changes | P2-J02, P2-B01 | M | FR-16 | Only accepted IDs update projection state; reload conflicts and show per-item results without native writes. |

### P2-W4 · Apply changes and reconcile delivery

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P2-M02 | M | Commit paginated JMAP changes with independent cursors | P2-M01 | L | FR-13 | Lease and compare-and-swap serialize pages by account/type; duplicates have no side effects and tombstones clear search and thread summaries. |
| P2-J05 | J | Batch draft creation and submission with intent recovery | P2-J03, P2-B02 | L | FR-18 | Inspect per-object errors, preserve rejected draft and reconcile uncertain state before retry. Scheduled and interactive sends produce one delivery each. |
| P2-U01 | U | Expose a recoverable server-side rule editor | P2-S03 | M | FR-19, NFR-05 | Keep edits and active rule; confirm deletion and disable absent capabilities with an explanation. |
| P2-U02 | U | Present signature integrity and trust to readers | P2-S02, P2-J03 | M | FR-20, NFR-05 | Only verified trusted matching signatures show trust. Display unsigned and unavailable states without implying safety. |

### P2-W5 · Restore cache consistency and integrate applications

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P2-M03 | M | Recover remote state and catch up after lost push | P2-M02 | L | FR-13, FR-14 | Reconnect or poll with jitter; negotiate optional WebSocket only when advertised. Stage, replay and swap a new generation; revocation closes active feeds. |
| P2-M04 | M | Scope full-text results and Assistant reads | P2-M02 | M | FR-15, NFR-06 | Authorized results agree with mailbox grants; revocation removes stale hits and no prompt causes a remote list request. |
| P2-D01 | D | Integrate pinned mail plugin and MCP operations | P2-J04, P2-J05, P2-U01, P2-U02, P2-M02 | M | FR-10, FR-15, FR-16 | Verify the released Inbuxa adapter (manifest gw-plugin-email-inbuxa, policy inbuxa) through the approved mailbox interface. Preserve native routes, editor and signature integration. |

### P2-W6 · Prove replay, partial delivery and authorization

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P2-V01 | V | Exercise live mail parity and cache budgets | P2-M03, P2-M04, P2-D01, P2-E02 | M | NFR-06, FR-15, FR-18, FR-21 | Measure p95 latency, calls and lag; rerun two-org authorization and partial send controls against recorded released versions. |

### P2-W7 · Integrate and challenge release evidence

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P2-Z01 | Z | Verify integrated mail and native continuity | P2-V01 | M | FR-10, FR-19, FR-20, NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-09 | Verify delivered count, surviving draft, signature states, active rule and recovery without credential or client-IP leakage. |
