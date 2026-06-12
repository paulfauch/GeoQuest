import type { RegionFilter } from '@/types/country';
import { getCountriesByRegion } from './loadCountries';
import {
  boundsToViewBox,
  computeBoundsFromCountries,
  WORLD_VIEW_BOX,
} from '@/engine/mapProjection';

const REGION_PADDING: Record<RegionFilter, number> = {
  World: 0,
  Europe: 0.12,
  Africa: 0.1,
  Asia: 0.08,
  Americas: 0.1,
  Oceania: 0.15,
};

export const REGION_MAX_SCALE: Record<RegionFilter, number> = {
  World: 18,
  Europe: 36,
  Africa: 32,
  Asia: 32,
  Americas: 32,
  Oceania: 45,
};

const regionViewBoxes: Partial<Record<RegionFilter, string>> = {};

export function getRegionViewBox(region: RegionFilter): string {
  if (region === 'World') return WORLD_VIEW_BOX;

  if (!regionViewBoxes[region]) {
    const countries = getCountriesByRegion(region);
    const bounds = computeBoundsFromCountries(countries, REGION_PADDING[region]);
    regionViewBoxes[region] = boundsToViewBox(bounds);
  }

  return regionViewBoxes[region]!;
}
