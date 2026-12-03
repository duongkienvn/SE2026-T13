# Task Documentation

Tài liệu task được chia theo phần chịu trách nhiệm để dễ tìm và review:

- [`backend/`](backend/) chứa API, persistence, authorization và realtime phía
  server.
- [`frontend/`](frontend/) chứa Web/native UI, client integration, responsive/accessibility behavior và client realtime.

Các task records ghi lại phạm vi, quyết định và kết quả tại thời điểm thực hiện;
không phải danh sách trạng thái release hiện tại. Xem [project overview](../project-overview.md)
cho khả năng hiện có của sản phẩm. [Roadmap gốc](../roadmap/post-mvp.md) được
giữ lại như hồ sơ quy hoạch và phạm vi lịch sử, không phải danh sách tính năng
chưa triển khai. Mục lục dưới đây liệt kê toàn bộ task documents hiện có.

## Quy tắc đặt tài liệu

- Thư mục `docs/tasks/` chỉ chứa file `README.md` này. Không tạo task document
  trực tiếp ở thư mục gốc.
- Đặt tài liệu trong `backend/` khi phần chịu trách nhiệm chính là API, domain
  rules, authorization, persistence, migration, mail hoặc server-side realtime.
- Đặt tài liệu trong `frontend/` khi phần chịu trách nhiệm chính là Web/native UI, browser/platform behavior, responsive/accessibility, client state hoặc client realtime.
- Với task liên quan cả hai phía, đặt một task record tại nơi có phần triển khai
  chính và liên kết tài liệu phía còn lại nếu cần; không nhân bản cùng một record.
- Dùng tên file kebab-case và cập nhật mục lục này cùng mọi liên kết khi tạo,
  di chuyển hoặc đổi tên tài liệu.

## Backend tasks

- [MOB-33 Native remote push continuation](backend/mob-33-native-push.md)

- [Starter Board onboarding](backend/p5-starter-board-onboarding.md)

- [P5-03 Safe account deletion and identity erasure](backend/p5-account-deletion.md)

- [P5-02 Verified email change and identity security](backend/p5-secure-email-change.md)

- [P5-01 Authorized Board and Account Data Export](backend/p5-authorized-data-export.md)

- [STAB-01 Backend stabilization](backend/stab-01-backend-stabilization.md)

- [P4-05 Due reminders and task email](backend/p4-due-reminders-task-email.md)

- [P4-04 Notification events and comment mentions](backend/p4-notification-events-mentions.md)

- [P4-03 Persistent Notification Foundation](backend/p4-notification-foundation.md)

- [P4-02 ACL-safe Global Search backend](backend/p4-global-search.md)

- [P4-01 Cross-board My Tasks and Home API](backend/p4-my-tasks-home-api.md)

- [Board discovery and customization backend](backend/board-discovery-customization.md)

- [Phase 2 database integrity and deletion-policy audit](backend/phase2-database-integrity.md)
- [Phase 2 PostgreSQL schema inventory](backend/phase2-schema-inventory.md)
- [Board Member added email notification](backend/board-member-added-email.md)
- [Workspace activity API](backend/workspace-activity.md)
- [Authorized Workspace and Board member summaries](backend/workspace-authorized-member-counts.md)
- [Secure Workspace invitation decline](backend/workspace-invitation-decline.md)
- [ACL-safe Workspace Guests Directory API](backend/workspace-guests-directory-api.md)
- [Workspace policies, Board move and deletion](backend/workspace-policies-board-move.md)
- [Board visibility, authorization and realtime access enforcement](backend/board-visibility-access-control.md)
- [Workspace invitation email delivery](backend/workspace-invitation-email-delivery.md)
- [Workspace members, roles and secure invitations](backend/workspace-members-invitations-api.md)
- [Core Workspace API and access-scoped queries](backend/workspace-core-api.md)
- [Workspace data foundation and legacy Board migration](backend/workspace-data-foundation.md)

- [Backend foundation](backend/backend-foundation-pr-description.md)
- [Authentication](backend/backend-authentication.md)
- [Registration password policy](backend/auth-registration-password-policy.md)
- [Email verification](backend/email-verification.md)
- [Google Sign-In and account linking](backend/google-auth-account-linking.md)
- [User preferences API and persistence](backend/user-preferences.md)
- [Private profile avatar uploads](backend/profile-avatar-upload.md)
- [Password recovery and account security](backend/password-recovery-security.md)
- [Verification email layout](backend/verification-email-layout.md)
- [Welcome email and new user onboarding](backend/welcome-email-onboarding.md)
- [Board management API](backend/board-management-api.md)
- [Board archive management](backend/board-archive-management.md)
- [Board members management](backend/board-members-management.md)
- [Column management API](backend/column-management-api.md)
- [Board Card filtering and preview summaries](backend/board-card-filtering.md)
- [Card management API](backend/card-management-api.md)
- [Same-Board Card duplicate API](backend/card-duplicate.md)
- [Advanced Card start/due dates](backend/card-advanced-dates.md)
- [Card attachment foundation](backend/card-attachments-foundation.md)
- [Secure private Card file attachments](backend/private-card-attachments.md)
- [Card checklists backend](backend/card-checklists.md)
- [Board-scoped labels and Card associations](backend/board-card-labels.md)
- [Archived cards management and restore](backend/card-archive-restore.md)
- [Realtime foundation](backend/realtime-foundation.md)
- [Realtime board events](backend/realtime-board-events.md)
- [Board presence backend](backend/board-presence.md)
- [Comments API](backend/comments-api.md)
- [Comment realtime synchronization](backend/comment-realtime.md)
- [Activity core and read API](backend/activity-core.md)
- [Activity integration with business mutations](backend/activity-integration.md)

