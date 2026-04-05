import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('gs_worker_token');
    if (token) {
      api.get('/auth/worker/me')
        .then(r => setUser(r.data.user))
        .catch(() => localStorage.removeItem('gs_worker_token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (phone, password) => {
    const r = await api.post('/auth/worker/login', { phone, password });
    localStorage.setItem('gs_worker_token', r.data.token);
    setUser(r.data.user);
    return r.data;
  };

  const register = async (formData) => {
    const r = await api.post('/auth/worker/register', formData);
    localStorage.setItem('gs_worker_token', r.data.token);
    setUser(r.data.user);
    return r.data;
  };

  const logout = () => {
    localStorage.removeItem('gs_worker_token');
    setUser(null);
  };

  const refreshUser = async () => {
    const r = await api.get('/auth/worker/me');
    setUser(r.data.user);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
