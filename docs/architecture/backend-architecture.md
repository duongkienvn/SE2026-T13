# Backend Architecture

## 1. Tổng quan

Backend Kanvexa là NestJS modular monolith, xử lý business logic, authentication/authorization, PostgreSQL và post-commit realtime publication. Xem [project overview](../project-overview.md) cho khả năng sản phẩm và [developer guide](backend-developer-guide.md) cho DTO/serialization conventions.

`AppModule` hiện tích hợp Auth, Users, Boards/BoardMembers, Columns, Cards, Labels, Comments, Activities, Workspace API, Productivity, Search, Notifications, Exports và Realtime. API/UI cho Workspace membership/invitations, Board visibility, Card children, account privacy và exports đã có; backend không còn là foundation skeleton. Entities nằm trong `src/api/<feature>/entities/`, migrations trong `src/database/`, mail/storage/worker concerns ở backend, và realtime là layer cross-cutting.

Backend không phải là nơi lưu trữ UI state; backend là source of truth cho dữ liệu nghiệp vụ và các thay đổi trạng thái board.

## Current client and worker boundaries

Web (`apps/frontend`) and native (`apps/mobile`) share this API, PostgreSQL schema, authorization and post-commit publication boundary. There is no mobile-specific database or Redis service. `src/api/push/` is also implemented and integrated through the notification modules. Native requests preserve Board/Workspace capability checks, archived rules and response allowlists.

