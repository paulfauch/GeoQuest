import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getModeMeta } from '@/constants/modes';
import { RegionFilterBar } from '@/components/ui/RegionFilterBar';
import { ScreenBackground } from '@/components/ui/ScreenBackground';
import { FlagModePicker } from '@/components/ui/FlagModePicker';
import { QuizModeTabs } from '@/components/ui/QuizModeTabs';
import { GlobalProgressCard } from '@/components/ui/GlobalProgressCard';
import { PlayButton } from '@/components/ui/PlayButton';
import { NetworkBanner } from '@/components/ui/NetworkBanner';
import { HomePanel, HomeStepHeader } from '@/components/ui/HomePanel';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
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
  monument: number,
): ModePlayState {
  return {
    flag: { level: flag, playMode: 'level' },
    capital: { level: capital, playMode: 'level' },
    outline: { level: outline, playMode: 'level' },
    map: { level: map, playMode: 'level' },
    monument: { level: monument, playMode: 'level' },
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
  const monumentLevels = useProgressStore((s) => s.monumentLevels);
  const endlessBestByRegion = useProgressStore((s) => s.endlessBestByRegion);
  const capitalEndlessBestByRegion = useProgressStore((s) => s.capitalEndlessBestByRegion);
  const outlineEndlessBestByRegion = useProgressStore((s) => s.outlineEndlessBestByRegion);
  const mapEndlessBestByRegion = useProgressStore((s) => s.mapEndlessBestByRegion);
  const monumentEndlessBestByRegion = useProgressStore((s) => s.monumentEndlessBestByRegion);
  const getEndlessBest = useProgressStore((s) => s.getEndlessBest);
  const getCapitalEndlessBest = useProgressStore((s) => s.getCapitalEndlessBest);
  const getOutlineEndlessBest = useProgressStore((s) => s.getOutlineEndlessBest);
  const getMapEndlessBest = useProgressStore((s) => s.getMapEndlessBest);
  const getMonumentEndlessBest = useProgressStore((s) => s.getMonumentEndlessBest);
  const hydrate = useProgressStore((s) => s.hydrate);

  const [selectedMode, setSelectedMode] = useState<GameMode>('flag');
  const [modeState, setModeState] = useState<ModePlayState>(() =>
    defaultModePlayState(1, 1, 1, 1, 1),
  );
  const { isOnline, isChecked } = useNetworkStatus();

  const offlineDisabledModes = useMemo(() => {
    if (!isChecked || isOnline) return [] as GameMode[];
    return (['flag', 'capital', 'outline', 'map', 'monument'] as GameMode[]).filter(
      (mode) => getModeMeta(mode).requiresNetwork,
    );
  }, [isChecked, isOnline]);

  const currentModeBlocked =
    isChecked && !isOnline && getModeMeta(selectedMode).requiresNetwork;

  const regionFlagLevel = flagLevels[region];
  const regionCapitalLevel = capitalLevels[region];
  const regionOutlineLevel = outlineLevels[region];
  const regionMapLevel = mapLevels[region];
  const regionMonumentLevel = monumentLevels[region];

  const unlockedByMode = useMemo(
    () => ({
      flag: regionFlagLevel,
      capital: regionCapitalLevel,
      outline: regionOutlineLevel,
      map: regionMapLevel,
      monument: regionMonumentLevel,
    }),
    [regionFlagLevel, regionCapitalLevel, regionOutlineLevel, regionMapLevel, regionMonumentLevel],
  );

  useEffect(() => {
    if (currentModeBlocked) {
      const fallback = (['capital', 'map', 'flag', 'outline', 'monument'] as GameMode[]).find(
        (mode) => !offlineDisabledModes.includes(mode),
      );
      if (fallback) setSelectedMode(fallback);
    }
  }, [currentModeBlocked, offlineDisabledModes]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    setModeState((prev) => ({
      flag: { ...prev.flag, level: regionFlagLevel },
      capital: { ...prev.capital, level: regionCapitalLevel },
      outline: { ...prev.outline, level: regionOutlineLevel },
      map: { ...prev.map, level: regionMapLevel },
      monument: { ...prev.monument, level: regionMonumentLevel },
    }));
  }, [region, regionFlagLevel, regionCapitalLevel, regionOutlineLevel, regionMapLevel, regionMonumentLevel]);

  const current = modeState[selectedMode];
  const maxUnlocked = unlockedByMode[selectedMode];
  const meta = getModeMeta(selectedMode);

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
      case 'monument':
        return getMonumentEndlessBest(region);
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
      case 'monument':
        startGame('monument', {
          monumentLevel: playMode === 'level' ? level : undefined,
          monumentPlayMode: playMode,
        });
        break;
    }
    router.push(`/game/${selectedMode}`);
  };

  const localizedRegion = regionName(region);
  const playLabel =
    current.playMode === 'endless'
      ? t('home.startEndless', { region: localizedRegion })
      : t('home.startLevel', { region: localizedRegion, level: current.level });

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Image
              source={require('../assets/logo.png')}
              style={styles.logo}
              contentFit="contain"
              accessibilityLabel="GeoQuest"
            />
            <View style={styles.headerCenter} pointerEvents="none">
              <Image
                source={require('../assets/logo-title.png')}
                style={styles.titleWordmark}
                contentFit="contain"
                accessibilityLabel="GeoQuest"
              />
              <Text style={styles.subtitle} numberOfLines={1}>
                {t('home.tagline')}
              </Text>
            </View>
            <Pressable
              style={({ pressed }) => [styles.profileBtn, pressed && styles.profileBtnPressed]}
              onPress={() => router.push('/profile')}
            >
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
            monumentLevels={monumentLevels}
            flagEndless={endlessBestByRegion}
            capitalEndless={capitalEndlessBestByRegion}
            outlineEndless={outlineEndlessBestByRegion}
            mapEndless={mapEndlessBestByRegion}
            monumentEndless={monumentEndlessBestByRegion}
          />

          {isChecked && !isOnline && <NetworkBanner />}

          <HomePanel>
            <HomeStepHeader
              step={1}
              stepLabel={t('home.stepQuiz')}
              title={t('home.pickMode')}
            />
            <QuizModeTabs
              selected={selectedMode}
              unlockedLevels={unlockedByMode}
              disabledModes={offlineDisabledModes}
              onSelect={setSelectedMode}
            />
          </HomePanel>

          <HomePanel>
            <HomeStepHeader
              step={2}
              stepLabel={t('home.stepZone')}
              title={t('home.pickRegion')}
              hint={t('home.regionHint')}
            />
            <RegionFilterBar
              selected={region}
              onSelect={setRegion}
              activeMode={selectedMode}
              flagLevels={flagLevels}
              capitalLevels={capitalLevels}
              outlineLevels={outlineLevels}
              mapLevels={mapLevels}
              monumentLevels={monumentLevels}
            />
          </HomePanel>

          <HomePanel>
            <HomeStepHeader step={3} stepLabel={t('home.stepMode')} />
            <FlagModePicker
              region={region}
              maxUnlockedLevel={maxUnlocked}
              selectedLevel={current.level}
              playMode={current.playMode}
              endlessBest={endlessBest}
              showTimerHint={meta.showTimerHint}
              onSelectLevel={(level) => updateModeState({ level })}
              onSelectPlayMode={(playMode) => updateModeState({ playMode })}
            />
          </HomePanel>

          <View style={styles.playSection}>
            <HomeStepHeader step={4} stepLabel={t('home.stepPlay')} />
            {currentModeBlocked && (
              <Text style={styles.offlineHint}>{t('home.modeOfflineUnavailable')}</Text>
            )}
            <PlayButton
              label={playLabel}
              onPress={handleStart}
              disabled={currentModeBlocked}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg + 4,
    paddingBottom: spacing.xl * 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
    minHeight: 56,
    marginBottom: spacing.xs,
  },
  headerCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 60,
  },
  profileBtn: {
    backgroundColor: colors.panel,
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.panelBorder,
  },
  profileBtnPressed: {
    transform: [{ translateY: 1 }],
  },
  profileBtnText: {
    fontSize: 20,
  },
  logo: {
    width: 56,
    height: 56,
  },
  titleWordmark: {
    height: 50,
    aspectRatio: 1024 / 341,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  playSection: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  offlineHint: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});
