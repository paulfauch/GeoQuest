import { useSettingsStore } from '@/store/settingsStore';
import { translations, type TranslationKey } from './translations';
import type { SupportedLocale } from '@/types/settings';
import type { Country, GameMode, Question, RegionFilter } from '@/types/country';
import {
  getLocalizedCapitalName,
  getLocalizedCountryName,
  localizeCountries,
  localizeCountry,
} from './countryLabels';

type Params = Record<string, string | number>;

function interpolate(template: string, params?: Params): string {
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    params[key] != null ? String(params[key]) : `{{${key}}}`,
  );
}

export function translate(locale: SupportedLocale, key: TranslationKey, params?: Params): string {
  const table = translations[locale] ?? translations.en;
  return interpolate(table[key] ?? translations.en[key] ?? key, params);
}

export function useTranslation() {
  const locale = useSettingsStore((s) => s.locale);
  const t = (key: TranslationKey, params?: Params) => translate(locale, key, params);
  return { t, locale };
}

const REGION_KEYS: Record<RegionFilter, TranslationKey> = {
  World: 'region.world',
  Africa: 'region.africa',
  Americas: 'region.americas',
  Asia: 'region.asia',
  Europe: 'region.europe',
  Oceania: 'region.oceania',
};

export function useRegionName() {
  const { t } = useTranslation();
  return (region: RegionFilter) => t(REGION_KEYS[region]);
}

const TIER_KEYS: Record<string, TranslationKey> = {
  Beginner: 'tier.beginner',
  Intermediate: 'tier.intermediate',
  Advanced: 'tier.advanced',
  Expert: 'tier.expert',
};

export function useTierLabel() {
  const { t } = useTranslation();
  return (label: string) => {
    const key = TIER_KEYS[label];
    return key ? t(key) : label;
  };
}

export function getTierLabel(locale: SupportedLocale, label: string): string {
  const key = TIER_KEYS[label];
  return key ? translate(locale, key) : label;
}

export function getRegionName(locale: SupportedLocale, region: RegionFilter): string {
  return translate(locale, REGION_KEYS[region]);
}

export function getQuestionPrompt(
  question: Question,
  mode: GameMode,
  locale: SupportedLocale,
): string {
  const country = getLocalizedCountryName(question.target, locale);
  if (mode === 'flag' && question.reversePrompt) {
    return translate(locale, 'prompt.flagReverse');
  }
  switch (mode) {
    case 'flag':
      return translate(locale, 'prompt.flag', { country });
    case 'capital':
      return translate(locale, 'prompt.capital', { country });
    case 'outline':
      return translate(locale, 'prompt.outline');
    case 'map':
      return translate(locale, 'prompt.map', { country });
    case 'monument':
      return translate(locale, 'prompt.monument');
    default:
      return country;
  }
}

export function useLocalizedCountry() {
  const locale = useSettingsStore((s) => s.locale);
  return {
    locale,
    countryName: (country: Pick<Country, 'iso2' | 'name'>) =>
      getLocalizedCountryName(country, locale),
    capitalName: (country: Pick<Country, 'iso2' | 'capital'>) =>
      getLocalizedCapitalName(country, locale),
    localize: (country: Country) => localizeCountry(country, locale),
    localizeList: (countries: Country[]) => localizeCountries(countries, locale),
  };
}
