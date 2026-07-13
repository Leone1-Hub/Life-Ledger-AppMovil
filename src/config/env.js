// Central environment configuration for the mobile app.
// The API base URL comes from .env (EXPO_PUBLIC_API_URL). On a physical phone it
// must point to your computer's LAN IP, e.g. http://192.168.1.100:4000/api.
const DEFAULT_API_URL = 'http://192.168.18.27:4000/api';

export const ENV = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL,
  // Request timeout in milliseconds.
  apiTimeoutMs: Number(process.env.EXPO_PUBLIC_API_TIMEOUT_MS) || 15000,
};

export default ENV;
