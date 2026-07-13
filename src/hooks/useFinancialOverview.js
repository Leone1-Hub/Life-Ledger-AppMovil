import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../api/apiClient';
import { ENDPOINTS } from '../api/apiConfig';

export const useFinancialOverview = () => {
  const [range, setRange] = useState('7d');
  const [overview, setOverview] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async (selectedRange = range) => {
    try {
      setLoading(true);
      setError(null);
      const [overviewData, healthData] = await Promise.all([
        apiClient.get(`${ENDPOINTS.reportsOverview}?range=${selectedRange}`),
        apiClient.get(ENDPOINTS.insights),
      ]);
      setOverview(overviewData);
      setHealth(healthData);
    } catch (err) {
      setError('No se pudo cargar el resumen financiero.');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useFocusEffect(useCallback(() => { load(range); }, [load, range]));

  useEffect(() => { load(range); }, [range, load]);

  const changeRange = useCallback((nextRange) => setRange(nextRange), []);

  return { range, changeRange, overview, health, loading, error, reload: () => load(range) };
};

export default useFinancialOverview;
