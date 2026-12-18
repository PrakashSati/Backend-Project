import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, apiPost, setAccessToken } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, try a silent refresh to restore the session.
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.post('/auth/refresh');
        setAccessToken(data.data.accessToken);
        setMember(data.data.member);
      } catch {
        setMember(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = useCallback((accessToken, memberData) => {
    setAccessToken(accessToken);
    setMember(memberData);
  }, []);

  const logout = useCallback(async () => {
    try { await apiPost('/auth/logout'); } catch { /* ignore */ }
    setAccessToken(null);
    setMember(null);
  }, []);

  const refreshMember = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setMember(data.data.member);
    } catch { /* ignore */ }
  }, []);

  return (
    <AuthContext.Provider value={{ member, loading, login, logout, setMember, refreshMember, isAuthed: !!member, isAdmin: member?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
