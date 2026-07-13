import * as Location from 'expo-location';

export const requestLocationPermission = async () => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.log('ERROR requestLocationPermission:', error);
    return false;
  }
};

export const getCurrentLocation = async () => {
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
};

export const reverseGeocode = async (latitude, longitude) => {
  try {
    const results = await Location.reverseGeocodeAsync({ latitude, longitude });

    if (!results || results.length === 0) {
      return null;
    }

    const place = results[0];
    const parts = [
      place.street && place.streetNumber
        ? `${place.street} ${place.streetNumber}`
        : place.street || place.name,
      place.district || place.subregion,
      place.city || place.region,
    ].filter(Boolean);

    return parts.join(', ') || null;
  } catch (error) {
    console.log('ERROR reverseGeocode:', error);
    return null;
  }
};
