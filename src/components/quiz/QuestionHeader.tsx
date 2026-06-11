import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, stroke } from '@/constants/theme';
import { StatPill } from '@/components/ui/StatPill';
import { useTranslation, useRegionName } from '@/i18n';
import type { RegionFilter } from '@/types/country';
import { TOTAL_ROUNDS } from '@/types/country';

interface QuestionHeaderProps {
  prompt: string;
  currentRound: number;
  streak: number;
  totalRounds?: number;
  level?: number | null;
  region?: RegionFilter;
  timeLeft?: number;
  timeLimit?: number;
  isEndless?: boolean;
  failCount?: number;
  maxFails?: number;
}

export function QuestionHeader({
  prompt,
  currentRound,
  streak,
  totalRounds = TOTAL_ROUNDS,
  level,
  region,
  timeLeft,
  timeLimit,
  isEndless = false,
  failCount = 0,
  maxFails = 3,
}: QuestionHeaderProps) {
  const { t } = useTranslation();
  const regionName = useRegionName();
  const progress = isEndless ? 0 : (currentRound / totalRounds) * 100;
  const showTimer = timeLeft != null && timeLimit != null;
  const timerRatio = showTimer ? timeLeft / timeLimit : 0;
  const timerUrgent = showTimer && timeLeft <= 3;

  return (
    <View style={styles.container}>
      <View style={styles.hud}>
        {region != null && (
          <StatPill
            icon="🗺️"
            label={t('common.region')}
            value={regionName(region)}
            accent={colors.outline}
            compact
          />
        )}
        {level != null && !isEndless && (
          <StatPill icon="🎮" label={t('common.level')} value={level} accent={colors.primary} compact />
        )}
        {isEndless && (
          <StatPill
            icon="💔"
            label={t('common.misses')}
            value={`${failCount}/${maxFails}`}
            accent={failCount >= maxFails - 1 ? colors.error : colors.warning}
            compact
          />
        )}
        {streak > 1 && (
          <StatPill icon="🔥" label={t('common.streak')} value={streak} accent={colors.warning} compact />
        )}
      </View>

      {showTimer && (
        <View style={[styles.timerTrack, timerUrgent && styles.timerTrackUrgent]}>
          <View
            style={[
              styles.timerFill,
              {
                width: `${timerRatio * 100}%`,
                backgroundColor: timerUrgent ? colors.error : colors.warning,
              },
            ]}
          />
          <Text style={[styles.timerLabel, timerUrgent && styles.timerLabelUrgent]}>
            ⏱️ {t('quiz.timer', { time: timeLeft })}
          </Text>
        </View>
      )}

      <View style={styles.progressTrack}>
        {!isEndless && <View style={[styles.progressFill, { width: `${progress}%` }]} />}
        <Text style={styles.progressLabel}>
          {isEndless
            ? t('quiz.questionEndless', { current: currentRound + 1 })
            : t('quiz.questionOf', { current: currentRound + 1, total: totalRounds })}
        </Text>
      </View>

      <View style={styles.promptOuter}>
        <View style={styles.promptEdge} />
        <View style={styles.promptCard}>
          <Text style={styles.promptLabel}>🧭 {t('quiz.challenge')}</Text>
          <Text style={styles.prompt}>{prompt}</Text>
        </View>
      </View>
    </View>
  );
}

const PROMPT_DEPTH = 4;

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm + 2,
  },
  hud: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  progressTrack: {
    height: 28,
    backgroundColor: colors.surfaceGlass,
    borderRadius: radius.full,
    overflow: 'hidden',
    justifyContent: 'center',
    borderWidth: stroke.medium,
    borderColor: colors.surfaceGlassBorder,
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.success,
    borderRadius: radius.full,
    opacity: 0.9,
  },
  progressLabel: {
    textAlign: 'center',
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  timerTrack: {
    height: 32,
    backgroundColor: colors.surfaceGlass,
    borderRadius: radius.full,
    overflow: 'hidden',
    justifyContent: 'center',
    borderWidth: stroke.medium,
    borderColor: colors.warning,
  },
  timerTrackUrgent: {
    borderColor: colors.error,
  },
  timerFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: radius.full,
    opacity: 0.85,
  },
  timerLabel: {
    textAlign: 'center',
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  timerLabelUrgent: {
    color: colors.white,
  },
  promptOuter: {
    position: 'relative',
    marginBottom: PROMPT_DEPTH,
  },
  promptEdge: {
    position: 'absolute',
    left: stroke.thin,
    right: stroke.thin,
    bottom: 0,
    height: PROMPT_DEPTH,
    backgroundColor: colors.strokeDark,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    opacity: 0.6,
  },
  promptCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: stroke.medium,
    borderColor: colors.strokeDark,
    gap: spacing.xs,
    marginBottom: PROMPT_DEPTH,
  },
  promptLabel: {
    color: colors.textMutedOnSurface,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  prompt: {
    color: colors.textOnSurface,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
  },
});
