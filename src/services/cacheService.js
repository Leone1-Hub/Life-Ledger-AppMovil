import { getList, setJSON, cacheKeys } from './storageService';

export const cacheRead = async (resource, userId) => {
  const key = cacheKeys[resource]?.(userId);
  if (!key) return [];
  return getList(key);
};

export const cacheWrite = async (resource, userId, items) => {
  const key = cacheKeys[resource]?.(userId);
  if (!key) return;
  await setJSON(key, Array.isArray(items) ? items : []);
};

export const cacheUpsert = async (resource, userId, record) => {
  const list = await cacheRead(resource, userId);
  const filtered = list.filter((item) => String(item.id) !== String(record.id));
  await cacheWrite(resource, userId, [record, ...filtered]);
};

export const cacheRemove = async (resource, userId, id) => {
  const list = await cacheRead(resource, userId);
  await cacheWrite(resource, userId, list.filter((item) => String(item.id) !== String(id)));
};

export default { cacheRead, cacheWrite, cacheUpsert, cacheRemove };
