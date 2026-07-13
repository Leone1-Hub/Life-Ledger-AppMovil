import { apiClient } from '../api/apiClient';
import { ENDPOINTS } from '../api/apiConfig';
import { saveTokens, clearTokens, getRefreshToken } from './secureTokenService';

export const getAuthErrorMessage = (error) => {
  const code = error?.code || '';
  const status = error?.status;

  if (error?.isNetworkError) return 'Sin conexión. Revisa tu internet o la IP del servidor.';
  if (status === 409 || code === 'CONFLICT') return 'Ese correo ya está registrado.';
  if (status === 401) return 'Correo o contraseña incorrectos.';
  if (code === 'VALIDATION_ERROR') {
    const first = error?.details?.[0];
    return first ? `${first.message}` : 'Revisa los datos ingresados.';
  }
  return error?.message || 'Ocurrió un error de autenticación.';
};

export const registerRequest = async ({ name, lastname, email, password }) => {
  const data = await apiClient.post(
    ENDPOINTS.register,
    { name: name.trim(), lastname: lastname.trim(), email: email.trim().toLowerCase(), password },
    { auth: false }
  );
  await saveTokens(data.accessToken, data.refreshToken);
  return data.user;
};

export const loginRequest = async ({ email, password }) => {
  const data = await apiClient.post(
    ENDPOINTS.login,
    { email: email.trim().toLowerCase(), password },
    { auth: false }
  );
  await saveTokens(data.accessToken, data.refreshToken);
  return data.user;
};

export const fetchMe = async () => {
  const data = await apiClient.get(ENDPOINTS.me);
  return data.user;
};

export const logoutRequest = async () => {
  try {
    const refreshToken = await getRefreshToken();
    if (refreshToken) {
      await apiClient.post(ENDPOINTS.logout, { refreshToken }, { auth: false });
    }
  } catch (error) {
  } finally {
    await clearTokens();
  }
};

export const forgotPasswordRequest = async (email) => {
  return apiClient.post(ENDPOINTS.forgotPassword, { email: email.trim().toLowerCase() }, { auth: false });
};

export const resetPasswordRequest = async ({ email, code, newPassword }) => {
  return apiClient.post(
    ENDPOINTS.resetPassword,
    { email: email.trim().toLowerCase(), code, newPassword },
    { auth: false }
  );
};
