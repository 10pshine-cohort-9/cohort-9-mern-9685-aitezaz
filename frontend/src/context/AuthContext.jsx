import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/authApi';
import { initSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('notes_app_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('notes_app_token'));
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const fetchUserProfile = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const response = await authApi.getProfile();
      setUser(response.data.user);
      setStats(response.data.stats);
      localStorage.setItem('notes_app_user', JSON.stringify(response.data.user));
    } catch (err) {
      console.error('Failed to load user profile:', err);
      if (err.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      initSocket(token);
      fetchUserProfile();
    } else {
      disconnectSocket();
      setLoading(false);
    }

    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [token, fetchUserProfile]);

  const login = async (email, password) => {
    setAuthError(null);
    try {
      const res = await authApi.login({ email, password });
      const { user: userData, token: userToken } = res.data;

      localStorage.setItem('notes_app_token', userToken);
      localStorage.setItem('notes_app_user', JSON.stringify(userData));

      setToken(userToken);
      setUser(userData);
      initSocket(userToken);
      await fetchUserProfile();
      return { success: true };
    } catch (err) {
      const errorMsg = err.message || 'Login failed. Please verify your credentials.';
      setAuthError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const register = async (name, email, password, avatarColor) => {
    setAuthError(null);
    try {
      const res = await authApi.register({ name, email, password, avatarColor });
      const { user: userData, token: userToken } = res.data;

      localStorage.setItem('notes_app_token', userToken);
      localStorage.setItem('notes_app_user', JSON.stringify(userData));

      setToken(userToken);
      setUser(userData);
      initSocket(userToken);
      await fetchUserProfile();
      return { success: true };
    } catch (err) {
      const errorMsg = err.message || 'Registration failed. Please try again.';
      setAuthError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const logout = () => {
    localStorage.removeItem('notes_app_token');
    localStorage.removeItem('notes_app_user');
    setToken(null);
    setUser(null);
    setStats(null);
    disconnectSocket();
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await authApi.updateProfile(profileData);
      const updatedUser = res.data.user;
      setUser(updatedUser);
      localStorage.setItem('notes_app_user', JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to update profile' };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to change password' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        stats,
        loading,
        authError,
        isAuthenticated: !!token,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
        refreshProfile: fetchUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
