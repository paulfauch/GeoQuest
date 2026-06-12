import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { Question } from '@/types/country';
import { useGameStore } from '@/store/gameStore';
import { QuestionHeader } from '@/components/quiz/QuestionHeader';
import { FeedbackOverlay } from '@/components/quiz/FeedbackOverlay';
import { WorldMap, type WorldMapHandle } from '@/components/map/WorldMap';
import { ENDLESS_MAX_FAILS } from '@/types/flagMode';
import { colors, spacing } from '@/constants/theme';
import { getQuestionPrompt, useLocalizedCountry, useTranslation } from '@/i18n';

interface MapPinQuizProps {
  question: Question;
}

export function MapPinQuiz({ question }: MapPinQuizProps) {
  const { t, locale } = useTranslation();
  const { countryName } = useLocalizedCountry();
  const submitMapPin = useGameStore((s) => s.submitMapPin);
  const streak = useGameStore((s) => s.streak);
  const currentRound = useGameStore((s) => s.currentRound);
  const totalRounds = useGameStore((s) => s.totalRounds);
  const level = useGameStore((s) => s.level);
  const isEndless = useGameStore((s) => s.isEndless);
  const region = useGameStore((s) => s.region);
  const failCount = useGameStore((s) => s.failCount);

  const mapRef = useRef<WorldMapHandle>(null);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);

  useEffect(() => {
    mapRef.current?.resetView();
  }, [question.target.iso2]);

  const targetName = countryName(question.target);
  const prompt = getQuestionPrompt(question, 'map', locale);

  const handleCountryPress = useCallback(
    async (iso2: string) => {
      if (selectedIso) return;

      const correct = iso2 === question.target.iso2;
      mapRef.current?.resetView();
      setSelectedIso(iso2);
      setWasCorrect(correct);
      setShowFeedback(true);

      await Haptics.impactAsync(
        correct ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Heavy,
      );

      setTimeout(() => {
        submitMapPin(correct);
        setSelectedIso(null);
        setShowFeedback(false);
      }, 1500);
    },
    [question.target.iso2, selectedIso, submitMapPin],
  );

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
      <View style={styles.mapWrapper}>
        <WorldMap
          ref={mapRef}
          region={region}
          selectedIso={selectedIso}
          selectedCorrect={wasCorrect}
          highlightIso={selectedIso && !wasCorrect ? question.target.iso2 : null}
          disabled={selectedIso !== null}
          onCountryPress={handleCountryPress}
        />
        <Text style={styles.hint}>{t('map.hint')}</Text>
      </View>
      <FeedbackOverlay
        visible={showFeedback}
        correct={wasCorrect}
        message={
          wasCorrect
            ? t('feedback.correct')
            : t('map.wrongFeedback', { country: targetName })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.md,
  },
  mapWrapper: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.surface,
  },
  hint: {
    position: 'absolute',
    bottom: spacing.sm,
    alignSelf: 'center',
    backgroundColor: colors.overlayScrim,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    fontSize: 12,
    overflow: 'hidden',
  },
});
