import React from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ss_token'));
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('ss_user')); } catch { return null; } });
  const [checking, setChecking] = useState(Boolean(token));
  useEffect(() => {
    if (!token) { setChecking(false); return; }
    api('/auth/me', { token }).then(({ user: current }) => { setUser(current); localStorage.setItem('ss_user', JSON.stringify(current)); })
      .catch(() => { localStorage.removeItem('ss_token'); localStorage.removeItem('ss_user'); setToken(null); setUser(null); })
      .finally(() => setChecking(false));
  }, []);
  const signIn = (data) => { setToken(data.token); setUser(data.user); localStorage.setItem('ss_token', data.token); localStorage.setItem('ss_user', JSON.stringify(data.user)); };
  const signOut = () => { setToken(null); setUser(null); localStorage.removeItem('ss_token'); localStorage.removeItem('ss_user'); };
  const value = useMemo(() => ({ token, user, checking, signIn, signOut }), [token, user, checking]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
