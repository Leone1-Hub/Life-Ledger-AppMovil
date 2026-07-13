import { getList, setJSON, cacheKeys } from './storageService';
import { apiClient } from '../api/apiClient';
import { generateId } from '../utils/idUtils';

const MAX_ATTEMPTS_PER_CYCLE = 3;

const queueKey = (userId) => cacheKeys.pendingSync(userId);

export const enqueueOperation = async (userId, { method, resource, payload }) => {
  const queue = await getList(queueKey(userId));
  const operation = {
    id: generateId(),
    method,
    resource,
    payload,
    createdAt: new Date().toISOString(),
    attempts: 0,
  };
  await setJSON(queueKey(userId), [...queue, operation]);
  return operation;
};

export const getPendingCount = async (userId) => {
  const queue = await getList(queueKey(userId));
  return queue.length;
};

export const processQueue = async (userId) => {
  let queue = await getList(queueKey(userId));
  if (queue.length === 0) return { processed: 0, remaining: 0 };

  const stillPending = [];
  let processed = 0;

  for (const op of queue) {
    try {
      const path = `/${op.resource}`;
      if (op.method === 'POST') {
        await apiClient.post(path, op.payload);
      } else if (op.method === 'PUT') {
        await apiClient.put(`${path}/${op.payload.id}`, op.payload);
      } else if (op.method === 'DELETE') {
        await apiClient.del(`${path}/${op.payload.id}`);
      }
      processed += 1;
    } catch (error) {
      const attempts = (op.attempts || 0) + 1;
      if (attempts < MAX_ATTEMPTS_PER_CYCLE && error?.isNetworkError) {
        stillPending.push({ ...op, attempts });
      } else if (error?.isNetworkError) {
        stillPending.push({ ...op, attempts: 0 });
      }
    }
  }
  await setJSON(queueKey(userId), stillPending);
  return { processed, remaining: stillPending.length };
};

export default { enqueueOperation, getPendingCount, processQueue };