## Frontend tasks

- [MOB-51 Final documentation, safe cleanup and handoff](frontend/mob-51-final-documentation-cleanup.md)

MOB-50's dedicated integrated native regression campaign was intentionally skipped by the project owner; it is not a completed task or a passing verification gate. See the [reconciled mobile status](../mobile/KANVEXA_MOBILE_ROADMAP.md#current-implementation-and-closeout-status).

- [MOB-49 Auth, account and settings screen redesign](frontend/mob-49-auth-settings-redesign.md)
- [MOB-48 Productivity and collaboration screens redesign](frontend/mob-48-productivity-screens-redesign.md)
- [MOB-47 Quiet Precision core screens](frontend/mob-47-core-screens-redesign.md)
- [MOB-46 Quiet Precision mobile design system and navigation](frontend/mob-46-design-system.md)

- [MOB-45 Bounded productivity rendering and Calendar loading](frontend/mob-45-productivity-calendar-performance.md)
- [MOB-44 Private assignee avatars and filter draft preservation](frontend/mob-44-avatar-filter-drafts.md)
- [MOB-43 Account timezone and deadline reconciliation](frontend/mob-43-deadline-reconciliation.md)
- [MOB-40 Native account and OWNER-only Board export](frontend/mob-40-private-data-export.md)
- [MOB-39 Native Security, password recovery entry and Connected Google](frontend/mob-39-security-connected-google.md)

- [MOB-36 Native Calendar Week and Month/Week consistency](frontend/mob-36-calendar-week.md)

- [MOB-35 Native Board Calendar Month](frontend/mob-35-native-calendar-month.md)

- [MOB-34 Server-enforced Push Quiet Hours](frontend/mob-34-push-quiet-hours.md)

- [MOB-26 Native Card Comments and secure mentions](frontend/mob-26-card-comments-mentions.md)
- [MOB-28 Native Board presence and collaboration hardening](frontend/mob-28-realtime-collaboration-hardening.md)
- [MOB-27 Native Workspace and Board activity history](frontend/mob-27-activity-history.md)
- [MOB-25 Native Board membership](frontend/mob-25-board-membership.md)
- [MOB-24 Native Workspace invitations](frontend/mob-24-workspace-invitations.md)
- [MOB-23 Native Workspace collaboration](frontend/mob-23-workspace-membership.md)
- [MOB-21 Native Card attachments and private file safety](frontend/mob-21-attachments.md)

- [MOB-22 Native Board Table View](frontend/mob-22-board-table.md)
- [MOB-18 Native Card Detail](frontend/mob-18-card-detail.md)
- [MOB-20 Native Card Checklists](frontend/mob-20-checklists.md)
- [MOB-19 Native Card Metadata](frontend/mob-19-card-metadata.md)
- [MOB-17 Native Card lifecycle](frontend/mob-17-card-lifecycle.md)
- [MOB-16 Native Column management](frontend/mob-16-column-management.md)
- [MOB-15 Native Board Detail and filters](frontend/mob-15-board-kanban.md)
- [MOB-14 Native Board lifecycle and settings](frontend/mob-14-board-lifecycle.md)
- [MOB-13 Native Board discovery](frontend/mob-13-board-discovery.md)

- [MOB-12 Native Workspace management (work in progress)](frontend/mob-12-workspace-management.md)

- [MOB-11 Native Workspace discovery and switcher](frontend/mob-11-workspace-discovery.md)

- [MOB-10 Native Home Dashboard and productivity API](frontend/mob-10-native-home.md)

- [MOB-09 Secure native Google Sign-In and ID-token exchange](frontend/mob-09-native-google-auth.md)

- [MOB-08 Native email/password authentication, verification and recovery](frontend/mob-08-native-auth.md)

- [MOB-07 Mobile testing and build tooling](frontend/mob-07-mobile-testing.md)

- [MOB-06 Native Socket.IO Realtime Foundation](frontend/mob-06-native-realtime.md)

- [MOB-01 Expo bootstrap and pnpm/Metro compatibility](frontend/mob-01-expo-foundation.md)
- [MOB-04 Native REST, TanStack Query and session-safe network](frontend/mob-04-native-network.md)
- [MOB-05 Secure native session lifecycle](frontend/mob-05-secure-session.md)

- [PERF-01 API traffic and realtime working record](frontend/perf-01-api-traffic.md)

