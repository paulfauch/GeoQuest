import { lazy, Suspense, useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FlagQuiz } from '@/components/games/FlagQuiz';
import { CapitalQuiz } from '@/components/games/CapitalQuiz';
import { OutlineQuiz } from '@/components/games/OutlineQuiz';
import { MonumentQuiz } from '@/components/games/MonumentQuiz';
import { GameTopBar } from '@/components/ui/GameTopBar';
import { ScreenBackground } from '@/components/ui/ScreenBackground';
import { useGameStore } from '@/store/gameStore';
import { colors, spacing } from '@/constants/theme';
import type { GameMode } from '@/types/country';

const MapPinQuiz = lazy(() =>
  import('@/components/games/MapPinQuiz').then((m) => ({ default: m.MapPinQuiz })),
);

const VALID_MODES: GameMode[] = ['flag', 'capital', 'outline', 'map', 'monument'];

export default function GameScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode: string }>();
  const gameMode = VALID_MODES.includes(mode as GameMode) ? (mode as GameMode) : null;

  const questions = useGameStore((s) => s.questions);
  const currentRound = useGameStore((s) => s.currentRound);
  const isFinished = useGameStore((s) => s.isFinished);
  const score = useGameStore((s) => s.score);
  const lastStartOptions = useGameStore((s) => s.lastStartOptions);
  const startGame = useGameStore((s) => s.startGame);
  const reset = useGameStore((s) => s.reset);

  useEffect(() => {
    if (!gameMode) {
      router.replace('/');
      return;
    }
    if (questions.length === 0) {
      startGame(gameMode, lastStartOptions ?? undefined);
    }
  }, [gameMode, questions.length, router, startGame, lastStartOptions]);

  useEffect(() => {
    if (isFinished) {
      router.replace('/results');
    }
  }, [isFinished, router]);

  const handleBack = () => {
    reset();
    router.replace('/');
  };

  if (!gameMode || questions.length === 0) {
    return (
      <ScreenBackground>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.white} />
        </View>
      </ScreenBackground>
    );
  }

  const question = questions[currentRound];
  if (!question) {
    return (
      <ScreenBackground>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.white} />
        </View>
      </ScreenBackground>
    );
  }

  const quiz = (() => {
    switch (gameMode) {
      case 'flag':
        return <FlagQuiz key={`${currentRound}-${question.target.iso2}`} question={question} />;
      case 'capital':
        return <CapitalQuiz key={`${currentRound}-${question.target.iso2}`} question={question} />;
      case 'outline':
        return <OutlineQuiz question={question} />;
      case 'map':
        return (
          <Suspense
            fallback={
              <View style={styles.loading}>
                <ActivityIndicator size="large" color={colors.white} />
              </View>
            }
          >
            <MapPinQuiz question={question} />
          </Suspense>
        );
      case 'monument':
        return (
          <MonumentQuiz
            key={`${currentRound}-${question.monument?.id ?? question.target.iso2}`}
            question={question}
          />
        );
      default:
        return null;
    }
  })();

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.game} edges={['top', 'bottom']}>
        <GameTopBar mode={gameMode} score={score} onBack={handleBack} />
        <View style={styles.quizFrame}>{quiz}</View>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  game: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    overflow: 'hidden',
  },
  quizFrame: {
    flex: 1,
    overflow: 'hidden',
  },
});
