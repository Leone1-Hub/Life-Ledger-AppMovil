import { apiClient } from '../api/apiClient';
import { ENDPOINTS } from '../api/apiConfig';
import { cacheRead, cacheWrite, cacheUpsert } from './cacheService';
import { enqueueOperation } from './syncService';
import { generateId } from '../utils/idUtils';

const withClientId = (record) => ({
  ...record,
  clientId: record.clientId || record.id || generateId(),
});

async function saveResource(resource, endpoint, userId, record) {
  const payload = withClientId(record);
  try {
    const data = await apiClient.post(endpoint, payload);
    const saved = data[resource === 'expenses' ? 'expense' : 'income'];
    await cacheUpsert(resource, userId, { ...saved, synced: true });
    return { record: saved, synced: true };
  } catch (error) {
    if (error?.isNetworkError) {
      const local = { ...payload, synced: false };
      await cacheUpsert(resource, userId, local);
      await enqueueOperation(userId, { method: 'POST', resource, payload });
      return { record: local, synced: false };
    }
    throw error;
  }
}

async function loadResource(resource, endpoint, userId) {
  try {
    const data = await apiClient.get(endpoint);
    const items = data.items || [];
    await cacheWrite(resource, userId, items);
    return items;
  } catch (error) {
    return cacheRead(resource, userId);
  }
}

export const addExpense = (userId, expense) =>
  saveResource('expenses', ENDPOINTS.expenses, userId, expense);

export const getExpenses = (userId) =>
  loadResource('expenses', ENDPOINTS.expenses, userId);

export const subscribeExpenses = () => () => {};

export const addIncome = (userId, income) =>
  saveResource('incomes', ENDPOINTS.incomes, userId, income);

export const getIncomes = (userId) =>
  loadResource('incomes', ENDPOINTS.incomes, userId);

export const subscribeIncomes = () => () => {};
