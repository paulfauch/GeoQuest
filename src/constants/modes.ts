import { colors } from '@/constants/theme';
import type { GameMode } from '@/types/country';
import type { TranslationKey } from '@/i18n/translations';

export interface ModeMeta {
  mode: GameMode;
  emoji: string;
  color: string;
  edgeColor: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  progressEmoji: string;
  showTimerHint: boolean;
}

export const QUIZ_MODES: ModeMeta[] = [
  {
    mode: 'flag',
    emoji: '🏳️',
    color: colors.flag,
    edgeColor: colors.primaryDark,
    titleKey: 'game.flag.title',
    descKey: 'game.flag.desc',
    progressEmoji: '🏳',
    showTimerHint: true,
  },
  {
    mode: 'capital',
    emoji: '🏛️',
    color: colors.capital,
    edgeColor: '#7C3AED',
    titleKey: 'game.capital.title',
    descKey: 'game.capital.desc',
    progressEmoji: '🏛',
    showTimerHint: true,
  },
  {
    mode: 'outline',
    emoji: '🗺️',
    color: colors.outline,
    edgeColor: '#059669',
    titleKey: 'game.outline.title',
    descKey: 'game.outline.desc',
    progressEmoji: '🗺',
    showTimerHint: false,
  },
  {
    mode: 'map',
    emoji: '📍',
    color: colors.map,
    edgeColor: '#D97706',
    titleKey: 'game.map.title',
    descKey: 'game.map.desc',
    progressEmoji: '📍',
    showTimerHint: false,
  },
];

export function getModeMeta(mode: GameMode): ModeMeta {
  return QUIZ_MODES.find((m) => m.mode === mode) ?? QUIZ_MODES[0];
}
