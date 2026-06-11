import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';
import type { RegionFilter } from '@/types/country';
import { TOTAL_ROUNDS } from '@/types/country';
import { StatPill } from '@/components/ui/StatPill';

interface QuestionHeaderProps {
  prompt: string;
  currentRound: number;
  score: number;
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
  score,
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
  const progress = isEndless ? 0 : (currentRound / totalRounds) * 100;
  const showTimer = timeLeft != null && timeLimit != null;
  const timerRatio = showTimer ? timeLeft / timeLimit : 0;
  const timerUrgent = showTimer && timeLeft <= 3;

  return (
    <View style={styles.container}>
      <View style={styles.hud}>
        {region != null && (
          <StatPill icon="🗺️" label="Region" value={region} accent={colors.primaryLight} />
        )}
        {level != null && !isEndless && (
          <StatPill icon="🎮" label="Level" value={level} accent={colors.primary} />
        )}
        <StatPill icon="⭐" label="Score" value={score} accent={colors.gold} />
        {isEndless && (
          <StatPill
            icon="💔"
            label="Misses"
            value={`${failCount}/${maxFails}`}
            accent={failCount >= maxFails - 1 ? colors.error : colors.textMutedOnSurface}
          />
        )}
        {streak > 1 && (
          <StatPill icon="🔥" label="Streak" value={streak} accent={colors.warning} />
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
            ⏱️ {timeLeft}s · answer fast for bonus pts!
          </Text>
        </View>
      )}

      <View style={styles.progressTrack}>
        {!isEndless && (
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        )}
        <Text style={styles.progressLabel}>
          {isEndless
            ? `Question ${currentRound + 1} · Endless ♾️`
            : `Question ${currentRound + 1} of ${totalRounds}`}
        </Text>
      </View>

      <View style={styles.promptCard}>
        <Text style={styles.promptLabel}>🧠 Your challenge</Text>
        <Text style={styles.prompt}>{prompt}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  hud: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  progressTrack: {
    height: 28,
    backgroundColor: colors.surfaceDark,
    borderRadius: radius.full,
    overflow: 'hidden',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.success,
    borderRadius: radius.full,
    opacity: 0.85,
  },
  progressLabel: {
    textAlign: 'center',
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  timerTrack: {
    height: 32,
    backgroundColor: colors.surfaceDark,
    borderRadius: radius.full,
    overflow: 'hidden',
    justifyContent: 'center',
    borderWidth: 2,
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
    opacity: 0.9,
  },
  timerLabel: {
    textAlign: 'center',
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  timerLabelUrgent: {
    color: colors.white,
  },
  promptCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    gap: spacing.xs,
  },
  promptLabel: {
    color: colors.textMutedOnSurface,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  prompt: {
    color: colors.textOnSurface,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 26,
  },
});
