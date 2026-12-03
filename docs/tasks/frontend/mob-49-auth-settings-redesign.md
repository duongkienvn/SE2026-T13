# MOB-49 — Redesign native authentication, account and settings screens

## Scope and approval

Implements [#338](https://github.com/duongkienvn/SE2026-T13/issues/338) on `feat/mobile-auth-settings-redesign`. Applies the Quiet Precision design system (MOB-46) to every authentication, account management and settings screen in the mobile app.

This is the composition redesign that MOB-46 deferred: auth frames, sign-in/up flows, password recovery, Google sign-in, settings hub, profile editor, email change, security, connected accounts, appearance, regional preferences, notification preferences, push/quiet hours, data privacy and board export panels.

No new dependency, router migration, API/backend/schema change, production mutation or feature addition is included. All changes are visual: typography, spacing and component composition.

## Design changes applied

| Pattern               | Before                        | After                                             |
| --------------------- | ----------------------------- | ------------------------------------------------- |
| Status/helper text    | `typography.body`             | `typography.caption`                              |
| Section headers       | `typography.section`          | `typography.caption` uppercase, 0.5 letterSpacing |
| Scroll padding        | `spacing.xl`                  | `spacing.lg`                                      |
| Content gap           | `spacing.lg`                  | `spacing.md`                                      |
| AppHeader subtitle    | `"Your account"`              | removed                                           |
| Auth form field icons | `leading={<AuthIcon ...>}`    | removed (cleaner fields)                          |
| Auth frame logo       | 40 px with wordmark row       | 32 px centered alone                              |
| Auth frame title      | `typography.display`          | `typography.title`                                |
| Auth frame subtitle   | `<AuthText>`                  | `<Text style={typography.caption}>`               |
| Auth Back button      | `<AuthLink>`                  | `<Button variant="link">`                         |
| Icon wrappers         | 36 px border-radius container | Direct `<Icon>` component                         |
| Settings section gap  | `spacing.sm`                  | `spacing.xs`                                      |

## Files changed

20 files across 8 feature directories:

- `features/auth/` — components.tsx, SignInScreen.tsx, SignUpScreen.tsx, RecoveryScreens.tsx, GoogleSignIn.tsx
- `features/settings/` — SettingsScreen.tsx
- `features/profile/` — ProfileScreen.tsx, ChangeEmailScreen.tsx
- `features/security/` — SecurityScreen.tsx, ConnectedAccountsScreen.tsx
- `features/preferences/` — components.tsx, AppearanceScreen.tsx, PreferencesScreen.tsx
- `features/notifications/preferences/` — NotificationPreferencesScreen.tsx, PreferenceSections.tsx
- `features/exports/` — DataPrivacyScreen.tsx, ExportPanel.tsx, BoardExportSection.tsx
- `features/push/` — context.tsx, schedule/PushScheduleScreen.tsx

## Verification

| Gate                                 | Result                                          |
| ------------------------------------ | ----------------------------------------------- |
| TypeScript (`tsc --noEmit`)          | Clean (3 pre-existing test-only errors on main) |
| ESLint (`pnpm --filter mobile lint`) | Clean                                           |
| Tests (`pnpm --filter mobile test`)  | 685 pass, 0 fail                                |
| Prettier                             | All 20 files formatted                          |

## Blocker

### Merged review follow-up

[PR #342](https://github.com/duongkienvn/SE2026-T13/pull/342) merged the latest MOB-47/48 source without auth/account/settings source conflicts and retained all three task-index entries. The task record was formatted with the existing Prettier configuration; the exact CI formatting command passed. Historical package shorthand/counts in the original table above are not current command guidance: use `@kanban/mobile` and the [testing guide](../../mobile/testing.md). Current closeout verification is recorded in [MOB-51](mob-51-final-documentation-cleanup.md).

The original native evidence limitation below was not resolved by a JS export or by merging this PR. MOB-50 was intentionally skipped by the owner; no full integrated native acceptance campaign is claimed.

No Android SDK configured for native screenshots in this environment. Visual verification deferred to reviewer with device access.
