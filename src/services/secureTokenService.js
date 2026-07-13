import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'life_ledger_access_token';
const REFRESH_TOKEN_KEY = 'life_ledger_refresh_token';

export const saveTokens = async (accessToken, refreshToken) => {
  const tasks = [];
  if (accessToken) tasks.push(SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken));
  if (refreshToken) tasks.push(SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken));
  await Promise.all(tasks);
};

export const getAccessToken = async () => {
  try {
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  } catch (error) {
    return null;
  }
};

export const getRefreshToken = async () => {
  try {
    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  } catch (error) {
    return null;
  }
};

export const clearTokens = async () => {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
};

export default { saveTokens, getAccessToken, getRefreshToken, clearTokens };
