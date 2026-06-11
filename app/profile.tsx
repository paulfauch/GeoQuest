import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenBackground } from '@/components/ui/ScreenBackground';
import { LanguagePicker } from '@/components/ui/LanguagePicker';
import { AboutLegalCard } from '@/components/profile/AboutLegalCard';
import { OnlineProfileCard } from '@/components/profile/OnlineProfileCard';
import { useTranslation, useRegionName } from '@/i18n';
import {
  computeCombinedLevelsCompleted,
  computeLevelsCompleted,
  completedLevelsForRegion,
  formatLevelProgress,
  totalFlagLevelsAllRegions,
  totalFlagLevelsPerRegion,
  totalQuizLevelsAllRegions,
} from '@/types/regionProgress';
import { computeLifetimeAccuracy, useProfileStatsStore } from '@/store/profileStatsStore';
import { useProgressStore } from '@/store/progressStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useAuthStore } from '@/store/authStore';
import { REGIONS } from '@/types/country';
import { colors, radius, shadows, spacing } from '@/constants/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const regionName = useRegionName();
  const locale = useSettingsStore((s) => s.locale);
  const setLocale = useSettingsStore((s) => s.setLocale);
  const flagLevels = useProgressStore((s) => s.flagLevels);
  const capitalLevels = useProgressStore((s) => s.capitalLevels);
  const outlineLevels = useProgressStore((s) => s.outlineLevels);
  const mapLevels = useProgressStore((s) => s.mapLevels);
  const endlessBestByRegion = useProgressStore((s) => s.endlessBestByRegion);
  const capitalEndlessBestByRegion = useProgressStore((s) => s.capitalEndlessBestByRegion);
  const outlineEndlessBestByRegion = useProgressStore((s) => s.outlineEndlessBestByRegion);
  const mapEndlessBestByRegion = useProgressStore((s) => s.mapEndlessBestByRegion);
  const stats = useProfileStatsStore();
  const authUser = useAuthStore((s) => s.user);

  const lifetimeAccuracy = computeLifetimeAccuracy(stats);
  const levelsCompleted = computeCombinedLevelsCompleted(
    flagLevels,
    capitalLevels,
    outlineLevels,
    mapLevels,
  );
  const totalLevels = totalQuizLevelsAllRegions();
  const bestEndless = Math.max(
    ...Object.values(endlessBestByRegion),
    ...Object.values(capitalEndlessBestByRegion),
    ...Object.values(outlineEndlessBestByRegion),
    ...Object.values(mapEndlessBestByRegion),
    0,
  );

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.headerRow}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Text style={styles.backText}>← {t('common.back')}</Text>
            </Pressable>
          </View>

          <View style={styles.hero}>
            <View style={[styles.avatar, authUser && styles.avatarConnected]}>
              <Text style={styles.avatarEmoji}>{authUser ? '☁️' : '🧭'}</Text>
            </View>
            <Text style={styles.title}>{t('profile.title')}</Text>
            {authUser?.email && (
              <Text style={styles.subtitle} numberOfLines={1}>
                {authUser.email}
              </Text>
            )}
          </View>

          <View style={styles.section}>
            <OnlineProfileCard />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📊 {t('profile.stats')}</Text>
            <View style={styles.statsGrid}>
              <StatCard icon="🎮" label={t('profile.gamesPlayed')} value={`${stats.gamesPlayed}`} />
              <StatCard
                icon="🎯"
                label={t('profile.lifetimeAccuracy')}
                value={`${lifetimeAccuracy}%`}
                highlight
              />
              <StatCard
                icon="🏆"
                label={t('profile.levelsCompleted')}
                value={formatLevelProgress(levelsCompleted, totalLevels)}
              />
              <StatCard icon="⭐" label={t('profile.bestEndless')} value={`${bestEndless}`} />
              <StatCard icon="✅" label={t('profile.totalAnswers')} value={`${stats.totalAnswered}`} />
              <StatCard icon="🔥" label={t('common.bestStreak')} value={`${stats.bestStreak}`} />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🗺️ {t('profile.regionProgress')}</Text>
            <View style={[styles.card, shadows.card]}>
              {REGIONS.map((region) => {
                const completed = completedLevelsForRegion(flagLevels[region]);
                const total = totalFlagLevelsPerRegion();
                return (
                <View key={region} style={styles.regionRow}>
                  <View style={styles.regionInfo}>
                    <Text style={styles.regionName}>{regionName(region)}</Text>
                    <Text style={styles.regionDetail}>
                      {t('profile.levelProgress', { completed, total })}
                      {endlessBestByRegion[region] > 0 &&
                        ` · ${t('profile.endlessBest')}: ${endlessBestByRegion[region]}`}
                    </Text>
                  </View>
                  <View style={styles.levelBadge}>
                    <Text style={styles.levelBadgeText}>
                      {formatLevelProgress(completed, total)}
                    </Text>
                  </View>
                </View>
              );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏛️ {t('profile.capitalProgress')}</Text>
            <View style={[styles.card, shadows.card]}>
              {REGIONS.map((region) => {
                const completed = completedLevelsForRegion(capitalLevels[region]);
                const total = totalFlagLevelsPerRegion();
                return (
                  <View key={region} style={styles.regionRow}>
                    <View style={styles.regionInfo}>
                      <Text style={styles.regionName}>{regionName(region)}</Text>
                      <Text style={styles.regionDetail}>
                        {t('profile.levelProgress', { completed, total })}
                        {capitalEndlessBestByRegion[region] > 0 &&
                          ` · ${t('profile.endlessBest')}: ${capitalEndlessBestByRegion[region]}`}
                      </Text>
                    </View>
                    <View style={[styles.levelBadge, styles.capitalBadge]}>
                      <Text style={[styles.levelBadgeText, styles.capitalBadgeText]}>
                        {formatLevelProgress(completed, total)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🗺️ {t('profile.outlineProgress')}</Text>
            <View style={[styles.card, shadows.card]}>
              {REGIONS.map((region) => {
                const completed = completedLevelsForRegion(outlineLevels[region]);
                const total = totalFlagLevelsPerRegion();
                return (
                  <View key={region} style={styles.regionRow}>
                    <View style={styles.regionInfo}>
                      <Text style={styles.regionName}>{regionName(region)}</Text>
                      <Text style={styles.regionDetail}>
                        {t('profile.levelProgress', { completed, total })}
                        {outlineEndlessBestByRegion[region] > 0 &&
                          ` · ${t('profile.endlessBest')}: ${outlineEndlessBestByRegion[region]}`}
                      </Text>
                    </View>
                    <View style={[styles.levelBadge, styles.outlineBadge]}>
                      <Text style={[styles.levelBadgeText, styles.outlineBadgeText]}>
                        {formatLevelProgress(completed, total)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📍 {t('profile.mapProgress')}</Text>
            <View style={[styles.card, shadows.card]}>
              {REGIONS.map((region) => {
                const completed = completedLevelsForRegion(mapLevels[region]);
                const total = totalFlagLevelsPerRegion();
                return (
                  <View key={region} style={styles.regionRow}>
                    <View style={styles.regionInfo}>
                      <Text style={styles.regionName}>{regionName(region)}</Text>
                      <Text style={styles.regionDetail}>
                        {t('profile.levelProgress', { completed, total })}
                        {mapEndlessBestByRegion[region] > 0 &&
                          ` · ${t('profile.endlessBest')}: ${mapEndlessBestByRegion[region]}`}
                      </Text>
                    </View>
                    <View style={[styles.levelBadge, styles.mapBadge]}>
                      <Text style={[styles.levelBadgeText, styles.mapBadgeText]}>
                        {formatLevelProgress(completed, total)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🌐 {t('profile.language')}</Text>
            <Text style={styles.sectionHint}>{t('profile.languageHint')}</Text>
            <View style={[styles.card, shadows.card]}>
              <LanguagePicker selected={locale} onSelect={setLocale} />
            </View>
          </View>

          <View style={styles.section}>
            <AboutLegalCard />
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

function StatCard({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: string;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.statCard, shadows.card, highlight && styles.statCardHighlight]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    paddingVertical: spacing.sm,
    paddingRight: spacing.md,
  },
  backText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarEmoji: {
    fontSize: 40,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
    maxWidth: '100%',
  },
  avatarConnected: {
    borderColor: colors.primaryLight,
  },
  section: {
    gap: spacing.sm,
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
    marginTop: -spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statCard: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    gap: 2,
  },
  statCardHighlight: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceSoft,
  },
  statIcon: {
    fontSize: 22,
  },
  statValue: {
    color: colors.textOnSurface,
    fontSize: 22,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.textMutedOnSurface,
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    gap: spacing.sm,
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderOnSurface,
  },
  regionInfo: {
    flex: 1,
    gap: 2,
  },
  regionName: {
    color: colors.textOnSurface,
    fontSize: 15,
    fontWeight: '800',
  },
  regionDetail: {
    color: colors.textMutedOnSurface,
    fontSize: 12,
    fontWeight: '600',
  },
  levelBadge: {
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  levelBadgeText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  capitalBadge: {
    backgroundColor: colors.surfaceSoft,
  },
  capitalBadgeText: {
    color: colors.capital,
  },
  outlineBadge: {
    backgroundColor: colors.surfaceSoft,
  },
  outlineBadgeText: {
    color: colors.outline,
  },
  mapBadge: {
    backgroundColor: colors.surfaceSoft,
  },
  mapBadgeText: {
    color: colors.map,
  },
});
