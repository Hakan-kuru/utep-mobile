import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { request, setAccessToken, setRefreshHandler } from './api';

const REFRESH_TOKEN_KEY = 'utep.refreshToken';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
  systemRole: 'STUDENT' | 'ADMIN';
  universityId: string;
  departmentId: string;
  createdAt: string;
}

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
  universityId: string;
  departmentId: string;
}

type Status = 'loading' | 'signedIn' | 'signedOut';

interface AuthContextValue {
  status: Status;
  user: User | null;
  login: (universityId: string, studentNumber: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<User | null>(null);

  const clearSession = useCallback(async () => {
    setAccessToken(null);
    setUser(null);
    setStatus('signedOut');
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  }, []);

  const storeSession = useCallback(async (session: TokenPair, sessionUser: User | null) => {
    setAccessToken(session.accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, session.refreshToken);
    if (sessionUser) {
      setUser(sessionUser);
      setStatus('signedIn');
    }
  }, []);

  // Exchanges the stored refresh token for a new pair. Refresh tokens rotate,
  // so the new one must replace the stored one.
  const renewSession = useCallback(async (): Promise<string | null> => {
    const stored = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    if (!stored) {
      await clearSession();
      return null;
    }
    try {
      const pair = await request<TokenPair>('/auth/refresh', {
        method: 'POST',
        body: { refreshToken: stored },
        auth: false,
      });
      await storeSession(pair, null);
      const me = await request<User>('/users/me');
      setUser(me);
      setStatus('signedIn');
      return pair.accessToken;
    } catch {
      await clearSession();
      return null;
    }
  }, [clearSession, storeSession]);

  useEffect(() => {
    setRefreshHandler(renewSession);
    // renewSession awaits storage before any state update, so this is a mount-time fetch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void renewSession();
    return () => setRefreshHandler(null);
  }, [renewSession]);

  const login = useCallback(
    async (universityId: string, studentNumber: string, password: string) => {
      const res = await request<AuthResponse>('/auth/login', {
        method: 'POST',
        body: { universityId, studentNumber, password },
        auth: false,
      });
      await storeSession(res, res.user);
    },
    [storeSession],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const res = await request<AuthResponse>('/auth/register', {
        method: 'POST',
        body: input,
        auth: false,
      });
      await storeSession(res, res.user);
    },
    [storeSession],
  );

  const logout = useCallback(async () => {
    const stored = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    if (stored) {
      try {
        await request('/auth/logout', { method: 'POST', body: { refreshToken: stored }, auth: false });
      } catch {
        // Local sign-out must succeed even if the server cannot be reached.
      }
    }
    await clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ status, user, login, register, logout }),
    [status, user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
