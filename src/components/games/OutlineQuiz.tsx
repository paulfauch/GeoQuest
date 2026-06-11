import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import type { Question } from '@/types/country';
import { useGameStore } from '@/store/gameStore';
import { QuestionHeader } from '@/components/quiz/QuestionHeader';
import { OptionGrid } from '@/components/quiz/OptionGrid';
import { FeedbackOverlay } from '@/components/quiz/FeedbackOverlay';
import { colors, spacing } from '@/constants/theme';

interface OutlineQuizProps {
  question: Question;
}

const ROTATIONS = [0, 90, 180, 270];

export function OutlineQuiz({ question }: OutlineQuizProps) {
  const submitAnswer = useGameStore((s) => s.submitAnswer);
  const score = useGameStore((s) => s.score);
  const streak = useGameStore((s) => s.streak);
  const currentRound = useGameStore((s) => s.currentRound);

  const [selected, setSelected] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const rotation = useMemo(
    () => ROTATIONS[Math.floor(Math.random() * ROTATIONS.length)],
    [question.target.iso2, currentRound],
  );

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
      <View style={styles.outlineContainer}>
        <Image
          source={{ uri: question.target.outlineUrl }}
          style={[styles.outline, { transform: [{ rotate: `${rotation}deg` }] }]}
          contentFit="contain"
          cachePolicy="disk"
        />
      </View>
      <OptionGrid
        keys={question.options.map((c) => c.iso2)}
        onSelect={handleSelect}
        disabled={selected !== null}
        selectedIndex={selected}
        showResult={selected !== null}
        correctIndex={question.correctIndex}
      >
        {question.options.map((country) => (
          <Text key={country.iso2} style={styles.countryName} numberOfLines={2}>
            {country.name}
          </Text>
        ))}
      </OptionGrid>
      <FeedbackOverlay
        visible={showFeedback}
        correct={selected === question.correctIndex}
        message={
          selected === question.correctIndex
            ? 'Correct!'
            : `It was ${question.target.name}`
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
  outlineContainer: {
    height: 160,
    backgroundColor: colors.surface,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
  },
  outline: {
    width: '100%',
    height: '100%',
  },
  countryName: {
    color: colors.textOnSurface,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: spacing.xs,
  },
});
