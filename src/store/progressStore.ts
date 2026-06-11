import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RegionFilter } from '../types/country';
import {
  createDefaultEndlessBest,
  createDefaultFlagLevels,
  parseEndlessBest,
  parseFlagLevels,
  type EndlessBestByRegion,
  type FlagLevelsByRegion,
} from '../types/regionProgress';

const LEVELS_KEY = 'geoquest-flag-levels';
const ENDLESS_BEST_KEY = 'geoquest-endless-best-by-region';
const LEGACY_LEVEL_KEY = 'geoquest-flag-level';
const LEGACY_ENDLESS_KEY = 'geoquest-endless-best';

interface ProgressState {
  flagLevels: FlagLevelsByRegion;
  endlessBestByRegion: EndlessBestByRegion;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  getFlagLevel: (region: RegionFilter) => number;
  getEndlessBest: (region: RegionFilter) => number;
  completeFlagLevel: (
    region: RegionFilter,
    accuracy: number,
    passThreshold: number,
    playedLevel: number,
  ) => { passed: boolean; leveledUp: boolean };
  updateEndlessBest: (region: RegionFilter, score: number) => boolean;
}

async function persistFlagLevels(levels: FlagLevelsByRegion): Promise<void> {
  await AsyncStorage.setItem(LEVELS_KEY, JSON.stringify(levels));
}

async function persistEndlessBest(best: EndlessBestByRegion): Promise<void> {
  await AsyncStorage.setItem(ENDLESS_BEST_KEY, JSON.stringify(best));
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  flagLevels: createDefaultFlagLevels(),
  endlessBestByRegion: createDefaultEndlessBest(),
  hydrated: false,

  hydrate: async () => {
    try {
      let [storedLevels, storedBest, legacyLevel, legacyBest] = await Promise.all([
        AsyncStorage.getItem(LEVELS_KEY),
        AsyncStorage.getItem(ENDLESS_BEST_KEY),
        AsyncStorage.getItem(LEGACY_LEVEL_KEY),
        AsyncStorage.getItem(LEGACY_ENDLESS_KEY),
      ]);

      let flagLevels = parseFlagLevels(storedLevels) ?? createDefaultFlagLevels();
      let endlessBestByRegion = parseEndlessBest(storedBest) ?? createDefaultEndlessBest();

      if (!storedLevels && legacyLevel) {
        const lv = Math.max(1, parseInt(legacyLevel, 10) || 1);
        flagLevels = createDefaultFlagLevels();
        flagLevels.World = lv;
      }

      if (!storedBest && legacyBest) {
        const best = Math.max(0, parseInt(legacyBest, 10) || 0);
        endlessBestByRegion = createDefaultEndlessBest();
        endlessBestByRegion.World = best;
      }

      set({ flagLevels, endlessBestByRegion, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },

  getFlagLevel: (region) => get().flagLevels[region],

  getEndlessBest: (region) => get().endlessBestByRegion[region],

  completeFlagLevel: (region, accuracy, passThreshold, playedLevel) => {
    const passed = accuracy >= passThreshold;
    const maxUnlocked = get().flagLevels[region];

    if (!passed || playedLevel < maxUnlocked) {
      return { passed, leveledUp: false };
    }

    const nextLevel = maxUnlocked + 1;
    const flagLevels = { ...get().flagLevels, [region]: nextLevel };
    set({ flagLevels });
    persistFlagLevels(flagLevels);
    return { passed: true, leveledUp: true };
  },

  updateEndlessBest: (region, score) => {
    const current = get().endlessBestByRegion[region];
    if (score <= current) return false;
    const endlessBestByRegion = { ...get().endlessBestByRegion, [region]: score };
    set({ endlessBestByRegion });
    persistEndlessBest(endlessBestByRegion);
    return true;
  },
}));
