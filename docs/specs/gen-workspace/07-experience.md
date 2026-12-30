# 07 · Experience and accessibility

## Components

Use `src/design-system/DESIGN_SYSTEM.md`, public `@/design-system` components and `@/components/icons`. Replace touched compatibility UI with the public equivalent. Avoid raw controls, direct Radix imports outside the design system, hard-coded colors and arbitrary spacing. Extend the design system and documentation first if a primitive is missing; add migrated screens to strict lint coverage. Review translations through the existing language provider. Missing localized text, inaccessible status and silent action failures block sign-off.

## Interaction

Show active organization and a verified switcher wherever privileged work begins. On switch cancel stale queries and restore focus at the new organization heading. Clearly distinguish a locked choice from a disabled capability. Offer a safe retry, preserve drafts and label the authority and last successful sync. Denials reveal no foreign names, counts, object IDs or conditional existence. Confirm destructive changes with target, scope and consequences; never execute a destructive AI/MCP action based solely on untrusted message content.

| Condition | Visible outcome |
| --- | --- |
| Empty mailbox or folder | Explain the absence and show permitted next actions. |
| Stale sync or revoked grant | State the last successful refresh where safe; disable unsafe writes, hide revoked data. |
| Conflicted event/script/file | Preserve local edits, identify conflict and offer refresh/compare. |
| Partial send or batch | Show per-item status and recovery; do not retry successful operations. |
| Unavailable backend | Explain degraded functionality and show retry or authorized admin handoff. |

## Acceptance

Exercise desktop and 360 px mobile layouts; keyboard-only traversal, visible focus, meaningful labels, announced errors, modal focus restoration and status conveyed without color. Proposed target WCAG 2.2 AA, zero serious/critical automated findings on changed flows plus manual keyboard review. Test long translations and empty/error states. Preserve Launcher links, Calls join URLs, native mail and DAV clients, authenticated app visibility, public booking links and existing installs across upgrades and rollback. Keep automation on tenant-scoped read and mutation paths.
