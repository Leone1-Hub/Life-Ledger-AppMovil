// Expense categories MUST stay in sync with the mobile app (src/utils/categoryUtils.js).
const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Housing',
  'Transportation',
  'Shopping',
  'Health',
  'Education',
  'Internet',
  'Entertainment',
  'Other',
];

const INCOME_SOURCES = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Gift',
  'Refund',
  'Other',
];

const CURRENCIES = ['PEN', 'USD'];

const EVENT_TYPES = ['Meeting', 'Reminder', 'Birthday', 'Payment', 'Personal', 'Other'];
const EVENT_PRIORITIES = ['Low', 'Medium', 'High'];

// Data file names (relative to backend/data).
const DATA_FILES = {
  users: 'users.json',
  sessions: 'sessions.json',
  passwordResets: 'password-resets.json',
  expenses: 'expenses.json',
  incomes: 'incomes.json',
  events: 'events.json',
  exchangeRates: 'exchange-rates.json',
};

// Allowed receipt mime types and extensions.
const RECEIPT_MIME_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
};

module.exports = {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  CURRENCIES,
  EVENT_TYPES,
  EVENT_PRIORITIES,
  DATA_FILES,
  RECEIPT_MIME_TYPES,
  ERROR_CODES,
};
