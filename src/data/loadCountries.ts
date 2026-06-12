import type { Country, Region, RegionFilter } from '../types/country';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const countriesData = require('./countries.json') as Country[];
const countries = countriesData;

export function getAllCountries(): Country[] {
  return countries;
}

export function getCountriesByRegion(region: RegionFilter): Country[] {
  if (region === 'World') {
    return countries;
  }
  return countries.filter((c) => c.region === region);
}

export function getCountryByIso2(iso2: string): Country | undefined {
  const normalized = iso2.toUpperCase();
  return countries.find((c) => c.iso2.toUpperCase() === normalized);
}

export function getRegions(): Region[] {
  return ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];
}
