import { useCallback, useEffect, useState } from 'react';
import { getUsdPenRate } from '../services/exchangeRateService';
import { getTodayKey } from '../utils/dateUtils';

export const useExchangeRate = ({ autoLoad = true } = {}) => {
  const [rate, setRate] = useState(null);
  const [date, setDate] = useState(null);
  const [source, setSource] = useState(null);
  const [eur, setEur] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const rateData = await getUsdPenRate();

      if (rateData?.rate) {
        setRate(Number(rateData.rate));
        setDate(rateData.date || null);
        setSource(rateData.source || 'API');
        setEur(rateData.eur ?? null);
        return rateData;
      }

      setError('No se pudo obtener el tipo de cambio');
      return null;
    } catch (err) {
      console.log('ERROR useExchangeRate.refresh:', err);
      setError('No se pudo obtener el tipo de cambio');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoLoad) {
      refresh();
    }
  }, [autoLoad, refresh]);

  const isFromToday = date === getTodayKey();

  return { rate, date, source, eur, loading, error, refresh, isFromToday };
};

export default useExchangeRate;
