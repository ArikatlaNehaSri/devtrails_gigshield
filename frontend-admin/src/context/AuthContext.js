import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [admin,   setAdmin]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('gs_admin_token');
    if (token) {
      api.get('/admin/auth/me')
        .then(r => setAdmin(r.data.admin))
        .catch(() => localStorage.removeItem('gs_admin_token'))
        .finally(() => setLoading(false));
    } else { setLoading(false); }
  }, []);

  const login = async (email, password) => {
    const r = await api.post('/admin/auth/login', { email, password });
    localStorage.setItem('gs_admin_token', r.data.token);
    setAdmin(r.data.admin);
    return r.data;
  };

  const logout = () => {
    localStorage.removeItem('gs_admin_token');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
