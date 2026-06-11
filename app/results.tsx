import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import { useProfileStatsStore } from '@/store/profileStatsStore';
import { calculateAccuracy } from '@/engine/scoring';
import { getFlagLevelConfig } from '@/engine/flagLevelConfig';
import { LEVELED_MODES } from '@/store/gameStore';
import { ScreenBackground } from '@/components/ui/ScreenBackground';
import { GameButton } from '@/components/ui/GameButton';
import { colors, radius, shadows, spacing } from '@/constants/theme';
import { ENDLESS_MAX_FAILS } from '@/types/flagMode';
import { useTranslation, useRegionName, useTierLabel } from '@/i18n';
import type { GameMode, RegionFilter } from '@/types/country';

type LeveledMode = (typeof LEVELED_MODES)[number];

function getRegionLevel(mode: LeveledMode, region: RegionFilter): number {
  const progress = useProgressStore.getState();
  switch (mode) {
    case 'flag':
      return progress.getFlagLevel(region);
    case 'capital':
      return progress.getCapitalLevel(region);
    case 'outline':
      return progress.getOutlineLevel(region);
    case 'map':
      return progress.getMapLevel(region);
  }
}

function getRegionEndlessBest(mode: LeveledMode, region: RegionFilter): number {
  const progress = useProgressStore.getState();
  switch (mode) {
    case 'flag':
      return progress.getEndlessBest(region);
    case 'capital':
      return progress.getCapitalEndlessBest(region);
    case 'outline':
      return progress.getOutlineEndlessBest(region);
    case 'map':
      return progress.getMapEndlessBest(region);
  }
}

