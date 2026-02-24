import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { authApi, setAccessToken } from '../lib/api';
import type { UserView } from '../types';

const REFRESH_TOKEN_KEY = 'covoit_refresh_token';

// expo-secure-store web implementation is incomplete in some environments
// (e.g. Playwright Chromium). Fall back to localStorage on web.
const storage = {
  getItemAsync: (key: string) =>
    Platform.OS === 'web'
      ? Promise.resolve(localStorage.getItem(key))
      : SecureStore.getItemAsync(key),
  setItemAsync: (key: string, value: string) =>
    Platform.OS === 'web'
      ? (localStorage.setItem(key, value), Promise.resolve())
      : SecureStore.setItemAsync(key, value),
  deleteItemAsync: (key: string) =>
    Platform.OS === 'web'
      ? (localStorage.removeItem(key), Promise.resolve())
      : SecureStore.deleteItemAsync(key),
};

type AuthState = {
  isAuthenticated: boolean;
  isLoading: boolean;
  userId: string | null;
  refreshToken: string | null;
  user: UserView | null;

  hydrate: () => Promise<void>;
  setTokens: (accessToken: string, refreshToken: string, userId: string) => Promise<void>;
  clearTokens: () => Promise<void>;
  setUser: (user: UserView) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isLoading: true,
  userId: null,
  refreshToken: null,
  user: null,

  hydrate: async () => {
    try {
      const stored = await storage.getItemAsync(REFRESH_TOKEN_KEY);
      if (!stored) {
        set({ isLoading: false });
        return;
      }
      const tokens = await authApi.refresh(stored);
      await storage.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
      setAccessToken(tokens.accessToken);
      set({
        isAuthenticated: true,
        refreshToken: tokens.refreshToken,
        userId: tokens.userId,
        isLoading: false,
      });
    } catch {
      await storage.deleteItemAsync(REFRESH_TOKEN_KEY).catch(() => {});
      setAccessToken(null);
      set({ isAuthenticated: false, isLoading: false });
    }
  },

  setTokens: async (accessToken, refreshToken, userId) => {
    await storage.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    setAccessToken(accessToken);
    set({ isAuthenticated: true, refreshToken, userId });
  },

  clearTokens: async () => {
    const { refreshToken } = useAuthStore.getState();
    if (refreshToken) {
      await authApi.logout(refreshToken).catch(() => {});
    }
    await storage.deleteItemAsync(REFRESH_TOKEN_KEY).catch(() => {});
    setAccessToken(null);
    set({ isAuthenticated: false, refreshToken: null, userId: null, user: null });
  },

  setUser: (user) => set({ user }),
}));
