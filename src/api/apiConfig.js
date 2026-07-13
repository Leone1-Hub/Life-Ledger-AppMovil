// API base config + endpoint paths in one place.
import { ENV } from '../config/env';

export const API_BASE_URL = ENV.apiUrl;
export const API_TIMEOUT_MS = ENV.apiTimeoutMs;

export const ENDPOINTS = {
  
  // Auth
  register: '/auth/register',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  me: '/auth/me',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',

  // Resources
  expenses: '/expenses',
  incomes: '/incomes',
  events: '/events',

  // Reports
  reportsMonthly: '/reports/monthly',
  reportsCategories: '/reports/categories',
  reportsOverview: '/reports/overview',
  reportsRecent: '/reports/recent-transactions',
  insights: '/insights',

  // Exchange
  exchangeUsdPen: '/exchange-rates/usd-pen',

  // Health
  health: '/health',
};

export default ENDPOINTS;
