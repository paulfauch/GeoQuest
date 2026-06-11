import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';
import type { RegionFilter } from '@/types/country';
import { REGIONS } from '@/types/country';
import type { FlagLevelsByRegion } from '@/types/regionProgress';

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
  flagLevels?: FlagLevelsByRegion;
}

export function RegionFilterBar({ selected, onSelect, flagLevels }: RegionFilterBarProps) {
  return (
    <View style={styles.container}>
      {REGIONS.map((region) => {
        const active = region === selected;
        const level = flagLevels?.[region];
        return (
          <Pressable
            key={region}
            onPress={() => onSelect(region)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={styles.chipEmoji}>{REGION_EMOJI[region]}</Text>
            <View style={styles.chipTextBlock}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{region}</Text>
              {level != null && (
                <Text style={[styles.chipLevel, active && styles.chipLevelActive]}>
                  Lv {level}
                </Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceDark,
    borderWidth: 2,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.surface,
    borderColor: colors.surface,
    transform: [{ scale: 1.04 }],
  },
  chipEmoji: {
    fontSize: 14,
  },
  chipTextBlock: {
    gap: 1,
  },
  chipText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  chipTextActive: {
    color: colors.textOnSurface,
  },
  chipLevel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
  },
  chipLevelActive: {
    color: colors.primary,
  },
});
