import { apiClient } from '../api/apiClient';
import { ENDPOINTS } from '../api/apiConfig';
import { getJSON, setJSON, cacheKeys } from './storageService';

export const getCachedUsdPenRate = async () => {
  const cached = await getJSON(cacheKeys.exchangeRate);
  if (cached?.rate) {
    return {
      rate: Number(cached.rate),
      date: cached.date || null,
      source: cached.source || 'Cached',
      cached: true,
    };
  }
  return null;
};

export const saveCachedUsdPenRate = async (rateData) => {
  await setJSON(cacheKeys.exchangeRate, { ...rateData, savedAt: new Date().toISOString() });
};

export const getUsdPenRate = async () => {
  try {
    const data = await apiClient.get(ENDPOINTS.exchangeUsdPen);
    if (data?.rate) {
      const rateData = {
        rate: Number(data.rate),
        date: data.date,
        source: data.source || 'API',
        cached: Boolean(data.cached),
      };
      await saveCachedUsdPenRate(rateData);
      return rateData;
    }
  } catch (error) {
  }
  return getCachedUsdPenRate();
};
