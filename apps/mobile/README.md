# Kanvexa Mobile

Kanvexa's Expo/React Native client shares the NestJS REST/Socket.IO backend and compiled `@kanban/shared` contracts with Web. Expo Router owns Home, My Tasks, Boards and Inbox tabs, with supporting stacks and sheets. The implemented [Quiet Precision design system](../../docs/mobile/MOB-46-DESIGN-SYSTEM.md) preserves the official identity and accessible native controls.

Implemented screens cover authentication/recovery, Home, Workspace/Board management, Kanban/Card detail, labels/checklists/attachments/comments, Table/Calendar, My Tasks/Search/Inbox, activity/presence, profile/preferences/security, privacy/deletion and authorized exports. Native Google and remote push remain dependent on suitable builds and provider configuration. See [current roadmap/status](../../docs/mobile/KANVEXA_MOBILE_ROADMAP.md#current-implementation-and-closeout-status) for delivery history and limitations.

From the repository root:

```powershell
pnpm install --frozen-lockfile
Copy-Item apps/mobile/.env.example apps/mobile/.env
# Select an authorized local API in that file before using private data.
pnpm dev:mobile
# Or launch an already running Android emulator / attached Android device:
pnpm dev:mobile:android
```

The root wrappers build `@kanban/shared` before starting Metro. For direct commands
in this package, first run `pnpm --filter @kanban/shared build` at the root.

`EXPO_PUBLIC_API_BASE_URL` includes `/api`; Socket.IO derives its validated origin from it. Android emulators use `10.0.2.2` to reach the host; physical devices need a reachable LAN address or `adb reverse`. Public variables are bundled into the client and must never contain secrets. Follow the [setup guide](../../docs/mobile/development.md) for the disposable local backend, networking, SDK/JDK prerequisites and pinned dependencies.

`pnpm test:mobile` runs all Node/Metro and Jest component tests. `pnpm --filter @kanban/mobile lint` and `pnpm --filter @kanban/mobile typecheck` check native code. `pnpm bundle:mobile` exports/verifies Android JavaScript; root `pnpm build` also performs that export. Native debug/APK/iOS compilation and signing are separate operations, documented in the [APK guide](../../docs/mobile/testing.md).

The SecureStore session owner, Query/resource fences, REST transport and Socket.IO lifecycle are documented in [session](../../docs/mobile/session.md), [network](../../docs/mobile/network.md), [realtime](../../docs/mobile/realtime.md) and [implemented architecture](../../docs/mobile/KANVEXA_MOBILE_ARCHITECTURE.md#implemented-native-boundaries). Credentials and private media/export files remain scoped to the initiating identity; logout/access loss cleans protected state. `InboxUnreadProvider` projects the existing authorized unread query at app lifetime rather than owning another count store.

MOB-50's dedicated integrated regression campaign was intentionally skipped by the owner. Automated checks, retained Android evidence and unexecuted native/provider checks are distinguished in the [verification boundaries](../../docs/mobile/testing.md#verification-boundaries-and-final-handoff). No store release is implied.

See the [testing and local APK guide](../../docs/mobile/testing.md) for harness,
CI and Android validation instructions.
