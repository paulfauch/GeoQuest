import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, stroke } from '@/constants/theme';

interface StatPillProps {
  icon: string;
  label: string;
  value: string | number;
  accent?: string;
  compact?: boolean;
}

export function StatPill({
  icon,
  label,
  value,
  accent = colors.primary,
  compact = false,
}: StatPillProps) {
  return (
    <View style={[styles.pill, compact && styles.pillCompact, { borderColor: accent }]}>
      <View style={[styles.iconBubble, { backgroundColor: accent }]}>
        <Text style={[styles.icon, compact && styles.iconCompact]}>{icon}</Text>
      </View>
      <View>
        <Text style={[styles.label, compact && styles.labelCompact]}>{label}</Text>
        <Text style={[styles.value, compact && styles.valueCompact, { color: colors.textOnSurface }]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    paddingRight: spacing.md,
    borderRadius: radius.full,
    borderWidth: stroke.medium,
    borderColor: colors.strokeDark,
  },
  pillCompact: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.xs + 2,
  },
  iconBubble: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 14,
  },
  iconCompact: {
    fontSize: 12,
  },
  label: {
    color: colors.textMutedOnSurface,
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  labelCompact: {
    fontSize: 8,
  },
  value: {
    fontSize: 15,
    fontWeight: '900',
  },
  valueCompact: {
    fontSize: 13,
  },
});
