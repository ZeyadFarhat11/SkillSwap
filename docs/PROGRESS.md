# SkillSwap Progress

> Update this file at the end of every phase and every time a decision is made that is not in [docs/ARCHITECTURE.md](ARCHITECTURE.md).

## Done

- **Phase 1 (Scaffold, config, Docker Compose, Prisma schema + migrations + seed, base layout, Tailwind build)** — files created and validated:
  - Project config & tooling: `package.json`, `.env.example`, `.gitignore`, `.prettierrc`, `eslint.config.js`, `tailwind.config.js`, `docker-compose.yml`, `uploads/.gitkeep`, `public/images/.gitkeep`, `public/js/.gitkeep`.
  - App config & DB client: `src/config/env.js`, `src/config/db.js`, `src/config/session.js`, `src/config/constants.js`, `src/models/prisma.js`.
  - Database schema & seed: `prisma/schema.prisma`, `prisma/migrations/20261125195500_init/migration.sql`, `prisma/seed.js` (20 initial approved skills + admin user).
  - Express app & base views: `src/app.js`, `src/server.js`, `src/middlewares/errorHandler.js`, `src/views/layouts/base.pug`, `src/views/partials/{navbar,footer,flash}.pug`, `src/views/pages/{home,error}.pug`.
  - Styling: `src/styles/tailwind.css` compiled to `public/css/app.css`.
  - Tests & checks: `tests/config.test.js`, `tests/app.test.js`, `npm run lint`, `npx prisma validate`.

- **Phase 2 (Auth: register, login, logout, sessions, CSRF, rate limits, middleware, Pug pages)** — implemented and tested:
  - Validation, model, service, controller, routes:
    - `src/utils/AppError.js`, `src/validators/authValidator.js` (`registerSchema`, `loginSchema`), `src/models/userModel.js` (`createUserWithStarterPoints` using `prisma.$transaction`), `src/services/authService.js` (`registerUser`, `loginUser`, `sanitizeUser`), `src/controllers/authController.js`, `src/routes/authRoutes.js`.
  - Middlewares & app wiring:
    - `src/middlewares/csrf.js` (`csrfProtection`, `attachCsrfToken`, `rotateCsrfToken` via `csrf-csrf`), `src/middlewares/rateLimiter.js` (`loginLimiter`, `registerLimiter`, `createRateLimiter` via `express-rate-limit`), `src/middlewares/auth.js` (`requireAuth`, `requireRole`), `src/middlewares/validate.js` (`validate`), updated `src/middlewares/errorHandler.js` and `src/app.js`.
  - Views & assets:
    - Converted `frontend-original/begin/login.html` -> `src/views/pages/login.pug` and `frontend-original/begin/signup.html` -> `src/views/pages/register.pug` with flash alerts and `_csrf` hidden inputs.
    - Added `public/js/auth.js`, updated `src/styles/tailwind.css`, rebuilt `public/css/app.css`.
  - Tests & checks: `tests/auth.test.js` passing.

- **Phase 3 (Profile, avatar upload, project links, offer/want skills, availability)** — implemented and tested:
  - Utilities & validators:
    - `src/utils/time.js` (`formatPrismaTime`, `timeToMinutes`, `timeStringToPrismaDate`, `DAY_NAMES`), `src/validators/{profileValidator,skillValidator,availabilityValidator}.js`.
  - Models & services:
    - Updated `src/models/userModel.js` (`findProfileById`, `updateProfileAndLinks` in `prisma.$transaction`, `updateAvatarPath`); added `src/models/skillModel.js` and `src/models/availabilityModel.js`.
    - Added `src/services/storageService.js` (magic-byte check via `file-type`, `<uuid>.<ext>` naming, `sharp` 400x400 resize, temp/old file cleanup), `src/services/profileService.js`, `src/services/skillService.js` (approved-only, no same skill as both `offer` and `want`, ownership checks), and `src/services/availabilityService.js` (end after start, no same-day overlaps, `HH:mm` formatting, ownership checks).
  - Upload middleware, controllers, & routes:
    - `src/middlewares/upload.js` (`multer` 5 MB disk storage + `verifyMultipartCsrf`), updated `src/middlewares/{csrf,validate}.js`, added `src/controllers/{profileController,skillController,availabilityController}.js`, `src/routes/{profileRoutes,skillRoutes,availabilityRoutes}.js`, mounted in `src/app.js`.
  - Views & assets:
    - Converted matching pages to Pug: `src/views/pages/{profile,profileEdit,skills,availability}.pug`, updated `src/views/partials/navbar.pug`, added `public/js/profile.js`, rebuilt `public/css/app.css`.
  - Tests & checks: `tests/profile.test.js` passing.

