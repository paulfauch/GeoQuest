import type { SupportedLocale } from '@/types/settings';
import type { Country } from '@/types/country';
import capitalNames from './capitalNames.json';

type CapitalEntry = Partial<Record<SupportedLocale, string>>;

const LOCALE_TO_INTL: Record<SupportedLocale, string> = {
  en: 'en',
  fr: 'fr',
  de: 'de',
  es: 'es',
};

const displayNamesCache = new Map<string, Intl.DisplayNames>();

function getDisplayNames(locale: SupportedLocale): Intl.DisplayNames | null {
  const intlLocale = LOCALE_TO_INTL[locale];
  if (!displayNamesCache.has(intlLocale)) {
    try {
      displayNamesCache.set(intlLocale, new Intl.DisplayNames([intlLocale], { type: 'region' }));
    } catch {
      return null;
    }
  }
  return displayNamesCache.get(intlLocale) ?? null;
}

export function getLocalizedCountryName(
  country: Pick<Country, 'iso2' | 'name'>,
  locale: SupportedLocale,
): string {
  if (locale === 'en') return country.name;
  const dn = getDisplayNames(locale);
  const localized = dn?.of(country.iso2.toUpperCase());
  return localized && localized !== country.iso2.toUpperCase() ? localized : country.name;
}

export function getLocalizedCapitalName(
  country: Pick<Country, 'iso2' | 'capital'>,
  locale: SupportedLocale,
): string {
  if (locale === 'en') return country.capital;
  const entry = (capitalNames as Record<string, CapitalEntry>)[country.iso2.toUpperCase()];
  return entry?.[locale] ?? country.capital;
}

export function localizeCountry(country: Country, locale: SupportedLocale): Country {
  return {
    ...country,
    name: getLocalizedCountryName(country, locale),
    capital: getLocalizedCapitalName(country, locale),
  };
}

export function localizeCountries(countries: Country[], locale: SupportedLocale): Country[] {
  return countries.map((c) => localizeCountry(c, locale));
}
