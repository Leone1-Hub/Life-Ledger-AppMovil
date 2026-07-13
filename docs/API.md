# Life Ledger API reference

Base URL: `http://<host>:4000/api`

All responses use a standard envelope.

**Success**
```json
{ "success": true, "data": { }, "message": "optional" }
```
**Error**
```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }
```

HTTP codes: `200` ok · `201` created · `204` deleted · `400` bad request ·
`401` unauthenticated · `403` forbidden · `404` not found · `409` conflict ·
`422` validation · `429` too many requests · `500` internal.

Protected routes require `Authorization: Bearer <accessToken>`.

---

## Health

`GET /health`
```json
{ "success": true, "data": { "status": "ok", "service": "life-ledger-api", "timestamp": "2026-06-28T12:00:00.000Z" } }
```

## Auth

### POST /auth/register
```json
{ "name": "Fabrizio", "lastname": "Arias", "email": "correo@example.com", "password": "Password1!" }
```
Password policy: 8+ chars, lower, upper, number and symbol. → `201` with
`{ user, accessToken, refreshToken }`.

### POST /auth/login
```json
{ "email": "correo@example.com", "password": "Password1!" }
```
→ `200` `{ user: { id, name, lastname, email }, accessToken, refreshToken }`.

### POST /auth/refresh
```json
{ "refreshToken": "<token>" }
```
Rotates the session and returns a new `{ accessToken, refreshToken }`.

### POST /auth/logout
```json
{ "refreshToken": "<token>" }
```
Invalidates the refresh session.

### GET /auth/me
Bearer access token → `{ user }`.

### POST /auth/forgot-password
```json
{ "email": "correo@example.com" }
```
→ `{ delivery: "development", devResetCode: "123456" }` (the code is only included
when `NODE_ENV !== "production"`).

### POST /auth/reset-password
```json
{ "email": "correo@example.com", "code": "123456", "newPassword": "NewPassword1!" }
```
Validates the code (correct, not expired, not used), updates the password and
invalidates all previous sessions.

## Expenses

`GET /expenses?month=YYYY-MM&category=&currency=&page=&limit=` →
`{ items, total, page, limit, pages }`.

`POST /expenses`
```json
{
  "amount": 50, "currency": "USD", "amountPEN": 185.50,
  "exchangeRate": 3.71, "exchangeRateDate": "2026-06-28", "exchangeRateSource": "Frankfurter",
  "category": "Food & Dining", "date": "2026-06-28", "notes": "...", "clientId": "optional"
}
```
`GET /expenses/:id` · `PUT /expenses/:id` · `DELETE /expenses/:id` (`204`).

`POST /expenses/:id/receipt` — `multipart/form-data`, field `receipt`
(jpeg/png/webp, ≤ 5 MB) → updated expense with `receiptUrl`.
`DELETE /expenses/:id/receipt`.

## Incomes

`GET /incomes?month=&source=&currency=&page=&limit=`
`POST /incomes`
```json
{ "amount": 3000, "currency": "PEN", "amountPEN": 3000, "source": "Salary", "date": "2026-06-28", "notes": "Pago mensual" }
```
`GET/PUT/DELETE /incomes/:id`.

## Events

`GET /events?month=YYYY-MM`
`POST /events`
```json
{
  "title": "Reunión", "date": "2026-06-28 16:30", "endDate": "2026-06-28 17:30",
  "eventType": "Meeting", "priority": "High", "notes": "...",
  "reminderEnabled": true, "notificationId": "...",
  "location": { "latitude": -12.0464, "longitude": -77.0428, "address": "Lima, Perú" }
}
```
`DELETE /events/:id` → `{ notificationId }` so the app can cancel the local
notification.

## Reports

- `GET /reports/monthly?month=YYYY-MM` → `{ totalIncome, totalExpenses, netBalance, previousNetBalance, trendPercentage, trendDirection }`
- `GET /reports/categories?month=YYYY-MM` → `{ totalExpenses, categories: [{ name, amount, percentage }] }`
- `GET /reports/overview?range=7d|30d|month` → `{ totalBalance, trendPercentage, trendDirection, series: [{ date, label, income, expense, net }], recentTransactions }`
- `GET /reports/recent-transactions?limit=10` → `{ items }`

## Insights (Financial Health Score)

`GET /insights?month=YYYY-MM`
```json
{
  "score": 78, "level": "Good", "savingsRate": 24.5,
  "projectedEndOfMonthBalance": 1250,
  "insights": [
    { "id": "food-spike", "type": "warning", "title": "Food & Dining increased",
      "message": "Tus gastos en esta categoría aumentaron 28%.", "icon": "restaurant-outline" }
  ]
}
```
Levels: `0–39` Critical · `40–59` Needs Attention · `60–79` Good · `80–100` Excellent.

## Exchange rate

`GET /exchange-rates/usd-pen`
```json
{ "base": "USD", "quote": "PEN", "rate": 3.71, "date": "2026-06-28", "source": "Frankfurter", "cached": false }
```
Primary: Frankfurter. Fallback: open.er-api.com. If both fail, the last cached
rate is returned with `cached: true`.