export default function ResultsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const regionName = useRegionName();
  const tierLabel = useTierLabel();
  const mode = useGameStore((s) => s.mode);
  const region = useGameStore((s) => s.region);
  const score = useGameStore((s) => s.score);
  const correctCount = useGameStore((s) => s.correctCount);
  const bestStreak = useGameStore((s) => s.bestStreak);
  const totalRounds = useGameStore((s) => s.totalRounds);
  const level = useGameStore((s) => s.level);
  const passAccuracy = useGameStore((s) => s.passAccuracy);
  const isEndless = useGameStore((s) => s.isEndless);
  const failCount = useGameStore((s) => s.failCount);
  const lastStartOptions = useGameStore((s) => s.lastStartOptions);
  const startGame = useGameStore((s) => s.startGame);
  const reset = useGameStore((s) => s.reset);
  const completeFlagLevel = useProgressStore((s) => s.completeFlagLevel);
  const completeCapitalLevel = useProgressStore((s) => s.completeCapitalLevel);
  const completeOutlineLevel = useProgressStore((s) => s.completeOutlineLevel);
  const completeMapLevel = useProgressStore((s) => s.completeMapLevel);
  const updateEndlessBest = useProgressStore((s) => s.updateEndlessBest);
  const updateCapitalEndlessBest = useProgressStore((s) => s.updateCapitalEndlessBest);
  const updateOutlineEndlessBest = useProgressStore((s) => s.updateOutlineEndlessBest);
  const updateMapEndlessBest = useProgressStore((s) => s.updateMapEndlessBest);
  const recordSession = useProfileStatsStore((s) => s.recordSession);
  const answers = useGameStore((s) => s.answers);

  const localizedRegion = regionName(region);
  const leveledMode = mode != null && LEVELED_MODES.includes(mode as LeveledMode) ? (mode as LeveledMode) : null;
  const isLevelMode = leveledMode != null && !isEndless && level != null && passAccuracy != null;
  const regionLevel = leveledMode ? getRegionLevel(leveledMode, region) : 1;
  const regionEndlessBest = leveledMode ? getRegionEndlessBest(leveledMode, region) : 0;

  const totalAnswered = answers.length;
  const accuracy = isEndless
    ? calculateAccuracy(correctCount, totalAnswered)
    : calculateAccuracy(correctCount, totalRounds);

  const [sessionResult] = useState(() => {
    recordSession({
      correctCount,
      totalAnswered: isEndless ? totalAnswered : totalRounds,
      bestStreak,
    });

    if (mode === 'flag' && isLevelMode) {
      return completeFlagLevel(region, accuracy, passAccuracy!, level!);
    }
    if (mode === 'capital' && isLevelMode) {
      return completeCapitalLevel(region, accuracy, passAccuracy!, level!);
    }
    if (mode === 'outline' && isLevelMode) {
      return completeOutlineLevel(region, accuracy, passAccuracy!, level!);
    }
    if (mode === 'map' && isLevelMode) {
      return completeMapLevel(region, accuracy, passAccuracy!, level!);
    }
    if (mode === 'flag' && isEndless) {
      return { passed: false, leveledUp: false, isNewBest: updateEndlessBest(region, score) };
    }
    if (mode === 'capital' && isEndless) {
      return { passed: false, leveledUp: false, isNewBest: updateCapitalEndlessBest(region, score) };
    }
    if (mode === 'outline' && isEndless) {
      return { passed: false, leveledUp: false, isNewBest: updateOutlineEndlessBest(region, score) };
    }
    if (mode === 'map' && isEndless) {
      return { passed: false, leveledUp: false, isNewBest: updateMapEndlessBest(region, score) };
    }
    return null;
  });

  const leveledUp = sessionResult?.leveledUp ?? false;
  const isNewEndlessBest = (sessionResult as { isNewBest?: boolean } | null)?.isNewBest ?? false;
  const nextConfig = isLevelMode ? getFlagLevelConfig(regionLevel) : null;

  const handlePlayAgain = () => {
    if (!mode) return;

    switch (mode) {
      case 'flag':
        startGame('flag', {
          flagLevel: lastStartOptions?.flagLevel ?? level ?? regionLevel,
          flagPlayMode: lastStartOptions?.flagPlayMode ?? (isEndless ? 'endless' : 'level'),
        });
        break;
      case 'capital':
        startGame('capital', {
          capitalLevel: lastStartOptions?.capitalLevel ?? level ?? regionLevel,
          capitalPlayMode: lastStartOptions?.capitalPlayMode ?? (isEndless ? 'endless' : 'level'),
        });
        break;
      case 'outline':
        startGame('outline', {
          outlineLevel: lastStartOptions?.outlineLevel ?? level ?? regionLevel,
          outlinePlayMode: lastStartOptions?.outlinePlayMode ?? (isEndless ? 'endless' : 'level'),
        });
        break;
      case 'map':
        startGame('map', {
          mapLevel: lastStartOptions?.mapLevel ?? level ?? regionLevel,
          mapPlayMode: lastStartOptions?.mapPlayMode ?? (isEndless ? 'endless' : 'level'),
        });
        break;
    }
    router.replace(`/game/${mode}`);
  };

  const handleChangeMode = () => {
    reset();
    router.replace('/');
  };

  const emoji = leveledUp
    ? '🎉'
    : isEndless
      ? isNewEndlessBest
        ? '🏆'
        : '♾️'
      : isLevelMode && !sessionResult?.passed
        ? '💪'
        : accuracy >= 80
          ? '🏆'
          : accuracy >= 50
            ? '🌍'
            : '📚';

  const title = leveledUp
    ? t('results.levelUp')
    : isEndless
      ? t('results.runOver')
      : isLevelMode
        ? t('results.levelDone', { region: localizedRegion, level: level! })
        : t('results.greatRun');

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <View style={[styles.heroCard, shadows.card]}>
            <Text style={styles.emoji}>{emoji}</Text>
            <Text style={styles.title}>{title}</Text>

            {isEndless && (
              <Text style={styles.levelMessage}>
                {isNewEndlessBest
                  ? t('results.newEndlessBest', {
                      region: localizedRegion,
                      score,
                      maxFails: ENDLESS_MAX_FAILS,
                    })
                  : t('results.endlessOver', {
                      maxFails: ENDLESS_MAX_FAILS,
                      score,
                      region: localizedRegion,
                      best: Math.max(regionEndlessBest, score),
                    })}
              </Text>
            )}

            {isLevelMode && (
              <Text style={styles.levelMessage}>
                {leveledUp
                  ? t('results.unlockedLevel', { level: regionLevel, region: localizedRegion })
                  : t('results.needAccuracy', {
                      required: passAccuracy!,
                      region: localizedRegion,
                      accuracy,
                    })}
              </Text>
            )}
          </View>

          <View style={styles.stats}>
            {leveledMode && (
              <StatBox icon="🗺️" label={t('common.region')} value={localizedRegion} />
            )}
            {isLevelMode && (
              <StatBox icon="🎮" label={t('common.level')} value={`${level}`} />
            )}
            <StatBox icon="⭐" label={t('common.score')} value={`${score}`} highlight />
            {isEndless && (
              <StatBox
                icon="🏆"
                label={t('common.highScore')}
                value={`${Math.max(regionEndlessBest, score)}`}
              />
            )}
            <StatBox icon="🎯" label={t('common.accuracy')} value={`${accuracy}%`} />
            {isEndless ? (
              <StatBox
                icon="💔"
                label={t('common.misses')}
                value={`${failCount}/${ENDLESS_MAX_FAILS}`}
              />
            ) : (
              <StatBox
                icon="✅"
                label={t('common.correct')}
                value={`${correctCount}/${totalRounds}`}
              />
            )}
            <StatBox icon="🔥" label={t('common.bestStreak')} value={`${bestStreak}`} />
          </View>

          {nextConfig && leveledUp && (
            <View style={styles.nextLevel}>
              <Text style={styles.nextLevelTitle}>
                {t('results.upNext', { region: localizedRegion, level: regionLevel })}
              </Text>
              <Text style={styles.nextLevelDetail}>
                {t('results.upNextDetail', {
                  rounds: nextConfig.totalRounds,
                  tier: tierLabel(nextConfig.label),
                  pass: nextConfig.passAccuracy,
                  reverse: mode === 'flag' && nextConfig.reversePrompt ? t('results.reverseMode') : '',
                })}
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <GameButton
              label={
                leveledUp
                  ? t('results.playLevel', { region: localizedRegion, level: regionLevel })
                  : isEndless
                    ? t('results.playEndlessAgain', { region: localizedRegion })
                    : t('results.playAgain')
              }
              variant="success"
              onPress={handlePlayAgain}
            />
            <GameButton
              label={t('results.backToMenu')}
              variant="secondary"
              onPress={handleChangeMode}
            />
          </View>
        </View>
      </SafeAreaView>
    </ScreenBackground>
  );
}

function StatBox({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: string;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.statBox, shadows.card, highlight && styles.statBoxHighlight]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    gap: spacing.sm,
  },
  emoji: { fontSize: 64 },
  title: {
    color: colors.textOnSurface,
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  levelMessage: {
    color: colors.textMutedOnSurface,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  statBox: {
    width: '30%',
    minWidth: 100,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    gap: 2,
  },
  statBoxHighlight: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceSoft,
  },
  statIcon: { fontSize: 22 },
  statValue: {
    color: colors.textOnSurface,
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  statLabel: {
    color: colors.textMutedOnSurface,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  nextLevel: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.primary,
    gap: spacing.xs,
  },
  nextLevelTitle: {
    color: colors.textOnSurface,
    fontSize: 15,
    fontWeight: '800',
  },
  nextLevelDetail: {
    color: colors.textMutedOnSurface,
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
