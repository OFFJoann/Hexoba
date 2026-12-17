import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

type AuthStatus = 'loading' | 'authenticated' | 'guest';

interface AuthContextValue {
  status: AuthStatus;
  username: string | null;
  defaultPassword: boolean;
  error: string;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Estado de sesión del panel de administración. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [username, setUsername] = useState<string | null>(null);
  const [defaultPassword, setDefaultPassword] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
      const data = (await response.json()) as {
        authenticated?: boolean;
        username?: string | null;
        defaultPassword?: boolean;
      };
      if (data.authenticated) {
        setStatus('authenticated');
        setUsername(data.username ?? null);
        setDefaultPassword(Boolean(data.defaultPassword));
      } else {
        setStatus('guest');
        setUsername(null);
      }
    } catch {
      setStatus('guest');
      setUsername(null);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(
    async (user: string, password: string) => {
      setError('');
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: user, password }),
        });
        const data = (await response.json()) as { ok?: boolean; error?: string; username?: string };
        if (!response.ok) throw new Error(data.error || 'No se pudo iniciar sesión');
        setStatus('authenticated');
        setUsername(data.username ?? user);
        await refresh();
        return true;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Error al iniciar sesión');
        return false;
      }
    },
    [refresh],
  );

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    setStatus('guest');
    setUsername(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, username, defaultPassword, error, login, logout, refresh }),
    [status, username, defaultPassword, error, login, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
