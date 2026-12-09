import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService.js';
import { setUnauthorizedHandler } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    setUser(null);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await authService.getSession();
      if (res?.success && res?.user) {
        setUser(res.user);
        return res.user;
      }
      setUser(null);
      return null;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    refreshSession();
    return () => setUnauthorizedHandler(null);
  }, [clearSession, refreshSession]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    if (res?.success && res?.user) {
      setUser(res.user);
    }
    return res;
  };

  const verifyOtp = async (payload) => {
    const res = await authService.verifyOtp(payload);
    if (res?.success && res?.user) {
      setUser(res.user);
    }
    return res;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {}
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const res = await authService.updateProfile(payload);
    if (res?.success && res?.user) {
      setUser(res.user);
    }
    return res;
  };

  const roleLower = (user?.role || '').toLowerCase();
  const isAdmin = roleLower === 'owner' || roleLower === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin,
        login,
        verifyOtp,
        logout,
        updateProfile,
        refreshSession,
        setUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

