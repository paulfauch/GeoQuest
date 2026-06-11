import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { scheduleCloudSync } from '../services/cloudSync';

const STORAGE_KEY = 'geoquest-profile-stats';

export interface ProfileStats {
  gamesPlayed: number;
  totalCorrect: number;
  totalAnswered: number;
  bestStreak: number;
}

interface ProfileStatsState extends ProfileStats {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  recordSession: (session: {
    correctCount: number;
    totalAnswered: number;
    bestStreak: number;
  }) => void;
}

const defaultStats: ProfileStats = {
  gamesPlayed: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  bestStreak: 0,
};

function parseStats(raw: string | null): ProfileStats {
  if (!raw) return { ...defaultStats };
  try {
    const parsed = JSON.parse(raw) as Partial<ProfileStats>;
    return {
      gamesPlayed: Math.max(0, parsed.gamesPlayed ?? 0),
      totalCorrect: Math.max(0, parsed.totalCorrect ?? 0),
      totalAnswered: Math.max(0, parsed.totalAnswered ?? 0),
      bestStreak: Math.max(0, parsed.bestStreak ?? 0),
    };
  } catch {
    return { ...defaultStats };
  }
}

async function persistStats(stats: ProfileStats): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

export const useProfileStatsStore = create<ProfileStatsState>((set, get) => ({
  ...defaultStats,
  hydrated: false,

  hydrate: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      set({ ...parseStats(stored), hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },

  recordSession: ({ correctCount, totalAnswered, bestStreak }) => {
    const current = get();
    const next: ProfileStats = {
      gamesPlayed: current.gamesPlayed + 1,
      totalCorrect: current.totalCorrect + correctCount,
      totalAnswered: current.totalAnswered + totalAnswered,
      bestStreak: Math.max(current.bestStreak, bestStreak),
    };
    set(next);
    persistStats(next);
    scheduleCloudSync();
  },
}));

export function computeLifetimeAccuracy(stats: ProfileStats): number {
  if (stats.totalAnswered === 0) return 0;
  return Math.round((stats.totalCorrect / stats.totalAnswered) * 100);
}
