import { useCallback, useState } from 'react';
import { api } from '../services/api';

/**
 * Manages persisted JWT session state for a specific user role (DRIVER or ADMIN).
 */
export function useAuthSession({ tokenKey, userKey, requiredRole }) {
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey) || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(userKey);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [error, setError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
    setToken('');
    setUser(null);
    setError('');
  }, [tokenKey, userKey]);

  const login = useCallback(
    async (email, password) => {
      setError('');
      setLoggingIn(true);
      try {
        const res = await api.login(email, password);
        if (res.user?.role !== requiredRole) {
          setError(`Please sign in with a ${requiredRole} account.`);
          return false;
        }
        localStorage.setItem(tokenKey, res.token);
        localStorage.setItem(userKey, JSON.stringify(res.user));
        setToken(res.token);
        setUser(res.user);
        return true;
      } catch (err) {
        setError(err.message || 'Login failed.');
        return false;
      } finally {
        setLoggingIn(false);
      }
    },
    [requiredRole, tokenKey, userKey]
  );

  return { token, user, error, loggingIn, login, logout };
}
