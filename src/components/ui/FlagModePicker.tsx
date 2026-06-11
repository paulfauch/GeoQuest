import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';
import type { FlagPlayMode } from '@/types/flagMode';
import { ENDLESS_MAX_FAILS } from '@/types/flagMode';
import type { RegionFilter } from '@/types/country';
import { getFlagLevelConfig } from '@/engine/flagLevelConfig';

interface FlagModePickerProps {
  region: RegionFilter;
  maxUnlockedLevel: number;
  selectedLevel: number;
  playMode: FlagPlayMode;
  endlessBest: number;
  onSelectLevel: (level: number) => void;
  onSelectPlayMode: (mode: FlagPlayMode) => void;
}

export function FlagModePicker({
  region,
  maxUnlockedLevel,
  selectedLevel,
  playMode,
  endlessBest,
  onSelectLevel,
  onSelectPlayMode,
}: FlagModePickerProps) {
  const levels = Array.from({ length: maxUnlockedLevel }, (_, i) => i + 1);
  const config = getFlagLevelConfig(selectedLevel);
  const isEndless = playMode === 'endless';

  return (
    <View style={styles.container}>
      <View style={styles.modeRow}>
        <Pressable
          onPress={() => onSelectPlayMode('level')}
          style={[styles.modeChip, playMode === 'level' && styles.modeChipActive]}
        >
          <Text style={[styles.modeText, playMode === 'level' && styles.modeTextActive]}>
            🎯 Level Mode
          </Text>
        </Pressable>
        <Pressable
          onPress={() => onSelectPlayMode('endless')}
          style={[styles.modeChip, playMode === 'endless' && styles.modeChipActive]}
        >
          <Text style={[styles.modeText, playMode === 'endless' && styles.modeTextActive]}>
            ♾️ Endless
          </Text>
        </Pressable>
      </View>

      {!isEndless && (
        <>
          <Text style={styles.levelLabel}>{region} · choose your level</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.levelScroll}
          >
            {levels.map((lv) => {
              const active = lv === selectedLevel;
              const lvConfig = getFlagLevelConfig(lv);
              return (
                <Pressable
                  key={lv}
                  onPress={() => onSelectLevel(lv)}
                  style={[styles.levelChip, active && styles.levelChipActive]}
                >
                  <Text style={[styles.levelNumber, active && styles.levelNumberActive]}>{lv}</Text>
                  <Text style={[styles.levelTier, active && styles.levelTierActive]}>
                    {lvConfig.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </>
      )}

      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          {isEndless
            ? `♾️ ${region} endless · ${ENDLESS_MAX_FAILS} misses ends the run · 10s per question · wrong = 0 pts`
            : `🎯 ${config.totalRounds} questions · ${config.passAccuracy}% to pass · ${config.label}`}
        </Text>
        {isEndless && endlessBest > 0 && (
          <Text style={styles.highScore}>🏆 High score: {endlessBest} pts</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
  },
  modeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  modeChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSoft,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
  },
  modeChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
  },
  modeText: {
    color: colors.textMutedOnSurface,
    fontSize: 13,
    fontWeight: '800',
  },
  modeTextActive: {
    color: colors.white,
  },
  levelLabel: {
    color: colors.textMutedOnSurface,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  levelScroll: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  levelChip: {
    width: 64,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSoft,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    gap: 2,
  },
  levelChipActive: {
    backgroundColor: '#EEF2FF',
    borderColor: colors.primary,
  },
  levelNumber: {
    color: colors.textOnSurface,
    fontSize: 20,
    fontWeight: '900',
  },
  levelNumberActive: {
    color: colors.primary,
  },
  levelTier: {
    color: colors.textMutedOnSurface,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  levelTierActive: {
    color: colors.primaryDark,
  },
  summary: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  summaryText: {
    color: colors.textMutedOnSurface,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  highScore: {
    color: colors.goldDark,
    fontSize: 13,
    fontWeight: '800',
  },
});
