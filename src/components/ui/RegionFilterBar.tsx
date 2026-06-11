import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { getModeMeta } from '@/constants/modes';
import { colors, radius, spacing } from '@/constants/theme';
import type { GameMode, RegionFilter } from '@/types/country';
import { REGIONS } from '@/types/country';
import type { FlagLevelsByRegion } from '@/types/regionProgress';
import {
  completedLevelsForRegion,
  formatLevelProgress,
  totalFlagLevelsPerRegion,
} from '@/types/regionProgress';
import { useRegionName } from '@/i18n';

const REGION_EMOJI: Record<RegionFilter, string> = {
  World: '🌍',
  Africa: '🦁',
  Americas: '🗽',
  Asia: '🏯',
  Europe: '🏰',
  Oceania: '🦘',
};

interface RegionFilterBarProps {
  selected: RegionFilter;
  onSelect: (region: RegionFilter) => void;
  activeMode?: GameMode;
  /** Use `surface` when rendered on a parchment card */
  variant?: 'overlay' | 'surface';
  flagLevels?: FlagLevelsByRegion;
  capitalLevels?: FlagLevelsByRegion;
  outlineLevels?: FlagLevelsByRegion;
  mapLevels?: FlagLevelsByRegion;
}

function getUnlockedForMode(
  mode: GameMode | undefined,
  region: RegionFilter,
  flagLevels?: FlagLevelsByRegion,
  capitalLevels?: FlagLevelsByRegion,
  outlineLevels?: FlagLevelsByRegion,
  mapLevels?: FlagLevelsByRegion,
): number | undefined {
  switch (mode) {
    case 'flag':
      return flagLevels?.[region];
    case 'capital':
      return capitalLevels?.[region];
    case 'outline':
      return outlineLevels?.[region];
    case 'map':
      return mapLevels?.[region];
    default:
      return undefined;
  }
}

export function RegionFilterBar({
  selected,
  onSelect,
  activeMode,
  variant = 'overlay',
  flagLevels,
  capitalLevels,
  outlineLevels,
  mapLevels,
}: RegionFilterBarProps) {
  const regionName = useRegionName();
  const totalLevels = totalFlagLevelsPerRegion();
  const modeMeta = activeMode ? getModeMeta(activeMode) : null;
  const onSurface = variant === 'surface';

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      {REGIONS.map((region) => {
        const active = region === selected;
        const unlocked = getUnlockedForMode(
          activeMode,
          region,
          flagLevels,
          capitalLevels,
          outlineLevels,
          mapLevels,
        );
        const progress =
          unlocked != null && modeMeta
            ? `${modeMeta.progressEmoji} ${formatLevelProgress(completedLevelsForRegion(unlocked), totalLevels)}`
            : null;

        const accent = modeMeta?.color ?? colors.primary;

        return (
          <Pressable
            key={region}
            onPress={() => {
              Haptics.selectionAsync();
              onSelect(region);
            }}
            style={[
              styles.chip,
              onSurface ? styles.chipSurface : styles.chipOverlay,
              active &&
                (onSurface
                  ? { backgroundColor: colors.surfaceSoft, borderColor: accent }
                  : styles.chipOverlayActive),
            ]}
          >
            <Text style={styles.chipEmoji}>{REGION_EMOJI[region]}</Text>
            <View style={styles.chipTextBlock}>
              <Text
                style={[
                  styles.chipText,
                  onSurface
                    ? active
                      ? styles.chipTextSurfaceActive
                      : styles.chipTextSurface
                    : active
                      ? styles.chipTextOverlayActive
                      : styles.chipTextOverlay,
                ]}
              >
                {regionName(region)}
              </Text>
              {progress && (
                <Text
                  style={[
                    styles.chipLevel,
                    active && { color: onSurface ? accent : colors.accent },
                  ]}
                >
                  {progress}
                </Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 2,
  },
  chipOverlay: {
    backgroundColor: colors.surfaceGlass,
    borderColor: colors.surfaceGlassBorder,
  },
  chipOverlayActive: {
    backgroundColor: colors.surface,
    borderColor: colors.surface,
  },
  chipSurface: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderOnSurface,
  },
  chipEmoji: { fontSize: 16 },
  chipTextBlock: { gap: 1 },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  chipTextOverlay: {
    color: colors.textMuted,
  },
  chipTextOverlayActive: {
    color: colors.textOnSurface,
  },
  chipTextSurface: {
    color: colors.textMutedOnSurface,
  },
  chipTextSurfaceActive: {
    color: colors.textOnSurface,
  },
  chipLevel: {
    color: colors.textMutedOnSurface,
    fontSize: 10,
    fontWeight: '800',
  },
});
