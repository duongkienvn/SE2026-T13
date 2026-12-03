# MOB-47 — Quiet Precision core screens

## Scope

Implements [#336](https://github.com/duongkienvn/SE2026-T13/issues/336) on `feat/mobile-core-screens-redesign`. It composes Home, Boards/Workspaces, the Board shell and Kanban, Card Detail, and Board management on the merged MOB-46 foundation ([design-system handoff](../../mobile/MOB-46-DESIGN-SYSTEM.md)). Only composition, hierarchy and density change. Data flow, permissions, query keys, mutations, routes and accessible names are unchanged. No new dependency, API/backend/schema change or MOB-48/49 screen is included.

The shared rules applied throughout:

- One visible title per screen. The native stack header supplies Back on private screens, so the redundant in-screen header and logo are removed.
- Lists are continuous rows with separators inside one framed group, not a card per row.
- Kanban previews keep their own card frames as work surfaces.
- Registry icons replace text glyphs (`⋯`, `✓`, `›`, `•`).
- A row and its trailing control are separate press targets. No interactive control is nested inside another.
- Targets stay at least 48dp, and compact layouts stack below 300dp or under large font scale.
- Navigation uses chevron rows. State changes (restore, archive, remove sample) stay explicit full-width buttons, and destructive ones keep their destructive styling and confirmations.

## Screens

| Area                   | Composition                                                                                                                                                                                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Home                   | `TabHeader` title only. Greeting is section text without a header role. Totals are compact side-by-side tiles. Up next is continuous rows with right-aligned due text. Starred/Recent boards sit in one framed group, and empty states are quiet text lines instead of empty frames.             |
| Boards directory       | Workspace switcher is a quiet trigger with a chevron and a check icon on the selected option. Workspace overview is an icon button beside it. One search row, then one scrollable chip line combines status and sort. Board rows share a `BoardGroup`. Starred and shared boards are compact.    |
| Workspace management   | Identity row, then one "Manage" group of navigation rows (Edit, Members, Guests, Permissions, Activity). Recent boards, then membership and lifecycle actions. Member, guest and invitation rosters use one search row and grouped rows, with icon buttons for actions and revoke.               |
| Board shell + Kanban   | One title row (artwork, name, workspace caption, star, actions). A context row holds presence, read-only status, members and settings. A views row holds the Board/Table tabs, Calendar and Add column. Lanes are neutral with a count pill. Card actions are an overlay sibling of the preview. |
| Board filters          | Catalogs are disclosure rows exposing expanded state and the selected count. Column, Due date and Sort by are section headings.                                                                                                                                                                  |
| Card Detail            | Compact header without the logo. Plain `Board · Column` breadcrumb. Title row with Edit title. Description is plain text. Checklists, Attachments and Comments share one `CardSectionTitle` heading treatment.                                                                                   |
| Board settings/members | Details is a grouped label/value list. Sharing and Manage board are chevron rows. Restore/Archive/Remove sample remain buttons. Move-sheet consequences use icons, with the Private warning in warning colour. Board members is one separated list.                                              |

Board export and the shared export panel are left as they are because MOB-49 owns the account export composition. The `BoardTable` row glyph is MOB-48 scope.

## Verification

Each step ran `tsc --noEmit`, eslint, Prettier on the changed files and its affected component suites. Each step added a layout regression test and had it mutation-checked twice. Every mutation (for example, restoring a framed empty group, nesting card actions, restoring a full-width navigation button or a text bullet) made the new test fail, and the source was restored. The 251-member workspace regression stayed green.

The final branch-wide results are recorded in the pull request.

## Native evidence blocker

### Merged review follow-up

[PR #340](https://github.com/duongkienvn/SE2026-T13/pull/340) subsequently replaced the Card Actions overlay with a normal-flow 48dp sibling column beside the preview. Labels, title and metadata stay outside the actions target; Card opening remains independent. `apps/mobile/test/board-kanban-actions.component.test.js` covers multiple labels, independent presses and disabled/read-only/archived behavior. The screen table above describes the initial delivery composition; its overlay description is superseded by this fix.

The original evidence limitation below remains historical. Isolated Android component-harness checks performed during review follow-up are not a full native screen-family campaign. MOB-50 was later intentionally skipped by the owner; see [final verification boundaries](../../mobile/testing.md#verification-boundaries-and-final-handoff).

No Android SDK or emulator is installed on the implementing Windows host, so native screenshots were **not** captured. The changes are covered by component tests only, which check structure, roles, names and sizing. They do not prove rendered appearance, wrapping at 320dp, 130%/160% text or dark-theme contrast on a device. Before closing #336, someone with an emulator needs to capture light and dark, normal and narrow/160% evidence of each screen above into `docs/design/screens/implementation/mobile/mob-47/`, using MOB-46's real-API, no-bypass method. iOS and spoken screen-reader sessions are also not verified.
