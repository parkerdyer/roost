import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from './types';
import { login as apiLogin, signup as apiSignup } from './api';

interface StoredAuth {
  token: string;
  user: User;
}

interface AuthState {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
}

const STORAGE_KEY = 'roost.auth';

const AuthContext = createContext<AuthState | null>(null);

function loadStored(): StoredAuth | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredAuth;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const stored = loadStored();
  const [user, setUser] = useState<User | null>(stored?.user ?? null);
  const [token, setToken] = useState<string | null>(stored?.token ?? null);

  const persist = (nextToken: string, nextUser: User) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }));
    setToken(nextToken);
    setUser(nextUser);
  };

  const login = useCallback(async (email: string, password: string) => {
    const { accessToken, user: loggedInUser } = await apiLogin(email, password);
    persist(accessToken, loggedInUser);
  }, []);

  const signup = useCallback(async (email: string, password: string, name: string) => {
    const { accessToken, user: newUser } = await apiSignup(email, password, name);
    persist(accessToken, newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
