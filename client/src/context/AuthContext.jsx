import { useState } from 'react';
import api, { parseApiError } from '../services/api';
import { AuthContext } from './authContextObject';

const getStoredAuth = () => {
  const token = localStorage.getItem('vinylVaultToken');
  const userRaw = localStorage.getItem('vinylVaultUser');
  return {
    token,
    user: userRaw ? JSON.parse(userRaw) : null,
  };
};

export const AuthProvider = ({ children }) => {
  const [{ token, user }, setAuth] = useState(getStoredAuth());

  const saveAuth = (payload) => {
    localStorage.setItem('vinylVaultToken', payload.token);
    localStorage.setItem('vinylVaultUser', JSON.stringify(payload.user));
    setAuth(payload);
  };

  const login = async (formData) => {
    try {
      const { data } = await api.post('/auth/login', formData);
      saveAuth({ token: data.token, user: { _id: data._id, name: data.name, email: data.email } });
      return { ok: true };
    } catch (error) {
      return { ok: false, message: parseApiError(error, 'Unable to log in') };
    }
  };

  const register = async (formData) => {
    try {
      const { data } = await api.post('/auth/register', formData);
      saveAuth({ token: data.token, user: { _id: data._id, name: data.name, email: data.email } });
      return { ok: true };
    } catch (error) {
      return { ok: false, message: parseApiError(error, 'Unable to register') };
    }
  };

  const logout = () => {
    localStorage.removeItem('vinylVaultToken');
    localStorage.removeItem('vinylVaultUser');
    setAuth({ token: null, user: null });
  };

  const value = { token, user, isAuthenticated: Boolean(token), login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
