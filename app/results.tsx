import { useLayoutEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGameStore, type StartGameOptions } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import { useProfileStatsStore } from '@/store/profileStatsStore';
import { calculateAccuracy } from '@/engine/scoring';
import { getFlagLevelConfig } from '@/engine/flagLevelConfig';
import { LEVELED_MODES } from '@/store/gameStore';
import { ScreenBackground } from '@/components/ui/ScreenBackground';
import { GameButton } from '@/components/ui/GameButton';
import { colors, radius, shadows, spacing, stroke } from '@/constants/theme';
import { ENDLESS_MAX_FAILS, MAX_FLAG_LEVEL } from '@/types/flagMode';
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
    case 'monument':
      return progress.getMonumentLevel(region);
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
    case 'monument':
      return progress.getMonumentEndlessBest(region);
  }
}

function getNextPlayLevel(
  levelPassed: boolean,
  leveledUp: boolean,
  playedLevel: number,
  unlockedLevel: number,
): number | null {
  if (!levelPassed) return null;
  if (leveledUp) {
    return unlockedLevel <= MAX_FLAG_LEVEL ? unlockedLevel : null;
  }
  const candidate = playedLevel + 1;
  if (candidate <= MAX_FLAG_LEVEL && candidate <= unlockedLevel) return candidate;
  return null;
}

function buildLevelStartOptions(
  mode: LeveledMode,
  playLevel: number,
  lastStartOptions: StartGameOptions | null,
): StartGameOptions {
  switch (mode) {
    case 'flag':
      return {
        flagLevel: playLevel,
        flagPlayMode: lastStartOptions?.flagPlayMode ?? 'level',
      };
    case 'capital':
      return {
        capitalLevel: playLevel,
        capitalPlayMode: lastStartOptions?.capitalPlayMode ?? 'level',
      };
    case 'outline':
      return {
        outlineLevel: playLevel,
        outlinePlayMode: lastStartOptions?.outlinePlayMode ?? 'level',
      };
    case 'map':
      return {
        mapLevel: playLevel,
        mapPlayMode: lastStartOptions?.mapPlayMode ?? 'level',
      };
    case 'monument':
      return {
        monumentLevel: playLevel,
        monumentPlayMode: lastStartOptions?.monumentPlayMode ?? 'level',
      };
  }
}

type SessionResult =
  | { passed: boolean; leveledUp: boolean; isNewBest?: boolean }
  | null;

const committedResultsCache = new Map<string, SessionResult>();

