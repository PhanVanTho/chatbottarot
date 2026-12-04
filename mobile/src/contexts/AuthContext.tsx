import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { mobileApi } from '../services/api';
import { AppStorage } from '../services/storage';
import { User } from '../types';

interface AuthContextValue {
  user: User | null;
  isInitializing: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (
    username: string,
    email: string,
    password: string,
    language?: 'vi' | 'en'
  ) => Promise<{ message: string; requires_verification?: boolean; email?: string; cooldown_seconds?: number }>;
  verifyEmailOtp: (email: string, otp: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateTokenBalance: (newBalance: number) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    const token = await AppStorage.getToken();
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const verifiedUser = await mobileApi.checkAuth();
      setUser(verifiedUser);
    } catch {
      await AppStorage.removeToken();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setIsInitializing(false));
  }, [refreshUser]);

  const signIn = async (username: string, password: string) => {
    const res = await mobileApi.login(username, password);
    await AppStorage.setToken(res.access_token);
    setUser(res.user);
  };

  const signUp = async (
    username: string,
    email: string,
    password: string,
    language: 'vi' | 'en' = 'vi'
  ): Promise<{ message: string; requires_verification?: boolean; email?: string; cooldown_seconds?: number }> => {
    return mobileApi.register(username, email, password, language);
  };

  const verifyEmailOtp = async (email: string, otp: string) => {
    const res = await mobileApi.verifyEmailOtp(email, otp);
    await AppStorage.setToken(res.access_token);
    setUser(res.user);
  };

  const signOut = async () => {
    await AppStorage.removeToken();
    setUser(null);
  };

  const updateTokenBalance = useCallback((newBalance: number) => {
    setUser((prev) => (prev ? { ...prev, token_balance: newBalance } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isInitializing, signIn, signUp, verifyEmailOtp, signOut, refreshUser, updateTokenBalance }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
