const { test } = require('node:test');
const assert = require('node:assert');
const { app, request, createUser } = require('./helpers');

async function seedFinance(month = '2026-06') {
  const { auth } = await createUser();
  await request(app).post('/api/incomes').set(auth).send({
    amount: 5000, currency: 'PEN', amountPEN: 5000, source: 'Salary', date: `${month}-01`,
  });
  await request(app).post('/api/expenses').set(auth).send({
    amount: 800, currency: 'PEN', amountPEN: 800, category: 'Food & Dining', date: `${month}-05`,
  });
  await request(app).post('/api/expenses').set(auth).send({
    amount: 400, currency: 'PEN', amountPEN: 400, category: 'Transportation', date: `${month}-10`,
  });
  return { auth, month };
}

test('monthly report computes income, expenses and net balance', async () => {
  const { auth, month } = await seedFinance();
  const res = await request(app).get(`/api/reports/monthly?month=${month}`).set(auth);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.data.totalIncome, 5000);
  assert.strictEqual(res.body.data.totalExpenses, 1200);
  assert.strictEqual(res.body.data.netBalance, 3800);
});

test('category breakdown returns sorted categories with percentages', async () => {
  const { auth, month } = await seedFinance();
  const res = await request(app).get(`/api/reports/categories?month=${month}`).set(auth);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.data.totalExpenses, 1200);
  assert.strictEqual(res.body.data.categories[0].name, 'Food & Dining');
  assert.strictEqual(res.body.data.categories[0].amount, 800);
});

test('overview returns a daily series and total balance', async () => {
  const { auth } = await seedFinance();
  const res = await request(app).get('/api/reports/overview?range=30d').set(auth);
  assert.strictEqual(res.status, 200);
  assert.ok(Array.isArray(res.body.data.series));
  assert.ok('totalBalance' in res.body.data);
  assert.ok(Array.isArray(res.body.data.recentTransactions));
});

test('insights return a 0-100 score, level and projection', async () => {
  const { auth, month } = await seedFinance();
  const res = await request(app).get(`/api/insights?month=${month}`).set(auth);
  assert.strictEqual(res.status, 200);
  assert.ok(res.body.data.score >= 0 && res.body.data.score <= 100);
  assert.ok(['Critical', 'Needs Attention', 'Good', 'Excellent'].includes(res.body.data.level));
  assert.ok('projectedEndOfMonthBalance' in res.body.data);
  assert.ok(Array.isArray(res.body.data.insights));
});

test('invalid month query is rejected with 422', async () => {
  const { auth } = await createUser();
  const res = await request(app).get('/api/reports/monthly?month=2026-6').set(auth);
  assert.strictEqual(res.status, 422);
});
