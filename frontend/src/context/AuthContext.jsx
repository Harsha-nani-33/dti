import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('authUser');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('authProfile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('authToken'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('authToken')));

  const persistAuth = useCallback((newToken, newUser, newProfile) => {
    if (newToken) localStorage.setItem('authToken', newToken);
    if (newUser) localStorage.setItem('authUser', JSON.stringify(newUser));
    if (newProfile !== undefined) localStorage.setItem('authProfile', JSON.stringify(newProfile));
    setToken(newToken);
    setUser(newUser);
    setProfile(newProfile);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    localStorage.removeItem('authProfile');
    setToken(null);
    setUser(null);
    setProfile(null);
  }, []);

  const refreshMe = useCallback(async () => {
    const currentToken = localStorage.getItem('authToken');
    if (!currentToken) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      if (res.data?.success) {
        persistAuth(currentToken, res.data.user, res.data.profile);
      } else {
        logout();
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout, persistAuth]);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const registerFarmer = async (formData) => {
    const res = await api.post('/auth/register', formData);
    if (res.data?.success) {
      persistAuth(res.data.token, res.data.user, res.data.profile);
    }
    return res.data;
  };

  const login = async ({ identifier, password, role }) => {
    const res = await api.post('/auth/login', { identifier, password, role });
    if (res.data?.success) {
      persistAuth(res.data.token, res.data.user, res.data.profile);
    }
    return res.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        registerFarmer,
        login,
        logout,
        refreshMe,
        setProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
