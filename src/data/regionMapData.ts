import worldMap from '@svg-maps/world';
import type { RegionFilter } from '@/types/country';
import { getCountriesByRegion, getCountryByIso2 } from './loadCountries';

export interface MapLocation {
  id: string;
  name: string;
  path: string;
}

const ALL_LOCATIONS = worldMap.locations as MapLocation[];

const playableIsoSet = new Set(
  getCountriesByRegion('World').map((country) => country.iso2.toUpperCase()),
);

const locationsByRegion: Partial<Record<RegionFilter, MapLocation[]>> = {};

function sortByArea(locations: MapLocation[]): MapLocation[] {
  return [...locations].sort((a, b) => {
    const areaA = getCountryByIso2(a.id.toUpperCase())?.areaKm2 ?? 1_000_000;
    const areaB = getCountryByIso2(b.id.toUpperCase())?.areaKm2 ?? 1_000_000;
    return areaB - areaA;
  });
}

export function getMapLocationsForRegion(region: RegionFilter): MapLocation[] {
  if (!locationsByRegion[region]) {
    const regionIsos = new Set(
      getCountriesByRegion(region).map((country) => country.iso2.toUpperCase()),
    );

    const filtered = ALL_LOCATIONS.filter((location) => {
      const iso = location.id.toUpperCase();
      if (!playableIsoSet.has(iso)) return false;
      if (region === 'World') return true;
      return regionIsos.has(iso);
    });

    locationsByRegion[region] = sortByArea(filtered);
  }

  return locationsByRegion[region]!;
}
