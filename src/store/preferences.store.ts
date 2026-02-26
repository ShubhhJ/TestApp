import { MMKV_PREFERENCES_KEY } from '@/src/constants/storageKeys';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface PreferencesState {
  lastOpenedAt: string | null;
  notificationsEnabled: boolean;
  theme: 'light' | 'dark' | 'system';

  // Actions
  setLastOpenedAt: (date: string) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      lastOpenedAt: null,
      notificationsEnabled: true,
      theme: 'system',

      setLastOpenedAt: (date: string) => {
        set({ lastOpenedAt: date });
      },

      setNotificationsEnabled: (enabled: boolean) => {
        set({ notificationsEnabled: enabled });
      },

      setTheme: (theme: 'light' | 'dark' | 'system') => {
        set({ theme });
      },
    }),
    {
      name: MMKV_PREFERENCES_KEY,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
