const os = require('os');
const path = require('path');
const fs = require('fs');

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'life-ledger-test-'));
process.env.NODE_ENV = 'test';
process.env.LIFE_LEDGER_DATA_DIR = path.join(tmpRoot, 'data');
process.env.LIFE_LEDGER_UPLOADS_DIR = path.join(tmpRoot, 'uploads');
process.env.JWT_ACCESS_SECRET = 'test_access_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';

fs.mkdirSync(process.env.LIFE_LEDGER_DATA_DIR, { recursive: true });
fs.mkdirSync(path.join(process.env.LIFE_LEDGER_UPLOADS_DIR, 'receipts'), { recursive: true });

const request = require('supertest');
const app = require('../src/app');

const validPassword = 'Password1!';

async function createUser(overrides = {}) {
  const email = overrides.email || `user_${Date.now()}_${Math.random().toString(36).slice(2)}@example.com`;
  const payload = {
    name: 'Test',
    lastname: 'User',
    email,
    password: validPassword,
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  const { accessToken, refreshToken, user } = res.body.data;
  return {
    user,
    accessToken,
    refreshToken,
    auth: { Authorization: `Bearer ${accessToken}` },
  };
}

module.exports = { app, request, createUser, validPassword, tmpRoot };