`TaskNotificationWorker` runs inside NestJS when `TASK_NOTIFICATION_JOBS_ENABLED` is enabled; its scanner/dispatcher use PostgreSQL-backed state and bounded batches. Task email additionally requires `TASK_NOTIFICATION_EMAIL_ENABLED` and configured mail delivery. `PushWorker` is separately gated by `PUSH_NOTIFICATIONS_ENABLED` and provider configuration; it drains delivery work and releases owned leases on shutdown. These workers do not require an external queue daemon. See [system architecture](system-architecture.md#background-processing-and-notification-delivery) and [production configuration](../deployment/production.md).

Fixed-expiry JWTs, server-side credential-version invalidation, REST authorization and socket receive-grant revocation apply to both clients. There is no refresh-token endpoint. Notifications/read state remain authoritative in PostgreSQL; delivery failures and missed hints require reconciliation.

---

## 2. Feature-Based Modular Architecture

### Historical foundation layout

Business code được tổ chức theo domain. Cây dưới đây giữ layout của Database Foundation ban đầu, không phải inventory đầy đủ hiện tại. Các API area đã bổ sung gồm `workspaces`, `labels`, `productivity`, `search`, `notifications` và `exports`; `cards`/`users` cũng có các subfeature riêng.

```text
apps/backend/src/
├── api/
│   ├── activities/entities/activity.entity.ts
│   ├── board-members/entities/board-member.entity.ts
│   ├── boards/entities/board.entity.ts
│   ├── cards/entities/
│   │   ├── card.entity.ts
│   │   └── card-assignee.entity.ts
│   ├── columns/                 # Column Management REST API (E1)
│   │   └── entities/board-column.entity.ts
│   ├── comments/entities/comment.entity.ts
│   ├── auth/                 # register, login, logout, JWT guard
│   ├── users/                # User entity và profile API
│   └── health/
├── common/
│   └── enums/database-enums.ts
├── database/
│   ├── migrations/
│   ├── data-source.ts
│   └── database-options.ts
├── realtime/
├── app.module.ts
└── main.ts
```

Trong đó:

- Mỗi feature trong `api/` sở hữu entity của domain mình; `CardAssignee` thuộc feature `cards`. `auth` là feature riêng cho xác thực, không sở hữu `User` entity.
- Các enum backend dùng chung giữa nhiều feature hiện nằm trong `common/enums/`. Nếu contract tương ứng được đưa vào `packages/shared`, cần tái sử dụng định nghĩa chung thay vì nhân đôi enum.
- `database/` chỉ giữ database infrastructure, DataSource và migrations; không giữ business entities.
- TypeORM discovery nạp entities từ `api/**/entities/` và migrations từ `database/migrations/` theo đúng đuôi `.ts` khi chạy source hoặc `.js` khi chạy build.
- `api/health/` là module hiện có; `realtime/` vẫn là layer cross-cutting.

### Application foundation hiện có

`AppModule` tích hợp global `ConfigModule`, TypeORM và `nestjs-pino`. `main.ts` khởi tạo HTTP app; `http-application.ts` cấu hình Helmet, CORS, prefix, validation, exception filter, Swagger và shutdown hooks. Các thành phần dùng chung có implementation thực tế nằm trong `config/`, `common/dto/`, `filters/` và `logging/`. Không có business controller/service giả trong foundation.

- `NODE_ENV`: `development`, `test` hoặc `production`; mặc định `development`.
- `API_PORT`: cổng backend, mặc định `3000`; `API_PREFIX`: prefix REST, mặc định `api`.
- `CORS_ORIGINS`: danh sách origin chính xác, ngăn cách bằng dấu phẩy. Development mặc định `http://localhost:5173`; production bắt buộc cấu hình tường minh. Browser request từ origin ngoài danh sách không nhận CORS allow header.
- `LOG_LEVEL`: Pino level; mặc định `debug` ở development/test và `info` ở production. Development dùng `pino-pretty`; các môi trường khác xuất JSON ra stdout/stderr.
- `SWAGGER_ENABLED`: chỉ nhận `true` hoặc `false`; mặc định bật ở development/test, tắt ở production. Khi bật: UI `/api-docs`, JSON `/api-docs-json`.
- `JWT_SECRET` là secret bắt buộc, phải có tối thiểu 32 byte và được validate khi Nest khởi động. Không commit secret thật; `.env.example` chỉ có hướng dẫn sinh secret ngẫu nhiên.
- `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USER`, `DATABASE_PASSWORD` giữ conventions hiện tại và được validate khi Nest khởi động. TypeORM CLI vẫn đọc `.env` trực tiếp qua `data-source.ts`, không phụ thuộc Nest ConfigModule.

`GET /health` là liveness check không truy vấn database; `GET /` giữ tương thích với health route cũ. Cả hai ở ngoài `/api`. Liveness trả `{ name, status: "ok" }` với HTTP 200 khi process hoạt động. `GET /health/ready` kiểm tra PostgreSQL bằng `SELECT 1` trong transaction có `SET LOCAL statement_timeout = 1000`; response cũng có timeout 1 giây. Các request readiness đồng thời dùng chung một probe để tránh chiếm nhiều kết nối khi database bị treo. Khi database không sẵn sàng, endpoint trả HTTP 503. Health routes được miễn response wrapping và rate limiting.

#### REST response conventions

- Response thành công REST được interceptor chuẩn hóa thành `{ success: true, statusCode, message, data }`; danh sách phân trang thêm `meta`. `@SkipResponseWrap()` dành cho health, stream hoặc contract ngoại lệ. HTTP status vẫn giữ nguyên; `204` không có body. Dùng `@SerializeResponse(ResponseDto)` hoặc `toResponseDto()` với `@Expose()` để giới hạn trường trả về, kể cả nested DTO.
- Response lỗi có `{ success: false, statusCode, code, message, timestamp, path }`, thêm `details` cho validation và `requestId` khi có correlation ID. Auth bổ sung `EMAIL_ALREADY_EXISTS` và `INVALID_CREDENTIALS`; các mã nền tảng gồm `BAD_REQUEST`, `VALIDATION_FAILED`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `TOO_MANY_REQUESTS`, `INTERNAL_ERROR`. Validation từ global pipe dùng `forbidNonWhitelisted: true`; nested DTO dùng `@ValidateNested` và `@Type`.
- SQLSTATE `23505` và `23503` được map thành HTTP 409; `EntityNotFoundError` thành 404; lỗi database khác và lỗi bất ngờ thành 500 với thông điệp an toàn. Response không chứa SQL, query parameters hay stack trace. Business errors được định nghĩa tại feature tương ứng khi có yêu cầu.
- List APIs dùng `PageQueryDto` (`page=1`, `limit=20`, tối đa `100`) và `paginateQueryBuilder()` để lấy `data` và `meta` bằng TypeORM; feed theo thời gian dùng `CursorQueryDto` và `paginateCursor()` với timestamp cùng UUID tie breaker. Business list endpoints sử dụng query/DTO phù hợp với contract của từng feature.

`DATABASE_POOL_SIZE` (mặc định 10), `DATABASE_CONNECT_TIMEOUT_MS` (5000) và `DATABASE_SSL` (`false`) dùng chung cho Nest runtime và TypeORM CLI. SSL khi bật xác minh certificate máy chủ; deployment cần cung cấp trust chain phù hợp. SQL query logging tắt để không ghi parameters nhạy cảm. Global HTTP rate limit mặc định 120 requests/60 giây/IP mỗi process; Auth giới hạn login 10 requests/60 giây và register 5 requests/300 giây bằng `@Throttle`. Mặc định `TRUST_PROXY_HOPS=0` không tin forwarded IP headers. Production đặt `TRUST_PROXY_HOPS=1` chỉ khi Caddy là ingress duy nhất và backend không publish port; xem [production deployment](../deployment/production.md). Nếu triển khai nhiều instance, rate limit cần shared storage hoặc enforcement tại ingress.

Request log có `reqId`, method, path, response status và thời gian. `X-Request-Id` hợp lệ từ client được giữ lại; nếu không hợp lệ server tạo UUID và trả cùng header. Logger không ghi raw headers, query, cookies hay request body; các trường nhạy cảm còn được redact. Exception filter log loại lỗi và request ID cho lỗi 5xx, không log SQL hoặc message nội bộ.

Reference implementation: [vndevteam/nestjs-boilerplate](https://github.com/vndevteam/nestjs-boilerplate). Bootstrap, config, filter, logging, Swagger và pagination được điều chỉnh cho NestJS 11 và Kanban; không đưa auth, Redis, cloud logging, Active Record hoặc các dependency nghiệp vụ từ boilerplate vào foundation.

The historical Card Management E2 record describes REST create/list/detail/update/archive/move and
multi-assignee operations in `api/cards/`. It reuses E1's exact ordering helpers
and the same Board row lock for every mutation, preserving Card–Column and
assignee–membership invariants under concurrent requests. No new schema,
transport or realtime business events were introduced in that milestone. Current Card services also support restore, duplicate, dates, checklists and attachments, with post-commit publication. See the
[E2 contract and verification](../tasks/backend/card-management-api.md).

### Original module layout proposal (historical)

Layout sau ghi lại đề xuất ban đầu. Các domain hiện đã có controllers, services, DTOs và entities theo nhu cầu thực tế; không phải các feature còn chờ triển khai. Các thư mục con minh họa trong proposal không tự khẳng định cấu trúc source hiện tại.

```text
apps/backend/src/
├── api/
│   ├── auth/
│   ├── users/
│   ├── boards/
│   ├── board-members/
│   ├── columns/
│   ├── cards/
│   ├── comments/
│   ├── activities/
│   └── health/
├── database/
│   ├── migrations/
│   ├── data-source.ts
│   └── database-options.ts
├── realtime/
│   ├── gateways/
│   ├── services/
│   ├── guards/
│   └── room-management/
├── common/
│   ├── dto/
│   ├── interfaces/
│   ├── types/
│   └── utils/
├── config/
├── decorators/
├── guards/
├── filters/
├── exceptions/
├── constants/
├── utils/
├── app.module.ts
├── main.ts
└── ...
```

Lưu ý:

- `realtime` không phải business domain module; nó là cross-cutting layer cho socket connection, room, presence và broadcast.
- `auth`, `users`, `boards`, `board-members`, `columns`, `cards`, `comments` và `activities` quản lý code theo domain. `auth` dùng `User` từ `users` khi cần; không khai báo một `User` entity thứ hai.

---

## 3. Responsibility của từng layer

### Controller

Controller xử lý HTTP concern:

- nhận request và DTO/input;
- chuyển tham số từ HTTP sang contract của service;
- gọi service phù hợp;
- trả response về client.

Controller chỉ nên tập trung vào request/response; không đặt business logic phức tạp trong controller.

Controller chịu trách nhiệm cho API endpoint như board create, card update, comment create, v.v. Nhưng không quyết định logic nghiệp vụ; logic phải nằm trong service.

### Service

Service là nơi thực hiện business rules và orchestration:

- validate business rule;
- kiểm tra quyền truy cập theo `BoardMember` và role;
- thực hiện transaction khi cần;
- gọi repository hoặc database layer để đọc/ghi dữ liệu;
- tạo `Activity` sau khi action thành công;
- trigger realtime event sau khi persist xong.

Service là trung tâm của backend: nó là nơi quyết định điều gì hợp lệ, điều gì được phép, và điều gì cần được lưu.

### Database layer

Database layer dùng TypeORM theo dạng Data Mapper style với `Repository<Entity>` và `@InjectRepository(...)`. Entity nằm trong feature tương ứng; DataSource và migrations nằm trong `src/database/`.

Các concern chính:

- entities;
- repositories;
- data source;
- migrations;
- schema mapping và query logic.

Khuyến nghị architecture:

```ts
@InjectRepository(Board)
private readonly boardRepository: Repository<Board>
```

Không dùng Active Record nếu chưa có architecture decision mới. TypeORM migration sẽ lưu mọi thay đổi schema; `synchronize: false` phải giữ nguyên.

### Realtime layer

Realtime layer chịu trách nhiệm:

- Socket.IO connection lifecycle;
- authenticate socket connection;
- join/leave room theo board;
- presence tracking;
- broadcast events sau khi business operation được persist;
- room cleanup khi disconnect.

Gateway không chứa core business logic. Gateway chỉ tập trung vào transport / event dispatch; logic nghiệp vụ vẫn ở service và business module.

---

## 4. Business modules

Historically, P2-01 added `api/workspaces/` and `WorkspacesModule`, exporting
`WorkspacesService` for trusted internal lookup/provisioning. `BoardsModule` imports
it; Board creation includes Personal Workspace + ADMIN and Board + OWNER in one
transaction. The PostgreSQL provisioning primitive is also used by the legacy
writer bridge. AuthModule also imports WorkspacesModule, which depends only on
TypeORM and does not import AuthModule. Email registration creates User, Personal
Workspace and ADMIN atomically before sending verification mail after commit.
First-time Google signup provisions in the User/GoogleIdentity transaction;
returning sign-in and account linking do not provision. Signup creates no sample
Board/Column/Card in that foundation milestone. Current `WorkspaceApiModule` now provides discovery, Overview/activity, Members/Guests/invitations, settings/policies, leave and guarded deletion. New-account starter Board onboarding is separately implemented; existing accounts are not backfilled. See [starter onboarding](../tasks/backend/p5-starter-board-onboarding.md). Authorization continues through `BoardAuthorizationService`;
Workspace membership does not grant private Board access, while eligible Workspace-visible readers use the read-only capability. See the
[foundation record](../tasks/backend/workspace-data-foundation.md).

Core business modules gồm:

- `auth`
- `users`
- `boards`
- `board-members`
- `columns`
- `cards`
- `comments`
- `activities`
- `workspaces`
- `labels`
- `productivity`
- `search`
- `notifications`
- `exports`

`realtime` không nằm trong nhóm trên vì đây là cross-cutting layer, không đại diện cho một domain Business riêng.

Mỗi module nên có trách nhiệm rõ ràng theo domain:

- `auth`: đăng ký, đăng nhập, xác thực token, session hoặc JWT concerns.
- `users`: profile, user metadata, account context.
- `boards`: board create/read/update/archive, membership và quyền liên quan.
- `board-members`: membership, role, board access rules.
- `columns`: column create/update/delete/reorder.
- `cards`: card lifecycle, assignment, move, archive.
- `comments`: comment create/update/delete.
- `activities`: structured audit log từ business action.

---

## 5. Authentication và Authorization

Authentication và authorization là hai concern khác nhau.

### Authentication

Authentication dùng JWT access token stateless với HS256, TTL mặc định 3600 giây, issuer `kanban-api`, audience `kanban-web` và secret từ `JWT_SECRET`. `JwtAuthGuard` kiểm tra Bearer header, signature, algorithm, expiration, issuer, audience, `authVersion` và user còn tồn tại trong PostgreSQL; identity được đưa vào `CurrentUser` dưới dạng user ID.

P1-06 adds the persisted `users.auth_version` credential revocation marker. New
JWTs carry `authVersion`; REST authentication and Socket.IO handshakes compare it
with the current database value. Versionless JWTs remain compatible only at
version zero. Password reset/change increments this marker atomically with the
password update. After commit, `BoardRoomCoordinator.revokeUserSessions` clears
old-version live socket receive grants and disconnects them in this process;
current-version sessions and other users are preserved. Reconnect with old
credentials is rejected. See the
[password security contract, tests and rollout notes](../tasks/backend/password-recovery-security.md).

Các endpoint đã triển khai:

- `POST /api/auth/forgot-password` returns a generic `202`; verified accounts can
  receive a single-use recovery email with persistent cooldown/quota enforcement.
- `POST /api/auth/reset-password` returns `204` after consuming an opaque recovery
  proof, updating an Argon2id password and revoking previous JWT versions.
- `POST /api/auth/change-password` requires JWT plus current-password
  reauthentication, returns `204`, invalidates recovery proofs and requires login.

- `POST /api/auth/register` trả `201`, tạo user với Argon2id và không phát token.
- `POST /api/auth/login` trả `200` cùng `accessToken`, `tokenType`, `expiresIn` và public user DTO.
- `POST /api/auth/google` xác minh Google ID token bằng Google SDK và trả cùng
  Kanvexa JWT contract; `sub` được lưu trong `google_identities`, không auto-link
  theo email. Google-only users có password hash NULL và local login từ chối an toàn.
- `POST /api/auth/google/link` yêu cầu JWT + current password + Google credential
  cùng email, trả 204; `GET /api/auth/linked-providers` chỉ trả trạng thái boolean.
  Xem [security, transactions và rollout #79](../tasks/backend/google-auth-account-linking.md).
- `POST /api/auth/logout` là protected stateless endpoint trả `204`; server không revoke hoặc blacklist token.
- `GET /api/users/me` và `PATCH /api/users/me` là protected profile endpoints; chỉ cập nhật user lấy từ JWT context.

Public user response dùng [UserResponseDto](../../apps/backend/src/api/users/dto/user-response.dto.ts) để allowlist identity, profile/avatar revision và timestamps, cùng deleted-author marker khi áp dụng; `passwordHash` không được trả về hoặc đưa vào JWT.

### Authorization

`BoardAuthorizationService` tập trung quyền truy cập Board. Board membership và role quyết định quyền sửa; Workspace visibility cho phép reader đủ điều kiện đọc mà không tạo Board membership.

Board roles:

- `OWNER`
- `MEMBER`

Workspace roles `ADMIN`/`MEMBER` là boundary riêng, không tự cấp quyền vào private Board. Backend xác minh capability đọc/sửa/owner, archived/read-only state và resource-to-Board relationship; không dựa trên UI state hoặc client-side giả định.

Các guard hoặc service authorization pattern có thể dùng như:

- `JwtAuthGuard`
- `BoardMemberGuard`
- `BoardOwnerGuard`

hoặc cách tương đương. Cách quan trọng là permission check phải tập trung và tái sử dụng được, không bị rải rác trong controller.

---

## 6. Realtime responsibilities

Realtime is implemented in `src/realtime/`: Nest-managed gateway, JWT handshake and
expiration, authorized join/leave, post-commit membership revocation and an
injectable board broadcast service. Join, removal and broadcast share a per-board
queue in the business-independent `RealtimeAccessModule`, closing the gap between
removal commit and eviction without a circular module dependency. The transport
path is `/socket.io`; CORS and WebSocket admission reuse `CORS_ORIGINS`. See the
[F1 implementation guide](../tasks/backend/realtime-foundation.md) for the exact contracts,
single-instance security boundary and tests. Presence, Board business events and
user-scoped notification delivery are implemented; see the
[realtime frontend contract](../tasks/frontend/realtime-frontend.md) for client invalidation and reconnect behavior.

Realtime layer phải phục vụ các concern sau:

- Socket.IO connection management;
- authentication/authorization socket check;
- join board room;
- leave board room on disconnect;
- presence tracking;
- event broadcast đến đúng board room;
- coordination với frontend cache invalidation / UI update.

Room convention:

```text
board:{boardId}
```

Đây là room duy nhất để broadcast events liên quan đến board. User chỉ được join room nếu backend xác thực tài khoản và quyền truy cập board.

`BoardPresenceService` quản lý presence trong process, hỗ trợ nhiều socket cho cùng user:

```text
boardId
→ userId
→ socketIds
```

Cách này hỗ trợ nhiều tab hoặc nhiều socket cùng một user. Runtime hiện tại không dùng Redis hoặc distributed socket adapter; nhiều backend replicas cần coordination riêng trước khi mở rộng.

---

## 7. Activity / Audit strategy

Workspace Activity là nguồn riêng với Board Activity, có lọc quyền trước khi phân trang và ghi cùng transaction của thay đổi. Quyền đọc, vòng đời FK và hợp đồng API được mô tả trong [Workspace activity API](../tasks/backend/workspace-activity.md).

`Activity` không được frontend tự tạo một rendered message để lưu audit. Backend là component duy nhất tạo activity khi business action đã thành công.

`Activity` nên là structured data, ví dụ:

- actor;
- board;
- target domain object;
- action type;
- localized metadata.

Điều này giúp frontend render linh hoạt theo nhiều UI format mà không phải dựa vào text đã render sẵn từ client.

Ví dụ activity type bao gồm:

- board updated;
- member added;
- member role changed;
- column created/moved/renamed/deleted;
- card created/updated/moved/archived;
- comment created/updated/deleted.

---

## 8. Persistence before broadcast

Backend phải tuân thủ nguyên tắc quan trọng:

```text
Business action
→ validate/auth/authorize
→ service logic
→ database write / transaction
→ success response
→ realtime broadcast
```

Realtime event không thể thay thế database transaction. Nếu backend không persist thay đổi thành công, frontend không nên coi dữ liệu đã hợp lệ. Database và backend là source of truth; client chỉ có thể phản ánh state đã được backend xác nhận.

---

## 9. TypeORM and migration strategy

Project đã đặt hướng đi rõ ràng:

- PostgreSQL là database chính;
- TypeORM là ORM;
- schema thay đổi qua migration;
- `synchronize: false` được giữ nguyên;
- repository pattern được ưu tiên.

### Design principles

- entity là data model;
- repository là access layer;
- service là business orchestrator;
- migration là công cụ để thay đổi schema.

Database changes không được tự động sửa schema bằng sync; thay vào đó, cần generate migration rõ ràng để review và áp dụng ở môi trường dev/test/production theo quy trình chuẩn.

---

## 10. Convention khi tạo module mới

Khi tạo một business module mới, nên tuân thủ các nguyên tắc sau:

1. Đặt entity trong `api/<feature>/entities/`; tổ chức controller, service, DTO, module definition và query/repository code theo cùng feature khi triển khai feature đó.
2. Chỉ đặt logic nghiệp vụ trong service, không đặt trong controller.
3. Dùng `@InjectRepository` và `Repository<Entity>`.
4. Validate authz tại service hoặc guard thích hợp.
5. Không tạo business logic phụ thuộc vào Socket.IO gateway.
6. Tạo activity khi có action quan trọng cần audit.
7. Sau khi persist thành công, tiến hành realtime broadcast nếu có liên quan.
8. Cập nhật docs/architecture nếu có thay đổi về module responsibility hoặc ownership.

---

## 11. Kết luận

Backend hiện có dùng modular monolith NestJS với PostgreSQL và TypeORM, REST cho command/query, Socket.IO cho realtime, và logic nghiệp vụ ở service layer thay vì controller/gateway.

Điểm then chốt là sự tách biệt rõ ràng giữa:

- `Controller` = transport layer
- `Service` = business logic
- `Repository / TypeORM` = persistence layer
- `Realtime` = broadcast/presence layer
- `Activity` = audit history layer

Đây là basis để các feature sau này được implement theo cùng convention và không làm lệch kiến trúc đã thống nhất.

## Persistent user notifications

`NotificationsModule` exposes recipient-owned inbox/read-state and independent
notification preference APIs. The transport-free `NotificationPersistenceModule`
exports transaction-bound persistence and invitation verifier hooks without
importing business modules. `RealtimeDeliveryModule` owns post-commit user hints
through the existing authenticated sockets: `notifications:changed` carries `{}`
only. Current context resolution uses the canonical Board SQL ACL and returns
unavailable retained history after access loss. Domain producers persist notifications
within their business transactions and publish hints after commit. `DueReminderScanner`,
`TaskNotificationWorker` and `TaskEmailDispatcher` support configurable reminder scanning
and email outbox delivery; operator flags control polling and email independently. See the
[implementation, privacy and downstream contracts](../tasks/backend/p4-notification-foundation.md).

## Private Card attachment extension (CD-03)

The current Card module extends the historical MVP structure with URL metadata
and private file attachments. Owned intents reserve Board/Card quota under the
Board transaction lock; bounded content verification and S3 I/O run outside SQL
transactions; final activation rechecks current ACL, archive, session and lease.
Only ACTIVE allowlisted metadata is public, and authenticated downloads stream
through the backend. Dedicated disabled/memory/private-S3 drivers stay independent
of avatar storage. A durable database-backed worker handles expiry, deletion and
late-write reconciliation without deleting referenced content. Business events
reuse the post-commit Board publisher. See [implementation and P3-10 contracts](../tasks/backend/private-card-attachments.md)
and [manual deployment requirements](../deployment/private-card-attachments.md).
