import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data?.user || null);
    } catch {
      setUser(null);
      if (getStoredToken()) setStoredToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMe(); }, [fetchMe]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data;
  };

  const sendOtp = async (payload) => {
    const { data } = await api.post('/auth/otp/send', payload);
    return data;
  };

  const verifyOtp = async (payload) => {
    const { data } = await api.post('/auth/otp/verify', payload);
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch { /* ignore */ }
    setStoredToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user, loading, isAuthenticated: Boolean(user), isAdmin: user?.role === 'admin',
      login, register, sendOtp, verifyOtp, logout, refreshUser: fetchMe,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
