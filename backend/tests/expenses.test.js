const { test } = require('node:test');
const assert = require('node:assert');
const { app, request, createUser } = require('./helpers');

function sampleExpense(overrides = {}) {
  return {
    amount: 50,
    currency: 'USD',
    amountPEN: 185.5,
    exchangeRate: 3.71,
    exchangeRateDate: '2026-06-28',
    exchangeRateSource: 'Frankfurter',
    category: 'Food & Dining',
    date: '2026-06-28',
    notes: 'Lunch',
    ...overrides,
  };
}

test('creates an expense for the authenticated user', async () => {
  const { auth } = await createUser();
  const res = await request(app).post('/api/expenses').set(auth).send(sampleExpense());
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.data.expense.amountPEN, 185.5);
  assert.ok(res.body.data.expense.id);
  assert.ok(res.body.data.expense.userId);
});

test('lists only the current user expenses', async () => {
  const { auth } = await createUser();
  await request(app).post('/api/expenses').set(auth).send(sampleExpense());
  await request(app).post('/api/expenses').set(auth).send(sampleExpense({ category: 'Transportation' }));
  const res = await request(app).get('/api/expenses').set(auth);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.data.items.length, 2);
});

test('a user cannot read another user expense', async () => {
  const userA = await createUser();
  const userB = await createUser();
  const created = await request(app).post('/api/expenses').set(userA.auth).send(sampleExpense());
  const id = created.body.data.expense.id;

  const res = await request(app).get(`/api/expenses/${id}`).set(userB.auth);
  assert.strictEqual(res.status, 404);
});

test('rejects an invalid amount with 422', async () => {
  const { auth } = await createUser();
  const res = await request(app).post('/api/expenses').set(auth).send(sampleExpense({ amount: -10 }));
  assert.strictEqual(res.status, 422);
  assert.strictEqual(res.body.error.code, 'VALIDATION_ERROR');
});

test('idempotent create with the same clientId does not duplicate', async () => {
  const { auth } = await createUser();
  const payload = sampleExpense({ clientId: 'fixed-client-id-123' });
  const first = await request(app).post('/api/expenses').set(auth).send(payload);
  const second = await request(app).post('/api/expenses').set(auth).send(payload);
  assert.strictEqual(first.body.data.expense.id, second.body.data.expense.id);

  const list = await request(app).get('/api/expenses').set(auth);
  assert.strictEqual(list.body.data.items.length, 1);
});

test('deletes an expense (204)', async () => {
  const { auth } = await createUser();
  const created = await request(app).post('/api/expenses').set(auth).send(sampleExpense());
  const id = created.body.data.expense.id;
  const res = await request(app).delete(`/api/expenses/${id}`).set(auth);
  assert.strictEqual(res.status, 204);
});
