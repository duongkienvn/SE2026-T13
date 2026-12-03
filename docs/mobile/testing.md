# Mobile testing and local Android builds

Install from the repository root with `pnpm install --frozen-lockfile`. Build
shared first when running mobile commands directly:

```powershell
pnpm --filter @kanban/shared build
pnpm --filter @kanban/mobile lint
pnpm --filter @kanban/mobile typecheck
pnpm test:mobile
pnpm bundle:mobile
```

Jest Expo and React Native Testing Library use the pinned Expo/React Native
versions. `test/render-native.js` supplies theme and safe-area metrics. Existing
component and Router tests cover accessibility, error/loading/disabled states,
keyboard, sheets, Back, malformed links and fail-closed navigation. The typed
`test/auth/support.ts` and `test/query/support.ts` provide fake clock, storage,
session and MOB-04 transport/data boundaries. `test/fixtures/native-lifecycle.ts`
drives the actual network and AppState interfaces without native hardware.
Fixtures are test-only and never supply runtime business data. Existing tests mock native modules at their consumption boundaries. The implemented native Socket.IO client is covered by `test/realtime/` and component tests; `pnpm --filter @kanban/mobile test:realtime:local` is a separate live smoke, with its prerequisites in the [realtime guide](realtime.md).

The unchanged CI `Quality checks` job uses a frozen install and root lint, test,
build, infrastructure and formatting gates. Mobile's workspace build includes
typecheck and Android Metro export; no Android SDK or EAS cloud build is needed
on the runner. CD's separately owned mobile-only path filtering remains in place;
mixed changes still trigger it. JS export does not demonstrate an installable app.

For a local standalone APK, install JDK 17 and Android SDK tools as described in
[development.md](development.md). In PowerShell start an emulator with
`emulator -list-avds` and `emulator -avd <name>`, then check `adb devices`.
With the required SDK packages installed:

The current native graph requires Platform 37.0, Build-Tools 37.0.0 and 36.0.0,
NDK 27.1.12297006 and CMake 3.22.1. Native dependencies also use Platform 36.
Use a short checkout path without spaces for Windows native builds. This
repository's long Windows path hit Hermes command quoting and CMake/Ninja's
260-character object-path limit; a drive alias alone did not resolve pnpm's
physical paths. These are native build limitations, independent of Metro tests.

```powershell
pnpm --filter @kanban/shared build
pnpm --filter @kanban/mobile exec expo prebuild --platform android
Push-Location apps/mobile/android
./gradlew.bat assembleRelease
Pop-Location
New-Item -ItemType Directory -Force apps/mobile/apk | Out-Null
Copy-Item apps/mobile/android/app/build/outputs/apk/release/app-release.apk apps/mobile/apk/kanvexa-mob07-preview.apk
adb install -r apps/mobile/apk/kanvexa-mob07-preview.apk
```

Inspect the generated signing config: debug signing is for local testing only.
Generated native files and APKs are ignored. Current session guards remain enabled even if the historical navigation-preview flag is set; the false-returning compatibility guard and EAS preview `0` are retained and tested. Use real authentication for private-route acceptance. Public variables must never contain credentials. Use a designated non-production service or no API.
Stop Metro before checking launch, navigation, Back, keyboard, safe areas and
logcat. Expo Go and debug builds generally need Metro; the release APK embeds JS.
EAS profiles are configuration only and do not authorize cloud builds or store
submission. iOS native builds and simulator tests require macOS and Xcode.

## Historical MOB-07 cloud preview

For the MOB-07 acceptance run, the owner separately authorized one EAS cloud
preview build after local Windows builds failed. The uploaded source came from
commit `c3eb7a8`; staging changed only the preview build configuration to select
the `preview` environment, force navigation preview to `0`, and use
`https://example.invalid/api` / `https://example.invalid` as non-production
public URLs. No fixture data or authentication bypass was added.
The archive retained the pnpm workspace/shared package and excluded generated
native projects, node_modules, environment files and local caches.

