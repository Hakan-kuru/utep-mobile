import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { setAccessToken, setRefreshHandler } from '@/shared/api/client';
import { usersApi } from '@/features/users/api';
import type { User } from '@/features/users/types';
import { authApi } from './api';
import type { RegisterInput, TokenPair } from './types';

const REFRESH_TOKEN_KEY = 'utep.refreshToken';

type Status = 'loading' | 'signedIn' | 'signedOut';

interface AuthContextValue {
  status: Status;
  user: User | null;
  login: (universityId: string, studentNumber: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Owns the session: the access token lives in memory, the refresh token in secure storage.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<User | null>(null);

  const clearSession = useCallback(async () => {
    setAccessToken(null);
    setUser(null);
    setStatus('signedOut');
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  }, []);

  const storeTokens = useCallback(async (tokens: TokenPair) => {
    setAccessToken(tokens.accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }, []);

  // Refresh tokens rotate, so the new one must replace the stored one.
  const renewSession = useCallback(async (): Promise<string | null> => {
    const stored = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    if (!stored) {
      await clearSession();
      return null;
    }
    try {
      const tokens = await authApi.refresh(stored);
      await storeTokens(tokens);
      setUser(await usersApi.me());
      setStatus('signedIn');
      return tokens.accessToken;
    } catch {
      await clearSession();
      return null;
    }
  }, [clearSession, storeTokens]);

  useEffect(() => {
    setRefreshHandler(renewSession);
    // renewSession awaits storage before any state update, so this is a mount-time fetch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void renewSession();
    return () => setRefreshHandler(null);
  }, [renewSession]);

  const login = useCallback(
    async (universityId: string, studentNumber: string, password: string) => {
      const res = await authApi.login(universityId, studentNumber, password);
      await storeTokens(res);
      setUser(res.user);
      setStatus('signedIn');
    },
    [storeTokens],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const res = await authApi.register(input);
      await storeTokens(res);
      setUser(res.user);
      setStatus('signedIn');
    },
    [storeTokens],
  );

  const logout = useCallback(async () => {
    const stored = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    if (stored) {
      try {
        await authApi.logout(stored);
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
