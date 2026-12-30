# P3 · DAV calendar and contacts

Synchronize remote calendar and contact collections and preserve public booking safety. Personal files remain under the current provider.

[Audit](../../audit/2026-12-workspace/README.md) · [Specification](../../specs/gen-workspace/README.md) · [PRD](../README.md) · [Execution](../EXECUTION.md) · [Ledger](../tasks.json)

**Requires:** P2 · **Unblocks:** P4 · **Estimate:** 3–5 weeks with two implementers and an independent reviewer, excluding external waits.

## Exit criteria

1. GP-6: recurring, all-day and exception edits survive a remote round trip, stale validators are rejected and an invitation arrives exactly once.
2. GP-7: both card versions round-trip, duplicate sends create one contact and token invalidation recovers without data loss.
3. GP-1 and GP-6: verified well-known routing covers all supported edge targets, the 20-client race has one winner and freshness thresholds hold.
4. Task and phase gates pass on the integrated revision; independent review upholds native regression, provenance, accessibility, backup and tenant evidence.
5. Verify snapshot commit/tree or tag/resolved commit, licenses and built artifact inventory against NFR-01; unresolved inputs block release.

## Finding to task map

| Finding | Tasks in this phase | Discovery |
| --- | --- | --- |
| GW-05 · Single-process deployment and proxy trust do not cover the shared edge | P3-E01, P3-V01, P3-Z01 | C13, C16 |
| GW-08 · Native DAV tokens and booking routes do not establish external free/busy | P3-R01, P3-B01, P3-E01, P3-R02, P3-B02, P3-R03, P3-R04, P3-K01, P3-R05, P3-R06, P3-K02, P3-K03, P3-K04, P3-D01, P3-V01, P3-Z01 | C03, C14 |
| GW-12 · Plugin provenance and shipped rights require release verification | P3-Z01 | [Current pin evidence](../../audit/2026-12-workspace/evidence/workspace-pins-2026-12-30.md) |

## Wave plan and lanes

```text
P3-W1  Resolve DAV contracts and edge policy
       R01 │ B01 │ E01
P3-W2  Enumerate and protect resources
       R02 │ B02
P3-W3  Synchronize and validate conditional writes
       R03 │ R04
P3-W4  Implement calendar and card semantics
       K01 │ R05
P3-W5  Integrate booking, contact harvesting and scheduling
       R06 │ K02 │ K03
P3-W6  Confirm reservations and cover plugin write paths
       K04 │ D01
P3-W7  Prove discovery and concurrent scheduling
       V01
P3-W8  Integrate and challenge release evidence
       Z01
```

**Critical path:** R01 → R02 → R03 → K01 → K03 → K04 → V01 → Z01. **Highest risk:** K04: collision and ambiguous reservation outcomes.

- **R** — DAV and routing
- **B** — Persistence and recovery
- **E** — Edge and operations
- **K** — Calendar and reservations
- **D** — Plugin interfaces
- **V** — Verification
- **Z** — Integration and evidence

## Ownership highlights

Earlier waves must close first. Same-wave files are disjoint; the ledger lists every permitted path. `(new)` denotes a proposed path. Tests are task-specific. Migration paths marked new permit only newly generated migrations.

| Wave | First owned path per card | Owner |
| --- | --- | --- |
| P3-W1 | `src/lib/dav/provider.ts (new)` | P3-R01 |
| P3-W1 | `src/db/schema/index.ts` | P3-B01 |
| P3-W1 | `deploy/workspace/dav/** (new)` | P3-E01 |
| P3-W2 | `src/lib/dav/upstream-discovery.ts (new)` | P3-R02 |
| P3-W2 | `src/db/schema/index.ts` | P3-B02 |
| P3-W3 | `src/lib/dav/upstream-sync.ts (new)` | P3-R03 |
| P3-W3 | `src/lib/dav/upstream-writes.ts (new)` | P3-R04 |
| P3-W4 | `src/lib/calendar/remote-event.ts (new)` | P3-K01 |
| P3-W4 | `src/lib/contacts/remote-card.ts (new)` | P3-R05 |
| P3-W5 | `src/lib/contacts/service.ts` | P3-R06 |
| P3-W5 | `src/lib/calendar/scheduling.ts (new)` | P3-K02 |
| P3-W5 | `src/lib/booking/free-busy.ts (new)` | P3-K03 |
| P3-W6 | `src/lib/booking/confirm.ts (new)` | P3-K04 |
| P3-W6 | `src/lib/dav/plugin-contract.ts (new)` | P3-D01 |
| P3-W7 | `tests/fixtures/dav-interop/** (new)` | P3-V01 |
| P3-W8 | `tests/e2e/dav-calendar-contacts.spec.ts (new)` | P3-Z01 |

## Implementation notes

Do not assume candidate hrefs. Respect native DAV switches and the distinction between edge targets and application authorities. Confirm the pinned Calendar and Booking services use the same scoped data.

