import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radius, spacing } from '@/constants/theme';
import type { GameMode, RegionFilter } from '@/types/country';
import { REGIONS } from '@/types/country';
import type { FlagLevelsByRegion } from '@/types/regionProgress';
import {
  completedLevelsForRegion,
  totalFlagLevelsPerRegion,
} from '@/types/regionProgress';
import { useTranslation, useRegionName } from '@/i18n';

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
  flagLevels?: FlagLevelsByRegion;
  capitalLevels?: FlagLevelsByRegion;
  outlineLevels?: FlagLevelsByRegion;
  mapLevels?: FlagLevelsByRegion;
  monumentLevels?: FlagLevelsByRegion;
}

function getUnlockedForMode(
  mode: GameMode | undefined,
  region: RegionFilter,
  flagLevels?: FlagLevelsByRegion,
  capitalLevels?: FlagLevelsByRegion,
  outlineLevels?: FlagLevelsByRegion,
  mapLevels?: FlagLevelsByRegion,
  monumentLevels?: FlagLevelsByRegion,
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
    case 'monument':
      return monumentLevels?.[region];
    default:
      return undefined;
  }
}

export function RegionFilterBar({
  selected,
  onSelect,
  activeMode,
  flagLevels,
  capitalLevels,
  outlineLevels,
  mapLevels,
  monumentLevels,
}: RegionFilterBarProps) {
  const { t } = useTranslation();
  const regionName = useRegionName();
  const totalLevels = totalFlagLevelsPerRegion();

  return (
    <View style={styles.grid}>
      {REGIONS.map((region) => {
        const active = region === selected;
        const unlocked = getUnlockedForMode(
          activeMode,
          region,
          flagLevels,
          capitalLevels,
          outlineLevels,
          mapLevels,
          monumentLevels,
        );
        const done = unlocked != null ? completedLevelsForRegion(unlocked) : 0;

        return (
          <Pressable
            key={region}
            onPress={() => {
              Haptics.selectionAsync();
              onSelect(region);
            }}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={styles.chipEmoji}>{REGION_EMOJI[region]}</Text>
            <Text style={[styles.chipName, active && styles.chipNameActive]}>
              {regionName(region)}
            </Text>
            {activeMode && (
              <Text style={[styles.chipProgress, active && styles.chipProgressActive]}>
                {t('home.regionLevels', { done, total: totalLevels })}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1.5,
    backgroundColor: colors.panelItem,
    borderColor: colors.panelItemBorder,
    gap: 3,
    minHeight: 72,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.panelItemActive,
    borderColor: colors.accentBlue,
    borderWidth: 2,
  },
  chipEmoji: {
    fontSize: 20,
  },
  chipName: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  chipNameActive: {
    color: colors.text,
  },
  chipProgress: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    textAlign: 'center',
  },
  chipProgressActive: {
    color: colors.textSecondary,
  },
});
