import { useCallback, useImperativeHandle, useMemo, forwardRef } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import worldMap from '@svg-maps/world';
import { colors } from '@/constants/theme';

interface MapLocation {
  id: string;
  name: string;
  path: string;
}

const MAP = worldMap;
const VIEW_BOX = MAP.viewBox;
const MIN_SCALE = 1;
const MAX_SCALE = 5;

export interface WorldMapHandle {
  resetView: () => void;
}

interface WorldMapProps {
  selectedIso?: string | null;
  selectedCorrect?: boolean;
  highlightIso?: string | null;
  disabled?: boolean;
  onCountryPress: (iso2: string) => void;
}

function countryFill(
  id: string,
  selectedIso: string | null | undefined,
  selectedCorrect: boolean | undefined,
  highlightIso: string | null | undefined,
): string {
  const iso = id.toUpperCase();
  if (selectedIso === iso) {
    return selectedCorrect ? colors.success : colors.error;
  }
  if (highlightIso === iso) return colors.primary;
  return colors.mapLand;
}

export const WorldMap = forwardRef<WorldMapHandle, WorldMapProps>(function WorldMap(
  { selectedIso, selectedCorrect, highlightIso, disabled, onCountryPress },
  ref,
) {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);
  const layoutWidth = useSharedValue(0);
  const layoutHeight = useSharedValue(0);

  const resetView = useCallback(() => {
    scale.value = withTiming(1, { duration: 300 });
    savedScale.value = 1;
    translateX.value = withTiming(0, { duration: 300 });
    translateY.value = withTiming(0, { duration: 300 });
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
  }, [scale, savedScale, translateX, translateY, savedTranslateX, savedTranslateY]);

  useImperativeHandle(ref, () => ({ resetView }), [resetView]);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      layoutWidth.value = event.nativeEvent.layout.width;
      layoutHeight.value = event.nativeEvent.layout.height;
    },
    [layoutHeight, layoutWidth],
  );

  const pinch = Gesture.Pinch()
    .enabled(!disabled)
    .onUpdate((event) => {
      scale.value = Math.min(MAX_SCALE, Math.max(MIN_SCALE, savedScale.value * event.scale));
    })
    .onEnd(() => {
      savedScale.value = scale.value;
    });

  const pan = Gesture.Pan()
    .enabled(!disabled)
    .minDistance(12)
    .onUpdate((event) => {
      translateX.value = savedTranslateX.value + event.translationX;
      translateY.value = savedTranslateY.value + event.translationY;
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const gesture = Gesture.Simultaneous(pinch, pan);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const paths = useMemo(
    () =>
      (MAP.locations as MapLocation[]).map((location) => {
        const iso = location.id.toUpperCase();
        return (
          <Path
            key={location.id}
            d={location.path}
            fill={countryFill(location.id, selectedIso, selectedCorrect, highlightIso)}
            stroke={colors.mapBorder}
            strokeWidth={0.6}
            onPress={disabled ? undefined : () => onCountryPress(iso)}
          />
        );
      }),
    [disabled, highlightIso, onCountryPress, selectedCorrect, selectedIso],
  );

  return (
    <View style={styles.container} onLayout={onLayout}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.mapLayer, animatedStyle]}>
          <Svg viewBox={VIEW_BOX} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
            <Rect x="0" y="0" width="1010" height="666" fill={colors.mapOcean} />
            {paths}
          </Svg>
        </Animated.View>
      </GestureDetector>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: colors.mapOcean,
  },
  mapLayer: {
    flex: 1,
  },
});