- [P5-08 Verified email change and safe account deletion UI](frontend/p5-account-security-privacy-ui.md)
- [P5-07 Data & Privacy export UI](frontend/p5-data-export-ui.md)
- [Phase 5 Board views and global UI polish](frontend/p5-board-views-ui-polish.md)
- [P5-06 Keyboard Shortcuts, Accessibility & Performance](frontend/p5-keyboard-shortcuts.md)

- [P5-05 Table View](frontend/p5-table-view.md)

- [P5-04 Calendar View](frontend/p5-calendar-view.md)

- [STAB-02 Frontend stabilization and Home Dashboard V2](frontend/stab-02-frontend-stabilization.md)

- [P4-10 Comment @Mentions UI and Safe Rendering](frontend/p4-comment-mentions-ui.md)

- [P4-08 Global Search UI](frontend/p4-global-search-ui.md)
- [P4-09 Notification Center, Bell and Preferences UI](frontend/p4-notifications-ui.md)

- [P4-07 Home Dashboard UI](frontend/p4-home-dashboard-ui.md)

- [P4-06 My Tasks UI](frontend/p4-my-tasks-ui.md)

- [Final landing page and password recovery polish](frontend/landing-auth-final-polish.md)

- [Card Detail V2 visual and UX polish](frontend/card-detail-v2-polish.md)

- [Final Kanban Board UI refinement](frontend/final-kanban-ui-refinement.md)

- [Final Board layout and full Kanban canvas](frontend/full-kanban-canvas.md)

- [Board filtering and Card preview V2](frontend/board-filtering-card-preview-v2.md)

- [Board discovery and customization UI](frontend/board-discovery-customization-ui.md)
- [Board and Card visual polish](frontend/board-card-visual-polish.md)

- [Workspace Overview visual redesign](frontend/workspace-overview-redesign.md)

- [Board Navigation & Settings UX Polish](frontend/board-navigation-settings-polish.md)

- [Board Settings and Board UX V2](frontend/board-settings-ux-v2.md)

- [Auth V2 reference refinement and home-logo navigation](frontend/auth-v2-reference-refinement.md)

- [Auth pages redesign — Forward, together](frontend/auth-pages-redesign.md)

- [Card Detail V2, safe duplicate and quick actions](frontend/card-detail-v2.md)
- [Card checklists and Board-scoped labels UI](frontend/checklists-labels.md)
- [Card attachments and advanced dates UI](frontend/card-attachments-advanced-dates.md)
- [Workspace UX, navigation and responsive polish](frontend/workspace-ux-navigation-polish.md)
- [Phase 2 access consistency and Board/invitation polish](frontend/p2-access-consistency-board-invitation-polish.md)
- [Board OWNER visibility and move actions from Board Detail](frontend/board-owner-actions-detail.md)
- [ACL-scoped Workspace Guests tab](frontend/workspace-guests-directory-ui.md)
- [Workspace frontend API integration](frontend/workspace-api-integration.md)
- [Workspace Shell, Navigation and Overview UI V1](frontend/workspace-shell-overview.md)
- [Workspace Boards UI V1, Filters and Create Board](frontend/workspace-boards-ui.md)
- [Workspace Members, Guests and Invitations UI V1](frontend/workspace-members-invitations-ui.md)
- [Workspace Settings, policies and safe management UI V1](frontend/workspace-settings-ui.md)
- [Frontend application foundation](frontend/frontend-foundation.md)
- [Kanvexa branding](frontend/kanvexa-branding.md)
- [Frontend authentication](frontend/frontend-auth.md)
- [Cross-tab authentication](frontend/cross-tab-authentication.md)
- [Authentication integration with the real backend](frontend/frontend-auth-integration.md)
- [Google Sign-In UI polish](frontend/google-sign-in-ui-polish.md)
- [Frontend compact layout](frontend/frontend-compact-layout.md)
- [Boards and board members frontend](frontend/boards-frontend.md)
- [Kanban board UI](frontend/kanban-board-ui.md)
- [Card permalinks and route-linked detail](frontend/card-permalinks.md)
- [Realtime frontend synchronization](frontend/realtime-frontend.md)
- [Board presence frontend](frontend/board-presence.md)
- [Card comments UI](frontend/comments-ui.md)
- [Activity History frontend](frontend/activity-history.md)
- [Sidebar navigation and board creation UX](frontend/app-navigation-board-ux.md)
- [Public landing page](frontend/public-landing-page.md)
- [App Shell V2 and responsive navigation](frontend/app-shell-v2.md)
- [Account Settings, Appearance and Preferences](frontend/account-settings-appearance.md)

## Quy ước

- Không đặt screenshot trong `docs/tasks/`. Ảnh thiết kế mẫu nằm trong
  [`../design/screens/reference/`](../design/screens/reference/); ảnh chụp giao
  diện thực tế nằm trong
  [`../design/screens/implementation/<task-slug>/`](../design/screens/implementation/).
- Tài liệu task frontend liên kết tới ảnh implementation bằng relative path để
  link hoạt động trên GitHub và trong editor.
- Khi di chuyển hoặc đổi tên task, phải cập nhật mọi liên kết trong repository
  và chạy format/link checks trước khi commit.
