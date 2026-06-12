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
  requiresNetwork: boolean;
}

export const QUIZ_MODES: ModeMeta[] = [
  {
    mode: 'flag',
    emoji: '🏳️',
    color: colors.flag,
    edgeColor: colors.accentBlueDark,
    titleKey: 'game.flag.title',
    descKey: 'game.flag.desc',
    progressEmoji: '🏳',
    showTimerHint: true,
    requiresNetwork: true,
  },
  {
    mode: 'capital',
    emoji: '🏛️',
    color: colors.capital,
    edgeColor: colors.capitalDark,
    titleKey: 'game.capital.title',
    descKey: 'game.capital.desc',
    progressEmoji: '🏛',
    showTimerHint: true,
    requiresNetwork: false,
  },
  {
    mode: 'outline',
    emoji: '🗺️',
    color: colors.outline,
    edgeColor: colors.accentDark,
    titleKey: 'game.outline.title',
    descKey: 'game.outline.desc',
    progressEmoji: '🗺',
    showTimerHint: false,
    requiresNetwork: true,
  },
  {
    mode: 'map',
    emoji: '📍',
    color: colors.map,
    edgeColor: colors.goldDark,
    titleKey: 'game.map.title',
    descKey: 'game.map.desc',
    progressEmoji: '📍',
    showTimerHint: false,
    requiresNetwork: false,
  },
  {
    mode: 'monument',
    emoji: '🏯',
    color: colors.monument,
    edgeColor: colors.monumentDark,
    titleKey: 'game.monument.title',
    descKey: 'game.monument.desc',
    progressEmoji: '🏯',
    showTimerHint: false,
    requiresNetwork: true,
  },
];

export function getModeMeta(mode: GameMode): ModeMeta {
  return QUIZ_MODES.find((m) => m.mode === mode) ?? QUIZ_MODES[0];
}
