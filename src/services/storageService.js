import AsyncStorage from '@react-native-async-storage/async-storage';

export const getJSON = async (key, defaultValue = null) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch (error) {
    console.log(`ERROR storageService.getJSON(${key}):`, error);
    return defaultValue;
  }
};

export const setJSON = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.log(`ERROR storageService.setJSON(${key}):`, error);
    return false;
  }
};

export const removeKey = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.log(`ERROR storageService.removeKey(${key}):`, error);
    return false;
  }
};

export const getList = async (key) => {
  const list = await getJSON(key, []);
  return Array.isArray(list) ? list : [];
};

export const appendToList = async (key, item) => {
  const list = await getList(key);
  await setJSON(key, [...list, item]);
  return item;
};

export const updateInList = async (key, itemId, partial) => {
  const list = await getList(key);
  const updated = list.map((item) =>
    String(item.id) === String(itemId) ? { ...item, ...partial } : item
  );
  await setJSON(key, updated);
  return updated;
};

export const removeFromList = async (key, itemId) => {
  const list = await getList(key);
  const updated = list.filter((item) => String(item.id) !== String(itemId));
  await setJSON(key, updated);
  return updated;
};


export const cacheKeys = {
  expenses: (uid) => `expenses_cache_${uid}`,
  incomes: (uid) => `incomes_cache_${uid}`,
  events: (uid) => `events_cache_${uid}`,
  profilePhoto: (uid) => `profile_photo_${uid}`,
  pendingSync: (uid) => `pending_sync_${uid}`,
  exchangeRate: 'usdPenRate',
  localUser: 'user',
  localSession: 'local_session_active',
};

export const migrateLegacyDataToUserCache = async (uid) => {
  try {
    const migrationFlagKey = `legacy_migrated_${uid}`;
    const alreadyMigrated = await AsyncStorage.getItem(migrationFlagKey);

    if (alreadyMigrated) {
      return;
    }

    const legacyMap = [
      { oldKey: 'expenses', newKey: cacheKeys.expenses(uid) },
      { oldKey: 'incomes', newKey: cacheKeys.incomes(uid) },
      { oldKey: 'events', newKey: cacheKeys.events(uid) },
    ];

    for (const { oldKey, newKey } of legacyMap) {
      const legacyList = await getList(oldKey);

      if (legacyList.length > 0) {
        const existing = await getList(newKey);
        const existingIds = new Set(existing.map((item) => String(item.id)));
        const merged = [
          ...existing,
          ...legacyList.filter((item) => !existingIds.has(String(item.id))),
        ];
        await setJSON(newKey, merged);
      }
    }

    await AsyncStorage.setItem(migrationFlagKey, new Date().toISOString());
  } catch (error) {
    console.log('ERROR migrateLegacyDataToUserCache:', error);
  }
};
