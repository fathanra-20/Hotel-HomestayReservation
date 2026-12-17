import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '../types';
import { getToken, setToken } from '../services/api';
import { googleLoginRequest, loginRequest, logoutRequest, meRequest, registerRequest } from '../services/hotelService';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, name?: string, phone?: string, password?: string) => Promise<void>;
  register: (payload: { name: string; email: string; phone?: string; password: string }) => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'rise_hotel_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as User) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      if (!getToken()) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }
      try {
        const currentUser = await meRequest();
        if (!active) return;
        if (currentUser.role !== 'customer') {
          throw new Error('Akun ini bukan akun pelanggan.');
        }
        setUser(currentUser);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
        } catch {
          // Ignore storage errors
        }
      } catch {
        setToken(null);
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, _name?: string, _phone?: string, password?: string) => {
    if (!password) {
      throw new Error('Kata sandi wajib diisi.');
    }
    const result = await loginRequest(email, password);
    if (result.role !== 'pelanggan') {
      throw new Error('Akun ini bukan akun pelanggan. Silakan gunakan aplikasi pengelola.');
    }
    setToken(result.token);
    const nextUser = { ...result.user, role: 'customer' as const };
    setUser(nextUser);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors
    }
  };

  const register = async (payload: { name: string; email: string; phone?: string; password: string }) => {
    const result = await registerRequest(payload);
    setToken(result.token);
    setUser(result.user);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(result.user));
    } catch {
      // Ignore storage errors
    }
  };


  const loginWithGoogle = async (credential: string) => {
    let result;
    try {
      result = await googleLoginRequest(credential);
    } catch (err) {
      throw new Error(
        err instanceof Error && err.message
          ? err.message
          : 'Masuk dengan Google gagal. Silakan coba lagi.',
      );
    }
    if (result.role !== 'pelanggan') {
      throw new Error('Akun pengelola harus masuk menggunakan email dan kata sandi.');
    }
    setToken(result.token);
    const nextUser = { ...result.user, role: 'customer' as const };
    setUser(nextUser);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors
    }
  };

  const logout = async () => {
    try {
      if (getToken()) await logoutRequest();
    } catch {
      // Clear local session even when the API request fails
    } finally {
      setToken(null);
      setUser(null);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider');
  }
  return ctx;
}
