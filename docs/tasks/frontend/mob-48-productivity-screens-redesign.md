# MOB-48 — Productivity and collaboration screens redesign

## Scope

Implements [#337](https://github.com/duongkienvn/SE2026-T13/issues/337) on `feat/mobile-productivity-screens-redesign`. Redesigns all six productivity and collaboration view families on the merged MOB-46 Quiet Precision foundation ([design-system handoff](../../mobile/MOB-46-DESIGN-SYSTEM.md)). Only composition, hierarchy, density and typography change. Data flow, query keys, mutations, routes, pagination, temporal reconciliation, virtualization and accessible names are unchanged. No new dependency, API/backend/schema change or MOB-47/49 screen is included.

## Screens modified

| Screen          | Key changes                                                                                                                                                                                                                                                                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **My Tasks**    | Collapsible due groups with `CollapsibleHeader` (button role, expanded/collapsed state, chevron icon, count caption, overdue=danger/next7=warning colors); `TaskRow` (strong title 2-line clamp, workspace·board caption, labels Chip row, due trailing caption); compact "Filters" button with dynamic a11y label; footer "N loaded · M total" caption + "Load more" |
| **Inbox**       | Quiet `NotificationRow` (Icon+content+trailing, meta = actor·scope·time caption, "Read" link button); compact controls (FilterChip horizontal ScrollView, "Mark all read" + "Preferences" icon buttons); footer with totals + "Load more"; skeleton height 56                                                                                                         |
| **Search**      | `SearchRow` (strong title 2-line, context caption, chevron-right trailing); group headers (section style); `FilterChip` horizontal ScrollView; removed helper text + "Try searching" buttons; "Load more" footer                                                                                                                                                      |
| **Calendar**    | Removed logo/branding from header (title "Calendar" + board name caption); `typography.supporting` → `caption` (CalendarAgenda 4×, CalendarMonthScreen 2×); agenda count color quieted (textSecondary); Filters button variant=secondary. Month grid/interval/queries/clock untouched — MOB-45 windowed fetching preserved                                            |
| **Board Table** | Title `typography.section` → `strong`; metadata `typography.supporting` → `caption`; removed redundant "Open card" text link (row already pressable); ⋯ text icon → `Icon more`                                                                                                                                                                                       |
| **Activity**    | `typography.supporting` → `caption` (Timeline 4×); padding tightened (xl → lg horizontal)                                                                                                                                                                                                                                                                             |

## Decisions

- InboxUnreadProvider `refetchOnMount: true` and mutation error "Refresh Inbox" preserved — MOB-48 owns Inbox screen but shared unread provider mount position is unchanged.
- Search curly quote corruption in test file fixed via byte-replace (Python).
- Calendar MonthGrid, interval queries and clock are MOB-45 territory — untouched.
- Collapsible group collapsed state stored as `Record<string, boolean>` in component state — no persistence across navigations (intentional; groups always start expanded).

## Verification

- **Typecheck:** clean
- **Mobile lint:** clean
- **Mobile tests:** 67 suites / 697 tests — all pass
- **Shared build:** ok
- **Android bundle:** 3.7 MB / 1,690 sources — pass
- **Root lint:** clean
- **Prettier:** `--end-of-line auto` on changed files — clean
- **git diff --check:** CRLF warnings only (Windows local)

14 files changed, net −33 lines.

## Blockers

### Merged review follow-up

[PR #341](https://github.com/duongkienvn/SE2026-T13/pull/341) merged the MOB-47 baseline and fixes: Open notification and per-row Read are independent sibling targets with at least 48dp touch regions. All/Unread occupy a full-width viewport; the labeled Mark all read and Preferences buttons wrap below it. The original table's "icon buttons" description is superseded. Opening announcements, failed-open Refresh Inbox, Retry unread count and empty-state Refresh Inbox were restored and covered by focused regressions. All 11 CI-reported files were formatted using the unchanged exact CI command, `pnpm format:check`.

The initial verification counts below/above are historical; final closeout checks are recorded in [MOB-51](mob-51-final-documentation-cleanup.md). The initial native evidence limit remains a limit on that implementation record. Later isolated component-harness checks are narrower than an integrated real-account campaign, and the owner intentionally skipped MOB-50 rather than passing it.

- At original implementation time, no Android SDK/emulator was configured on that host and screenshots were deferred. MOB-50 was subsequently owner-skipped; the missing integrated evidence remains unverified.

## Files changed

| File                                         | Purpose                                     |
| -------------------------------------------- | ------------------------------------------- |
| `features/tasks/MyTasksScreen.tsx`           | Collapsible groups, compact filters, footer |
| `features/tasks/TaskSections.tsx`            | CollapsibleHeader, TaskRow composition      |
| `features/notifications/InboxScreen.tsx`     | Compact controls, footer, skeleton          |
| `features/notifications/InboxSections.tsx`   | Section separator update                    |
| `features/notifications/NotificationRow.tsx` | Quiet row with Icon + meta caption          |
| `features/search/SearchScreen.tsx`           | Removed helpers, compact layout             |
| `features/search/SearchSections.tsx`         | SearchRow, group headers, FilterChip        |
| `features/calendar/CalendarAgenda.tsx`       | Caption typography                          |
| `features/calendar/CalendarMonthScreen.tsx`  | Removed branding, caption typography        |
| `features/boards/table/BoardTable.tsx`       | Strong/caption typography, Icon more        |
| `features/activity/Timeline.tsx`             | Caption typography, tighter padding         |
| `test/inbox.component.test.js`               | Updated row assertions                      |
| `test/my-tasks.component.test.js`            | Collapsible group + footer assertions       |
| `test/search-screen.component.test.js`       | Updated row/section assertions              |