- **Phase 4 (Convert remaining pages to Pug with placeholder data)** — implemented and tested:
  - Updated [docs/ARCHITECTURE.md](ARCHITECTURE.md) Section 8 routes table (`GET /`, `GET /welcome`, `GET /sessions/:id/review`).
  - Shared layout & partials:
    - Updated `src/views/layouts/base.pug` to support `useSidebar` and `isAdminLayout` alongside `navbar`/`footer`.
    - Added `src/views/partials/{sidebar,adminSidebar,matchCard,reviews}.pug`; included `partials/reviews` in `src/views/pages/profile.pug`.
  - Converted remaining Pug pages (with placeholder data in `src/controllers/pageController.js` and routes in `src/routes/pageRoutes.js`):
    - `welcome.pug` (`GET /` for guests from `begin/welcome.html`), `welcomePoints.pug` (`GET /welcome` from `begin/get3points.html`), `suggestions.pug` (`GET /suggestions` from `userdash.html`), `requests.pug` (`GET /requests` from `swap/swap.html`), `sessions.pug` (`GET /sessions` from `session/session.html` + `schedulers/scheduler1.html`), `reviewForm.pug` (`GET /sessions/:id/review` from `user1/leaverev1.html`), `messages.pug` (`GET /messages` from `chat/chathis.html`), `chat.pug` (`GET /messages/:userId` from `user1/chat1.html`), `points.pug` (`GET /points` from `points/points.html`), `reports.pug` (`GET /reports` from `user1/report1.html`), `adminUsers.pug` (`GET /admin/users` from `admin/usermange1.html`), `adminSkills.pug` (`GET /admin/skills` from `admin/skill.html`), `adminReports.pug` (`GET /admin/reports` matching the admin table layout).
  - Updated `src/controllers/authController.js` (`register` -> `/welcome`, `login` -> `/suggestions`) and `src/controllers/profileController.js` (passes `reviews: []`, `averageRating: null` placeholder for `partials/reviews`).
  - Tests & checks:
    - Added `tests/pages.test.js`, extended `tests/profile.test.js` (WebP/JPEG + combined `POST /profile/edit` avatar save), and updated `tests/auth.test.js` for `/welcome` and `/suggestions` redirects.
    - All 21 Pug templates compile cleanly; `npm run lint` passes (0 errors/warnings); `npx jest --runInBand --detectOpenHandles` passes (5/5 suites, 26/26 tests).