```powershell
# Run from apps/mobile after reviewing the archive and public environment.
npx --yes eas-cli@27.7.2 build --platform android --profile preview --non-interactive --freeze-credentials --no-wait
```

`--freeze-credentials` used the existing development application keystore;
there was no credential creation or store submission. A cloud build still needs
explicit authorization for future runs. The build record is linked in the
[MOB-07 verification record](../tasks/frontend/mob-07-mobile-testing.md).

## Verification boundaries and final handoff

MOB-50's dedicated full integrated regression/accessibility/APK campaign was **intentionally skipped by the project owner**. MOB-51 validates documentation and safe cleanup with existing quality gates; it does not replace that campaign, build/sign a new APK, provision providers, deploy production or submit to either store.

| Evidence                                                                                                                                                                                       | What it establishes                                                                                     | Remaining boundary                                                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root/shared/backend/Web/mobile tests, lint and typechecks                                                                                                                                      | Automated contracts and covered component behavior for the tested source snapshot                       | Mocked HTTP/native boundaries do not prove every device/provider workflow                                                                                        |
| Android Metro/Hermes export plus `verify-native-bundle.mjs`                                                                                                                                    | A production JS graph with shared ESM, approved branding and no forbidden Web/server/gallery imports    | No Gradle compile, install, signing, device boot or store approval                                                                                               |
| [MOB-07](../tasks/frontend/mob-07-mobile-testing.md) preview and APK evidence                                                                                                                  | The historical authorized build/client and journeys actually recorded there                             | Earlier binary/revision is not a release artifact for current source                                                                                             |
| [MOB-42 issue #327](https://github.com/duongkienvn/SE2026-T13/issues/327) and [MOB-46 Android evidence](../tasks/frontend/mob-46-design-system.md#current-android-evidence)                    | Scoped Android/local-API verification and retained native foundation captures                           | Not a full integrated post-MOB-49 campaign                                                                                                                       |
| [MOB-47](../tasks/frontend/mob-47-core-screens-redesign.md), [MOB-48](../tasks/frontend/mob-48-productivity-screens-redesign.md), [MOB-49](../tasks/frontend/mob-49-auth-settings-redesign.md) | Merged compositions and review/regression follow-ups                                                    | Original screen-family records lack complete curated native screenshot matrices; isolated component harnesses are narrower than real-account integrated journeys |
| iOS/VoiceOver and spoken TalkBack                                                                                                                                                              | No completed closeout campaign is claimed                                                               | macOS/Xcode, suitable devices and spoken screen-reader sessions are still needed                                                                                 |
| Native Google, remote push, private media/export OS handoffs                                                                                                                                   | Adapters/contracts and provider gates are implemented; individual task records state their own evidence | Compatible builds, provider credentials, physical-device/provider and OS lifecycle checks remain partial or unexecuted                                           |

Keep evidence tied to its source revision, build type, API target, device/OS, font/theme and actual commands. Concept studies in `docs/mobile/assets/` are design approvals; retained PNGs under `docs/design/screens/implementation/` are scoped implementation evidence. Neither implies universal platform verification. [Current status](KANVEXA_MOBILE_ROADMAP.md#current-implementation-and-closeout-status) and the [MOB-51 record](../tasks/frontend/mob-51-final-documentation-cleanup.md) are the closeout navigation points.

Use the root CI commands unchanged: `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:infra`, `pnpm format:check`. Root tests include the full mobile Node and component suites and build shared first. Standalone mobile checks above exercise the same package scripts. Live PostgreSQL/realtime/profile/deletion scripts require controlled disposable targets and are separate from those gates; inspect setup/cleanup before running them. This closeout does not rerun every historical live integration.

For a frontend timeout or intermittent assertion, retain the original failure, rerun the affected unchanged case in isolation and report the final suite outcome separately. Bounded local worker concurrency may reduce contention without changing assertions, timeouts or CI policy. Do not use `--forceExit`, skip tests or substitute an end-of-line override for the exact CI formatting gate. On Windows, distinguish checkout CRLF from content formatting and normalize only local line endings without introducing unrelated Git changes.
