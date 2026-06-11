export type SupportedLocale = 'en' | 'fr' | 'de' | 'es';

export const LOCALES: SupportedLocale[] = ['en', 'fr', 'de', 'es'];

export const LOCALE_LABELS: Record<SupportedLocale, string> = {
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
};

export const LOCALE_FLAGS: Record<SupportedLocale, string> = {
  en: '🇬🇧',
  fr: '🇫🇷',
  de: '🇩🇪',
  es: '🇪🇸',
};
