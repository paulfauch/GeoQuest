import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import { calculateAccuracy } from '@/engine/scoring';
import { getFlagLevelConfig } from '@/engine/flagLevelConfig';
import { ScreenBackground } from '@/components/ui/ScreenBackground';
import { GameButton } from '@/components/ui/GameButton';
import { colors, gameCopy, radius, shadows, spacing } from '@/constants/theme';
import { ENDLESS_MAX_FAILS } from '@/types/flagMode';

export default function ResultsScreen() {
  const router = useRouter();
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
  const updateEndlessBest = useProgressStore((s) => s.updateEndlessBest);
  const getFlagLevel = useProgressStore((s) => s.getFlagLevel);
  const getEndlessBest = useProgressStore((s) => s.getEndlessBest);

  const answers = useGameStore((s) => s.answers);
  const regionLevel = getFlagLevel(region);
  const regionEndlessBest = getEndlessBest(region);

  const isFlagLevelMode = mode === 'flag' && !isEndless && level != null && passAccuracy != null;
  const totalAnswered = answers.length;
  const accuracy = isEndless
    ? calculateAccuracy(correctCount, totalAnswered)
    : calculateAccuracy(correctCount, totalRounds);

  const [sessionResult] = useState(() => {
    if (isFlagLevelMode) {
      return completeFlagLevel(region, accuracy, passAccuracy!, level!);
    }
    if (mode === 'flag' && isEndless) {
      const isNewBest = updateEndlessBest(region, score);
      return { passed: false, leveledUp: false, isNewBest };
    }
    return null;
  });

  const leveledUp = sessionResult?.leveledUp ?? false;
  const isNewEndlessBest = (sessionResult as { isNewBest?: boolean } | null)?.isNewBest ?? false;
  const nextConfig = isFlagLevelMode ? getFlagLevelConfig(regionLevel) : null;

  const handlePlayAgain = () => {
    if (mode) {
      if (mode === 'flag') {
        startGame('flag', {
          flagLevel: lastStartOptions?.flagLevel ?? level ?? regionLevel,
          flagPlayMode: lastStartOptions?.flagPlayMode ?? (isEndless ? 'endless' : 'level'),
        });
      } else {
        startGame(mode);
      }
      router.replace(`/game/${mode}`);
    }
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
      : isFlagLevelMode && !sessionResult?.passed
        ? '💪'
        : accuracy >= 80
          ? '🏆'
          : accuracy >= 50
            ? '🌍'
            : '📚';

  const title = leveledUp
    ? 'Level Up!'
    : isEndless
      ? 'Run Over!'
      : isFlagLevelMode
        ? `${region} · Level ${level} Done!`
        : 'Great Run!';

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
                  ? `New high score for ${region}! ${score} pts before ${ENDLESS_MAX_FAILS} misses.`
                  : `${ENDLESS_MAX_FAILS} misses — run over. Score: ${score} pts · ${region} best: ${Math.max(regionEndlessBest, score)} pts.`}
              </Text>
            )}

            {isFlagLevelMode && (
              <Text style={styles.levelMessage}>
                {leveledUp
                  ? `You unlocked Level ${regionLevel} for ${region}!`
                  : `Need ${passAccuracy}% to advance ${region}. You got ${accuracy}%. Try again!`}
              </Text>
            )}
          </View>

          <View style={styles.stats}>
            {mode === 'flag' && (
              <StatBox icon="🗺️" label="Region" value={region} />
            )}
            {mode === 'flag' && level != null && !isEndless && (
              <StatBox icon="🎮" label="Level" value={`${level}`} />
            )}
            <StatBox icon="⭐" label="Score" value={`${score}`} highlight />
            {isEndless && (
              <StatBox icon="🏆" label="High Score" value={`${Math.max(regionEndlessBest, score)}`} />
            )}
            <StatBox icon="🎯" label="Accuracy" value={`${accuracy}%`} />
            {isEndless ? (
              <StatBox icon="💔" label="Misses" value={`${failCount}/${ENDLESS_MAX_FAILS}`} />
            ) : (
              <StatBox icon="✅" label="Correct" value={`${correctCount}/${totalRounds}`} />
            )}
            <StatBox icon="🔥" label="Best Streak" value={`${bestStreak}`} />
          </View>

          {nextConfig && leveledUp && (
            <View style={styles.nextLevel}>
              <Text style={styles.nextLevelTitle}>
                🔓 Up next: {region} Level {regionLevel}
              </Text>
              <Text style={styles.nextLevelDetail}>
                {nextConfig.totalRounds} questions · {nextConfig.label} · {nextConfig.passAccuracy}% to pass
                {nextConfig.reversePrompt ? ' · Flag → country mode' : ''}
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <GameButton
              label={
                leveledUp
                  ? `Play ${region} Level ${regionLevel}`
                  : isEndless
                    ? `♾️ ${region} Endless Again`
                    : gameCopy.playAgain
              }
              variant="success"
              onPress={handlePlayAgain}
            />
            <GameButton label={gameCopy.changeMode} variant="secondary" onPress={handleChangeMode} />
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
  safe: {
    flex: 1,
  },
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
  emoji: {
    fontSize: 64,
  },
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
    borderColor: colors.gold,
    backgroundColor: '#FFFBEB',
  },
  statIcon: {
    fontSize: 22,
  },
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
