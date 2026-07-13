# Architecture

## Overview
Two independent projects in one repo:
- `./` (root) — the **Expo mobile app**.
- `./backend` — the **Express REST API** with JSON-file persistence.

The mobile app never touches data files or external rate APIs directly; everything
goes through the REST API.

## Backend layers 
```
HTTP request
   │
routes/            → maps URL + method to a controller, mounts middleware
   │
middleware/        → rateLimit → auth (JWT) → validate (Zod) → upload (Multer)
   │
controllers/       → thin; read req, call a service, send standard envelope
   │
services/          → business logic (auth, finance, reports, insights, receipts)
   │
repositories/      → per-collection CRUD scoped by userId
   │
jsonRepository     → atomic read/write of data/*.json (temp file + rename, queue)
```

Cross-cutting:
- `utils/ApiError` + `middleware/errorMiddleware` → centralized error handling and
  the standard error envelope (no stack traces in production).
- `utils/responseUtils` → `sendSuccess` / `sendError`.
- `config/env` + `config/constants` → configuration and shared catalogs.

### Persistence guarantees (`jsonRepository`)
- Creates the file lazily; empty file → `[]`.
- Invalid JSON → controlled `500` (never silent data loss).
- Atomic writes: write to `*.tmp`, then `rename` over the target.
- A per-file in-memory promise queue serializes concurrent writes.
- Only ever touches files inside `backend/data` (path traversal blocked in
  `fileUtils`). Receipts live in `backend/uploads/receipts` with UUID names.

### Security
Helmet, CORS, JSON body-size limit, general + strict (auth) rate limiters,
bcrypt password hashing, JWT secrets from `.env`, Zod validation, Multer
mime/size limits and UUID file names, per-`userId` authorization, and `userId`
can never be set from a request body.

## Mobile layers
screens/                 → UI per screen (Login, AddNew, Finance, Calendar, Profile)
src/components/           → reusable UI (common, finance, calendar, receipts)
src/hooks/               → data/state hooks (useAuth, useFinanceData, useFinancialOverview, ...)
src/contexts/AuthContext → session state, restore/login/register/logout
src/api/apiClient        → fetch wrapper: Bearer header, 401 refresh-once, timeout
src/services/            → REST calls + cache + offline queue + native modules
src/utils/ src/constants → pure helpers and catalogs

### Auth & tokens
- `apiClient` reads the access token from SecureStore and adds the Bearer header.
- On `401` it performs a single shared refresh (dedup), stores the new pair and
  retries the original request once. If refresh fails it clears the session and
  notifies `AuthContext`, which flips to the Login stack.
- `AuthContext` restores the session on boot via `GET /auth/me`.

### Cache & offline
- Reads: show cache instantly, then replace it with the API response.
- Writes: on a network failure the operation is queued (`pending_sync_{userId}`)
  with a `clientId`; `NetInfo` triggers `processQueue` on reconnect. The server
  de-duplicates by `clientId`, so retries never create duplicates.

### Legacy migration
After the first REST login, `migrationService` pushes any old AsyncStorage
records (`expenses`/`incomes`/`events`) to the API using their old id as
`clientId`, then sets `legacy_data_migrated_{userId}` so it runs only once.
