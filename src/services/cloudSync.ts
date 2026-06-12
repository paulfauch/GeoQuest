import AsyncStorage from '@react-native-async-storage/async-storage';
import { REGIONS, type RegionFilter } from '@/types/country';
import { createDefaultMonumentLevels, createDefaultEndlessBest } from '@/types/regionProgress';
import type { CloudProgressData, CloudSnapshot } from '@/types/cloudSync';
import type { ProfileStats } from '@/store/profileStatsStore';
import { useProgressStore } from '@/store/progressStore';
import { useProfileStatsStore } from '@/store/profileStatsStore';
import { useSettingsStore } from '@/store/settingsStore';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import { captureException } from '@/lib/sentry';

const FLAG_LEVELS_KEY = 'geoquest-flag-levels';
const FLAG_ENDLESS_BEST_KEY = 'geoquest-endless-best-by-region';
const CAPITAL_LEVELS_KEY = 'geoquest-capital-levels';
const CAPITAL_ENDLESS_BEST_KEY = 'geoquest-capital-endless-best-by-region';
const OUTLINE_LEVELS_KEY = 'geoquest-outline-levels';
const OUTLINE_ENDLESS_BEST_KEY = 'geoquest-outline-endless-best-by-region';
const MAP_LEVELS_KEY = 'geoquest-map-levels';
const MAP_ENDLESS_BEST_KEY = 'geoquest-map-endless-best-by-region';
const MONUMENT_LEVELS_KEY = 'geoquest-monument-levels';
const MONUMENT_ENDLESS_BEST_KEY = 'geoquest-monument-endless-best-by-region';
const STATS_KEY = 'geoquest-profile-stats';
const LOCALE_KEY = 'geoquest-locale';

let syncTimer: ReturnType<typeof setTimeout> | null = null;

function maxLevelRecord(
  local: Record<RegionFilter, number>,
  remote: Record<RegionFilter, number>,
): Record<RegionFilter, number> {
  const merged = { ...local };
  for (const region of REGIONS) {
    merged[region] = Math.max(local[region] ?? 1, remote[region] ?? 1);
  }
  return merged;
}

function maxScoreRecord(
  local: Record<RegionFilter, number>,
  remote: Record<RegionFilter, number>,
): Record<RegionFilter, number> {
  const merged = { ...local };
  for (const region of REGIONS) {
    merged[region] = Math.max(local[region] ?? 0, remote[region] ?? 0);
  }
  return merged;
}

export function mergeProgress(local: CloudProgressData, remote: CloudProgressData): CloudProgressData {
  return {
    flagLevels: maxLevelRecord(local.flagLevels, remote.flagLevels),
    endlessBestByRegion: maxScoreRecord(local.endlessBestByRegion, remote.endlessBestByRegion),
    capitalLevels: maxLevelRecord(local.capitalLevels, remote.capitalLevels),
    capitalEndlessBestByRegion: maxScoreRecord(
      local.capitalEndlessBestByRegion,
      remote.capitalEndlessBestByRegion,
    ),
    outlineLevels: maxLevelRecord(local.outlineLevels, remote.outlineLevels),
    outlineEndlessBestByRegion: maxScoreRecord(
      local.outlineEndlessBestByRegion,
      remote.outlineEndlessBestByRegion,
    ),
    mapLevels: maxLevelRecord(local.mapLevels, remote.mapLevels),
    mapEndlessBestByRegion: maxScoreRecord(local.mapEndlessBestByRegion, remote.mapEndlessBestByRegion),
    monumentLevels: maxLevelRecord(
      local.monumentLevels,
      remote.monumentLevels ?? createDefaultMonumentLevels(),
    ),
    monumentEndlessBestByRegion: maxScoreRecord(
      local.monumentEndlessBestByRegion,
      remote.monumentEndlessBestByRegion ?? createDefaultEndlessBest(),
    ),
  };
}

export function mergeStats(local: ProfileStats, remote: ProfileStats): ProfileStats {
  return {
    gamesPlayed: Math.max(local.gamesPlayed, remote.gamesPlayed),
    totalCorrect: Math.max(local.totalCorrect, remote.totalCorrect),
    totalAnswered: Math.max(local.totalAnswered, remote.totalAnswered),
    bestStreak: Math.max(local.bestStreak, remote.bestStreak),
  };
}

