import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { scheduleCloudSync } from '../services/cloudSync';
import type { RegionFilter } from '../types/country';
import { MAX_FLAG_LEVEL } from '../types/flagMode';
import {
  createDefaultCapitalLevels,
  createDefaultEndlessBest,
  createDefaultFlagLevels,
  createDefaultMapLevels,
  createDefaultMonumentLevels,
  createDefaultOutlineLevels,
  parseEndlessBest,
  parseFlagLevels,
  type CapitalEndlessBestByRegion,
  type CapitalLevelsByRegion,
  type EndlessBestByRegion,
  type FlagLevelsByRegion,
  type MapEndlessBestByRegion,
  type MapLevelsByRegion,
  type MonumentEndlessBestByRegion,
  type MonumentLevelsByRegion,
  type OutlineEndlessBestByRegion,
  type OutlineLevelsByRegion,
} from '../types/regionProgress';

const FLAG_LEVELS_KEY = 'geoquest-flag-levels';
const FLAG_ENDLESS_BEST_KEY = 'geoquest-endless-best-by-region';
const CAPITAL_LEVELS_KEY = 'geoquest-capital-levels';
const CAPITAL_ENDLESS_BEST_KEY = 'geoquest-capital-endless-best-by-region';
const OUTLINE_LEVELS_KEY = 'geoquest-outline-levels';
const OUTLINE_ENDLESS_BEST_KEY = 'geoquest-outline-endless-best-by-region';
const MAP_LEVELS_KEY = 'geoquest-map-levels';
const MAP_ENDLESS_BEST_KEY = 'geoquest-map-endless-best-by-region';
const MONUMENT_LEVELS_KEY = 'geoquest-monument-levels';
const MONUMENT_ENDLESS_BEST_KEY = 'geoquest-monument-endless-best-by-region';
const LEGACY_LEVEL_KEY = 'geoquest-flag-level';
const LEGACY_ENDLESS_KEY = 'geoquest-endless-best';

interface ProgressState {
  flagLevels: FlagLevelsByRegion;
  endlessBestByRegion: EndlessBestByRegion;
  capitalLevels: CapitalLevelsByRegion;
  capitalEndlessBestByRegion: CapitalEndlessBestByRegion;
  outlineLevels: OutlineLevelsByRegion;
  outlineEndlessBestByRegion: OutlineEndlessBestByRegion;
  mapLevels: MapLevelsByRegion;
  mapEndlessBestByRegion: MapEndlessBestByRegion;
  monumentLevels: MonumentLevelsByRegion;
  monumentEndlessBestByRegion: MonumentEndlessBestByRegion;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  getFlagLevel: (region: RegionFilter) => number;
  getEndlessBest: (region: RegionFilter) => number;
  getCapitalLevel: (region: RegionFilter) => number;
  getCapitalEndlessBest: (region: RegionFilter) => number;
  getOutlineLevel: (region: RegionFilter) => number;
  getOutlineEndlessBest: (region: RegionFilter) => number;
  getMapLevel: (region: RegionFilter) => number;
  getMapEndlessBest: (region: RegionFilter) => number;
  getMonumentLevel: (region: RegionFilter) => number;
  getMonumentEndlessBest: (region: RegionFilter) => number;
  completeFlagLevel: (
    region: RegionFilter,
    score: number,
    passThreshold: number,
    playedLevel: number,
  ) => { passed: boolean; leveledUp: boolean };
  completeCapitalLevel: (
    region: RegionFilter,
    score: number,
    passThreshold: number,
    playedLevel: number,
  ) => { passed: boolean; leveledUp: boolean };
  completeOutlineLevel: (
    region: RegionFilter,
    score: number,
    passThreshold: number,
    playedLevel: number,
  ) => { passed: boolean; leveledUp: boolean };
  completeMapLevel: (
    region: RegionFilter,
    score: number,
    passThreshold: number,
    playedLevel: number,
  ) => { passed: boolean; leveledUp: boolean };
  completeMonumentLevel: (
    region: RegionFilter,
    score: number,
    passThreshold: number,
    playedLevel: number,
  ) => { passed: boolean; leveledUp: boolean };
  updateEndlessBest: (region: RegionFilter, score: number) => boolean;
  updateCapitalEndlessBest: (region: RegionFilter, score: number) => boolean;
  updateOutlineEndlessBest: (region: RegionFilter, score: number) => boolean;
  updateMapEndlessBest: (region: RegionFilter, score: number) => boolean;
  updateMonumentEndlessBest: (region: RegionFilter, score: number) => boolean;
}

function completeLevel(
  levels: FlagLevelsByRegion,
  region: RegionFilter,
  score: number,
  passThreshold: number,
  playedLevel: number,
): { passed: boolean; leveledUp: boolean; nextLevels: FlagLevelsByRegion | null } {
  const passed = score >= passThreshold;
  const maxUnlocked = levels[region];

  if (!passed || playedLevel < maxUnlocked) {
    return { passed, leveledUp: false, nextLevels: null };
  }

  const nextUnlocked = Math.min(maxUnlocked + 1, MAX_FLAG_LEVEL + 1);
  if (nextUnlocked === maxUnlocked) {
    return { passed: true, leveledUp: false, nextLevels: null };
  }

  const nextLevels = { ...levels, [region]: nextUnlocked };
  return { passed: true, leveledUp: true, nextLevels };
}

