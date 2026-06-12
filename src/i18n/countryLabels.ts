import type { SupportedLocale } from '@/types/settings';
import type { Country } from '@/types/country';
import capitalNames from './capitalNames.json';
import countryNames from './countryNames.json';
import i18nOverrides from './i18nOverrides.json';

type LocaleEntry = Partial<Record<SupportedLocale, string>>;
type OverrideKind = 'countries' | 'capitals';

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

function resolveLabel(
  iso2: string,
  locale: SupportedLocale,
  kind: OverrideKind,
  staticData: Record<string, LocaleEntry>,
  fallback: string,
): string {
  if (locale === 'en') return fallback;

  const code = iso2.toUpperCase();
  const override = (i18nOverrides[kind] as Record<string, LocaleEntry>)[code]?.[locale];
  if (override) return override;

  const entry = staticData[code];
  const staticLabel = entry?.[locale];
  if (staticLabel) return staticLabel;

  if (kind === 'countries') {
    const dn = getDisplayNames(locale);
    const intlLabel = dn?.of(code);
    if (intlLabel && intlLabel !== code) return intlLabel;
  }

  return fallback;
}

export function getLocalizedCountryName(
  country: Pick<Country, 'iso2' | 'name'>,
  locale: SupportedLocale,
): string {
  return resolveLabel(
    country.iso2,
    locale,
    'countries',
    countryNames as Record<string, LocaleEntry>,
    country.name,
  );
}

export function getLocalizedCapitalName(
  country: Pick<Country, 'iso2' | 'capital'>,
  locale: SupportedLocale,
): string {
  return resolveLabel(
    country.iso2,
    locale,
    'capitals',
    capitalNames as Record<string, LocaleEntry>,
    country.capital,
  );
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