Apply the [binding boundaries](../../specs/gen-workspace/README.md#binding-boundaries) to every task. No override or widening without explicit owner approval. Use the [migration checklist](../../specs/gen-workspace/08-quality.md#migrations) and [experience rules](../../specs/gen-workspace/07-experience.md). Re-scope before exceeding the 400-line limit. All numbered exits require recorded independent evidence.

## Tasks

Acceptance summaries below are a snapshot. Use `node scripts/prd/prd.mjs show <id>` for the complete card; status lives in the ledger.

### P3-W1 · Resolve DAV contracts and edge policy

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P3-R01 | R | Route both native DAV areas and external collections | P2-Z01 | M | FR-22 | No global switch leaks across tenants. Existing CalDAV/CardDAV areas, native permission checks and discovery still function. |
| P3-B01 | B | Persist remote collection identity, validators and cursors | P2-Z01 | L | FR-23, NFR-03 | Partition by tenant, authority, principal and collection. Native sequence and remote opaque states coexist; partial generations remain invisible. |
| P3-E01 | E | Publish verified well-known routing for both protocols | P2-Z01 | M | FR-30 | Publish route changes atomically, preserve DAV headers/verbs, reject loops and stale hosts. Both Drive modes keep file WebDAV active. |

### P3-W2 · Enumerate and protect resources

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P3-R02 | R | Discover actual principal and collection metadata | P3-R01, P3-E01 | M | FR-22 | Follow principal and Depth: 1 collection discovery; retain rights, ETags and tokens; reject unsafe XML, redirects and unapproved hrefs. |
| P3-B02 | B | Record serialized booking holds and delivery receipts | P3-B01 | M | FR-29, FR-25, NFR-03 | Scope hold expiry and intent keys by org and host; retries reuse a receipt while an adjacent interval remains bookable. |

### P3-W3 · Synchronize and validate conditional writes

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P3-R03 | R | Project DAV changes and stage invalid-token recovery | P3-R02, P3-B01 | L | FR-23 | Atomically apply valid pages, preserve uncertain rows and rebuild invalid states before swapping. Revocation clears cached grants. |
| P3-R04 | R | Enforce ETags and retain conflicted edits | P3-R02 | M | FR-23, FR-24, FR-26, NFR-05 | Creation uses If-None-Match, edits use If-Match; retain draft and offer reload on 412, never fall back to local writes. |

### P3-W4 · Implement calendar and card semantics

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P3-K01 | K | Round-trip recurring calendar resources and links | P3-R03, P3-R04 | L | FR-24 | Preserve UID, TZID, RRULE, exceptions, attendees and safe meeting links; hidden occurrences contribute no busy time. |
| P3-R05 | R | Round-trip vCard 3.0 and 4.0 without field loss | P3-R03, P3-R04 | M | FR-26 | Preserve UID and safe extensions through advertised versions; no remote photo fetch or overwrite on conflict. |

### P3-W5 · Integrate booking, contact harvesting and scheduling

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P3-R06 | R | Query address books before collecting recipients | P3-R05 | M | FR-27 | Use addressbook-query before conditional creation and deduplicate normalized matches; opt-out or missing rights produces no write. |
| P3-K02 | K | Select exactly one scheduling agent per invitation | P3-K01, P3-B02 | M | FR-25 | Automatic delivery suppresses local ICS, confirmed manual delivery sends once per revision and unknown mode blocks. |
| P3-K03 | K | Calculate free slots from calendar and reservation projections | P3-K01, P3-B02 | M | FR-28, NFR-06 | Return only slots from the combined busy set; stale or missing required projections deny booking. Warm listing performs no upstream query. |

### P3-W6 · Confirm reservations and cover plugin write paths

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P3-K04 | K | Serialize and reconcile public booking confirmations | P3-K03, P3-K02 | L | FR-29 | Hold all hosts, recheck authoritative conflicts and reconcile timeouts. Persist one event, receipt and confirmation; release failed holds. |
| P3-D01 | D | Require tenant-aware Calendar, Contacts and Booking plugins | P3-K03, P3-R06, P3-K02 | M | FR-22, FR-23, FR-28, NFR-04 | Old external releases cannot bypass the authority through local SQL; supported pins delegate correctly and native behavior remains available. |

### P3-W7 · Prove discovery and concurrent scheduling

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P3-V01 | V | Measure live collection and booking consistency | P3-D01, P3-K04 | M | NFR-06, FR-29, FR-30 | Record NFR-06 metrics and both edge discovery outcomes; verify invalid token, revoked ACL and exactly one booking receipt. |

### P3-W8 · Integrate and challenge release evidence

| Task | Lane | Title | Depends on | Size | Requirements | Acceptance summary |
| --- | --- | --- | --- | --- | --- | --- |
| P3-Z01 | Z | Validate scheduling and contacts interoperability | P3-V01 | M | FR-23, FR-24, FR-26, FR-28, NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-09 | Client and remote state agree after an outage; no duplicate cards, invitations, lost edits or private details on public links. |
