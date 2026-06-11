import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { Question } from '@/types/country';
import { useGameStore } from '@/store/gameStore';
import { QuestionHeader } from '@/components/quiz/QuestionHeader';
import { OptionGrid } from '@/components/quiz/OptionGrid';
import { FeedbackOverlay } from '@/components/quiz/FeedbackOverlay';
import { FlagImage } from '@/components/quiz/FlagImage';
import { FLAG_TIME_LIMIT_SEC, calculateSpeedBonus } from '@/engine/scoring';
import { ENDLESS_MAX_FAILS } from '@/types/flagMode';
import { colors, radius, spacing } from '@/constants/theme';

interface FlagQuizProps {
  question: Question;
}

export function FlagQuiz({ question }: FlagQuizProps) {
  const submitAnswer = useGameStore((s) => s.submitAnswer);
  const score = useGameStore((s) => s.score);
  const streak = useGameStore((s) => s.streak);
  const currentRound = useGameStore((s) => s.currentRound);
  const totalRounds = useGameStore((s) => s.totalRounds);
  const level = useGameStore((s) => s.level);
  const isEndless = useGameStore((s) => s.isEndless);
  const region = useGameStore((s) => s.region);
  const failCount = useGameStore((s) => s.failCount);

  const [selected, setSelected] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [locked, setLocked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(FLAG_TIME_LIMIT_SEC);
  const [lastSpeedBonus, setLastSpeedBonus] = useState(0);

  const answeredRef = useRef(false);
  const timeLeftRef = useRef(FLAG_TIME_LIMIT_SEC);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isReverse = question.reversePrompt === true;
  const questionKey = `${currentRound}-${question.target.iso2}`;

  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    answeredRef.current = false;
    timeLeftRef.current = FLAG_TIME_LIMIT_SEC;
    setSelected(null);
    setShowFeedback(false);
    setTimedOut(false);
    setLocked(false);
    setTimeLeft(FLAG_TIME_LIMIT_SEC);
    setLastSpeedBonus(0);

    intervalRef.current = setInterval(() => {
      timeLeftRef.current = Math.max(0, timeLeftRef.current - 1);
      setTimeLeft(timeLeftRef.current);

      if (timeLeftRef.current === 0 && !answeredRef.current) {
        answeredRef.current = true;
        stopTimer();
        setLocked(true);
        setTimedOut(true);
        setShowFeedback(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setTimeout(() => {
          submitAnswer(-1, 0);
          setShowFeedback(false);
          setTimedOut(false);
        }, 1200);
      }
    }, 1000);

    return stopTimer;
  }, [questionKey, submitAnswer, stopTimer]);

  const finishAnswer = useCallback(
    async (index: number, timeRemaining: number) => {
      if (answeredRef.current) return;
      answeredRef.current = true;
      stopTimer();
      setLocked(true);

      const correct = index === question.correctIndex;
      const speedBonus = correct ? calculateSpeedBonus(timeRemaining) : 0;
      setLastSpeedBonus(speedBonus);
      setSelected(index);
      setTimedOut(false);

      await Haptics.impactAsync(
        correct ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Heavy,
      );
      setShowFeedback(true);
      setTimeout(() => {
        submitAnswer(index, timeRemaining);
        setSelected(null);
        setShowFeedback(false);
        setLastSpeedBonus(0);
      }, 1200);
    },
    [question.correctIndex, stopTimer, submitAnswer],
  );

  const handleSelect = useCallback(
    (index: number) => {
      if (locked || selected !== null) return;
      finishAnswer(index, timeLeftRef.current);
    },
    [finishAnswer, locked, selected],
  );

  const isCorrect = selected === question.correctIndex;
  const nextFailCount = isEndless && (!isCorrect || timedOut) ? failCount + 1 : failCount;
  const willGameOver = isEndless && nextFailCount >= ENDLESS_MAX_FAILS;
  const feedbackMessage = timedOut
    ? willGameOver
      ? `Time's up! Game over · ${ENDLESS_MAX_FAILS} misses`
      : `Time's up! It was ${question.target.name} · 0 pts`
    : isCorrect
      ? lastSpeedBonus > 0
        ? `Correct! +${lastSpeedBonus} speed bonus`
        : 'Correct!'
      : willGameOver
        ? `Game over! It was ${question.target.name}`
        : `It was ${question.target.name} · 0 pts`;

  return (
    <View style={styles.container}>
      <QuestionHeader
        prompt={question.prompt}
        currentRound={currentRound}
        score={score}
        streak={streak}
        totalRounds={totalRounds}
        level={level}
        region={region}
        isEndless={isEndless}
        failCount={failCount}
        maxFails={ENDLESS_MAX_FAILS}
        timeLeft={timeLeft}
        timeLimit={FLAG_TIME_LIMIT_SEC}
      />

      {isReverse && (
        <View style={styles.flagHero}>
          <FlagImage uri={question.target.flagUrl} iso2={question.target.iso2} height={120} />
        </View>
      )}

      <OptionGrid
        keys={question.options.map((c) => c.iso2)}
        onSelect={handleSelect}
        disabled={locked || selected !== null || timedOut}
        selectedIndex={selected}
        showResult={selected !== null}
        correctIndex={question.correctIndex}
      >
        {question.options.map((country) =>
          isReverse ? (
            <Text key={country.iso2} style={styles.countryName}>
              {country.name}
            </Text>
          ) : (
            <FlagImage key={country.iso2} uri={country.flagUrl} iso2={country.iso2} />
          ),
        )}
      </OptionGrid>

      <FeedbackOverlay
        visible={showFeedback}
        correct={!timedOut && isCorrect}
        message={feedbackMessage}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.lg,
  },
  flagHero: {
    alignItems: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
  },
  countryName: {
    color: colors.textOnSurface,
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: spacing.xs,
  },
});
