const { test } = require('node:test');
const assert = require('node:assert');
const { app, request, createUser, validPassword } = require('./helpers');

test('health check responds ok', async () => {
  const res = await request(app).get('/api/health');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.status, 'ok');
  assert.strictEqual(res.body.data.service, 'life-ledger-api');
});

test('registers a user successfully and never returns passwordHash', async () => {
  const email = `reg_${Date.now()}@example.com`;
  const res = await request(app).post('/api/auth/register').send({
    name: 'Fabrizio', lastname: 'Arias', email, password: validPassword,
  });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.data.user.email, email);
  assert.ok(res.body.data.accessToken);
  assert.ok(res.body.data.refreshToken);
  assert.strictEqual(res.body.data.user.passwordHash, undefined);
});

test('rejects duplicate email with 409', async () => {
  const email = `dup_${Date.now()}@example.com`;
  await request(app).post('/api/auth/register').send({
    name: 'A', lastname: 'B', email, password: validPassword,
  });
  const res = await request(app).post('/api/auth/register').send({
    name: 'A', lastname: 'B', email, password: validPassword,
  });
  assert.strictEqual(res.status, 409);
  assert.strictEqual(res.body.error.code, 'CONFLICT');
});

test('accepts a free (simple) password like "123" and lets the user log in', async () => {
  const email = `free_${Date.now()}@example.com`;
  const password = '123';
  const res = await request(app).post('/api/auth/register').send({
    name: 'A', lastname: 'B', email, password,
  });
  assert.strictEqual(res.status, 201);
  // The same simple password works for login afterwards.
  const login = await request(app).post('/api/auth/login').send({ email, password });
  assert.strictEqual(login.status, 200);
});

test('rejects an empty password with 422', async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'A', lastname: 'B', email: `empty_${Date.now()}@example.com`, password: '',
  });
  assert.strictEqual(res.status, 422);
  assert.strictEqual(res.body.error.code, 'VALIDATION_ERROR');
});

test('logs in with correct credentials', async () => {
  const email = `login_${Date.now()}@example.com`;
  await request(app).post('/api/auth/register').send({
    name: 'A', lastname: 'B', email, password: validPassword,
  });
  const res = await request(app).post('/api/auth/login').send({ email, password: validPassword });
  assert.strictEqual(res.status, 200);
  assert.ok(res.body.data.accessToken);
});

test('rejects login with wrong password', async () => {
  const email = `badlogin_${Date.now()}@example.com`;
  await request(app).post('/api/auth/register').send({
    name: 'A', lastname: 'B', email, password: validPassword,
  });
  const res = await request(app).post('/api/auth/login').send({ email, password: 'Wrong1!aa' });
  assert.strictEqual(res.status, 401);
});

test('protected route without token returns 401', async () => {
  const res = await request(app).get('/api/auth/me');
  assert.strictEqual(res.status, 401);
});

test('GET /auth/me returns the current user with a valid token', async () => {
  const { auth, user } = await createUser();
  const res = await request(app).get('/api/auth/me').set(auth);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.data.user.email, user.email);
});

test('refresh issues a new token pair', async () => {
  const { refreshToken } = await createUser();
  const res = await request(app).post('/api/auth/refresh').send({ refreshToken });
  assert.strictEqual(res.status, 200);
  assert.ok(res.body.data.accessToken);
  assert.ok(res.body.data.refreshToken);
});

test('logout invalidates the refresh session', async () => {
  const { refreshToken } = await createUser();
  const logoutRes = await request(app).post('/api/auth/logout').send({ refreshToken });
  assert.strictEqual(logoutRes.status, 200);
  // The same refresh token can no longer be rotated.
  const refreshRes = await request(app).post('/api/auth/refresh').send({ refreshToken });
  assert.strictEqual(refreshRes.status, 401);
});

test('forgot + reset password flow works with the dev code', async () => {
  const email = `reset_${Date.now()}@example.com`;
  await request(app).post('/api/auth/register').send({
    name: 'A', lastname: 'B', email, password: validPassword,
  });
  const forgot = await request(app).post('/api/auth/forgot-password').send({ email });
  assert.strictEqual(forgot.status, 200);
  const code = forgot.body.data.devResetCode;
  assert.match(code, /^\d{6}$/);

  const newPassword = 'NewPassword1!';
  const reset = await request(app).post('/api/auth/reset-password').send({ email, code, newPassword });
  assert.strictEqual(reset.status, 200);

  const login = await request(app).post('/api/auth/login').send({ email, password: newPassword });
  assert.strictEqual(login.status, 200);
});

test('unknown route returns 404 envelope', async () => {
  const res = await request(app).get('/api/does-not-exist');
  assert.strictEqual(res.status, 404);
  assert.strictEqual(res.body.success, false);
  assert.strictEqual(res.body.error.code, 'NOT_FOUND');
});
