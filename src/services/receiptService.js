import { apiClient } from '../api/apiClient';
import { ENDPOINTS } from '../api/apiConfig';
import { API_BASE_URL } from '../api/apiConfig';

export const getReceiptUri = (receiptUrl) => {
  if (!receiptUrl) return null;
  if (/^(https?:|file:|content:|asset:)/.test(receiptUrl)) return receiptUrl;
  const origin = API_BASE_URL.replace(/\/api\/?$/, '');
  return `${origin}${receiptUrl}`;
};

export const uploadReceipt = async (expenseId, uri) => {
  const form = new FormData();
  const name = uri.split('/').pop() || `receipt_${Date.now()}.jpg`;
  const ext = (name.split('.').pop() || 'jpg').toLowerCase();
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  form.append('receipt', { uri, name, type: mime });
  const data = await apiClient.upload(`${ENDPOINTS.expenses}/${expenseId}/receipt`, form);
  return data.expense;
};

export const deleteReceipt = async (expenseId) => {
  const data = await apiClient.del(`${ENDPOINTS.expenses}/${expenseId}/receipt`);
  return data.expense;
};
