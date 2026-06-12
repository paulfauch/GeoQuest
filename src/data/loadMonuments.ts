import type { RegionFilter } from '../types/country';
import type { Monument } from '../types/monument';
import { getCountryByIso2 } from './loadCountries';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const monumentsData = require('./monuments.json') as Monument[];
const monuments = monumentsData.map((m) => ({
  ...m,
  countryIso2: m.countryIso2.toUpperCase(),
}));

export function getAllMonuments(): Monument[] {
  return monuments;
}

export function getMonumentById(id: string): Monument | undefined {
  return monuments.find((m) => m.id === id);
}

export function getMonumentsByRegion(region: RegionFilter): Monument[] {
  if (region === 'World') {
    return monuments;
  }
  return monuments.filter((m) => {
    const country = getCountryByIso2(m.countryIso2);
    return country?.region === region;
  });
}
