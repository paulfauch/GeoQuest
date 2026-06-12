import { REGIONS, type RegionFilter } from './country';
import { MAX_FLAG_LEVEL } from './flagMode';

export type FlagLevelsByRegion = Record<RegionFilter, number>;
export type EndlessBestByRegion = Record<RegionFilter, number>;
export type CapitalLevelsByRegion = FlagLevelsByRegion;
export type CapitalEndlessBestByRegion = EndlessBestByRegion;
export type OutlineLevelsByRegion = FlagLevelsByRegion;
export type OutlineEndlessBestByRegion = EndlessBestByRegion;
export type MapLevelsByRegion = FlagLevelsByRegion;
export type MapEndlessBestByRegion = EndlessBestByRegion;
export type MonumentLevelsByRegion = FlagLevelsByRegion;
export type MonumentEndlessBestByRegion = EndlessBestByRegion;

export function createDefaultFlagLevels(): FlagLevelsByRegion {
  return Object.fromEntries(REGIONS.map((r) => [r, 1])) as FlagLevelsByRegion;
}

export const createDefaultCapitalLevels = createDefaultFlagLevels;
export const createDefaultOutlineLevels = createDefaultFlagLevels;
export const createDefaultMapLevels = createDefaultFlagLevels;
export const createDefaultMonumentLevels = createDefaultFlagLevels;

export function createDefaultEndlessBest(): EndlessBestByRegion {
  return Object.fromEntries(REGIONS.map((r) => [r, 0])) as EndlessBestByRegion;
}

export function parseFlagLevels(raw: string | null): FlagLevelsByRegion | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<FlagLevelsByRegion>;
    const defaults = createDefaultFlagLevels();
    for (const region of REGIONS) {
      const value = parsed[region];
      if (typeof value === 'number' && value >= 1) {
        defaults[region] = Math.min(Math.floor(value), MAX_FLAG_LEVEL + 1);
      }
    }
    return defaults;
  } catch {
    return null;
  }
}

export function parseEndlessBest(raw: string | null): EndlessBestByRegion | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<EndlessBestByRegion>;
    const defaults = createDefaultEndlessBest();
    for (const region of REGIONS) {
      const value = parsed[region];
      if (typeof value === 'number' && value >= 0) {
        defaults[region] = Math.floor(value);
      }
    }
    return defaults;
  } catch {
    return null;
  }
}

export function completedLevelsForRegion(unlockedLevel: number): number {
  return Math.min(Math.max(0, unlockedLevel - 1), MAX_FLAG_LEVEL);
}

export function totalFlagLevelsPerRegion(): number {
  return MAX_FLAG_LEVEL;
}

export function totalFlagLevelsAllRegions(): number {
  return REGIONS.length * MAX_FLAG_LEVEL;
}

export function totalQuizLevelsAllRegions(): number {
  return totalFlagLevelsAllRegions() * 5;
}

export function computeLevelsCompleted(flagLevels: FlagLevelsByRegion): number {
  return REGIONS.reduce((sum, region) => sum + completedLevelsForRegion(flagLevels[region]), 0);
}

export function computeCombinedLevelsCompleted(
  flagLevels: FlagLevelsByRegion,
  capitalLevels: CapitalLevelsByRegion,
  outlineLevels?: OutlineLevelsByRegion,
  mapLevels?: MapLevelsByRegion,
  monumentLevels?: MonumentLevelsByRegion,
): number {
  let total =
    computeLevelsCompleted(flagLevels) + computeLevelsCompleted(capitalLevels);
  if (outlineLevels) total += computeLevelsCompleted(outlineLevels);
  if (mapLevels) total += computeLevelsCompleted(mapLevels);
  if (monumentLevels) total += computeLevelsCompleted(monumentLevels);
  return total;
}

export function formatLevelProgress(completed: number, total: number): string {
  return `${completed}/${total}`;
}
