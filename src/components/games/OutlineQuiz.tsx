import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { OutlineImage } from '@/components/quiz/OutlineImage';
import type { Question } from '@/types/country';
import { useGameStore } from '@/store/gameStore';
import { QuestionHeader } from '@/components/quiz/QuestionHeader';
import { OptionGrid } from '@/components/quiz/OptionGrid';
import { FeedbackOverlay } from '@/components/quiz/FeedbackOverlay';
import { ENDLESS_MAX_FAILS } from '@/types/flagMode';
import { colors, spacing } from '@/constants/theme';
import { getQuestionPrompt, useLocalizedCountry, useTranslation } from '@/i18n';

interface OutlineQuizProps {
  question: Question;
}

export function OutlineQuiz({ question }: OutlineQuizProps) {
  const { t, locale } = useTranslation();
  const { countryName } = useLocalizedCountry();
  const submitAnswer = useGameStore((s) => s.submitAnswer);
  const streak = useGameStore((s) => s.streak);
  const currentRound = useGameStore((s) => s.currentRound);
  const totalRounds = useGameStore((s) => s.totalRounds);
  const level = useGameStore((s) => s.level);
  const isEndless = useGameStore((s) => s.isEndless);
  const region = useGameStore((s) => s.region);
  const failCount = useGameStore((s) => s.failCount);

  const [selected, setSelected] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const rotation = question.outlineRotation ?? 0;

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

  const targetName = countryName(question.target);
  const prompt = getQuestionPrompt(question, 'outline', locale);

  return (
    <View style={styles.container}>
      <QuestionHeader
        prompt={prompt}
        currentRound={currentRound}
        streak={streak}
        totalRounds={totalRounds}
        level={level}
        region={region}
        isEndless={isEndless}
        failCount={failCount}
        maxFails={ENDLESS_MAX_FAILS}
      />
      <View style={styles.outlineContainer}>
        <OutlineImage iso2={question.target.iso2} rotation={rotation} />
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
            {countryName(country)}
          </Text>
        ))}
      </OptionGrid>
      <FeedbackOverlay
        visible={showFeedback}
        correct={selected === question.correctIndex}
        message={
          selected === question.correctIndex
            ? t('feedback.correct')
            : t('feedback.wrongAnswer', { answer: targetName })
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
  countryName: {
    color: colors.textOnSurface,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: spacing.xs,
  },
});
