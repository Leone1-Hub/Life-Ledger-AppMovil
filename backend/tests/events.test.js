const { test } = require('node:test');
const assert = require('node:assert');
const { app, request, createUser } = require('./helpers');

function sampleEvent(overrides = {}) {
  return {
    title: 'Reunión',
    date: '2026-06-28 16:30',
    endDate: '2026-06-28 17:30',
    eventType: 'Meeting',
    priority: 'High',
    notes: 'Demo',
    reminderEnabled: true,
    notificationId: 'notif-123',
    location: { latitude: -12.0464, longitude: -77.0428, address: 'Lima, Perú' },
    ...overrides,
  };
}

test('creates an event with location and notificationId', async () => {
  const { auth } = await createUser();
  const res = await request(app).post('/api/events').set(auth).send(sampleEvent());
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.data.event.title, 'Reunión');
  assert.strictEqual(res.body.data.event.location.address, 'Lima, Perú');
});

test('creates an income successfully', async () => {
  const { auth } = await createUser();
  const res = await request(app).post('/api/incomes').set(auth).send({
    amount: 3000, currency: 'PEN', amountPEN: 3000, source: 'Salary',
    date: '2026-06-28', notes: 'Pago mensual',
  });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.data.income.amountPEN, 3000);
});

test('delete event returns the notificationId so the app can cancel it', async () => {
  const { auth } = await createUser();
  const created = await request(app).post('/api/events').set(auth).send(sampleEvent());
  const id = created.body.data.event.id;
  const res = await request(app).delete(`/api/events/${id}`).set(auth);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.data.notificationId, 'notif-123');
});

test('a user cannot delete another user event', async () => {
  const userA = await createUser();
  const userB = await createUser();
  const created = await request(app).post('/api/events').set(userA.auth).send(sampleEvent());
  const id = created.body.data.event.id;
  const res = await request(app).delete(`/api/events/${id}`).set(userB.auth);
  assert.strictEqual(res.status, 404);
});
