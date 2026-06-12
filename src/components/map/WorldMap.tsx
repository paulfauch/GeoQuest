import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
  forwardRef,
} from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  runOnJS,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { RegionFilter } from '@/types/country';
import { getMapLocationsForRegion } from '@/data/regionMapData';
import { getRegionViewBox, REGION_MAX_SCALE } from '@/data/regionMapConfig';
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  panViewPort,
  parseViewBox,
  viewBoxToString,
  zoomViewPortAt,
  type ViewPort,
} from '@/engine/mapProjection';
import { colors } from '@/constants/theme';

const RESET_DURATION_MS = 280;

export interface WorldMapHandle {
  resetView: () => void;
}

interface WorldMapProps {
  region: RegionFilter;
  selectedIso?: string | null;
  selectedCorrect?: boolean;
  highlightIso?: string | null;
  disabled?: boolean;
  onCountryPress: (iso2: string) => void;
}

interface CountryStyle {
  fill: string;
  stroke: string;
  strokeWidth: number;
}

function countryStyle(
  id: string,
  selectedIso: string | null | undefined,
  selectedCorrect: boolean | undefined,
  highlightIso: string | null | undefined,
): CountryStyle {
  const iso = id.toUpperCase();
  if (selectedIso === iso) {
    return selectedCorrect
      ? { fill: colors.success, stroke: colors.white, strokeWidth: 2.4 }
      : { fill: colors.mapWrong, stroke: colors.mapWrongStroke, strokeWidth: 2.2 };
  }
  if (highlightIso === iso) {
    return { fill: colors.mapReveal, stroke: colors.mapRevealStroke, strokeWidth: 2.2 };
  }
  return {
    fill: colors.mapLand,
    stroke: colors.mapCoast,
    strokeWidth: 0.7,
  };
}

function applyViewPort(
  vp: ViewPort,
  target: {
    x: { value: number };
    y: { value: number };
    w: { value: number };
    h: { value: number };
  },
) {
  'worklet';
  target.x.value = vp.x;
  target.y.value = vp.y;
  target.w.value = vp.width;
  target.h.value = vp.height;
}

