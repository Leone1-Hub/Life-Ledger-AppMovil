# Life Ledger API
REST backend for the Life Ledger mobile app. **Node.js + Express**, JWT auth,
JSON-file persistence (no database, no Firebase, no ORM).

## Requirements
- Node.js 18+

## Setup
```bash
cd backend
npm install
cp .env.example .env   # then edit the JWT secrets
npm run dev            # nodemon, http://localhost:4000/api
# or
npm start
```

## Test
```bash
npm test               # node:test + supertest (uses a throwaway temp data dir)
```

## Environment
| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP port | `4000` |
| `NODE_ENV` | `development` / `production` / `test` | `development` |
| `JWT_ACCESS_SECRET` | Access token secret | — |
| `JWT_REFRESH_SECRET` | Refresh token secret | — |
| `JWT_ACCESS_EXPIRES_IN` | Access TTL | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh TTL | `7d` |
| `CORS_ORIGIN` | Allowed origin | `*` |
| `UPLOAD_MAX_MB` | Max receipt size (MB) | `5` |

## Persistence
All data lives in `backend/data/*.json`. The `jsonRepository` performs atomic
writes (temp file + rename) and serializes writes per file with an in-memory
queue. It only ever touches files inside `backend/data` (path traversal blocked).
Receipts are stored under `backend/uploads/receipts` with UUID names and served
read-only at `/uploads/receipts/<file>`.

## Endpoints
See [`../docs/API.md`](../docs/API.md) for the full request/response reference and
`../docs/life-ledger.http` for ready-to-run requests (VS Code REST Client).

Health check:
GET /api/health -> { success, data: { status: "ok", service: "life-ledger-api", timestamp } }

