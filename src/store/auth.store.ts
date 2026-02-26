import { getCurrentUser, loginUser, refreshToken as refreshTokenApi, registerUser, updateAvatar as updateAvatarApi } from '@/src/api/auth.api';
import { SECURE_ACCESS_TOKEN_KEY, SECURE_REFRESH_TOKEN_KEY } from '@/src/constants/storageKeys';
import type { LoginInput, RawUser, RegisterInput, UserProfile } from '@/src/types/user.types';
import { secureDelete, secureGet, secureSet } from '@/src/utils/storage';
import { isTokenExpired } from '@/src/utils/tokenUtils';
import { create } from 'zustand';

type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated' | 'error';

interface AuthState {
  user: UserProfile | null;
  status: AuthStatus;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  login: (credentials: LoginInput) => Promise<void>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;
  updateAvatar: (uri: string) => Promise<void>;
  setUser: (user: UserProfile | null) => void;
}

/**
 * Map RawUser to UserProfile
 */
function mapUserProfile(rawUser: RawUser): UserProfile {
  return {
    id: rawUser._id,
    username: rawUser.username,
    email: rawUser.email,
    avatarUrl: rawUser.avatar?.url,
    role: rawUser.role,
    isEmailVerified: rawUser.isEmailVerified,
  };
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: 'idle',
  error: null,

  /**
   * Initialize auth state from SecureStore
   * Called once on app launch
   */
  initialize: async () => {
    try {
      set({ status: 'loading', error: null });

      const accessToken = await secureGet(SECURE_ACCESS_TOKEN_KEY);
      const refreshTokenValue = await secureGet(SECURE_REFRESH_TOKEN_KEY);

      if (!accessToken || !refreshTokenValue) {
        set({ status: 'unauthenticated', user: null });
        return;
      }

      // Check if token is expired
      if (isTokenExpired(accessToken)) {
        // Try to refresh
        const refreshed = await get().refreshToken();
        if (!refreshed) {
          set({ status: 'unauthenticated', user: null });
          return;
        }
      }

      // Fetch current user profile
      const rawUser = await getCurrentUser();
      const user = mapUserProfile(rawUser);

      set({ user, status: 'authenticated', error: null });
    } catch (error) {
      set({ status: 'unauthenticated', user: null, error: null });
    }
  },

  /**
   * Login user
   */
  login: async (credentials: LoginInput) => {
    try {
      set({ status: 'loading', error: null });

      const response = await loginUser(credentials);

      // Store tokens in SecureStore
      if (response.accessToken && response.refreshToken) {
        await secureSet(SECURE_ACCESS_TOKEN_KEY, response.accessToken);
        await secureSet(SECURE_REFRESH_TOKEN_KEY, response.refreshToken);
      }

      const user = mapUserProfile(response.user);
      set({ user, status: 'authenticated', error: null });
    } catch (error: any) {
      const message = error.message || 'Login failed';
      set({ status: 'unauthenticated', error: message, user: null });
      throw error;
    }
  },

  /**
   * Register new user
   */
  register: async (data: RegisterInput) => {
    try {
      set({ status: 'loading', error: null });

      const response = await registerUser(data);

      // Check if tokens are provided (some APIs don't return tokens on registration)
      if (response.accessToken && response.refreshToken) {
        // Store tokens in SecureStore
        await secureSet(SECURE_ACCESS_TOKEN_KEY, response.accessToken);
        await secureSet(SECURE_REFRESH_TOKEN_KEY, response.refreshToken);

        const user = mapUserProfile(response.user);
        set({ user, status: 'authenticated', error: null });
      } else {
        // If no tokens, auto-login with the credentials
        await get().login({ username: data.username, password: data.password });
      }
    } catch (error: any) {
      const message = error.message || 'Registration failed';
      set({ status: 'unauthenticated', error: message, user: null });
      throw error;
    }
  },

  /**
   * Logout user
   */
  logout: async () => {
    try {
      // Clear SecureStore
      await secureDelete(SECURE_ACCESS_TOKEN_KEY);
      await secureDelete(SECURE_REFRESH_TOKEN_KEY);

      set({ user: null, status: 'unauthenticated', error: null });
    } catch (error) {
      // Force logout even if SecureStore fails
      set({ user: null, status: 'unauthenticated', error: null });
    }
  },

  /**
   * Refresh access token
   * Returns true if successful, false otherwise
   */
  refreshToken: async (): Promise<boolean> => {
    try {
      const refreshTokenValue = await secureGet(SECURE_REFRESH_TOKEN_KEY);
      if (!refreshTokenValue) return false;

      const response = await refreshTokenApi(refreshTokenValue);

      // Update tokens in SecureStore
      if (response.accessToken && response.refreshToken) {
        await secureSet(SECURE_ACCESS_TOKEN_KEY, response.accessToken);
        await secureSet(SECURE_REFRESH_TOKEN_KEY, response.refreshToken);
      }

      const user = mapUserProfile(response.user);
      set({ user, status: 'authenticated', error: null });

      return true;
    } catch (error) {
      return false;
    }
  },

  /**
   * Update user avatar
   */
  updateAvatar: async (uri: string) => {
    try {
      const formData = new FormData();
      formData.append('avatar', {
        uri,
        type: 'image/jpeg',
        name: 'avatar.jpg',
      } as any);

      const rawUser = await updateAvatarApi(formData);
      const user = mapUserProfile(rawUser);

      set({ user });
    } catch (error: any) {
      const message = error.message || 'Avatar update failed';
      set({ error: message });
      throw error;
    }
  },

  /**
   * Set user directly (for manual updates)
   */
  setUser: (user: UserProfile | null) => {
    set({ user });
  },
}));