function commitSessionResult(
  key: string,
  recordSession: (session: {
    correctCount: number;
    totalAnswered: number;
    bestStreak: number;
  }) => void,
  params: {
    mode: GameMode | null;
    region: RegionFilter;
    level: number | null;
    passScore: number | null;
    isLevelMode: boolean;
    isEndless: boolean;
    accuracy: number;
    score: number;
    correctCount: number;
    totalAnswered: number;
    bestStreak: number;
    completeFlagLevel: (
      region: RegionFilter,
      score: number,
      passThreshold: number,
      playedLevel: number,
    ) => { passed: boolean; leveledUp: boolean };
    completeCapitalLevel: (
      region: RegionFilter,
      score: number,
      passThreshold: number,
      playedLevel: number,
    ) => { passed: boolean; leveledUp: boolean };
    completeOutlineLevel: (
      region: RegionFilter,
      score: number,
      passThreshold: number,
      playedLevel: number,
    ) => { passed: boolean; leveledUp: boolean };
    completeMapLevel: (
      region: RegionFilter,
      score: number,
      passThreshold: number,
      playedLevel: number,
    ) => { passed: boolean; leveledUp: boolean };
    completeMonumentLevel: (
      region: RegionFilter,
      score: number,
      passThreshold: number,
      playedLevel: number,
    ) => { passed: boolean; leveledUp: boolean };
    updateEndlessBest: (region: RegionFilter, score: number) => boolean;
    updateCapitalEndlessBest: (region: RegionFilter, score: number) => boolean;
    updateOutlineEndlessBest: (region: RegionFilter, score: number) => boolean;
    updateMapEndlessBest: (region: RegionFilter, score: number) => boolean;
    updateMonumentEndlessBest: (region: RegionFilter, score: number) => boolean;
  },
): SessionResult {
  const cached = committedResultsCache.get(key);
  if (cached !== undefined) return cached;

  recordSession({
    correctCount: params.correctCount,
    totalAnswered: params.totalAnswered,
    bestStreak: params.bestStreak,
  });

  let result: SessionResult = null;

  if (params.mode === 'flag' && params.isLevelMode && params.level != null && params.passScore != null) {
    result = params.completeFlagLevel(
      params.region,
      params.score,
      params.passScore,
      params.level,
    );
  } else if (
    params.mode === 'capital' &&
    params.isLevelMode &&
    params.level != null &&
    params.passScore != null
  ) {
    result = params.completeCapitalLevel(
      params.region,
      params.score,
      params.passScore,
      params.level,
    );
  } else if (
    params.mode === 'outline' &&
    params.isLevelMode &&
    params.level != null &&
    params.passScore != null
  ) {
    result = params.completeOutlineLevel(
      params.region,
      params.score,
      params.passScore,
      params.level,
    );
  } else if (
    params.mode === 'map' &&
    params.isLevelMode &&
    params.level != null &&
    params.passScore != null
  ) {
    result = params.completeMapLevel(
      params.region,
      params.score,
      params.passScore,
      params.level,
    );
  } else if (
    params.mode === 'monument' &&
    params.isLevelMode &&
    params.level != null &&
    params.passScore != null
  ) {
    result = params.completeMonumentLevel(
      params.region,
      params.score,
      params.passScore,
      params.level,
    );
  } else if (params.mode === 'flag' && params.isEndless) {
    result = {
      passed: false,
      leveledUp: false,
      isNewBest: params.updateEndlessBest(params.region, params.score),
    };
  } else if (params.mode === 'capital' && params.isEndless) {
    result = {
      passed: false,
      leveledUp: false,
      isNewBest: params.updateCapitalEndlessBest(params.region, params.score),
    };
  } else if (params.mode === 'outline' && params.isEndless) {
    result = {
      passed: false,
      leveledUp: false,
      isNewBest: params.updateOutlineEndlessBest(params.region, params.score),
    };
  } else if (params.mode === 'map' && params.isEndless) {
    result = {
      passed: false,
      leveledUp: false,
      isNewBest: params.updateMapEndlessBest(params.region, params.score),
    };
  } else if (params.mode === 'monument' && params.isEndless) {
    result = {
      passed: false,
      leveledUp: false,
      isNewBest: params.updateMonumentEndlessBest(params.region, params.score),
    };
  }

  committedResultsCache.set(key, result);
  return result;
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
  const passScore = useGameStore((s) => s.passScore);
  const isEndless = useGameStore((s) => s.isEndless);
  const failCount = useGameStore((s) => s.failCount);
  const lastStartOptions = useGameStore((s) => s.lastStartOptions);
  const startGame = useGameStore((s) => s.startGame);
  const reset = useGameStore((s) => s.reset);
  const completeFlagLevel = useProgressStore((s) => s.completeFlagLevel);
  const completeCapitalLevel = useProgressStore((s) => s.completeCapitalLevel);
  const completeOutlineLevel = useProgressStore((s) => s.completeOutlineLevel);
  const completeMapLevel = useProgressStore((s) => s.completeMapLevel);
  const completeMonumentLevel = useProgressStore((s) => s.completeMonumentLevel);
  const updateEndlessBest = useProgressStore((s) => s.updateEndlessBest);
  const updateCapitalEndlessBest = useProgressStore((s) => s.updateCapitalEndlessBest);
  const updateOutlineEndlessBest = useProgressStore((s) => s.updateOutlineEndlessBest);
  const updateMapEndlessBest = useProgressStore((s) => s.updateMapEndlessBest);
  const updateMonumentEndlessBest = useProgressStore((s) => s.updateMonumentEndlessBest);
  const recordSession = useProfileStatsStore((s) => s.recordSession);
  const answers = useGameStore((s) => s.answers);

  const localizedRegion = regionName(region);
  const leveledMode = mode != null && LEVELED_MODES.includes(mode as LeveledMode) ? (mode as LeveledMode) : null;
  const isLevelMode = leveledMode != null && !isEndless && level != null && passScore != null;
  const regionLevel = leveledMode ? getRegionLevel(leveledMode, region) : 1;
  const regionEndlessBest = leveledMode ? getRegionEndlessBest(leveledMode, region) : 0;

  const totalAnswered = answers.length;
  const accuracy = isEndless
    ? calculateAccuracy(correctCount, totalAnswered)
    : calculateAccuracy(correctCount, totalRounds);

  const sessionKey = `${mode}|${region}|${level}|${score}|${correctCount}|${totalRounds}|${isEndless}`;
  const [sessionResult, setSessionResult] = useState<SessionResult | undefined>(() =>
    committedResultsCache.has(sessionKey) ? committedResultsCache.get(sessionKey) : undefined,
  );

  useLayoutEffect(() => {
    const result = commitSessionResult(sessionKey, recordSession, {
      mode,
      region,
      level,
      passScore,
      isLevelMode,
      isEndless,
      accuracy,
      score,
      correctCount,
      totalAnswered: isEndless ? totalAnswered : totalRounds,
      bestStreak,
      completeFlagLevel,
      completeCapitalLevel,
      completeOutlineLevel,
      completeMapLevel,
      completeMonumentLevel,
      updateEndlessBest,
      updateCapitalEndlessBest,
      updateOutlineEndlessBest,
      updateMapEndlessBest,
      updateMonumentEndlessBest,
    });
    setSessionResult(result);
  }, [sessionKey]);

  if (sessionResult === undefined) {
    return (
      <ScreenBackground>
        <SafeAreaView style={styles.safe} />
      </ScreenBackground>
    );
  }

  const leveledUp = sessionResult?.leveledUp ?? false;
  const levelPassed = isLevelMode && (sessionResult?.passed ?? false);
  const levelFailed = isLevelMode && !(sessionResult?.passed ?? false);
  const isNewEndlessBest = sessionResult?.isNewBest ?? false;
  const nextPlayLevel =
    isLevelMode && level != null
      ? getNextPlayLevel(levelPassed, leveledUp, level, regionLevel)
      : null;
  const nextConfig = nextPlayLevel != null ? getFlagLevelConfig(nextPlayLevel) : null;

  const startLevel = (playLevel: number) => {
    if (!leveledMode) return;
    startGame(leveledMode, buildLevelStartOptions(leveledMode, playLevel, lastStartOptions));
    router.replace(`/game/${leveledMode}`);
  };

  const handlePlayNextLevel = () => {
    if (nextPlayLevel == null) return;
    startLevel(nextPlayLevel);
  };

  const handleRetrySameLevel = () => {
    if (!leveledMode || level == null) return;
    startLevel(level);
  };

  const handlePlayEndlessAgain = () => {
    if (!mode) return;
    switch (mode) {
      case 'flag':
        startGame('flag', {
          flagPlayMode: lastStartOptions?.flagPlayMode ?? 'endless',
        });
        break;
      case 'capital':
        startGame('capital', {
          capitalPlayMode: lastStartOptions?.capitalPlayMode ?? 'endless',
        });
        break;
      case 'outline':
        startGame('outline', {
          outlinePlayMode: lastStartOptions?.outlinePlayMode ?? 'endless',
        });
        break;
      case 'map':
        startGame('map', {
          mapPlayMode: lastStartOptions?.mapPlayMode ?? 'endless',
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
    : levelFailed
      ? '🔄'
    : isEndless
      ? isNewEndlessBest
        ? '🏆'
        : '♾️'
      : isLevelMode
        ? '💪'
        : accuracy >= 80
          ? '🏆'
          : accuracy >= 50
            ? '🌍'
            : '📚';

  const title = leveledUp
    ? t('results.levelUp')
    : levelFailed
      ? t('results.levelFailed', { region: localizedRegion, level: level! })
    : isEndless
      ? t('results.runOver')
      : isLevelMode
        ? t('results.levelDone', { region: localizedRegion, level: level! })
        : t('results.greatRun');

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <View style={[styles.heroCard, shadows.card, levelFailed && styles.heroCardFailed]}>
            <Text style={styles.emoji}>{emoji}</Text>
            <Text style={[styles.title, levelFailed && styles.titleFailed]}>{title}</Text>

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
              <Text style={[styles.levelMessage, levelFailed && styles.levelMessageFailed]}>
                {leveledUp
                  ? t('results.unlockedLevel', { level: regionLevel, region: localizedRegion })
                  : levelFailed
                    ? t('results.levelFailedMessage', {
                        required: passScore!,
                        score,
                      })
                    : t('results.needScore', {
                        required: passScore!,
                        score,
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

          {nextConfig && nextPlayLevel != null && (
            <View style={styles.nextLevel}>
              <Text style={styles.nextLevelTitle}>
                {t('results.upNext', { region: localizedRegion, level: nextPlayLevel })}
              </Text>
              <Text style={styles.nextLevelDetail}>
                {t('results.upNextDetail', {
                  rounds: nextConfig.totalRounds,
                  tier: tierLabel(nextConfig.label),
                  pass: nextConfig.passScore,
                  reverse: mode === 'flag' && nextConfig.reversePrompt ? t('results.reverseMode') : '',
                })}
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            {levelFailed && (
              <GameButton
                label={t('results.retryLevel', {
                  region: localizedRegion,
                  level: level!,
                })}
                variant="primary"
                onPress={handleRetrySameLevel}
              />
            )}
            {nextPlayLevel != null && (
              <GameButton
                label={t('results.playLevel', {
                  region: localizedRegion,
                  level: nextPlayLevel,
                })}
                variant="success"
                onPress={handlePlayNextLevel}
              />
            )}
            {isEndless && (
              <GameButton
                label={t('results.playEndlessAgain', { region: localizedRegion })}
                variant="success"
                onPress={handlePlayEndlessAgain}
              />
            )}
            <GameButton
              label={t('results.backToMenu')}
              variant={nextPlayLevel != null || isEndless || levelFailed ? 'secondary' : 'success'}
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
    borderWidth: stroke.medium,
    borderColor: colors.strokeDark,
    gap: spacing.sm,
    ...shadows.card,
  },
  heroCardFailed: {
    backgroundColor: colors.errorLight,
    borderColor: colors.error,
  },
  emoji: { fontSize: 64 },
  title: {
    color: colors.textOnSurface,
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
  },
  titleFailed: {
    color: colors.errorDark,
  },
  levelMessage: {
    color: colors.textMutedOnSurface,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  levelMessageFailed: {
    color: colors.errorDark,
    fontWeight: '600',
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
    borderWidth: stroke.medium,
    borderColor: colors.strokeDark,
    gap: 2,
  },
  statBoxHighlight: {
    borderColor: colors.primary,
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
    borderWidth: stroke.medium,
    borderColor: colors.success,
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
