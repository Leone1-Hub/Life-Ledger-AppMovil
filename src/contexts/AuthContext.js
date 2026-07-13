import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { loginRequest, registerRequest, logoutRequest, fetchMe, forgotPasswordRequest, resetPasswordRequest } from '../services/authService';
import { getAccessToken } from '../services/secureTokenService';
import { setOnSessionExpired } from '../api/apiClient';
import { migrateLegacyData } from '../services/migrationService';
import { processQueue } from '../services/syncService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const toContextUser = (apiUser) => (apiUser ? { ...apiUser, uid: apiUser.id } : null);
  const clearUser = useCallback(() => setUser(null), []);

  // ---- Restore session on boot ----
  const restoreSession = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getAccessToken();
      if (!token) {
        setUser(null);
        return;
      }
      const me = await fetchMe();
      setUser(toContextUser(me));
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setOnSessionExpired(() => setUser(null));
    restoreSession();
  }, [restoreSession]);

  const afterAuth = useCallback(async (apiUser) => {
    const contextUser = toContextUser(apiUser);
    setUser(contextUser);
    if (contextUser?.id) {
      migrateLegacyData(contextUser.id).catch(() => {});
      processQueue(contextUser.id).catch(() => {});
    }
    return contextUser;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const apiUser = await loginRequest({ email, password });
    return afterAuth(apiUser);
  }, [afterAuth]);

  const register = useCallback(async ({ name, lastname, email, password }) => {
    const apiUser = await registerRequest({ name, lastname, email, password });
    return afterAuth(apiUser);
  }, [afterAuth]);

  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
  }, []);

  const requestPasswordReset = useCallback((email) => forgotPasswordRequest(email), []);
  const resetPassword = useCallback((payload) => resetPasswordRequest(payload), []);

  const value = useMemo(
    () => ({
      user,
      profile: user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      requestPasswordReset,
      resetPassword,
      restoreSession,
      clearUser,
    }),
    [user, loading, login, register, logout, requestPasswordReset, resetPassword, restoreSession, clearUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
