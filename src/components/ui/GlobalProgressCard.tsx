import { useEffect, useState } from 'react';
import { LayoutAnimation, Platform, Pressable, ScrollView, StyleSheet, Text, UIManager, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { QUIZ_MODES } from '@/constants/modes';
import { colors, radius, spacing, stroke } from '@/constants/theme';
import type { GameMode, RegionFilter } from '@/types/country';
import { REGIONS } from '@/types/country';
import type {
  CapitalLevelsByRegion,
  EndlessBestByRegion,
  FlagLevelsByRegion,
  MapLevelsByRegion,
  MonumentLevelsByRegion,
  OutlineLevelsByRegion,
} from '@/types/regionProgress';
import {
  completedLevelsForRegion,
  computeCombinedLevelsCompleted,
  computeLevelsCompleted,
  formatLevelProgress,
  totalFlagLevelsAllRegions,
  totalFlagLevelsPerRegion,
  totalQuizLevelsAllRegions,
} from '@/types/regionProgress';
import { useTranslation, useRegionName } from '@/i18n';

interface GlobalProgressCardProps {
  region: RegionFilter;
  highlightMode?: GameMode;
  flagLevels: FlagLevelsByRegion;
  capitalLevels: CapitalLevelsByRegion;
  outlineLevels: OutlineLevelsByRegion;
  mapLevels: MapLevelsByRegion;
  monumentLevels: MonumentLevelsByRegion;
  flagEndless: EndlessBestByRegion;
  capitalEndless: EndlessBestByRegion;
  outlineEndless: EndlessBestByRegion;
  mapEndless: EndlessBestByRegion;
  monumentEndless: EndlessBestByRegion;
}

const LEVELS_BY_MODE: Record<
  GameMode,
  keyof Pick<
    GlobalProgressCardProps,
    'flagLevels' | 'capitalLevels' | 'outlineLevels' | 'mapLevels' | 'monumentLevels'
  >
> = {
  flag: 'flagLevels',
  capital: 'capitalLevels',
  outline: 'outlineLevels',
  map: 'mapLevels',
  monument: 'monumentLevels',
};

const ENDLESS_BY_MODE: Record<
  GameMode,
  keyof Pick<
    GlobalProgressCardProps,
    'flagEndless' | 'capitalEndless' | 'outlineEndless' | 'mapEndless' | 'monumentEndless'
  >
> = {
  flag: 'flagEndless',
  capital: 'capitalEndless',
  outline: 'outlineEndless',
  map: 'mapEndless',
  monument: 'monumentEndless',
};

const REGION_EMOJI: Record<RegionFilter, string> = {
  World: '🌍',
  Africa: '🦁',
  Americas: '🗽',
  Asia: '🏯',
  Europe: '🏰',
  Oceania: '🦘',
};

function ProgressBar({
  percent,
  color,
  height = 10,
}: {
  percent: number;
  color: string;
  height?: number;
}) {
  const clamped = Math.min(100, Math.max(0, percent));
  const segments = 10;
  return (
    <View style={[styles.barTrack, { height: height + 4 }]}>
      <View style={[styles.barInner, { height }]}>
        <View style={[styles.barFill, { width: `${clamped}%`, backgroundColor: color }]} />
        {Array.from({ length: segments - 1 }, (_, i) => (
          <View
            key={i}
            style={[styles.barSegment, { left: `${((i + 1) / segments) * 100}%` }]}
          />
        ))}
      </View>
    </View>
  );
}

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function animateToggle() {
  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
}

export function GlobalProgressCard({
  region,
  highlightMode,
  flagLevels,
  capitalLevels,
  outlineLevels,
  mapLevels,
  monumentLevels,
  flagEndless,
  capitalEndless,
  outlineEndless,
  mapEndless,
  monumentEndless,
}: GlobalProgressCardProps) {
  const { t } = useTranslation();
  const regionName = useRegionName();
  const [expanded, setExpanded] = useState(false);
  const [viewRegion, setViewRegion] = useState(region);
  const [hoveredRegion, setHoveredRegion] = useState<RegionFilter | null>(null);
  const [toggleHovered, setToggleHovered] = useState(false);

  useEffect(() => {
    setViewRegion(region);
  }, [region]);

  const handleToggle = () => {
    animateToggle();
    setExpanded((prev) => !prev);
  };

  const props = {
    flagLevels,
    capitalLevels,
    outlineLevels,
    mapLevels,
    monumentLevels,
    flagEndless,
    capitalEndless,
    outlineEndless,
    mapEndless,
    monumentEndless,
  };

  const totalCompleted = computeCombinedLevelsCompleted(
    flagLevels,
    capitalLevels,
    outlineLevels,
    mapLevels,
    monumentLevels,
  );
  const totalLevels = totalQuizLevelsAllRegions();
  const globalPercent = totalLevels > 0 ? Math.round((totalCompleted / totalLevels) * 100) : 0;

  const perRegionTotal = totalFlagLevelsPerRegion() * 5;
  const regionCompleted = QUIZ_MODES.reduce((sum, meta) => {
    const levels = props[LEVELS_BY_MODE[meta.mode]];
    return sum + completedLevelsForRegion(levels[viewRegion]);
  }, 0);
  const regionPercent =
    perRegionTotal > 0 ? Math.round((regionCompleted / perRegionTotal) * 100) : 0;

  return (
    <View style={styles.cardOuter}>
      <View style={styles.card}>
      <View style={styles.accentStripe} />

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.kicker}>🧭 {t('home.overallProgress')}</Text>
            <Text style={styles.mainStat}>
              {formatLevelProgress(totalCompleted, totalLevels)}
              <Text style={styles.mainStatLabel}> {t('home.levelsShort')}</Text>
            </Text>
          </View>
          <View style={styles.percentBadge}>
            <Text style={styles.percentValue}>{globalPercent}%</Text>
            <Text style={styles.percentLabel}>{t('home.completed')}</Text>
          </View>
        </View>

        <ProgressBar percent={globalPercent} color={colors.primary} height={10} />

        <Pressable
          style={({ pressed }) => [
            styles.toggleRow,
            toggleHovered && styles.toggleRowHovered,
            pressed && styles.toggleRowPressed,
          ]}
          onPress={handleToggle}
          onHoverIn={() => setToggleHovered(true)}
          onHoverOut={() => setToggleHovered(false)}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
        >
          <Text style={[styles.toggleLabel, toggleHovered && styles.toggleLabelHovered]}>
            {expanded ? t('home.hideProgressDetails') : t('home.showProgressDetails')}
          </Text>
          <Text style={[styles.chevron, toggleHovered && styles.chevronHovered]}>
            {expanded ? '▲' : '▼'}
          </Text>
        </Pressable>

        {expanded && (
          <>
        <Text style={styles.sectionLabel}>{t('home.progressByRegion')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.regionScroll}
        >
          {REGIONS.map((r) => {
            const done = QUIZ_MODES.reduce((sum, meta) => {
              const levels = props[LEVELS_BY_MODE[meta.mode]];
              return sum + completedLevelsForRegion(levels[r]);
            }, 0);
            const active = r === viewRegion;
            const hovered = hoveredRegion === r;
            const highlighted = active || hovered;
            const pct = perRegionTotal > 0 ? Math.round((done / perRegionTotal) * 100) : 0;

            return (
              <Pressable
                key={r}
                onPress={() => {
                  Haptics.selectionAsync();
                  setViewRegion(r);
                }}
                onHoverIn={() => setHoveredRegion(r)}
                onHoverOut={() => setHoveredRegion((prev) => (prev === r ? null : prev))}
                style={({ pressed }) => [
                  styles.regionChip,
                  highlighted && styles.regionChipHighlighted,
                  pressed && styles.regionChipPressed,
                ]}
              >
                <Text style={styles.regionChipEmoji}>{REGION_EMOJI[r]}</Text>
                <Text style={[styles.regionChipName, highlighted && styles.regionChipNameHighlighted]}>
                  {regionName(r)}
                </Text>
                <Text style={[styles.regionChipStat, highlighted && styles.regionChipStatHighlighted]}>
                  {formatLevelProgress(done, perRegionTotal)} · {pct}%
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.sectionLabel}>{t('home.progressByMode')}</Text>
        {QUIZ_MODES.map((meta) => {
          const levels = props[LEVELS_BY_MODE[meta.mode]];
          const completed = computeLevelsCompleted(levels);
          const total = totalFlagLevelsAllRegions();
          const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
          const regionDone = completedLevelsForRegion(levels[viewRegion]);
          const regionEndless = props[ENDLESS_BY_MODE[meta.mode]][viewRegion];
          const active = highlightMode === meta.mode;

          return (
            <View
              key={meta.mode}
              style={[styles.modeRow, active && { borderColor: meta.color, backgroundColor: colors.panelItemActive }]}
            >
              <View style={styles.modeRowTop}>
                <Text style={styles.modeEmoji}>{meta.emoji}</Text>
                <Text style={styles.modeName}>
                  {t(meta.titleKey)}
                </Text>
                <Text style={[styles.modeFraction, active && styles.modeFractionActive]}>
                  {formatLevelProgress(completed, total)}
                </Text>
              </View>
              <ProgressBar percent={percent} color={meta.color} height={6} />
              <Text style={styles.modeDetail}>
                {t('home.modeRegionDetail', {
                  region: regionName(viewRegion),
                  done: regionDone,
                  total: totalFlagLevelsPerRegion(),
                })}
                {regionEndless > 0 ? ` · ♾️ ${regionEndless}` : ''}
              </Text>
            </View>
          );
        })}

        <View style={styles.regionSummary}>
          <Text style={styles.regionSummaryTitle}>
            📍 {t('home.regionSummary', { region: regionName(viewRegion) })}
          </Text>
          <Text style={styles.regionSummaryStat}>
            {formatLevelProgress(regionCompleted, perRegionTotal)} · {regionPercent}%
          </Text>
        </View>
          </>
        )}
      </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    position: 'relative',
  },
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: stroke.medium,
    borderColor: colors.panelBorder,
    backgroundColor: colors.panel,
  },
  accentStripe: {
    height: 5,
    backgroundColor: colors.primary,
  },
  body: {
    padding: spacing.md,
    gap: spacing.sm + 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerLeft: {
    flex: 1,
    gap: 4,
  },
  kicker: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  mainStat: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  mainStatLabel: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '700',
  },
  percentBadge: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderWidth: stroke.medium,
    borderColor: colors.primary,
    minWidth: 64,
  },
  percentValue: {
    color: colors.textOnSurface,
    fontSize: 22,
    fontWeight: '900',
  },
  percentLabel: {
    color: colors.textMutedOnSurface,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  barTrack: {
    width: '100%',
    backgroundColor: colors.panelItem,
    borderRadius: radius.full,
    padding: 2,
    borderWidth: stroke.thin,
    borderColor: colors.panelBorder,
  },
  barInner: {
    width: '100%',
    borderRadius: radius.full,
    overflow: 'hidden',
    backgroundColor: colors.panelDivider,
    position: 'relative',
  },
  barFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  barSegment: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: colors.panelBorder,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    marginTop: -2,
    borderRadius: radius.sm,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : null),
  },
  toggleRowHovered: {
    backgroundColor: colors.panelItem,
  },
  toggleRowPressed: {
    opacity: 0.92,
  },
  toggleLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  toggleLabelHovered: {
    color: colors.text,
  },
  chevron: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
  },
  chevronHovered: {
    color: colors.primaryLight,
  },
  sectionLabel: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  regionScroll: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  regionChip: {
    minWidth: 88,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.panelBorder,
    backgroundColor: colors.panelItem,
    gap: 2,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : null),
  },
  regionChipHighlighted: {
    borderColor: colors.primary,
    backgroundColor: colors.panelItemActive,
  },
  regionChipPressed: {
    opacity: 0.92,
  },
  regionChipEmoji: {
    fontSize: 18,
  },
  regionChipName: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
  },
  regionChipNameHighlighted: {
    color: colors.text,
  },
  regionChipStat: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  regionChipStatHighlighted: {
    color: colors.primaryLight,
  },
  modeRow: {
    gap: 6,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  modeRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  modeEmoji: {
    fontSize: 16,
  },
  modeName: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  modeFraction: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  modeFractionActive: {
    color: colors.primaryLight,
  },
  modeDetail: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  regionSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.panelItem,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    marginTop: 2,
    borderWidth: 1,
    borderColor: colors.panelBorder,
  },
  regionSummaryTitle: {
    flex: 1,
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  regionSummaryStat: {
    color: colors.primaryLight,
    fontSize: 13,
    fontWeight: '900',
  },
});