export function buildLocalSnapshot(): CloudSnapshot {
  const progress = useProgressStore.getState();
  const stats = useProfileStatsStore.getState();
  const locale = useSettingsStore.getState().locale;

  return {
    progress: {
      flagLevels: progress.flagLevels,
      endlessBestByRegion: progress.endlessBestByRegion,
      capitalLevels: progress.capitalLevels,
      capitalEndlessBestByRegion: progress.capitalEndlessBestByRegion,
      outlineLevels: progress.outlineLevels,
      outlineEndlessBestByRegion: progress.outlineEndlessBestByRegion,
      mapLevels: progress.mapLevels,
      mapEndlessBestByRegion: progress.mapEndlessBestByRegion,
      monumentLevels: progress.monumentLevels,
      monumentEndlessBestByRegion: progress.monumentEndlessBestByRegion,
    },
    stats: {
      gamesPlayed: stats.gamesPlayed,
      totalCorrect: stats.totalCorrect,
      totalAnswered: stats.totalAnswered,
      bestStreak: stats.bestStreak,
    },
    locale,
    updated_at: new Date().toISOString(),
  };
}

export async function applySnapshot(snapshot: CloudSnapshot): Promise<void> {
  const { progress, stats, locale } = snapshot;

  useProgressStore.setState({
    flagLevels: progress.flagLevels,
    endlessBestByRegion: progress.endlessBestByRegion,
    capitalLevels: progress.capitalLevels,
    capitalEndlessBestByRegion: progress.capitalEndlessBestByRegion,
    outlineLevels: progress.outlineLevels,
    outlineEndlessBestByRegion: progress.outlineEndlessBestByRegion,
    mapLevels: progress.mapLevels,
    mapEndlessBestByRegion: progress.mapEndlessBestByRegion,
    monumentLevels: progress.monumentLevels,
    monumentEndlessBestByRegion: progress.monumentEndlessBestByRegion,
  });

  useProfileStatsStore.setState({
    gamesPlayed: stats.gamesPlayed,
    totalCorrect: stats.totalCorrect,
    totalAnswered: stats.totalAnswered,
    bestStreak: stats.bestStreak,
  });

  await useSettingsStore.getState().setLocale(locale);

  await Promise.all([
    AsyncStorage.setItem(FLAG_LEVELS_KEY, JSON.stringify(progress.flagLevels)),
    AsyncStorage.setItem(FLAG_ENDLESS_BEST_KEY, JSON.stringify(progress.endlessBestByRegion)),
    AsyncStorage.setItem(CAPITAL_LEVELS_KEY, JSON.stringify(progress.capitalLevels)),
    AsyncStorage.setItem(CAPITAL_ENDLESS_BEST_KEY, JSON.stringify(progress.capitalEndlessBestByRegion)),
    AsyncStorage.setItem(OUTLINE_LEVELS_KEY, JSON.stringify(progress.outlineLevels)),
    AsyncStorage.setItem(OUTLINE_ENDLESS_BEST_KEY, JSON.stringify(progress.outlineEndlessBestByRegion)),
    AsyncStorage.setItem(MAP_LEVELS_KEY, JSON.stringify(progress.mapLevels)),
    AsyncStorage.setItem(MAP_ENDLESS_BEST_KEY, JSON.stringify(progress.mapEndlessBestByRegion)),
    AsyncStorage.setItem(MONUMENT_LEVELS_KEY, JSON.stringify(progress.monumentLevels)),
    AsyncStorage.setItem(MONUMENT_ENDLESS_BEST_KEY, JSON.stringify(progress.monumentEndlessBestByRegion)),
    AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats)),
  ]);
}

export async function fetchRemoteSnapshot(userId: string): Promise<CloudSnapshot | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('user_snapshots')
    .select('snapshot, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data?.snapshot) return null;

  const snapshot = data.snapshot as CloudSnapshot;
  return {
    ...snapshot,
    updated_at: data.updated_at ?? snapshot.updated_at,
  };
}

export async function uploadSnapshot(userId: string, snapshot: CloudSnapshot): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;

  const payload = {
    user_id: userId,
    snapshot,
    updated_at: snapshot.updated_at,
  };

  const { error } = await supabase.from('user_snapshots').upsert(payload, { onConflict: 'user_id' });
  if (error) throw error;
}

export async function syncCloudProfile(userId: string): Promise<CloudSnapshot> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured');
  }

  const local = buildLocalSnapshot();
  const remote = await fetchRemoteSnapshot(userId);

  const merged: CloudSnapshot = remote
    ? {
        progress: mergeProgress(local.progress, remote.progress),
        stats: mergeStats(local.stats, remote.stats),
        locale: remote.updated_at > local.updated_at ? remote.locale : local.locale,
        updated_at: new Date().toISOString(),
      }
    : local;

  await applySnapshot(merged);
  await uploadSnapshot(userId, merged);
  return merged;
}

export function scheduleCloudSync(): void {
  if (!isSupabaseConfigured()) return;

  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user?.id;
    if (!userId) return;
    try {
      await uploadSnapshot(userId, buildLocalSnapshot());
    } catch (error) {
      captureException(error, { context: 'backgroundCloudSync' });
    }
  }, 2500);
}
