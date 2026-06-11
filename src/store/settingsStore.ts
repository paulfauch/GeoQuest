import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { scheduleCloudSync } from '../services/cloudSync';
import type { SupportedLocale } from '@/types/settings';
import { LOCALES } from '@/types/settings';

const STORAGE_KEY = 'geoquest-locale';

interface SettingsState {
  locale: SupportedLocale;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setLocale: (locale: SupportedLocale) => Promise<void>;
}

function parseLocale(raw: string | null): SupportedLocale {
  if (raw && (LOCALES as string[]).includes(raw)) {
    return raw as SupportedLocale;
  }
  return 'en';
}

export const useSettingsStore = create<SettingsState>((set) => ({
  locale: 'en',
  hydrated: false,

  hydrate: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      set({ locale: parseLocale(stored), hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },

  setLocale: async (locale) => {
    set({ locale });
    await AsyncStorage.setItem(STORAGE_KEY, locale);
    scheduleCloudSync();
  },
}));
