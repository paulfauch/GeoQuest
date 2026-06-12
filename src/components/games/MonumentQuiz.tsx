import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { MonumentImage } from '@/components/quiz/MonumentImage';
import type { Question } from '@/types/country';
import { useGameStore } from '@/store/gameStore';
import { QuestionHeader } from '@/components/quiz/QuestionHeader';
import { OptionGrid } from '@/components/quiz/OptionGrid';
import { FeedbackOverlay } from '@/components/quiz/FeedbackOverlay';
import { ENDLESS_MAX_FAILS } from '@/types/flagMode';
import { colors, spacing } from '@/constants/theme';
import { getLocalizedMonumentName } from '@/i18n/monumentLabels';
import { getQuestionPrompt, useLocalizedCountry, useTranslation } from '@/i18n';

const IMAGE_BOX_HEIGHT = 160;
const IMAGE_HEIGHT_WITH_NAME = 100;
const IMAGE_HEIGHT_DEFAULT = 140;

interface MonumentQuizProps {
  question: Question;
}

export function MonumentQuiz({ question }: MonumentQuizProps) {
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

  const monument = question.monument;
  const showName = question.showMonumentName ?? false;
  const imageHeight = showName ? IMAGE_HEIGHT_WITH_NAME : IMAGE_HEIGHT_DEFAULT;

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
  const prompt = getQuestionPrompt(question, 'monument', locale);
  const monumentName = monument ? getLocalizedMonumentName(monument, locale) : '';

  const wrongMessage = monument
    ? t('feedback.wrongMonument', { monument: monumentName, country: targetName })
    : t('feedback.wrongAnswer', { answer: targetName });

  if (!monument) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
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
        <View style={styles.imageContainer}>
          <MonumentImage
            uri={monument.imageUrl}
            monumentId={monument.id}
            height={imageHeight}
          />
          {showName && (
            <Text style={styles.monumentName} numberOfLines={2}>
              {monumentName}
            </Text>
          )}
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
      </ScrollView>
      <FeedbackOverlay
        visible={showFeedback}
        correct={selected === question.correctIndex}
        message={
          selected === question.correctIndex ? t('feedback.correct') : wrongMessage
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
  imageContainer: {
    height: IMAGE_BOX_HEIGHT,
    backgroundColor: colors.surface,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    gap: spacing.xs,
  },
  monumentName: {
    color: colors.textOnSurface,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  countryName: {
    color: colors.textOnSurface,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: spacing.xs,
  },
});
