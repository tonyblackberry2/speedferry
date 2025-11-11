import React, { createContext, useContext, useMemo, useState } from 'react';
import { setAuthToken } from '../services/api';

type User = { id: string; email: string; nome: string; role: string } | null;

type AuthContextType = {
  user: User;
  token: string | null;
  signIn: (token: string, user: NonNullable<User>) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [token, setToken] = useState<string | null>(null);

  const value = useMemo<AuthContextType>(() => ({
    user,
    token,
    signIn: (t, u) => {
      setToken(t);
      setUser(u);
      setAuthToken(t);
    },
    signOut: () => {
      setToken(null);
      setUser(null);
      setAuthToken(undefined);
    },
  }), [user, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}





