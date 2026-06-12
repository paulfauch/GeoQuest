import type { SupportedLocale } from '@/types/settings';
import type {
  CapitalEndlessBestByRegion,
  CapitalLevelsByRegion,
  EndlessBestByRegion,
  FlagLevelsByRegion,
  MapEndlessBestByRegion,
  MapLevelsByRegion,
  MonumentEndlessBestByRegion,
  MonumentLevelsByRegion,
  OutlineEndlessBestByRegion,
  OutlineLevelsByRegion,
} from '@/types/regionProgress';
import type { ProfileStats } from '@/store/profileStatsStore';

export interface CloudProgressData {
  flagLevels: FlagLevelsByRegion;
  endlessBestByRegion: EndlessBestByRegion;
  capitalLevels: CapitalLevelsByRegion;
  capitalEndlessBestByRegion: CapitalEndlessBestByRegion;
  outlineLevels: OutlineLevelsByRegion;
  outlineEndlessBestByRegion: OutlineEndlessBestByRegion;
  mapLevels: MapLevelsByRegion;
  mapEndlessBestByRegion: MapEndlessBestByRegion;
  monumentLevels: MonumentLevelsByRegion;
  monumentEndlessBestByRegion: MonumentEndlessBestByRegion;
}

export interface CloudSnapshot {
  progress: CloudProgressData;
  stats: ProfileStats;
  locale: SupportedLocale;
  updated_at: string;
}
