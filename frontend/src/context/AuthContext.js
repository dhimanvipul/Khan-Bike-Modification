import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { getAuthToken, setAuthToken } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [token, setTokenState] = useState(getAuthToken());
  const [loading, setLoading] = useState(true);

  // Check current admin session on initial load
  useEffect(() => {
    const verifyToken = async () => {
      const savedToken = getAuthToken();
      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (res.success && res.admin) {
          setAdmin(res.admin);
        } else {
          logout();
        }
      } catch (err) {
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, []);

  const syncSession = (nextToken, nextAdmin) => {
    if (nextToken) {
      setAuthToken(nextToken);
      setTokenState(nextToken);
    }
    if (nextAdmin) {
      setAdmin(nextAdmin);
    }
  };

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.success && res.token) {
        syncSession(res.token, res.admin);
        return { success: true };
      }
      return { success: false, message: res.message || 'Login failed' };
    } catch (err) {
      return { success: false, message: err.message || 'Login failed' };
    }
  };

  const logout = () => {
    setAuthToken(null);
    setTokenState(null);
    setAdmin(null);
  };

  const changePassword = async (currentPassword, newPassword) => {
    const res = await api.put('/auth/change-password', { currentPassword, newPassword });
    if (res.success && (res.token || res.admin)) {
      syncSession(res.token, res.admin);
    }
    return res;
  };

  const requestEmailChangeOtp = async (newEmail, currentPassword) => {
    return api.post('/auth/change-email/request-otp', { newEmail, currentPassword });
  };

  const verifyEmailChangeOtp = async (newEmail, otp) => {
    const res = await api.post('/auth/change-email/verify-otp', { newEmail, otp });
    if (res.success && (res.token || res.admin)) {
      syncSession(res.token, res.admin);
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: Boolean(admin && token),
        loading,
        login,
        logout,
        changePassword,
        requestEmailChangeOtp,
        verifyEmailChangeOtp
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
