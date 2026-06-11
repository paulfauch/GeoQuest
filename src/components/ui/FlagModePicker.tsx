import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getEndlessFlagConfig, getFlagLevelConfig } from '@/engine/flagLevelConfig';
import { colors, radius, spacing } from '@/constants/theme';
import type { QuizPlayMode } from '@/types/flagMode';
import { ENDLESS_MAX_FAILS } from '@/types/flagMode';
import type { RegionFilter } from '@/types/country';
import { useTranslation, useRegionName, useTierLabel } from '@/i18n';

interface FlagModePickerProps {
  region: RegionFilter;
  maxUnlockedLevel: number;
  selectedLevel: number;
  playMode: QuizPlayMode;
  endlessBest: number;
  accentColor?: string;
  accentDark?: string;
  showTimerHint?: boolean;
  onSelectLevel: (level: number) => void;
  onSelectPlayMode: (mode: QuizPlayMode) => void;
}

export function FlagModePicker({
  region,
  maxUnlockedLevel,
  selectedLevel,
  playMode,
  endlessBest,
  accentColor = colors.primary,
  accentDark = colors.primaryDark,
  showTimerHint = true,
  onSelectLevel,
  onSelectPlayMode,
}: FlagModePickerProps) {
  const { t } = useTranslation();
  const regionName = useRegionName();
  const tierLabel = useTierLabel();
  const levels = Array.from({ length: maxUnlockedLevel }, (_, i) => i + 1);
  const config = getFlagLevelConfig(selectedLevel);
  const endlessConfig = getEndlessFlagConfig(0);
  const isEndless = playMode === 'endless';
  const localizedRegion = regionName(region);

  return (
    <View style={styles.container}>
      <View style={styles.modeRow}>
        <Pressable
          onPress={() => onSelectPlayMode('level')}
          style={[
            styles.modeChip,
            playMode === 'level' && { backgroundColor: accentColor, borderColor: accentDark },
          ]}
        >
          <Text style={[styles.modeText, playMode === 'level' && styles.modeTextActive]}>
            {t('flagMode.levelMode')}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => onSelectPlayMode('endless')}
          style={[
            styles.modeChip,
            playMode === 'endless' && { backgroundColor: accentColor, borderColor: accentDark },
          ]}
        >
          <Text style={[styles.modeText, playMode === 'endless' && styles.modeTextActive]}>
            {t('flagMode.endless')}
          </Text>
        </Pressable>
      </View>

      {!isEndless && (
        <>
          <Text style={styles.levelLabel}>
            {t('flagMode.chooseLevel', { region: localizedRegion })}
          </Text>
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
                  style={[
                    styles.levelChip,
                    active && { backgroundColor: colors.surfaceSoft, borderColor: accentColor },
                  ]}
                >
                  <Text style={[styles.levelNumber, active && { color: accentColor }]}>{lv}</Text>
                  <Text style={[styles.levelTier, active && { color: accentDark }]}>
                    {tierLabel(lvConfig.label)}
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
            ? showTimerHint
              ? t('flagMode.summaryEndless', {
                  region: localizedRegion,
                  maxFails: ENDLESS_MAX_FAILS,
                  time: endlessConfig.timeLimitSec,
                })
              : t('flagMode.summaryEndlessNoTimer', {
                  region: localizedRegion,
                  maxFails: ENDLESS_MAX_FAILS,
                })
            : showTimerHint
              ? t('flagMode.summaryLevelTimed', {
                  rounds: config.totalRounds,
                  options: config.optionCount,
                  pass: config.passAccuracy,
                  tier: tierLabel(config.label),
                  time: config.timeLimitSec,
                })
              : t('flagMode.summaryLevel', {
                  rounds: config.totalRounds,
                  options: config.optionCount,
                  pass: config.passAccuracy,
                  tier: tierLabel(config.label),
                })}
        </Text>
        {isEndless && endlessBest > 0 && (
          <Text style={styles.highScore}>{t('flagMode.highScore', { score: endlessBest })}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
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
  levelNumber: {
    color: colors.textOnSurface,
    fontSize: 20,
    fontWeight: '900',
  },
  levelTier: {
    color: colors.textMutedOnSurface,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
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
