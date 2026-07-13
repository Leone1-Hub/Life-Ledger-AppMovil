import { API_BASE_URL, API_TIMEOUT_MS, ENDPOINTS } from './apiConfig';
import { fromResponse, networkError, ApiError } from './apiError';
import { getAccessToken, getRefreshToken, saveTokens, clearTokens } from '../services/secureTokenService';

let onSessionExpired = null;

export const setOnSessionExpired = (handler) => {onSessionExpired = handler};

let refreshPromise = null;

async function rawFetch(path, options = {}, { auth = true } = {}) {

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = await getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    return response;
  } catch (error) {
    throw networkError();
  } finally {
    clearTimeout(timeout);
  }
}

async function parse(response) {
  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch (error) {
      body = null;
    }
  }
  if (response.ok) {
    return body ? body.data : {};
  }
  throw fromResponse(response.status, body);
}

async function refreshTokens() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) {
        throw new ApiError({ code: 'NO_REFRESH_TOKEN', status: 401, message: 'No session' });
      }
      const response = await rawFetch(
        ENDPOINTS.refresh,
        { method: 'POST', body: JSON.stringify({ refreshToken }) },
        { auth: false }
      );
      const data = await parse(response);
      await saveTokens(data.accessToken, data.refreshToken);
      return data;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function request(path, options = {}, { auth = true, retry = true } = {}) {
  const response = await rawFetch(path, options, { auth });

  if (response.status === 401 && auth && retry) {
    try {
      await refreshTokens();
    } catch (refreshError) {
      await clearTokens();
      if (onSessionExpired) onSessionExpired();
      throw new ApiError({ code: 'SESSION_EXPIRED', status: 401, message: 'Your session expired. Please log in again.' });
    }
    return request(path, options, { auth, retry: false });
  }
  return parse(response);
}

export const apiClient = {
  get: (path, opts) => request(path, { method: 'GET' }, opts),
  post: (path, body, opts) =>
    request(path, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }, opts),
  put: (path, body, opts) =>
    request(path, { method: 'PUT', body: JSON.stringify(body) }, opts),
  del: (path, opts) => request(path, { method: 'DELETE' }, opts),
  upload: (path, formData, opts) =>
    request(path, { method: 'POST', body: formData }, opts),
};

export default apiClient;
