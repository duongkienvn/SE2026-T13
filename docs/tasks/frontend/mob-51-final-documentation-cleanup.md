# MOB-51 — Final documentation, safe cleanup and handoff

Implements [issue #343](https://github.com/duongkienvn/SE2026-T13/issues/343) on `chore/final-documentation-cleanup`, branched from `origin/main` at `2f4ddcd0` on 2026-12-03. The starting tree was clean. MOB-46–49 were confirmed merged in PRs [#339](https://github.com/duongkienvn/SE2026-T13/pull/339), [#340](https://github.com/duongkienvn/SE2026-T13/pull/340), [#341](https://github.com/duongkienvn/SE2026-T13/pull/341) and [#342](https://github.com/duongkienvn/SE2026-T13/pull/342).

## Documentation changes

- Refreshed the root README and project overview for Web plus native clients, actual feature coverage, workspace ownership, prerequisites, setup/build/test commands, production Web link and qualified handoff status.
- Updated system/backend/Web/shared architecture and developer guidance for REST authority, shared ESM/CommonJS exports, session/account/resource isolation, permissions, post-commit Socket.IO hints, background reminder/email/push ownership and independent enablement flags. No Redis/mobile backend is implied.
- Replaced mobile bootstrap/future-screen descriptions with implemented navigation, feature coverage and supported local setup. Documented the existing disposable local backend, emulator/LAN/USB addressing, derived socket origin, public environment boundaries and native Google build requirements.
- Added implemented boundaries ahead of the historical mobile architecture proposal and preserved the original design studies. Quiet Precision remains the authoritative handoff; old MOB-02/03 descriptions are clearly historical.
- Reconciled the mobile roadmap's revised P7A/P7B issue meanings, merged redesigns and owner-skipped MOB-50. Historical release proposals remain archival, not completed-release claims.
- Preserved original task evidence and added MOB-47–49 review follow-up notes for the independent Card Actions column, Inbox target/header/recovery fixes, and canonical formatting. Clarified automated, scoped Android, native-provider and unexecuted platform verification boundaries.

## Cleanup decisions

No source, dependencies, assets, task records, migrations, deployment configuration, academic submissions or historical evidence were deleted. No runtime, schema, API, permission, UI, lockfile or CI-policy changes were made.

| Candidate / decision                               | Evidence and justification                                                                                                                                                                                                                                                     |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Auth helpers retained                              | `AuthIcon` still serves Verify Email; `AuthLink` still serves sign-in/sign-up/recovery. Removing them after MOB-49 would break supported screens.                                                                                                                              |
| Navigation preview compatibility retained          | The runtime guard returns false even when the old flag is set. Node/router tests and EAS preview `0` deliberately preserve that security contract. Corrected stale documentation instead of removing the guard/configuration.                                                  |
| Native icons, galleries and design assets retained | Static registries and native tabs consume generated PNGs; the generator and galleries support development/evidence. A file not referenced by one screen is not proof it is obsolete. Approved and historical assets remain intact.                                             |
| Dependencies retained                              | Workspace/build/native-config dependencies can have implicit tooling/plugin use. No dependency was demonstrated obsolete; no upgrades or speculative removal.                                                                                                                  |
| Local artifacts remain excluded                    | Existing ignore rules cover node_modules, dist, native projects/APKs, caches, logs, environment files and signing material. The tracked-file audit found no matching diagnostic/build output requiring removal. Static icon sources/assets are intentional build inputs.       |
| Local Google provider file ignored                 | `app.config.ts` consumes optional `GOOGLE_SERVICES_JSON`. Added only `apps/mobile/google-services.json` to `.gitignore` for this local provider input; authorized builds must supply their provider file privately. No provider file or credential was inspected or added.     |
| Stale references corrected                         | Removed bootstrap/no-Socket.IO claims and obsolete current preview-mode guidance; retained historical records with explicit precedence notes. Local links, fragments, paths and documented script names are checked separately from executing migration/native/store commands. |

Diagnostic helpers and logs used for this audit live only under ignored `apps/mobile/.expo/`; they are not delivery artifacts. Uncertain candidates were retained. Git history and original evidence were preserved.

## Verification and baseline comparison

Local environment: Windows, Node 22.17.0 and pnpm 10.18.3. CI remains configured for Node 22.13.0/pnpm 10.18.3; no workflow or toolchain policy was edited.

Application source is unchanged from the starting snapshot. Baseline/final application checks on that same source are reused; documentation/ignore changes receive final formatting, link/path and diff checks. No acceptance result is inferred from a historical task count.

| Command / check                                                | Result                                                                                                                                            |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm --filter @kanban/mobile lint`                            | PASS                                                                                                                                              |
| `pnpm --filter @kanban/mobile typecheck`                       | PASS                                                                                                                                              |
| `pnpm lint`                                                    | PASS                                                                                                                                              |
| `pnpm test:infra`                                              | PASS — 25 tests                                                                                                                                   |
| Shared build / contract tests through root gates               | PASS — 20 shared tests                                                                                                                            |
| Initial `pnpm test` baseline                                   | FAIL — shared/backend passed (1,378 backend tests / 128 suites); frontend 1,676 passed / 1 failed. See intermittent baseline below.               |
| Focused unchanged `BoardNavigation.test.tsx` rerun             | PASS — 18 tests                                                                                                                                   |
| Full controlled `pnpm test` retry                              | FAIL — shared/backend passed again; frontend 1,676 passed / 1 failed at invitation-decline focus. No tests or application code changed.           |
| Focused unchanged `AcceptInvitation.test.tsx` rerun            | PASS — 27 tests                                                                                                                                   |
| Full mobile Node/component tests                               | PASS — `pnpm test:mobile`: 685 Node tests, 714 component tests / 68 suites                                                                        |
| `pnpm build`, including verified Android export                | PASS — all workspace builds, mobile typecheck and 3.7 MB Android bundle; verifier confirmed 1,691 native sources, shared ESM and approved logo    |
| Exact `pnpm format:check`                                      | PASS — existing configuration, no end-of-line override                                                                                            |
| Local documentation links/fragments and script/path validation | PASS — 414 local links/fragments, 39 documented script mappings and 12 configuration/evidence paths; no migration/native/store operation executed |
| `git diff --check` and scope review                            | PASS — documentation plus the local-provider ignore rule; application, tests, dependencies, lockfile, migrations and workflows unchanged          |
| Production Web URL                                             | PASS — read-only `HEAD https://kanvexa.tech` returned HTTP 200; no application login, provider or deployed-revision audit                         |

### Intermittent unchanged frontend baseline

The initial root run used workspace concurrency 1 and `VITEST_MAX_WORKERS=2`. `BoardNavigation.test.tsx:172` reported two `board:join` requests where one was expected during Kanban → Members → Settings → Kanban navigation. The same complete 18-test file passed in isolation with one worker. A full one-worker retry failed a different unchanged assertion: `AcceptInvitation.test.tsx:133` expected focus on the declined-invitation heading. That complete 27-test file also passed in isolation. Both root runs passed all shared/backend tests; each frontend run passed 1,676/1,677 tests. The root command stopped before mobile, which was therefore run separately.

The underlying cause is not established; reduced concurrency did not eliminate the intermittent failures. No assertion, timeout, full-suite selection, application source or CI policy was weakened. These local full-run failures remain disclosed rather than being relabeled passes because isolated reruns succeed. Hosted CI is a separate result, not a retroactive pass for either local invocation. Further frontend lifecycle/focus investigation is outside this documentation/cleanup issue.

Diagnostic reruns, from the repository root with `VITEST_MAX_WORKERS=1`:

```powershell
pnpm --filter @kanban/frontend exec vitest run src/features/boards/pages/BoardNavigation.test.tsx
pnpm --filter @kanban/frontend exec vitest run src/features/workspaces/invitations/AcceptInvitation.test.tsx
```

Documentation validation used a local ignored helper to resolve relative Markdown/HTML links and GitHub-style heading fragments, compare package-script names to manifests, and check the cited configuration/evidence paths. The helper is a closeout diagnostic, not a newly supported repository command. Paths to generated APKs and migration/native commands were checked against existing scripts and historical evidence, without creating those artifacts or mutating a database.

The separate PostgreSQL/live integration suites, Docker deployment/image smoke, new APK compilation/signing, full native regression, provider provisioning and store/production operations were not run in this documentation closeout. Migration and native-build instructions were validated against scripts/configuration and retained task evidence; they were not executed against a database or signing service. Baseline logs contain synthetic test output and remain local/ignored.

## Final project handoff

The implemented Web/backend/shared/native application and Quiet Precision MOB-46–49 compositions are handed off through current overview/setup/architecture/status documentation. Historical task records, designs, assignment material and migrations remain available.

**MOB-50 is intentionally skipped by the project owner, not completed or passed.** MOB-51 does not substitute for a full integrated native acceptance campaign. iOS/VoiceOver, spoken TalkBack, configured native Google/remote push, OS media/export lifecycles and complete post-redesign native screenshot matrices retain the limits documented in the [mobile testing guide](../../mobile/testing.md#verification-boundaries-and-final-handoff). Earlier APK/Android captures establish only their recorded source/build/journeys. There is no new release, deployment or store-readiness claim.

Hosted CI/review outcomes belong to this branch's PR checks and review threads; local results above do not predeclare that outcome. The PR must disclose any remaining quality-gate failure, and must not self-merge.
