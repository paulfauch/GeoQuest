import { REGIONS, type RegionFilter } from './country';

export type FlagLevelsByRegion = Record<RegionFilter, number>;
export type EndlessBestByRegion = Record<RegionFilter, number>;

export function createDefaultFlagLevels(): FlagLevelsByRegion {
  return Object.fromEntries(REGIONS.map((r) => [r, 1])) as FlagLevelsByRegion;
}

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
        defaults[region] = Math.floor(value);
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
