import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createDefaultCapitalLevels,
  createDefaultEndlessBest,
  createDefaultFlagLevels,
  createDefaultMapLevels,
  createDefaultMonumentLevels,
  createDefaultOutlineLevels,
} from '@/types/regionProgress';
import { useProgressStore } from '@/store/progressStore';
import { useProfileStatsStore } from '@/store/profileStatsStore';
import { useSettingsStore } from '@/store/settingsStore';

const STORAGE_KEYS = [
  'geoquest-flag-levels',
  'geoquest-endless-best-by-region',
  'geoquest-capital-levels',
  'geoquest-capital-endless-best-by-region',
  'geoquest-outline-levels',
  'geoquest-outline-endless-best-by-region',
  'geoquest-map-levels',
  'geoquest-map-endless-best-by-region',
  'geoquest-monument-levels',
  'geoquest-monument-endless-best-by-region',
  'geoquest-profile-stats',
  'geoquest-locale',
  'geoquest-flag-level',
  'geoquest-endless-best',
] as const;

/** Reset all local game data to defaults (used after account deletion). */
export async function clearAllLocalData(): Promise<void> {
  useProgressStore.setState({
    flagLevels: createDefaultFlagLevels(),
    endlessBestByRegion: createDefaultEndlessBest(),
    capitalLevels: createDefaultCapitalLevels(),
    capitalEndlessBestByRegion: createDefaultEndlessBest(),
    outlineLevels: createDefaultOutlineLevels(),
    mapLevels: createDefaultMapLevels(),
    mapEndlessBestByRegion: createDefaultEndlessBest(),
    monumentLevels: createDefaultMonumentLevels(),
    monumentEndlessBestByRegion: createDefaultEndlessBest(),
  });

  useProfileStatsStore.setState({
    gamesPlayed: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    bestStreak: 0,
  });

  await useSettingsStore.getState().setLocale('en');

  await AsyncStorage.multiRemove([...STORAGE_KEYS]);
}
