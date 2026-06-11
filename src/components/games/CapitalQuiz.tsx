import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { Question } from '@/types/country';
import { useGameStore } from '@/store/gameStore';
import { QuestionHeader } from '@/components/quiz/QuestionHeader';
import { OptionGrid } from '@/components/quiz/OptionGrid';
import { FeedbackOverlay } from '@/components/quiz/FeedbackOverlay';
import { colors, spacing } from '@/constants/theme';

interface CapitalQuizProps {
  question: Question;
}

export function CapitalQuiz({ question }: CapitalQuizProps) {
  const submitAnswer = useGameStore((s) => s.submitAnswer);
  const score = useGameStore((s) => s.score);
  const streak = useGameStore((s) => s.streak);
  const currentRound = useGameStore((s) => s.currentRound);

  const [selected, setSelected] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const handleSelect = useCallback(
    async (index: number) => {
      if (selected !== null) return;
      setSelected(index);
      const correct = index === question.correctIndex;
      await Haptics.impactAsync(
        correct ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Heavy,
      );
      setShowFeedback(true);
      setTimeout(() => {
        submitAnswer(index);
        setSelected(null);
        setShowFeedback(false);
      }, 1200);
    },
    [question.correctIndex, selected, submitAnswer],
  );

  return (
    <View style={styles.container}>
      <QuestionHeader
        prompt={question.prompt}
        currentRound={currentRound}
        score={score}
        streak={streak}
      />
      <OptionGrid
        keys={question.options.map((c) => c.iso2)}
        onSelect={handleSelect}
        disabled={selected !== null}
        selectedIndex={selected}
        showResult={selected !== null}
        correctIndex={question.correctIndex}
      >
        {question.options.map((country) => (
          <Text key={country.iso2} style={styles.capital} numberOfLines={2}>
            {country.capital}
          </Text>
        ))}
      </OptionGrid>
      <FeedbackOverlay
        visible={showFeedback}
        correct={selected === question.correctIndex}
        message={
          selected === question.correctIndex
            ? 'Correct!'
            : `It was ${question.target.capital}`
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.lg,
  },
  capital: {
    color: colors.textOnSurface,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
  },
});