function updateBest(
  bestByRegion: EndlessBestByRegion,
  region: RegionFilter,
  score: number,
): { updated: boolean; next: EndlessBestByRegion } {
  const current = bestByRegion[region];
  if (score <= current) return { updated: false, next: bestByRegion };
  return { updated: true, next: { ...bestByRegion, [region]: score } };
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  flagLevels: createDefaultFlagLevels(),
  endlessBestByRegion: createDefaultEndlessBest(),
  capitalLevels: createDefaultCapitalLevels(),
  capitalEndlessBestByRegion: createDefaultEndlessBest(),
  outlineLevels: createDefaultOutlineLevels(),
  outlineEndlessBestByRegion: createDefaultEndlessBest(),
  mapLevels: createDefaultMapLevels(),
  mapEndlessBestByRegion: createDefaultEndlessBest(),
  monumentLevels: createDefaultMonumentLevels(),
  monumentEndlessBestByRegion: createDefaultEndlessBest(),
  hydrated: false,

  hydrate: async () => {
    try {
      const [
        storedFlagLevels,
        storedFlagBest,
        storedCapitalLevels,
        storedCapitalBest,
        storedOutlineLevels,
        storedOutlineBest,
        storedMapLevels,
        storedMapBest,
        storedMonumentLevels,
        storedMonumentBest,
        legacyLevel,
        legacyBest,
      ] = await Promise.all([
        AsyncStorage.getItem(FLAG_LEVELS_KEY),
        AsyncStorage.getItem(FLAG_ENDLESS_BEST_KEY),
        AsyncStorage.getItem(CAPITAL_LEVELS_KEY),
        AsyncStorage.getItem(CAPITAL_ENDLESS_BEST_KEY),
        AsyncStorage.getItem(OUTLINE_LEVELS_KEY),
        AsyncStorage.getItem(OUTLINE_ENDLESS_BEST_KEY),
        AsyncStorage.getItem(MAP_LEVELS_KEY),
        AsyncStorage.getItem(MAP_ENDLESS_BEST_KEY),
        AsyncStorage.getItem(MONUMENT_LEVELS_KEY),
        AsyncStorage.getItem(MONUMENT_ENDLESS_BEST_KEY),
        AsyncStorage.getItem(LEGACY_LEVEL_KEY),
        AsyncStorage.getItem(LEGACY_ENDLESS_KEY),
      ]);

      let flagLevels = parseFlagLevels(storedFlagLevels) ?? createDefaultFlagLevels();
      let endlessBestByRegion = parseEndlessBest(storedFlagBest) ?? createDefaultEndlessBest();
      let capitalLevels = parseFlagLevels(storedCapitalLevels) ?? createDefaultCapitalLevels();
      let capitalEndlessBestByRegion =
        parseEndlessBest(storedCapitalBest) ?? createDefaultEndlessBest();
      let outlineLevels = parseFlagLevels(storedOutlineLevels) ?? createDefaultOutlineLevels();
      let outlineEndlessBestByRegion =
        parseEndlessBest(storedOutlineBest) ?? createDefaultEndlessBest();
      let mapLevels = parseFlagLevels(storedMapLevels) ?? createDefaultMapLevels();
      let mapEndlessBestByRegion = parseEndlessBest(storedMapBest) ?? createDefaultEndlessBest();
      let monumentLevels = parseFlagLevels(storedMonumentLevels) ?? createDefaultMonumentLevels();
      let monumentEndlessBestByRegion =
        parseEndlessBest(storedMonumentBest) ?? createDefaultEndlessBest();

      if (!storedFlagLevels && legacyLevel) {
        const lv = Math.min(Math.max(1, parseInt(legacyLevel, 10) || 1), MAX_FLAG_LEVEL + 1);
        flagLevels = createDefaultFlagLevels();
        flagLevels.World = lv;
      }

      if (!storedFlagBest && legacyBest) {
        const best = Math.max(0, parseInt(legacyBest, 10) || 0);
        endlessBestByRegion = createDefaultEndlessBest();
        endlessBestByRegion.World = best;
      }

      set({
        flagLevels,
        endlessBestByRegion,
        capitalLevels,
        capitalEndlessBestByRegion,
        outlineLevels,
        outlineEndlessBestByRegion,
        mapLevels,
        mapEndlessBestByRegion,
        monumentLevels,
        monumentEndlessBestByRegion,
        hydrated: true,
      });
    } catch {
      set({ hydrated: true });
    }
  },

  getFlagLevel: (region) => Math.min(get().flagLevels[region], MAX_FLAG_LEVEL + 1),
  getEndlessBest: (region) => get().endlessBestByRegion[region],
  getCapitalLevel: (region) => Math.min(get().capitalLevels[region], MAX_FLAG_LEVEL + 1),
  getCapitalEndlessBest: (region) => get().capitalEndlessBestByRegion[region],
  getOutlineLevel: (region) => Math.min(get().outlineLevels[region], MAX_FLAG_LEVEL + 1),
  getOutlineEndlessBest: (region) => get().outlineEndlessBestByRegion[region],
  getMapLevel: (region) => Math.min(get().mapLevels[region], MAX_FLAG_LEVEL + 1),
  getMapEndlessBest: (region) => get().mapEndlessBestByRegion[region],
  getMonumentLevel: (region) => Math.min(get().monumentLevels[region], MAX_FLAG_LEVEL + 1),
  getMonumentEndlessBest: (region) => get().monumentEndlessBestByRegion[region],

  completeFlagLevel: (region, score, passThreshold, playedLevel) => {
    const result = completeLevel(get().flagLevels, region, score, passThreshold, playedLevel);
    if (result.nextLevels) {
      set({ flagLevels: result.nextLevels });
      AsyncStorage.setItem(FLAG_LEVELS_KEY, JSON.stringify(result.nextLevels));
      scheduleCloudSync();
    }
    return { passed: result.passed, leveledUp: result.leveledUp };
  },

  completeCapitalLevel: (region, score, passThreshold, playedLevel) => {
    const result = completeLevel(get().capitalLevels, region, score, passThreshold, playedLevel);
    if (result.nextLevels) {
      set({ capitalLevels: result.nextLevels });
      AsyncStorage.setItem(CAPITAL_LEVELS_KEY, JSON.stringify(result.nextLevels));
      scheduleCloudSync();
    }
    return { passed: result.passed, leveledUp: result.leveledUp };
  },

  completeOutlineLevel: (region, score, passThreshold, playedLevel) => {
    const result = completeLevel(get().outlineLevels, region, score, passThreshold, playedLevel);
    if (result.nextLevels) {
      set({ outlineLevels: result.nextLevels });
      AsyncStorage.setItem(OUTLINE_LEVELS_KEY, JSON.stringify(result.nextLevels));
      scheduleCloudSync();
    }
    return { passed: result.passed, leveledUp: result.leveledUp };
  },

  completeMapLevel: (region, score, passThreshold, playedLevel) => {
    const result = completeLevel(get().mapLevels, region, score, passThreshold, playedLevel);
    if (result.nextLevels) {
      set({ mapLevels: result.nextLevels });
      AsyncStorage.setItem(MAP_LEVELS_KEY, JSON.stringify(result.nextLevels));
      scheduleCloudSync();
    }
    return { passed: result.passed, leveledUp: result.leveledUp };
  },

  completeMonumentLevel: (region, score, passThreshold, playedLevel) => {
    const result = completeLevel(get().monumentLevels, region, score, passThreshold, playedLevel);
    if (result.nextLevels) {
      set({ monumentLevels: result.nextLevels });
      AsyncStorage.setItem(MONUMENT_LEVELS_KEY, JSON.stringify(result.nextLevels));
      scheduleCloudSync();
    }
    return { passed: result.passed, leveledUp: result.leveledUp };
  },

  updateEndlessBest: (region, score) => {
    const { updated, next } = updateBest(get().endlessBestByRegion, region, score);
    if (updated) {
      set({ endlessBestByRegion: next });
      AsyncStorage.setItem(FLAG_ENDLESS_BEST_KEY, JSON.stringify(next));
      scheduleCloudSync();
    }
    return updated;
  },

  updateCapitalEndlessBest: (region, score) => {
    const { updated, next } = updateBest(get().capitalEndlessBestByRegion, region, score);
    if (updated) {
      set({ capitalEndlessBestByRegion: next });
      AsyncStorage.setItem(CAPITAL_ENDLESS_BEST_KEY, JSON.stringify(next));
      scheduleCloudSync();
    }
    return updated;
  },

  updateOutlineEndlessBest: (region, score) => {
    const { updated, next } = updateBest(get().outlineEndlessBestByRegion, region, score);
    if (updated) {
      set({ outlineEndlessBestByRegion: next });
      AsyncStorage.setItem(OUTLINE_ENDLESS_BEST_KEY, JSON.stringify(next));
      scheduleCloudSync();
    }
    return updated;
  },

  updateMapEndlessBest: (region, score) => {
    const { updated, next } = updateBest(get().mapEndlessBestByRegion, region, score);
    if (updated) {
      set({ mapEndlessBestByRegion: next });
      AsyncStorage.setItem(MAP_ENDLESS_BEST_KEY, JSON.stringify(next));
      scheduleCloudSync();
    }
    return updated;
  },

  updateMonumentEndlessBest: (region, score) => {
    const { updated, next } = updateBest(get().monumentEndlessBestByRegion, region, score);
    if (updated) {
      set({ monumentEndlessBestByRegion: next });
      AsyncStorage.setItem(MONUMENT_ENDLESS_BEST_KEY, JSON.stringify(next));
      scheduleCloudSync();
    }
    return updated;
  },
}));
