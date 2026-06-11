import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getEndlessFlagConfig, getFlagLevelConfig } from '@/engine/flagLevelConfig';
import { colors, radius, spacing } from '@/constants/theme';
import type { QuizPlayMode } from '@/types/flagMode';
import { ENDLESS_MAX_FAILS } from '@/types/flagMode';
import type { RegionFilter } from '@/types/country';
import { useTranslation, useRegionName, useTierLabel } from '@/i18n';
import { totalFlagLevelsPerRegion } from '@/types/regionProgress';

interface FlagModePickerProps {
  region: RegionFilter;
  maxUnlockedLevel: number;
  selectedLevel: number;
  playMode: QuizPlayMode;
  endlessBest: number;
  showTimerHint?: boolean;
  onSelectLevel: (level: number) => void;
  onSelectPlayMode: (mode: QuizPlayMode) => void;
}

function SegmentedControl({
  playMode,
  onSelect,
}: {
  playMode: QuizPlayMode;
  onSelect: (mode: QuizPlayMode) => void;
}) {
  const { t } = useTranslation();

  return (
    <View style={styles.segmented}>
      {(['level', 'endless'] as const).map((mode) => {
        const active = playMode === mode;
        const label = mode === 'level' ? t('flagMode.levels') : t('flagMode.endless');
        return (
          <Pressable
            key={mode}
            onPress={() => onSelect(mode)}
            style={[styles.segment, active && styles.segmentActive]}
          >
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function LevelStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

export function FlagModePicker({
  region,
  maxUnlockedLevel,
  selectedLevel,
  playMode,
  endlessBest,
  showTimerHint = true,
  onSelectLevel,
  onSelectPlayMode,
}: FlagModePickerProps) {
  const { t } = useTranslation();
  const regionName = useRegionName();
  const tierLabel = useTierLabel();
  const totalLevels = totalFlagLevelsPerRegion();
  const allLevels = Array.from({ length: totalLevels }, (_, i) => i + 1);
  const config = getFlagLevelConfig(selectedLevel);
  const endlessConfig = getEndlessFlagConfig(0);
  const isEndless = playMode === 'endless';
  const localizedRegion = regionName(region);

  return (
    <View style={styles.container}>
      <SegmentedControl playMode={playMode} onSelect={onSelectPlayMode} />

      {!isEndless && (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.levelScroll}
          >
            {allLevels.map((lv) => {
              const active = lv === selectedLevel;
              const locked = lv > maxUnlockedLevel;
              return (
                <Pressable
                  key={lv}
                  disabled={locked}
                  onPress={() => onSelectLevel(lv)}
                  style={[
                    styles.levelPill,
                    active && styles.levelPillActive,
                    locked && styles.levelPillLocked,
                  ]}
                >
                  {locked ? (
                    <Text style={styles.lockIcon}>🔒</Text>
                  ) : (
                    <Text style={[styles.levelPillNum, active && styles.levelPillNumActive]}>
                      {lv}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.levelCard}>
            <Text style={styles.levelCardTitle}>
              {t('flagMode.levelCardTitle', {
                level: selectedLevel,
                tier: tierLabel(config.label),
              })}
            </Text>
            <View style={styles.statsGrid}>
              <LevelStat
                label={t('flagMode.statQuestionsLabel')}
                value={t('flagMode.statQuestions', { count: config.totalRounds })}
              />
              <LevelStat
                label={t('flagMode.statChoicesLabel')}
                value={t('flagMode.statChoices', { count: config.optionCount })}
              />
              {showTimerHint && (
                <LevelStat
                  label={t('flagMode.statTimeLabel')}
                  value={t('flagMode.statTime', { sec: config.timeLimitSec })}
                />
              )}
              <LevelStat
                label={t('flagMode.statPassLabel')}
                value={t('flagMode.statPass', { percent: config.passAccuracy })}
              />
            </View>
          </View>
        </>
      )}

      {isEndless && (
        <View style={styles.levelCard}>
          <Text style={styles.levelCardTitle}>
            {t('flagMode.endlessTitle', { region: localizedRegion })}
          </Text>
          <Text style={styles.endlessDesc}>
            {showTimerHint
              ? t('flagMode.endlessDescTimed', {
                  maxFails: ENDLESS_MAX_FAILS,
                  time: endlessConfig.timeLimitSec,
                })
              : t('flagMode.endlessDesc', { maxFails: ENDLESS_MAX_FAILS })}
          </Text>
          {endlessBest > 0 && (
            <Text style={styles.highScore}>
              {t('flagMode.highScore', { score: endlessBest })}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.panelItem,
    borderRadius: radius.full,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.panelItemBorder,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: colors.accentBlue,
  },
  segmentText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: colors.white,
    fontWeight: '800',
  },
  levelScroll: {
    gap: spacing.xs,
    paddingVertical: 2,
  },
  levelPill: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.panelItem,
    borderWidth: 1.5,
    borderColor: colors.panelItemBorder,
  },
  levelPillActive: {
    backgroundColor: colors.panelItemActive,
    borderColor: colors.accentBlue,
  },
  levelPillLocked: {
    opacity: 0.45,
  },
  levelPillNum: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '800',
  },
  levelPillNumActive: {
    color: colors.text,
  },
  lockIcon: {
    fontSize: 14,
  },
  levelCard: {
    backgroundColor: colors.panelItem,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.panelItemBorder,
    gap: spacing.sm,
  },
  levelCardTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  statsGrid: {
    gap: spacing.xs + 2,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  statValue: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },
  endlessDesc: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 19,
  },
  highScore: {
    color: colors.primaryLight,
    fontSize: 13,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
});