export const WorldMap = forwardRef<WorldMapHandle, WorldMapProps>(function WorldMap(
  {
    region,
    selectedIso,
    selectedCorrect,
    highlightIso,
    disabled = false,
    onCountryPress,
  },
  ref,
) {
  const baseVp = useMemo(() => parseViewBox(getRegionViewBox(region)), [region]);
  const maxScale = REGION_MAX_SCALE[region];

  const [viewBox, setViewBox] = useState(() => viewBoxToString(baseVp));

  const layoutW = useSharedValue(1);
  const layoutH = useSharedValue(1);
  const vpX = useSharedValue(baseVp.x);
  const vpY = useSharedValue(baseVp.y);
  const vpW = useSharedValue(baseVp.width);
  const vpH = useSharedValue(baseVp.height);
  const baseX = useSharedValue(baseVp.x);
  const baseY = useSharedValue(baseVp.y);
  const baseW = useSharedValue(baseVp.width);
  const baseH = useSharedValue(baseVp.height);
  const maxScaleSv = useSharedValue(maxScale);
  const pinchStartX = useSharedValue(0);
  const pinchStartY = useSharedValue(0);
  const pinchStartW = useSharedValue(0);
  const pinchStartH = useSharedValue(0);

  const publishViewBox = useCallback((x: number, y: number, w: number, h: number) => {
    setViewBox(`${x} ${y} ${w} ${h}`);
  }, []);

  useAnimatedReaction(
    () => ({
      x: vpX.value,
      y: vpY.value,
      w: vpW.value,
      h: vpH.value,
    }),
    (current, previous) => {
      if (
        previous &&
        current.x === previous.x &&
        current.y === previous.y &&
        current.w === previous.w &&
        current.h === previous.h
      ) {
        return;
      }
      runOnJS(publishViewBox)(current.x, current.y, current.w, current.h);
    },
    [publishViewBox],
  );

  const snapToBase = useCallback(() => {
    vpX.value = baseVp.x;
    vpY.value = baseVp.y;
    vpW.value = baseVp.width;
    vpH.value = baseVp.height;
    setViewBox(viewBoxToString(baseVp));
  }, [baseVp, vpH, vpW, vpX, vpY]);

  const resetView = useCallback(() => {
    vpX.value = withTiming(baseX.value, { duration: RESET_DURATION_MS });
    vpY.value = withTiming(baseY.value, { duration: RESET_DURATION_MS });
    vpW.value = withTiming(baseW.value, { duration: RESET_DURATION_MS });
    vpH.value = withTiming(baseH.value, { duration: RESET_DURATION_MS });
  }, [baseH, baseW, baseX, baseY, vpH, vpW, vpX, vpY]);

  useImperativeHandle(ref, () => ({ resetView }), [resetView]);

  useEffect(() => {
    baseX.value = baseVp.x;
    baseY.value = baseVp.y;
    baseW.value = baseVp.width;
    baseH.value = baseVp.height;
    maxScaleSv.value = maxScale;
    snapToBase();
  }, [baseH, baseVp, baseW, baseX, baseY, maxScale, maxScaleSv, snapToBase]);

  const gesture = useMemo(() => {
    const pinch = Gesture.Pinch()
      .enabled(!disabled)
      .onStart(() => {
        'worklet';
        pinchStartX.value = vpX.value;
        pinchStartY.value = vpY.value;
        pinchStartW.value = vpW.value;
        pinchStartH.value = vpH.value;
      })
      .onUpdate((event) => {
        'worklet';
        const startVp: ViewPort = {
          x: pinchStartX.value,
          y: pinchStartY.value,
          width: pinchStartW.value,
          height: pinchStartH.value,
        };
        const base: ViewPort = {
          x: baseX.value,
          y: baseY.value,
          width: baseW.value,
          height: baseH.value,
        };
        const next = zoomViewPortAt(
          startVp,
          event.focalX,
          event.focalY,
          layoutW.value,
          layoutH.value,
          event.scale,
          base,
          maxScaleSv.value,
        );
        applyViewPort(next, { x: vpX, y: vpY, w: vpW, h: vpH });
      });

    const pan = Gesture.Pan()
      .enabled(!disabled)
      .minDistance(10)
      .maxPointers(1)
      .activeOffsetX([-14, 14])
      .activeOffsetY([-14, 14])
      .onStart(() => {
        'worklet';
        pinchStartX.value = vpX.value;
        pinchStartY.value = vpY.value;
        pinchStartW.value = vpW.value;
        pinchStartH.value = vpH.value;
      })
      .onUpdate((event) => {
        'worklet';
        const startVp: ViewPort = {
          x: pinchStartX.value,
          y: pinchStartY.value,
          width: pinchStartW.value,
          height: pinchStartH.value,
        };
        const base: ViewPort = {
          x: baseX.value,
          y: baseY.value,
          width: baseW.value,
          height: baseH.value,
        };
        const next = panViewPort(
          startVp,
          event.translationX,
          event.translationY,
          layoutW.value,
          layoutH.value,
          base,
          maxScaleSv.value,
        );
        applyViewPort(next, { x: vpX, y: vpY, w: vpW, h: vpH });
      });

    return Gesture.Simultaneous(Gesture.Native(), pinch, pan);
  }, [
    baseH,
    baseW,
    baseX,
    baseY,
    disabled,
    layoutH,
    layoutW,
    maxScaleSv,
    pinchStartH,
    pinchStartW,
    pinchStartX,
    pinchStartY,
    vpH,
    vpW,
    vpX,
    vpY,
  ]);

  const mapLocations = useMemo(() => getMapLocationsForRegion(region), [region]);

  const paths = useMemo(
    () =>
      mapLocations.map((location) => {
        const iso = location.id.toUpperCase();
        const style = countryStyle(iso, selectedIso, selectedCorrect, highlightIso);
        return (
          <Path
            key={location.id}
            d={location.path}
            fill={style.fill}
            fillRule="evenodd"
            stroke={style.stroke}
            strokeWidth={style.strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
            onPress={disabled ? undefined : () => onCountryPress(iso)}
          />
        );
      }),
    [disabled, highlightIso, mapLocations, onCountryPress, selectedCorrect, selectedIso],
  );

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      layoutW.value = width;
      layoutH.value = height;
    },
    [layoutH, layoutW],
  );

  return (
    <View style={styles.container} onLayout={onLayout} collapsable={false}>
      <GestureDetector gesture={gesture}>
        <View style={styles.mapLayer}>
          <Svg
            viewBox={viewBox}
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid meet"
          >
            <Defs>
              <LinearGradient id="oceanGradient" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.mapOceanLight} stopOpacity="1" />
                <Stop offset="1" stopColor={colors.mapOcean} stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect x={0} y={0} width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#oceanGradient)" />
            {paths}
          </Svg>
        </View>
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
