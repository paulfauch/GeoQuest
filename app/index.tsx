import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameCard } from '@/components/ui/GameCard';
import { RegionFilterBar } from '@/components/ui/RegionFilterBar';
import { ScreenBackground } from '@/components/ui/ScreenBackground';
import { FlagModePicker } from '@/components/ui/FlagModePicker';
import { useGameStore } from '@/store/gameStore';
import { useProgressStore } from '@/store/progressStore';
import { GAME_MODES } from '@/types/country';
import type { FlagPlayMode } from '@/types/flagMode';
import { colors, gameCopy, radius, spacing } from '@/constants/theme';
import type { GameMode } from '@/types/country';

export default function HomeScreen() {
  const router = useRouter();
  const region = useGameStore((s) => s.region);
  const setRegion = useGameStore((s) => s.setRegion);
  const startGame = useGameStore((s) => s.startGame);
  const flagLevels = useProgressStore((s) => s.flagLevels);
  const getEndlessBest = useProgressStore((s) => s.getEndlessBest);
  const hydrate = useProgressStore((s) => s.hydrate);

  const [selectedLevel, setSelectedLevel] = useState(1);
  const [flagPlayMode, setFlagPlayMode] = useState<FlagPlayMode>('level');

  const regionLevel = flagLevels[region];
  const regionEndlessBest = getEndlessBest(region);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    setSelectedLevel(regionLevel);
  }, [region, regionLevel]);

  const handleStart = (mode: GameMode) => {
    if (mode === 'flag') {
      startGame('flag', {
        flagLevel: flagPlayMode === 'level' ? selectedLevel : undefined,
        flagPlayMode,
      });
    } else {
      startGame(mode);
    }
    router.push(`/game/${mode}`);
  };

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View style={styles.logoBubble}>
              <Text style={styles.logoEmoji}>🌎</Text>
            </View>
            <Text style={styles.title}>GeoQuest</Text>
            <Text style={styles.subtitle}>{gameCopy.tagline}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🗺️ {gameCopy.pickRegion}</Text>
            <Text style={styles.sectionHint}>Each region has its own level progress</Text>
            <RegionFilterBar selected={region} onSelect={setRegion} flagLevels={flagLevels} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏳️ Flag Quiz</Text>
            <FlagModePicker
              region={region}
              maxUnlockedLevel={regionLevel}
              selectedLevel={selectedLevel}
              playMode={flagPlayMode}
              endlessBest={regionEndlessBest}
              onSelectLevel={setSelectedLevel}
              onSelectPlayMode={setFlagPlayMode}
            />
            <Pressable style={styles.flagPlayBtn} onPress={() => handleStart('flag')}>
              <Text style={styles.flagPlayBtnText}>
                {flagPlayMode === 'endless'
                  ? `♾️ Endless · ${region}`
                  : `▶ ${region} · Level ${selectedLevel}`}
              </Text>
            </Pressable>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🎯 {gameCopy.pickGame}</Text>
            <View style={styles.cards}>
              {GAME_MODES.filter((g) => g.mode !== 'flag').map((game) => (
                <GameCard
                  key={game.mode}
                  title={game.title}
                  emoji={game.emoji}
                  description={game.description}
                  color={game.color}
                  onPress={() => handleStart(game.mode)}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  logoBubble: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  logoEmoji: {
    fontSize: 36,
  },
  title: {
    color: colors.text,
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  sectionHint: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    marginTop: -spacing.sm,
  },
  endlessBest: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  flagPlayBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 5,
    borderBottomColor: colors.primaryDark,
  },
  flagPlayBtnText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '800',
  },
  cards: {
    gap: spacing.md,
  },
});
