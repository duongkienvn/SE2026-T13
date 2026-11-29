# Quiet Precision — Kanvexa Mobile design system

## Approved direction

The product owner explicitly approved Direction A, Quiet Precision, following the MOB-46 exploration. This supersedes the original mobile mockups' visual language, not their functionality, access model or four-tab information architecture. The official K logo is unchanged. Kanvexa indigo remains the action/selection accent; dark surfaces use neutral graphite.

[Approved light study](assets/quiet-precision/approved-directions-light.png) · [Approved dark study](assets/quiet-precision/approved-directions-dark.png). **Use the left-hand direction** in both comparison images. These are illustrative concept studies, not native runtime acceptance evidence. Board/Card data and unread counts in studies are illustrative only.

The owner also approved purposeful surfaces for Kanban cards, Board previews, sheets, dialogs and meaningful groups, and a subtle selected-icon treatment in the native four-tab bar. Productivity lists should be continuous with subtle separators. Compactness comes from hierarchy and less chrome, never inaccessible touch targets or disabled font scaling.

## Foundation contract

Extend `apps/mobile/src/ui/` rather than adding a parallel system. Primitive values feed semantic light/dark roles, which feed component contracts. Native system fonts and the existing account-synced `AccountThemeProvider` remain authoritative.

- Typography: screen title 20/26 semibold; row 15/21; metadata 12/17; section 15/21 semibold. Text can wrap and scale. Avoid duplicate brand/title/helper stacks.
- Spacing: existing 4/8/12/16/20/24/32/40 scale; normal content gutter 16dp. Compact rows remain at least 48dp interactive targets and grow with text.
- Surfaces: canvas/base/soft/overlay, quiet separators, distinct accessible control outlines. Controls radius 8, work cards 10, sheets/dialogs 20. No routine list-row shadows or nested cards.
- Colors: original indigo #615CF7 in light mode; accessible pale indigo in dark. Neutral white/graphite surfaces; statuses always have text/icon semantics as well as color.
- Icons: one curated line family on a 24px grid, 16/20/24px roles. Decorative glyphs are hidden from assistive technology; interactive owners provide names. Native tab assets use the same family. Preserve official logo artwork and private-avatar loading/fencing.
- States: default, pressed, focus, selected, disabled, pending, invalid, unavailable, read-only, offline. Preserve accessible role/name/state/value, practical targets, OS scaling and reduced motion.
- Navigation: Home / My Tasks / Boards / Inbox only; Search is pushed, Calendar/Table remain contextual Board views. Preserve typed paths, session/resource boundaries, native Back, deep links, safe areas and dirty drafts.

## Ownership and sequencing

| Issue  | Owns                                                                                                                                        | Boundary                                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| MOB-46 | Tokens, themes, shared components/states, icon registry, shell/headers/native tabs, real Inbox unread cue, native evidence and handoff      | No wholesale feature-screen recomposition or router/API/theme-state replacement                                               |
| MOB-47 | Home, Boards/Workspaces, Kanban, Card Detail, management/member flows; common Board shell/contextual tabs/filter sheet; Board export entry  | Coordinate Board shell slots with MOB-48                                                                                      |
| MOB-48 | Tasks, Inbox, pushed Search, Calendar Month/Week, Table bodies, Board/Workspace activity                                                    | Preserve temporal reconciliation, virtualization, loaded/total semantics, pagination, scroll restoration and Calendar windows |
| MOB-49 | Auth/recovery/verification, profile/settings, appearance/region, notification/quiet hours, security/Google, account privacy/export/deletion | Board export entry stays in MOB-47; preserve provider readiness/private-media/session behavior                                |

MOB-47–49 consume the merged foundation. Do not introduce independent palettes, spacing systems or icon families. Presentation components receive data/callbacks; existing REST/query/realtime layers retain authorization, invalidation, cancellation, access revocation and generation/resource fencing. The unread indicator observes the existing authorized count; no polling, optimistic invented counts or duplicate push listener.

## Implementation and evidence

Implementation APIs are documented below; exact verification and current native screenshots are recorded in the MOB-46 implementation record. The original ten image groups remain historical interaction/context references. Their feature-screen compositions are migrated by MOB-47–49, not by this foundation issue.

## Implemented API and composition handoff

Import primitives and roles from `apps/mobile/src/ui/index.ts`; existing behavioral props remain compatible. Consume `useTheme()` rather than reading a palette directly in feature components. `AccountThemeProvider` remains the only owner of account appearance, system mode and unsaved preview. Native system fonts scale with Android/iOS settings; layout uses minimum touch heights, not fixed text heights.

