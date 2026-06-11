import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getModeMeta } from '@/constants/modes';
import { RegionFilterBar } from '@/components/ui/RegionFilterBar';
import { ScreenBackground } from '@/components/ui/ScreenBackground';
import { FlagModePicker } from '@/components/ui/FlagModePicker';
import { QuizModeTabs } from '@/components/ui/QuizModeTabs';
import { GlobalProgressCard } from '@/components/ui/GlobalProgressCard';
import { PlayButton } from '@/components/ui/PlayButton';
import { SectionCard } from '@/components/ui/SectionCard';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import type { QuizPlayMode } from '@/types/flagMode';
import { colors, radius, spacing } from '@/constants/theme';
import type { GameMode } from '@/types/country';
import { useTranslation, useRegionName } from '@/i18n';

type ModePlayState = Record<GameMode, { level: number; playMode: QuizPlayMode }>;

function defaultModePlayState(
  flag: number,
  capital: number,
  outline: number,
  map: number,
): ModePlayState {
  return {
    flag: { level: flag, playMode: 'level' },
    capital: { level: capital, playMode: 'level' },
    outline: { level: outline, playMode: 'level' },
    map: { level: map, playMode: 'level' },
  };
}

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const regionName = useRegionName();
  const region = useGameStore((s) => s.region);
  const setRegion = useGameStore((s) => s.setRegion);
  const startGame = useGameStore((s) => s.startGame);
  const flagLevels = useProgressStore((s) => s.flagLevels);
  const capitalLevels = useProgressStore((s) => s.capitalLevels);
  const outlineLevels = useProgressStore((s) => s.outlineLevels);
  const mapLevels = useProgressStore((s) => s.mapLevels);
  const endlessBestByRegion = useProgressStore((s) => s.endlessBestByRegion);
  const capitalEndlessBestByRegion = useProgressStore((s) => s.capitalEndlessBestByRegion);
  const outlineEndlessBestByRegion = useProgressStore((s) => s.outlineEndlessBestByRegion);
  const mapEndlessBestByRegion = useProgressStore((s) => s.mapEndlessBestByRegion);
  const getEndlessBest = useProgressStore((s) => s.getEndlessBest);
  const getCapitalEndlessBest = useProgressStore((s) => s.getCapitalEndlessBest);
  const getOutlineEndlessBest = useProgressStore((s) => s.getOutlineEndlessBest);
  const getMapEndlessBest = useProgressStore((s) => s.getMapEndlessBest);
  const hydrate = useProgressStore((s) => s.hydrate);

  const [selectedMode, setSelectedMode] = useState<GameMode>('flag');
  const [modeState, setModeState] = useState<ModePlayState>(() =>
    defaultModePlayState(1, 1, 1, 1),
  );

  const regionFlagLevel = flagLevels[region];
  const regionCapitalLevel = capitalLevels[region];
  const regionOutlineLevel = outlineLevels[region];
  const regionMapLevel = mapLevels[region];

  const unlockedByMode = useMemo(
    () => ({
      flag: regionFlagLevel,
      capital: regionCapitalLevel,
      outline: regionOutlineLevel,
      map: regionMapLevel,
    }),
    [regionFlagLevel, regionCapitalLevel, regionOutlineLevel, regionMapLevel],
  );

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    setModeState((prev) => ({
      flag: { ...prev.flag, level: regionFlagLevel },
      capital: { ...prev.capital, level: regionCapitalLevel },
      outline: { ...prev.outline, level: regionOutlineLevel },
      map: { ...prev.map, level: regionMapLevel },
    }));
  }, [region, regionFlagLevel, regionCapitalLevel, regionOutlineLevel, regionMapLevel]);

  const meta = getModeMeta(selectedMode);
  const current = modeState[selectedMode];
  const maxUnlocked = unlockedByMode[selectedMode];

  const endlessBest = (() => {
    switch (selectedMode) {
      case 'flag':
        return getEndlessBest(region);
      case 'capital':
        return getCapitalEndlessBest(region);
      case 'outline':
        return getOutlineEndlessBest(region);
      case 'map':
        return getMapEndlessBest(region);
    }
  })();

  const updateModeState = (patch: Partial<ModePlayState[GameMode]>) => {
    setModeState((prev) => ({
      ...prev,
      [selectedMode]: { ...prev[selectedMode], ...patch },
    }));
  };

  const handleStart = () => {
    const { level, playMode } = modeState[selectedMode];
    switch (selectedMode) {
      case 'flag':
        startGame('flag', {
          flagLevel: playMode === 'level' ? level : undefined,
          flagPlayMode: playMode,
        });
        break;
      case 'capital':
        startGame('capital', {
          capitalLevel: playMode === 'level' ? level : undefined,
          capitalPlayMode: playMode,
        });
        break;
      case 'outline':
        startGame('outline', {
          outlineLevel: playMode === 'level' ? level : undefined,
          outlinePlayMode: playMode,
        });
        break;
      case 'map':
        startGame('map', {
          mapLevel: playMode === 'level' ? level : undefined,
          mapPlayMode: playMode,
        });
        break;
    }
    router.push(`/game/${selectedMode}`);
  };

  const playLabel =
    current.playMode === 'endless'
      ? t('home.playEndless', { region: regionName(region) })
      : t('home.playLevel', { region: regionName(region), level: current.level });

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View style={styles.headerBrand}>
              <View style={styles.logoBubble}>
                <Text style={styles.logoEmoji}>🌎</Text>
              </View>
              <View style={styles.headerText}>
                <Text style={styles.title}>GeoQuest</Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {t('home.tagline')}
                </Text>
              </View>
            </View>
            <Pressable style={styles.profileBtn} onPress={() => router.push('/profile')}>
              <Text style={styles.profileBtnText}>👤</Text>
            </Pressable>
          </View>

          <GlobalProgressCard
            region={region}
            highlightMode={selectedMode}
            flagLevels={flagLevels}
            capitalLevels={capitalLevels}
            outlineLevels={outlineLevels}
            mapLevels={mapLevels}
            flagEndless={endlessBestByRegion}
            capitalEndless={capitalEndlessBestByRegion}
            outlineEndless={outlineEndlessBestByRegion}
            mapEndless={mapEndlessBestByRegion}
          />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('home.pickMode')}</Text>
            <QuizModeTabs
              selected={selectedMode}
              unlockedLevels={unlockedByMode}
              onSelect={setSelectedMode}
            />
          </View>

          <SectionCard accentColor={meta.color}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitleDark}>🗺️ {t('home.pickRegion')}</Text>
              <Text style={styles.sectionHintDark}>{t('home.regionHint')}</Text>
            </View>
            <RegionFilterBar
              selected={region}
              onSelect={setRegion}
              activeMode={selectedMode}
              variant="surface"
              flagLevels={flagLevels}
              capitalLevels={capitalLevels}
              outlineLevels={outlineLevels}
              mapLevels={mapLevels}
            />

            <View style={styles.divider} />

            <FlagModePicker
              region={region}
              maxUnlockedLevel={maxUnlocked}
              selectedLevel={current.level}
              playMode={current.playMode}
              endlessBest={endlessBest}
              accentColor={meta.color}
              accentDark={meta.edgeColor}
              showTimerHint={meta.showTimerHint}
              onSelectLevel={(level) => updateModeState({ level })}
              onSelectPlayMode={(playMode) => updateModeState({ playMode })}
            />

            <PlayButton
              label={playLabel}
              color={meta.color}
              edgeColor={meta.edgeColor}
              onPress={handleStart}
            />
          </SectionCard>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerBrand: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  profileBtn: {
    backgroundColor: colors.surfaceGlass,
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surfaceGlassBorder,
  },
  profileBtnText: {
    fontSize: 20,
  },
  logoBubble: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.accent,
  },
  logoEmoji: { fontSize: 24 },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    gap: spacing.sm,
  },
  sectionHeader: {
    gap: 2,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  sectionTitleDark: {
    color: colors.textOnSurface,
    fontSize: 16,
    fontWeight: '800',
  },
  sectionHintDark: {
    color: colors.textMutedOnSurface,
    fontSize: 12,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderOnSurface,
  },
});
