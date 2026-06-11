import { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import * as Haptics from 'expo-haptics';
import type { Question } from '@/types/country';
import { useGameStore } from '@/store/gameStore';
import { QuestionHeader } from '@/components/quiz/QuestionHeader';
import { FeedbackOverlay } from '@/components/quiz/FeedbackOverlay';
import { isPinCorrect } from '@/engine/geoUtils';
import { colors, spacing } from '@/constants/theme';

interface MapPinQuizProps {
  question: Question;
}

const INITIAL_REGION: Region = {
  latitude: 20,
  longitude: 0,
  latitudeDelta: 120,
  longitudeDelta: 120,
};

export function MapPinQuiz({ question }: MapPinQuizProps) {
  const submitMapPin = useGameStore((s) => s.submitMapPin);
  const score = useGameStore((s) => s.score);
  const streak = useGameStore((s) => s.streak);
  const currentRound = useGameStore((s) => s.currentRound);

  const mapRef = useRef<MapView>(null);
  const [tapPoint, setTapPoint] = useState<{ lat: number; lng: number } | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);

  const handleMapPress = useCallback(
    async (event: { nativeEvent: { coordinate: { latitude: number; longitude: number } } }) => {
      if (tapPoint) return;

      const { latitude, longitude } = event.nativeEvent.coordinate;
      const tap = { lat: latitude, lng: longitude };
      const correct = isPinCorrect(tap, question.target);

      setTapPoint(tap);
      setWasCorrect(correct);
      setShowFeedback(true);

      await Haptics.impactAsync(
        correct ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Heavy,
      );

      setTimeout(() => {
        submitMapPin(correct);
        setTapPoint(null);
        setShowFeedback(false);
        mapRef.current?.animateToRegion(INITIAL_REGION, 500);
      }, 1500);
    },
    [question.target, submitMapPin, tapPoint],
  );

  return (
    <View style={styles.container}>
      <QuestionHeader
        prompt={question.prompt}
        currentRound={currentRound}
        score={score}
        streak={streak}
      />
      <View style={styles.mapWrapper}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={INITIAL_REGION}
          onPress={handleMapPress}
          showsUserLocation={false}
          showsCompass
        >
          {tapPoint && (
            <Marker
              coordinate={{ latitude: tapPoint.lat, longitude: tapPoint.lng }}
              pinColor={wasCorrect ? colors.success : colors.error}
              title="Your tap"
            />
          )}
          {tapPoint && !wasCorrect && (
            <Marker
              coordinate={{ latitude: question.target.lat, longitude: question.target.lng }}
              pinColor={colors.primary}
              title={question.target.name}
            />
          )}
        </MapView>
        <Text style={styles.hint}>Pinch to zoom, then tap the country</Text>
      </View>
      <FeedbackOverlay
        visible={showFeedback}
        correct={wasCorrect}
        message={
          wasCorrect
            ? 'Correct!'
            : `${question.target.name} is marked in blue`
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
  map: {
    flex: 1,
  },
  hint: {
    position: 'absolute',
    bottom: spacing.sm,
    alignSelf: 'center',
    backgroundColor: '#000000AA',
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    fontSize: 12,
    overflow: 'hidden',
  },
});
