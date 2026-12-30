import { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from '../api/authApi.js';

const AuthContext = createContext(null);

export const REMEMBERED_EMAIL_KEY = 'magnus_remembered_email';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getCurrentUser()
      .then((currentUser) => {
        if (!cancelled) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setSessionExpired(true);
    };

    window.addEventListener('magnus:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('magnus:unauthorized', handleUnauthorized);
  }, []);

  const login = async ({ email, password, rememberMe, loginType = 'USER' }) => {
    const authenticatedUser = await loginRequest({ email, password, rememberMe, loginType });
    if (rememberMe) {
      localStorage.setItem(REMEMBERED_EMAIL_KEY, authenticatedUser.email);
    } else {
      localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }
    setSessionExpired(false);
    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
      setSessionExpired(false);
    }
  };

  const clearSessionExpired = () => {
    setSessionExpired(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isAuthLoading,
        sessionExpired,
        login,
        logout,
        clearSessionExpired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

