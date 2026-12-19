import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

// Decode JWT payload safely in browser without external dependencies
export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload);
    if (!payload || !payload.id || !payload.role) return null;
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem('token') || '';
    if (!decodeJwtPayload(stored)) {
      localStorage.removeItem('token');
      return '';
    }
    return stored;
  });
  const [user, setUser] = useState(() => decodeJwtPayload(localStorage.getItem('token')));
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState('');

  useEffect(() => {
    const handleExpired = () => {
      setToken('');
      setUser(null);
      setSessionExpiredMessage('Your session has expired or is invalid. Please log in again.');
    };

    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, []);

  const saveLoginToken = (newToken) => {
    const decoded = decodeJwtPayload(newToken);
    if (!decoded) {
      throw new Error('Invalid token received from server.');
    }
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(decoded);
    setSessionExpiredMessage('');
    return decoded;
  };

  const logout = () => {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    setToken('');
    setUser(null);
    setSessionExpiredMessage('');
  };

  const clearSessionMessage = () => setSessionExpiredMessage('');

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    sessionExpiredMessage,
    clearSessionMessage,
    saveLoginToken,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
