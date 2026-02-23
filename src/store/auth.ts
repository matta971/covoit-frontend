import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { authApi, setAccessToken } from '../lib/api';
import type { UserView } from '../types';

const REFRESH_TOKEN_KEY = 'covoit_refresh_token';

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
      const stored = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
      if (!stored) {
        set({ isLoading: false });
        return;
      }
      const tokens = await authApi.refresh(stored);
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
      setAccessToken(tokens.accessToken);
      set({
        isAuthenticated: true,
        refreshToken: tokens.refreshToken,
        userId: tokens.userId,
        isLoading: false,
      });
    } catch {
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY).catch(() => {});
      setAccessToken(null);
      set({ isAuthenticated: false, isLoading: false });
    }
  },

  setTokens: async (accessToken, refreshToken, userId) => {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    setAccessToken(accessToken);
    set({ isAuthenticated: true, refreshToken, userId });
  },

  clearTokens: async () => {
    const { refreshToken } = useAuthStore.getState();
    if (refreshToken) {
      await authApi.logout(refreshToken).catch(() => {});
    }
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY).catch(() => {});
    setAccessToken(null);
    set({ isAuthenticated: false, refreshToken: null, userId: null, user: null });
  },

  setUser: (user) => set({ user }),
}));
