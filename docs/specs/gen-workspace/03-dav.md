# 03 · Calendar, contacts and public booking

## Discovery

Cloud clients use the [Drive plugin](04-drive.md#personal-files) for both apps. Drive enforces the locked DAV mode, including any approved Inbuxa proxy; never bypass it. Other deployments retain `PROVIDER_DAV`: `mailflare` keeps native permission checks, discovery routes, area registrations and local editing; `inbuxa` uses [verified discovery](06-edge.md#routing).

Use a scoped bearer and `PROPFIND` for current principal, calendar/address-book home sets and `Depth: 1` collection enumeration. Record canonical hrefs, display metadata, supported reports, privileges, ETags and sync tokens. Treat `/dav/cal/{user}/` and `/dav/card/{user}/` as candidates only. Accept discovered, approved endpoints. JMAP enhancements require advertised support and must share the same authority.

Reject entity declarations, invalid namespaces, unbounded bodies, depth infinity, cross-origin hrefs and unsafe redirects. Native local epoch/sequence tokens stay separate from upstream opaque tokens. Scope remote identity by tenant, principal, provider revision, collection and href. A permission loss stops reads, invalidates projections and drops cached grants.

## Synchronization

Bootstrap with a bounded listing, multiget changed resources and close the initial race using `REPORT sync-collection`. Apply each multistatus member separately: upsert changed authorized objects, remove confirmed tombstones and flag failures. A timeout or partial parse cannot imply deletion. Advance the remote token atomically with the applied batch. Retry from the previous token after interruption; on invalid token stage a new snapshot, reconcile removals and atomically swap. Serialize worker leases. Gate writes if required discovery, privileges or concurrency controls are missing.

Conditional creation uses `If-None-Match: *`; use `If-Match` with the last ETag for updates and deletes. A `412` opens a reload/compare path retaining the user's draft. A `403` revokes the action; a `429` schedules retries. No local-only success in external mode. Calendar and Contacts UI, public APIs, imports, Assistant, MCP and jobs must use the same policy, including calls from external plugins.

## Calendar

Preserve original RFC 5545 `.ics` data alongside typed searchable fields. Round-trip VEVENT UID, SEQUENCE, RRULE, EXDATE, RECURRENCE-ID overrides, all-day boundaries, TZID, attendees, responses, organizer and meeting URL. Expand bounded recurrences in the event zone. A weekly 09:00 meeting in New York stays 09:00 across DST; an excluded occurrence contributes no busy interval. Validate URL schemes before linking. Preserve unknown safe properties through edits.

For a collection supporting RFC 6638 `calendar-auto-schedule` with server delivery active, suppress local invitation email. For manual scheduling require a confirmed delivery policy, a single authorized sender and a deduplication record by event, revision, attendee and method. Unknown delivery mode blocks sending until clarified. One update creates one invitation per recipient even on retry.

## Address books

Read vCard 3.0 and 4.0; select an advertised representation on write. Retain UID, structured names, multiple emails, labels and unrecognized properties; do not fetch embedded remote URLs. Normalize only according to approved email policy. A member opting into recipient harvesting must hold write access. Run `REPORT addressbook-query` on `EMAIL` and verify returned values before creating a card. Existing match → reuse; ambiguous, offline or forbidden → defer; confirmed absence → conditional `PUT` with stable per-address identity. Two parallel sends yield one card.

## Booking

Resolve a public slug to the verified tenant and event without exposing the directory. Derive busy time from **both** permitted calendar projections and reservation/hold rows for each requested host. Use half-open intervals: `[09:00,10:00)` permits a 10:00 start; `[09:59,10:15)` conflicts. Include buffers and recurrence exceptions in the host timezone. Expose slots only, never event details.

Warm listing uses no upstream calls. Reject unknown, unavailable or over-60-second-old required calendars with a retry state. For confirmation acquire a bounded serialized hold over the hosts and interval, refresh authoritative conflicts, then conditionally create the event. Recheck changes, persist the receipt and send one confirmation. On conflicting upstream edits release the hold or reconcile an uncertain write before retry. Test two simultaneous invitees, stale projection, missing Calendar plugin and a request repeated after timeout. Preserve native reservations-only behavior where no external calendar is required.
