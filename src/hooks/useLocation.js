
import { useCallback, useState } from 'react';
import { requestLocationPermission, getCurrentLocation, reverseGeocode } from '../services/locationService';

export const useLocation = () => {
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const requestAndLoadLocation = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const granted = await requestLocationPermission();

      if (!granted) {
        setError('PERMISSION_DENIED');
        return null;
      }

      const coords = await getCurrentLocation();
      setLocation(coords);

      const resolvedAddress = await reverseGeocode(
        coords.latitude,
        coords.longitude
      );
      setAddress(resolvedAddress);

      return { ...coords, address: resolvedAddress };
    } catch (locationError) {
      console.log('ERROR requestAndLoadLocation:', locationError);
      setError('LOCATION_ERROR');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearLocation = useCallback(() => {
    setLocation(null);
    setAddress(null);
    setError(null);
  }, []);

  return {
    location,
    address,
    loading,
    error,
    requestAndLoadLocation,
    clearLocation,
  };
};

export default useLocation;
