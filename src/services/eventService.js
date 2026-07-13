import { apiClient } from '../api/apiClient';
import { ENDPOINTS } from '../api/apiConfig';
import { cacheRead, cacheWrite, cacheUpsert, cacheRemove } from './cacheService';
import { enqueueOperation } from './syncService';
import { generateId } from '../utils/idUtils';

const withClientId = (record) => ({
  ...record,
  clientId: record.clientId || record.id || generateId(),
});

export const addEvent = async (userId, event) => {
  const payload = withClientId(event);
  try {
    const data = await apiClient.post(ENDPOINTS.events, payload);
    const saved = { ...data.event, synced: true };
    await cacheUpsert('events', userId, saved);
    return { record: saved, synced: true };
  } catch (error) {
    if (error?.isNetworkError) {
      const local = { ...payload, synced: false };
      await cacheUpsert('events', userId, local);
      await enqueueOperation(userId, { method: 'POST', resource: 'events', payload });
      return { record: local, synced: false };
    }
    throw error;
  }
};

export const getEvents = async (userId) => {
  try {
    const data = await apiClient.get(ENDPOINTS.events);
    const items = data.items || [];
    await cacheWrite('events', userId, items);
    return items;
  } catch (error) {
    return cacheRead('events', userId);
  }
};

export const subscribeEvents = () => () => {};

export const updateEvent = async (userId, eventId, data) => {
  try {
    const res = await apiClient.put(`${ENDPOINTS.events}/${eventId}`, data);
    await cacheUpsert('events', userId, { ...res.event, synced: true });
    return { synced: true };
  } catch (error) {
    await cacheUpsert('events', userId, { id: eventId, ...data, synced: false });
    if (error?.isNetworkError) {
      await enqueueOperation(userId, { method: 'PUT', resource: 'events', payload: { id: eventId, ...data } });
    }
    return { synced: false };
  }
};

export const deleteEvent = async (userId, eventId) => {
  let notificationId = null;
  try {
    const res = await apiClient.del(`${ENDPOINTS.events}/${eventId}`);
    notificationId = res?.notificationId || null;
  } catch (error) {
    if (error?.isNetworkError) {
      await enqueueOperation(userId, { method: 'DELETE', resource: 'events', payload: { id: eventId } });
    }
  }
  await cacheRemove('events', userId, eventId);
  return notificationId;
};