- **Phase 5 (Swap requests, sessions, and transactional points transfer)** — implemented and tested:
  - Models & validators:
    - Added `src/models/swapRequestModel.js` (`create`, `findById`, `findDuplicatePending`, `findByUserId`, `findAcceptedByUserId`, `countPendingForUser`, `updateStatus`) and `src/models/sessionModel.js` (`createBatch`, `findById`, `findByUserId`, `findActiveBySwapRequestId`, `updateStatus`, and `completeSessionTx` running inside one `prisma.$transaction` with `FOR UPDATE` row locks on session and both users).
    - Updated `src/models/userModel.js` (`findActivePeersWithOfferedSkills`) and `src/models/skillModel.js` (`findApprovedUserSkill`).
    - Added `src/validators/requestValidator.js` (`createRequestSchema`, `requestIdParamSchema`) and `src/validators/sessionValidator.js` (`createSessionSchema` with naive `datetime-local` UTC normalization, `sessionIdParamSchema`).
  - Services, controllers, routes, & views:
    - Added `src/services/requestService.js` (no self-requests, active receiver check, approved offered skill checks, no duplicate pending requests, one-way `POINTS_PER_SESSION` balance check, participant/pending status guards) and `src/services/sessionService.js` (shared availability validation across both users, 1 session for one-way / 2 for mutual, duplicate-scheduling prevention, cancel, completion after `dateTime` with atomic one-way points transfer & parent request completion).
    - Added `src/controllers/{requestController,sessionController}.js`, `src/routes/{requestRoutes,sessionRoutes}.js`, mounted in `src/app.js`, and removed Phase 4 placeholders from `src/controllers/pageController.js` and `src/routes/pageRoutes.js`.
    - Wired real POST forms + CSRF tokens into `src/views/pages/requests.pug` ("Swap With" user cards matching `frontend-original/swap/swap.html` showing each active peer's offered/wanted skills + inline `Request Swap` form, alongside `Accept`/`Decline`/`Cancel`) and `src/views/pages/sessions.pug` (`Schedule Session`, `Complete`, `Cancel`), and rebuilt `public/css/app.css`.
  - Tests & checks:
    - Added `tests/requests.test.js` and updated `tests/pages.test.js` Prisma mocks for `/requests`, `/sessions`, and `/sessions/:id/review`.

- **Phase 6 (Ratings, messages, reports, and points history)** — implemented and tested:
  - Models & validators:
    - Added `src/models/{ratingModel,messageModel,reportModel,pointsModel}.js` and updated `src/models/userModel.js` (`findActiveBasicPeers`).
    - Added `src/validators/{ratingValidator,messageValidator,reportValidator}.js` (stars 1–5 & trimmed optional comment, trimmed non-empty message content & receiver ID, report type enum, trimmed subject/description & optional `reportedUserId`).
  - Middlewares, services, controllers, & routes:
    - Added `messagesLimiter` (`limit: 30` / 15 min per IP, rendering `pages/error` with `429`) in `src/middlewares/rateLimiter.js`.
    - Added `src/services/{ratingService,messageService,reportService,pointsService}.js` and wired real received reviews + `averageRating` from `ratingService.getReceivedReviews` into `src/services/profileService.js` and `src/controllers/profileController.js`.
    - Added `src/controllers/{ratingController,messageController,reportController,pointsController}.js`, updated `src/controllers/sessionController.js` (`hasReviewed` state and completed/unreviewed checks on `GET /sessions/:id/review`), and removed Phase 4 placeholders from `src/controllers/pageController.js` and `src/routes/pageRoutes.js`.
    - Added `src/routes/{ratingRoutes,messageRoutes,reportRoutes,pointsRoutes}.js` (`POST /sessions/:id/rating`, `GET /messages`, `GET /messages/:userId`, `POST /messages` with `messagesLimiter`, `GET/POST /reports`, `GET /points`) and mounted them in `src/app.js`.
  - Views & styling:
    - Updated `src/views/pages/{sessions,profile,messages,chat,points,reports}.pug` with review state indicators, profile `Send Message` / `Report User` actions, empty states, dynamic `pointsPerSession`, optional `reportedUserId` selector (`?userId=` prefill), and user submitted reports history, and rebuilt `public/css/app.css`.
  - Tests & checks:
    - Updated Prisma mocks in `tests/profile.test.js` and `tests/pages.test.js`, and added `tests/ratings.test.js`, `tests/messages.test.js`, and `tests/reportsPoints.test.js`.
    - Validated all Pug templates compile, `npm run lint` passes (0 errors, 0 warnings), and `npm test` passes (9/9 suites, 41/41 tests).

- **Phase 6.1 (WebSocket live chat & presence)** — implemented and tested:
  - Dependencies & server setup:
    - Added `socket.io` (and `socket.io-client` devDependency) in `package.json`.
    - Shared a single `sessionMiddleware` instance from `src/app.js` (`app.sessionMiddleware`) into `src/server.js` (`http.createServer(app)` + `attachChatSocket`) and enabled `scriptSrc: ["'self'"]` and `connectSrc: ["'self'", 'ws:', 'wss:']` in Helmet CSP.
  - Real-time chat & presence layer:
    - Added `src/sockets/presence.js` (per-user active socket tracking `addUserSocket`, `removeUserSocket`, `isUserOnline`, `clearPresence`) and wired live online status into `src/services/messageService.js` (`listConversations`, `getThread`).
    - Added `src/sockets/chatSocket.js` (`attachChatSocket`, `emitMessageToParticipants`, `createSocketRateLimiter`) enforcing Express session authentication, active-user check, Zod `sendMessageSchema` validation, per-user WebSocket rate limiting (`30` / 15 min), and persistence via `messageService.sendMessage`, plus live broadcast from HTTP `POST /messages` fallback in `src/controllers/messageController.js`.
  - Client scripts & views:
    - Added `public/js/chat.js` (plain JS, DOM-safe `textContent` rendering, live `chat:send` / `chat:message` / `presence:update` / `chat:inbox_update` with automatic native POST fallback if socket is disconnected).
    - Updated `src/views/pages/chat.pug` and `src/views/pages/messages.pug` with live presence indicators, error banner, and `/socket.io/socket.io.js` + `/js/chat.js` scripts; rebuilt `public/css/app.css`.
  - Tests & checks:
    - Added `tests/chatSocket.test.js` covering unauthenticated/suspended rejection, bidirectional live delivery & room isolation, presence transitions, validation/active-peer checks, and per-user WebSocket rate limiting.
    - Verified `npm run lint` (0 errors, 0 warnings), `npm run build:css`, `node --check public/js/chat.js`, Pug compilation, and `npm test` (10/10 suites, 45/45 tests passing).

- **Phase 6.2 (Profile Badges Earned, Projects, Certificates & Sticky Sidebar)** — implemented and tested:
  - Profile highlights (`src/services/profileService.js`, `src/views/pages/profile.pug`):
    - Derived milestone `badges` (`First Swap`, `Skill Mentor`, `Top Rated`, `Balanced Swapper`) and skill completion `certificates` (unique completed learning sessions) from real session, rating, and skill data via `sessionModel.findByUserId` without schema changes.
    - Formatted project links with `progress.html`-style 2-column project cards (icon badge, parsed title, host pill, full URL, `View Project` link), alongside **Badges Earned** and **Certificates** sections on `/profile` and `/users/:id`.
  - Fixed viewport sidebar (`src/views/partials/{sidebar,adminSidebar}.pug`):
    - Updated `<aside>` to `sticky top-0 h-screen overflow-y-auto` so navigation links and `Logout` stay pinned while scrolling pages.
  - Tests & checks:
    - Added `session` mock support and Phase 6.2 profile/sidebar assertions in `tests/profile.test.js`.
    - Verified `npm run lint` (0 errors, 0 warnings), `npm run build:css`, Pug compilation, and `npm test` (10/10 suites, 46/46 tests passing).
  - Demo database seed (`prisma/seedDemo.js`, `prisma/seed.js`, `package.json`, `tests/seedDemo.test.js`):
    - Added `npm run prisma:seed:demo` (`prisma/seedDemo.js`) to idempotently seed 5 interacting demo users (`salma`, `omar`, `nour`, `karim`, `maya` at `@skillswap.local`, default password `Password123!`) with project links, offer/want skills, overlapping weekly availability, mutual & one-way swap requests across all statuses, scheduled & completed sessions, matching points transactions preserving `points_balance === sum(transactions)`, mutual ratings, chat messages, and reports.

- **Phase 6.3 (Swap Requests Search Bar & Notifications)** — implemented and tested:
  - Architecture routes update:
    - Added `GET /notifications` and `POST /notifications/clear` to [docs/ARCHITECTURE.md](ARCHITECTURE.md) Section 8.
  - Swap requests search (`src/validators/requestValidator.js`, `src/routes/requestRoutes.js`, `src/services/requestService.js`, `src/controllers/requestController.js`, `src/views/pages/requests.pug`):
    - Added Zod-validated `GET /requests?q=...` search bar filtering active peer cards (name, bio, offered/wanted skills) and swap requests (partner name, skills, status) with a `Clear` action.
  - Notifications (`src/models/notificationModel.js`, `src/services/notificationService.js`, `src/controllers/notificationController.js`, `src/routes/notificationRoutes.js`, `src/views/pages/notifications.pug`, `src/views/partials/sidebar.pug`, `src/app.js`):
    - Converted `frontend-original/notification/notification.html` to `src/views/pages/notifications.pug` and added the **Notifications** link to `sidebar.pug` with an unread red dot (`#notificationDot`) driven by `src/middlewares/notifications.js`, lightweight `hasActivitySince` queries, session `notificationsSeenAt`/`notificationsClearedAt` watermarks, and live Socket.IO updates via `public/js/notifications.js`.
    - Built a unified newest-first activity feed from `messages`, `swap_requests`, `sessions`, and `ratings`, with session-backed `POST /notifications/clear` (`Clear All`) requiring CSRF.
  - Tests & checks:
    - Added `tests/notifications.test.js` (aggregation, clearing, and unseen red-dot lifecycle), extended `tests/requests.test.js` (swap search filtering) and `tests/pages.test.js` (`/notifications`).
    - Verified `npm run lint` (0 errors, 0 warnings), JS syntax checks, Pug compilation, `npm run build:css`, and `npm test` (12/12 suites, 50/50 tests passing).

- **Phase 8 (Admin moderation, signed points adjustment, HTML-matched admin UI, sessions, settings, & error pages — Phase 7 skipped)** — implemented and tested:
  - Architecture, schema & rules (`docs/ARCHITECTURE.md`, `prisma/schema.prisma`, `prisma/migrations/20261127070500_add_platform_settings`):
    - Updated Section 6 points rules to permit negative signed integers exclusively for `adjustment` transactions while keeping `points_balance >= 0`, added singleton `PlatformSetting` model/migration (`platform_settings`), and documented all Phase 8 admin & email verification routes in Section 8.
  - Models, validators, services, middlewares, controllers, & routes:
    - Updated `src/models/userModel.js` (`listAllUsersForAdmin`, `updateUserStatus`, `adjustUserPointsTx` running in a single `prisma.$transaction` with `FOR UPDATE` row lock, balance `>= 0` guard, `adjustment` transaction creation, and `points_balance` update), `src/models/skillModel.js` (`listAllSkillsForAdmin`, `findSkillByName`, `createApprovedSkill`, `updateSkillStatus`, `countSkillReferences`, `deleteSkillById`), `src/models/sessionModel.js` (`listAllSessionsForAdmin`), `src/models/reportModel.js` (`findById`, `listAllReportsForAdmin`, `updateReportStatus`), and added `src/models/settingsModel.js`.
    - Added `src/validators/adminValidator.js`, `src/services/adminService.js`, `src/services/settingsService.js`, `src/middlewares/platformSettings.js` (`attachPlatformSettings`, `enforceMaintenanceMode`), `src/controllers/adminController.js`, and `src/routes/adminRoutes.js` mounted in `src/app.js` behind `requireAuth` + `requireRole('admin')`.
    - Wired `allowRegistrations`, `requireEmailVerification` (`/verify-email`), and `maintenanceMode` into `src/controllers/authController.js` and `src/routes/authRoutes.js`.
    - Removed remaining Phase 4 admin placeholders from `src/controllers/pageController.js` and `src/routes/pageRoutes.js`, and updated `src/services/pointsService.js` for negative `adjustment` rendering.
  - Views matching `frontend-original/admin/*` & error handling:
    - Updated `src/views/partials/adminSidebar.pug` with the 4 requested Management navbar links (`Users`, `Skills`, `Sessions`, `Settings`) and added `src/views/partials/adminTopbar.pug`.
    - Rebuilt `src/views/pages/adminUsers.pug` (HTML original cards + Overview SVG chart + searchable Users table with suspend/reactivate and inline `+/- pts` form), `src/views/pages/adminSkills.pug` (metrics + inline `+ Add Skill` form + searchable Skills table with approve/reject & per-row `Remove` button), added `src/views/pages/adminSessions.pug` (read-only searchable sessions metrics/filter/table without row actions matching `admin/session.html`), updated `src/views/pages/adminReports.pug` (searchable Reports table + admin topbar), added `public/js/adminSearch.js` for instant table search alongside `GET ?q=` filtering, added `src/views/pages/adminSettings.pug` (working **General Information** and **Platform Preferences** forms matching `admin/settings.html`), and added `src/views/pages/verifyEmail.pug`.
    - Updated `src/views/layouts/base.pug`, `src/views/partials/{sidebar,footer}.pug`, `src/views/pages/{welcome,login,register}.pug` to reflect `platformSettings`, and updated `src/middlewares/errorHandler.js` & `src/views/pages/error.pug` for `400`, `409`, `413`, `500`, and `503`.
  - Tests & checks:
    - Expanded `tests/admin.test.js`, `tests/reportsPoints.test.js`, and `tests/pages.test.js` covering all 4 admin views, table search filtering across all admin tables, HTML cards/Overview chart, add/remove skills + FK guard, read-only admin sessions, signed points adjustment (`FOR UPDATE`, non-admin `403`, `<0` guard, sum invariant), General Info & Platform Preferences enforcement (`allowRegistrations`, `requireEmailVerification`, `maintenanceMode`), and 404/500 pages.
    - Verified `npm run lint` (0 errors, 0 warnings), `npx prisma validate`, Pug compilation across all `src/views/pages/*.pug`, `npm run build:css`, and `npm test` (13/13 suites, 58/58 tests passing).

- **Phase 8.1 (Admin-only routing & user-feature restriction)** — implemented and tested:
  - Auth & home redirects (`src/controllers/authController.js`, `src/controllers/pageController.js`):
    - Redirected `admin` users directly to `/admin/users` on `POST /login` (regardless of maintenance mode) and `GET /`.
  - Strict role isolation (`src/routes/{page,profile,skill,availability,request,session,rating,message,report,points,notification}Routes.js`, `src/sockets/chatSocket.js`, `src/middlewares/notifications.js`, `src/models/userModel.js`, `src/services/{profile,message,request}Service.js`):
    - Applied `requireRole(USER_ROLES.USER)` across all user-facing routes (`/welcome`, `/suggestions`, `/profile`, `/profile/*`, `/users/:id`, `/skills*`, `/availability*`, `/requests*`, `/sessions*`, `/messages*`, `/reports*`, `/points`, `/notifications*`), returning `403` if an admin attempts to view or mutate user resources.
    - Rejected `admin` connections on Socket.IO live chat (`src/sockets/chatSocket.js`), skipped user notification badge queries for admins (`src/middlewares/notifications.js`), and excluded `admin` accounts from active peer lookups (`findActivePeersWithOfferedSkills`, `findActiveBasicPeers`) and peer-to-peer profile/message/swap targets.
  - Admin-only layout & navigation (`src/views/layouts/base.pug`, `src/views/partials/{adminTopbar,sidebar}.pug`, `src/views/pages/error.pug`):
    - Ensured authenticated `admin` sessions always render `adminSidebar.pug` (even on error pages) and skip user notification scripts, removed the `Switch to User App` (`/suggestions`) and `/notifications` links from `adminTopbar.pug` (pointing the topbar icon to `/admin/reports`), removed the admin switch link from `sidebar.pug`, and pointed `error.pug`'s back button to `/admin/users` for admins.
  - Tests & checks:
    - Extended `tests/pages.test.js`, `tests/admin.test.js`, and `tests/chatSocket.test.js` covering admin login/home redirects, `403` isolation across all user GET/POST routes and Socket.IO chat, admin-only sidebar/error rendering, and absence of user-app links on admin pages.

- **Post-Phase 8.1 (Documentation, TLS/TiDB DB support, & `/health` ordering)** — implemented:
  - Project documentation (`README.md`):
    - Added root `README.md` summarizing implemented features, tech stack, repository structure, environment variables, Docker/Prisma setup, seed scripts, and npm commands.
  - Cloud MySQL / TiDB TLS support & early health check (`src/config/db.js`, `src/app.js`, `tests/config.test.js`, `tests/app.test.js`):
    - Added `resolveSslConfig` in `src/config/db.js` (`parseDatabaseUrl`) to configure `TLSv1.2` SSL options from `DATABASE_URL` parameters (`sslaccept`, `ssl-mode`/`sslmode`, `ssl`) and automatically require verified TLS for `.tidbcloud.com` hosts.
    - Moved `GET /health` in `src/app.js` ahead of body parsing, session middleware, `attachPlatformSettings`, CSRF, and `enforceMaintenanceMode` so platform health probes always return `200 { status: 'ok' }` without requiring DB/session access or failing during maintenance mode.
    - Added TLS/TiDB unit tests in `tests/config.test.js` and `prisma.platformSetting` mock coverage in `tests/app.test.js`.

- **Phase 7 (ML-based skill matching — merged via PR #1 `feature/skillswap-ml-matching`)** — implemented:
  - Python inference model (`ml/predict.py`, `ml/skillswap_one_way_model.joblib`):
    - Added pre-trained `joblib` classifier bundle and stdin/stdout Python scorer reading candidate features (`skill_level_fit`, `shared_slots`, `availability_ratio`, `provider_rating`, `provider_reliability`) via `pandas` and returning `0–100` match probabilities.
  - Matching service & config (`src/services/matchingService.js`, `src/config/constants.js`, `docker-compose.yml`, `package.json`):
    - Implemented `getSuggestions(currentUserId)` to filter active peers offering skills wanted by the user, compute availability overlap, skill-level fit, average rating, and teaching reliability, run `ml/predict.py` via `child_process.spawn` (`PYTHON_COMMAND || 'py'`, `ML_TIMEOUT_MS: 15000`), and sort mutual matches first then descending ML score.
    - Updated `docker-compose.yml` (host MySQL port `3307:3306`, `MYSQL_ROOT_HOST: "%"`) and added `allowScripts` in `package.json`.
  - Suggestions & swap targeting (`src/controllers/pageController.js`, `src/controllers/requestController.js`, `src/validators/requestValidator.js`, `src/views/pages/requests.pug`):
    - Replaced `PLACEHOLDER_MATCHES` on `GET /suggestions` with `matchingService.getSuggestions(currentUserId)` linking matches to `/requests?peerId=<id>`.
    - Added `peerId` query validation in `searchRequestQuerySchema` and filtered `peerOptions` in `requestController.js` when `peerId` is specified.

## Decisions

Decisions made outside [docs/ARCHITECTURE.md](ARCHITECTURE.md):

1. **Session table name & test store (`src/config/session.js`)**: Configured `express-mysql-session` to store sessions in `express_sessions` (via `schema.tableName`) to avoid colliding with the domain `sessions` table. Cookie name is `skillswap.sid` with a 7-day `maxAge`. In `NODE_ENV === 'test'`, falls back to Express's in-memory store.
2. **MySQL session pool (`src/config/db.js`)**: Created a `mysql2/promise` pool (`connectionLimit: 10`) parsed from `DATABASE_URL` for `express-mysql-session`.
3. **Extra schema timestamps, indexes, and delete rules (`prisma/schema.prisma`)**:
   - Added `updated_at` (`@updatedAt`) to `swap_requests` and `sessions`.
   - Added composite index `(sender_id, receiver_id, sent_at)` on `messages`.
   - Configured `onDelete: Cascade` on user-owned/child relations and `onDelete: SetNull` on `points_transactions.session_id` and `reports.reported_user_id`.
4. **Seed admin user & env variable (`prisma/seed.js`, `.env.example`)**: Added `SEED_ADMIN_PASSWORD` (beyond section 12 of `ARCHITECTURE.md`) so `prisma/seed.js` creates `admin@skillswap.local` with `STARTER_POINTS` and a `bonus` transaction idempotently.
5. **Non-production env defaults (`src/config/env.js`)**: Provided dev/test fallback defaults for `DATABASE_URL` and `SESSION_SECRET` when `NODE_ENV !== 'production'`, and enforced a 12-char minimum on `SESSION_SECRET` outside `test`.
6. **Helmet CSP & Tailwind plugins (`src/app.js`, `tailwind.config.js`)**: Enabled Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`), `data:` images, and `'unsafe-inline'` styles in Helmet CSP; included `@tailwindcss/forms` and `@tailwindcss/container-queries` plus theme palette/fonts matching `frontend-original/`.
7. **Health check (`src/app.js`)**: Added `GET /health` (`200 { status: 'ok' }`).
8. **Registration name & confirmation fields (`src/validators/authValidator.js`, `src/views/pages/register.pug`)**: `frontend-original/begin/signup.html` uses `firstName`, `lastName`, and `confirmPassword`, whereas `users.name` is a single column. `registerSchema` accepts `firstName` + `lastName` (concatenated into `name`) or `name`, and enforces `confirmPassword === password`.
9. **Auth session & response semantics (`src/controllers/authController.js`, `src/services/authService.js`)**:
   - Successful registration regenerates the session, rotates the CSRF token, flashes a starter-points message, and redirects to `/welcome`; successful login regenerates the session, rotates the CSRF token, and redirects to `/suggestions`.
   - Auth failures re-render the form with explicit HTTP status codes (`400` Zod validation, `401` invalid credentials, `403` suspended account checked after password verification, `409` duplicate email), flash error messages, and safe repopulated fields (`firstName`, `lastName`, `email` — never passwords).
   - `POST /logout` destroys the session, clears `skillswap.sid`, and redirects to `/login`.
10. **CSRF configuration (`src/middlewares/csrf.js`, `src/middlewares/upload.js`)**: Configured `csrf-csrf` (`doubleCsrf`) with cookie `skillswap.x-csrf-token` (`__Host-skillswap.x-csrf-token` with `secure: true` in production), reading tokens from `req.body._csrf` or `x-csrf-token`, using `String(req.session?.user?.id || 'guest')` as the session identifier, and force-rotating the cookie via `rotateCsrfToken` on login/register. Global `csrfProtection` skips `POST /profile/avatar` and multipart `POST /profile/edit` so `multer` can parse `multipart/form-data` first, followed immediately by `verifyMultipartCsrf` (which deletes the temp file if CSRF fails).
11. **Rate limit configuration (`src/middlewares/rateLimiter.js`)**: Applied `loginLimiter` and `registerLimiter` (20 requests per 15 minutes per IP) on `POST /login` and `POST /register` (leaving `GET` views unrestricted), rendering `pages/error` with status `429`.
12. **Auth client JS & omitted forgot-password link (`public/js/auth.js`, `src/views/pages/{login,register}.pug`)**: Extracted inline JS from `login.html` and `signup.html` into `public/js/auth.js` to satisfy Helmet's `script-src 'self'` CSP, kept native POST submission instead of static HTML mock redirects, and omitted the unrouted `forgot-password.html` link per `ARCHITECTURE.md`.
13. **Validation & error helper (`src/utils/AppError.js`, `src/middlewares/validate.js`, `src/middlewares/errorHandler.js`)**: Added `AppError` (statusCode + `fieldErrors`), `validate` middleware with `view` and `onError` hooks for status `400` form re-renders, and `400`/`401`/`429` status titles in `errorHandler.js`.
14. **Combined profile + avatar save (`src/validators/profileValidator.js`, `src/models/userModel.js`, `src/controllers/profileController.js`, `src/views/pages/profileEdit.pug`, `public/js/profile.js`)**: Managed `user_project_links` inside `GET/POST /profile/edit` (up to 10 deduplicated `http://`/`https://` URLs replaced atomically in `prisma.$transaction`) alongside optional multipart `avatar` upload (previewed locally via `FileReader` and saved only when clicking **Save Changes**, with header link renamed to **Cancel** and `POST /profile/avatar` kept intact for Section 8 compatibility).
15. **Avatar storage path & Windows lock safety (`src/services/storageService.js`, `src/services/profileService.js`)**: Stored normalized relative path `<uploadDir>/<uuid>.<ext>` (e.g., `uploads/<uuid>.png`) in `users.avatar_path` to pair with `/uploads` static serving, disabled `sharp.cache(false)` and processed buffered temp uploads (`fs.readFile` -> `FileType.fromBuffer` -> `sharp(inputBuffer).rotate().resize(400, 400, { fit: 'cover' })`) to avoid Windows `EBUSY` unlink locks (notably on WebP), and deleted temporary and replaced avatar files.
16. **Public profile access (`src/routes/profileRoutes.js`, `src/services/profileService.js`)**: `GET /users/:id` requires `requireAuth`, hides private fields (`email`, `pointsBalance`) for peer views, and returns `404` for missing or `suspended` users.
17. **Prisma `Time` formatting & adjacent availability (`src/utils/time.js`, `src/services/availabilityService.js`)**: `formatPrismaTime` reads UTC hours/minutes (`getUTCHours`/`getUTCMinutes`) to avoid local timezone offset shifts, and overlap checking uses half-open intervals (`newStart < existingEnd && existingStart < newEnd`) so adjacent back-to-back slots are allowed.
18. **Sidebar-only app layout & omitted navbar (`src/views/layouts/base.pug`, `src/views/partials/{sidebar,adminSidebar}.pug`, `src/views/pages/*.pug`)**: Omitted the top `navbar.pug` completely so all authenticated app pages (including Phases 3 and 4 pages) consistently use the left `sidebar` / `adminSidebar` layout (`!hideSidebar && (useSidebar || currentUser)`), while guest/onboarding/standalone views (`welcome`, `welcomePoints`, `login`, `register`, `reviewForm`) pass `hideSidebar: true`. Replaced external `lh3.googleusercontent.com` mock URLs with initials badges (respecting Helmet `imgSrc: ["'self'", 'data:']`), and replaced FontAwesome CDN icons with inline SVGs.
19. **Starter points welcome screen (`src/views/pages/welcomePoints.pug`)**: `frontend-original/begin/get3points.html` displays `+3 POINTS`; `welcomePoints.pug` renders `STARTER_POINTS` dynamically (`+20` by default, or `+3` if `STARTER_POINTS=3` is configured in `.env`).
20. **Swap scheduling, duplicate guards, and UTC wall-clock normalization (`src/validators/sessionValidator.js`, `src/services/sessionService.js`, `src/models/sessionModel.js`)**: Normalized naive HTML `<input type="datetime-local">` strings (`YYYY-MM-DDTHH:mm`) as UTC to match Phase 3 `availability.startTime`/`endTime` UTC wall-clock storage, prevented duplicate active session scheduling on an already-scheduled accepted swap request (allowing reschedule only after cancellation), ordered user `FOR UPDATE` row locks by ascending ID to avoid deadlocks, and marked a parent `swap_request` `completed` when it has at least one `completed` session and no remaining `scheduled` sessions.
21. **Phase 6 UX & security guards (`src/middlewares/rateLimiter.js`, `src/controllers/*`, `src/services/*`, `src/views/pages/*`)**:
    - Added `messagesLimiter` (`30` requests / 15 min per IP) on `POST /messages`.
    - Guarded `GET /sessions/:id/review` against non-completed or already-reviewed sessions, showed `Reviewed` badges in `sessions.pug`, and added `Send Message` + `Report User` shortcuts on peer profiles (`profile.pug`).
    - Removed `Skills` and `Availability` links from `src/views/partials/sidebar.pug` since both are accessible directly from `profile.pug`.
    - Added optional `Related User` selection (`?userId=` prefill, active-user check, no self-reporting) and a `Your Submitted Reports` list on `/reports`.
22. **Phase 6.1 Socket.IO transport & presence (`src/sockets/{chatSocket,presence}.js`, `src/app.js`, `src/server.js`, `public/js/chat.js`)**:
    - Added `socket.io` (beyond the plain HTTP starting point in `ARCHITECTURE.md` §8, which permits Socket.IO when live chat is desired) while preserving HTTP `POST /messages` as fallback.
    - Shared `app.sessionMiddleware` with Socket.IO `io.engine.use(...)` so WebSocket auth reuses Express MySQL/MemoryStore sessions without separate tokens, and enforced a sliding-window per-user WebSocket rate limit (`30` messages / 15 min) alongside Express's `messagesLimiter`.
    - Stored active socket presence in memory (`src/sockets/presence.js`) for single-process deployment.
23. **Phase 6.2 profile progress sections & sticky sidebar (`src/services/profileService.js`, `src/views/pages/profile.pug`, `src/views/partials/{sidebar,adminSidebar}.pug`)**:
    - Computed **Badges Earned** and **Certificates** dynamically from `sessions`, `ratings`, and `user_skills` instead of adding new tables to `prisma/schema.prisma`, keeping `frontend-original/progress.html`'s visual sections inside `profile.pug`.
    - Used `sticky top-0 h-screen overflow-y-auto` on both `sidebar.pug` and `adminSidebar.pug` so navigation stays fixed on scroll without breaking existing `.flex-1` page layouts.
24. **Phase 6.3 dynamic notifications & unread badge (`src/models/notificationModel.js`, `src/services/notificationService.js`, `src/middlewares/notifications.js`, `src/controllers/notificationController.js`, `public/js/notifications.js`)**:
    - Derived notifications dynamically from existing `messages`, `swap_requests`, `sessions`, and `ratings` tables (requiring no DB schema migration), storing separate `notificationsSeenAt` (set on visiting `GET /notifications` to clear the sidebar red dot without erasing the feed) and `notificationsClearedAt` (set on `POST /notifications/clear`) watermarks in the user's Express session, plus live Socket.IO dot activation via `window.__skillswapSocket`.
25. **Phase 8 admin safety guards, signed points adjustments, & error handling (`src/services/adminService.js`, `src/models/userModel.js`, `src/middlewares/errorHandler.js`, `src/views/pages/error.pug`)**:
    - Prevented admins from suspending themselves or other `admin` accounts, restricted skill moderation to `pending` skills, and capped `adjustPointsSchema` signed integer adjustments to non-zero values in `[-100000, 100000]` inside a single `prisma.$transaction` with `FOR UPDATE` row lock and balance `>= 0` guard.
    - Updated `errorHandler.js` to map malformed JSON (`entity.parse.failed` -> `400`) and oversized uploads (`LIMIT_FILE_SIZE` -> `413`), and updated `error.pug` to hide the sidebar for guests (`hideSidebar: !req.session?.user`).
26. **Phase 8.1 admin-only access isolation (`src/routes/*`, `src/controllers/{auth,page}Controller.js`, `src/views/layouts/base.pug`, `src/views/partials/adminTopbar.pug`, `src/sockets/chatSocket.js`)**:
    - Enforced `requireRole('user')` on all user-facing routes and Socket.IO chat connections rather than silently redirecting user routes, keeping `403 Forbidden` behavior symmetric with `requireRole('admin')` while redirecting `GET /` and `POST /login` to `/admin/users` and rendering `adminSidebar` + `Back to Admin Dashboard` on admin error pages.
27. **Cloud MySQL TLS & pre-session health endpoint (`src/config/db.js`, `src/app.js`)**:
    - Resolved `mysql2` TLSv1.2 SSL options directly from `DATABASE_URL` query parameters and `.tidbcloud.com` hostnames so `express-mysql-session` matches Prisma's SSL connections.
    - Mounted `GET /health` before session, platform-settings, CSRF, and maintenance-mode middlewares so infrastructure health checks stay independent of database availability and maintenance mode.
28. **Local Python CLI ML matcher (`ml/predict.py`, `ml/skillswap_one_way_model.joblib`, `src/services/matchingService.js`, `src/config/constants.js`)**:
    - Implemented Phase 7 matching via a pre-trained `joblib` model invoked through `child_process.spawn` (`PYTHON_COMMAND || 'py'`, `ML_TIMEOUT_MS: 15000`) instead of a separate FastAPI HTTP service (`ml-service/`), and scoped `/requests` peer card rendering to `?peerId=` selections from `/suggestions`.

## Deferred pages

Pages in `frontend-original/` skipped by team decision (outside `docs/ARCHITECTURE.md` scope for now):

- `frontend-original/index.html`, `frontend-original/begin/splash.html` (meta-refresh / timed splash redirect; `GET /` serves `begin/welcome.html` directly for guests)
- `frontend-original/begin/role.html` (separate role-selection pre-login page; single `/login` route used for all roles)
- `frontend-original/search/search1.html`, `frontend-original/search/search2.html` (separate search pages; `/suggestions` uses `userdash.html`)
- `frontend-original/progress.html` (standalone `/progress` route omitted; its **Badges Earned**, **Projects**, and **Certificates** sections are integrated into `/profile` and `/users/:id` in Phase 6.2)
- `frontend-original/coins/coins.html` (Coins Wallet; `/points` uses `points/points.html`)
- `frontend-original/user1..user10/session1..10.html` (10 static copies — Live Video Session call screen)
- `frontend-original/user1..user10/summary1..10.html` (10 static copies — AI Session Summary & Quiz)
- `frontend-original/admin/login.html` (dropped; admins use `/login`)
- `frontend-original/admin/fee.html` (Fees Management)
- `frontend-original/admin/wallet.html` (Wallet Management)

## Known issues

- **Sandbox restrictions on Windows**: Inside the sandbox, `npm test` fails Supertest/Socket.IO loopback binds (`connect EACCES 127.0.0.1:<port>` on 11 HTTP/Socket test suites; non-network suites `tests/config.test.js` and `tests/seedDemo.test.js` pass), `npm run build:css` fails with `EPERM` opening `public/css/app.css`, and `.git/*.lock` file creation fails with `Permission denied`. All succeed when run outside the sandbox.
- **DB runtime / seed status unverified here**: MySQL container startup, `prisma migrate dev`/`deploy`, and `prisma/seed.js` execution remain unverified (`localhost:3306` unreachable from sandbox). All 13 test suites (`tests/*.test.js`, 61 tests total) use in-memory Prisma mocks rather than a live MySQL instance.
- **Prisma `package.json#prisma` deprecation warning**: `npx prisma validate` warns that `package.json#prisma` is deprecated and will be removed in Prisma 7.
- **ML matching runtime & test alignment (`src/services/matchingService.js`, `src/controllers/requestController.js`)**:
  - `matchingService.getSuggestions` spawns `ml/predict.py` via `PYTHON_COMMAND || 'py'` (requiring Python with `joblib` and `pandas` installed) without a SQL fallback if the Python process fails or times out.
  - Existing Jest mocks/assertions in suites hitting `GET /suggestions` and `GET /requests` (such as `tests/requests.test.js` checking `'No peers offering skills match'` and `tests/pages.test.js`) have not yet been updated for PR #1's `matchingService` and `?peerId=` `requests.pug` changes.
- **Unused Phase 1 `home.pug` template**: `src/views/pages/home.pug` remains in `src/views/pages/` from Phase 1, while `GET /` renders `src/views/pages/welcome.pug` for guests and redirects authenticated users.
- **No standalone `GET /reviews` route**: Sidebars in `frontend-original/` do not link to `/reviews`; received reviews now render with live `ratings` data and computed average rating via `partials/reviews.pug` on `/profile` and `/users/:id`.

## Next

- Run `npm test` outside the sandbox and update Jest mocks/tests (`tests/requests.test.js`, `tests/pages.test.js`, `tests/auth.test.js`, `tests/notifications.test.js`, `tests/admin.test.js`) plus add unit tests for `src/services/matchingService.js` and a graceful fallback if Python is unavailable.
- Verify MySQL/TiDB runtime setup (`npx prisma migrate deploy`, `npm run prisma:seed`, and optionally `npm run prisma:seed:demo`) outside the sandbox.