| API                                                              | Contract                                                                                                                                                                                     |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppHeader({ title?, subtitle?, trailing? })`                    | Unmodified K artwork, compact context title, scalable text; default title Kanvexa                                                                                                            |
| `TabHeader({ search, title?, avatar? })`                         | Existing pushed Search/Settings and account routes; no screen data fetching                                                                                                                  |
| `Button`                                                         | Existing primary/secondary/destructive/link/icon variants; loading blocks presses, accessible busy/disabled, visible focus and pressed states                                                |
| `TextField`, `SearchField`, `PasswordField`                      | Native controlled values/ref/callbacks; visible input outline, labelled validation and read-only state; invalid focus thickens the error outline; password visibility never clears the draft |
| `Surface({ compact?, variant? })`                                | Default `card`: purposeful framed work surface, no routine shadow. `group`: borderless meaningful surface. `flat`: canvas-colored, no frame/radius, 8dp vertical padding and 4dp gaps        |
| `ListRow` / `BoardRow` / `TaskRow` / `NotificationRow`           | Data/callback presentation; independent row and trailing actions, wrapping at large font sizes; never nest a trailing interactive control inside the row press target                        |
| `CardPreview`, `BoardTile`, `StatTile`                           | Purposeful work/summary surfaces remain valid; do not turn every productivity row into one                                                                                                   |
| `Chip` and aliases, `SegmentedControl`, `Checkbox`               | Real accessible selection/check state and a consistent decorative check glyph; interactive targets remain 48dp, static metadata can be smaller                                               |
| `Avatar` / `AvatarStack`                                         | Preserve initials/error fallback; private-media source and resource/session fencing remain owned by existing loaders                                                                         |
| `BottomSheet`, `Dialog`, `ConfirmDialog`, `UnsavedChangesPrompt` | Stable dismiss/dirty/pending behavior; reduced motion by default, fixed title/close header, scrolling body, safe footer and keyboard avoidance; no dismissal while a confirmation is pending |
| Loading/empty/error/offline/snackbar/progress                    | Honest caller-provided state; clear status text, accessible feedback, no decorative gradients or invented success                                                                            |

Example: a continuous list uses `ListRow` siblings and `Separator` between rows. Use `Surface` for a Kanban preview or a meaningful group, not a wrapper around every row. `VirtualSections` supplies quiet separators and retains its existing pagination, windowing, keys and refresh contract. Feature-specific metadata ordering and grouping are still owned by MOB-47–49.

### Icons

`Icon({ name, size?, color? })` is decorative; the owning button/row must supply its accessible name. Use `sizes.iconSmall` (16) for metadata, `sizes.icon` (20) for actions and `sizes.iconLarge` (24) for major navigation/feedback. Assets share an original 24px grid and 1.8px stroke. Do not substitute text characters for overflow, checks, stars, visibility or navigation glyphs.

`iconSources` exposes the same checked-in PNG family to Android `NativeTabs`; iOS retains its existing native SF Symbol adapter. The selected Android glyph sits on a quiet indigo tint. `scripts/generate-ui-icons.mjs` reproduces 1x/2x/3x assets through Expo's installed image pipeline; no native renderer, runtime dependency or third-party artwork is added. The official logo is independent of this registry and must not be regenerated.

### Inbox unread lifecycle

`InboxUnreadProvider` is mounted in the existing authenticated/data/theme provider tree. `useInboxUnread()` projects the existing authorized `unreadOptions` query into navigation; it is not another count store. An absent provider (navigation-only gallery), unresolved session, offline/background state, pending/ambiguous write, count error or refetch yields `undefined`, never an invented zero or previous-account count. A verified zero removes the visual badge; positive counts use `compactUnread` (99+) while the accessible tab name carries the exact count.

The provider shares session/generation query keys, retry budget and `inboxCommands` state with Inbox. Read/read-all reuse existing resource fencing, eviction and invalidation. Inbox focus/unmount now owns only list eviction/cancellation; the root count observer survives tab switches. Logout/account change still cancels and removes private queries before the next identity publishes. Background/offline transitions fence in-flight count responses, and foreground/reconnect revalidate. Incoming hints use the existing bounded realtime coordinator. No polling, new socket, duplicate push listener, list prefetch or optimistic count arithmetic is introduced. The navigation tree retains a stable position across authentication changes, preserving pending deep-link/return-target ownership.

### Visual variance and evidence

The approved conceptual two-line task studies establish hierarchy and visual language. Existing feature metadata, permissions, timezone hints, filters and loaded-count semantics remain present in this foundation delivery; full feature-screen compositions remain MOB-47–49 work. Auth frames retain their routes, validation and interaction flow, adopting neutral surfaces and the shared icon/type vocabulary. Settings rows consume the same typed icon registry without changing section order or routes. Board management actions wrap below the title rather than squeezing it. No mockup imagery is used as runtime UI.

Current Android screenshots and exact verification are linked in the [MOB-46 implementation record](../tasks/frontend/mob-46-design-system.md). These native screenshots, not the HTML studies, are implementation acceptance evidence.
