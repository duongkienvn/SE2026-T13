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

Implementation APIs, exact verification and current native screenshots are recorded in the MOB-46 task record when verified. The original ten image groups remain historical interaction/context references. Their feature-screen compositions are migrated by MOB-47–49, not by this foundation issue.
