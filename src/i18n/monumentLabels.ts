import type { SupportedLocale } from '@/types/settings';
import type { Monument } from '@/types/monument';
import monumentNames from './monumentNames.json';

type LocaleEntry = Partial<Record<SupportedLocale, string>>;

export function getLocalizedMonumentName(monument: Monument, locale: SupportedLocale): string {
  if (locale === 'en') return monument.name;

  const entry = (monumentNames as Record<string, LocaleEntry>)[monument.id];
  const localized = entry?.[locale];
  return localized ?? monument.name;
}
