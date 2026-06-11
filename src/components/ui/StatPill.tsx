import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';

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
  accent = colors.gold,
  compact = false,
}: StatPillProps) {
  return (
    <View style={[styles.pill, compact && styles.pillCompact, { borderColor: accent }]}>
      <Text style={[styles.icon, compact && styles.iconCompact]}>{icon}</Text>
      <View>
        <Text style={[styles.label, compact && styles.labelCompact]}>{label}</Text>
        <Text style={[styles.value, compact && styles.valueCompact, { color: accent }]}>{value}</Text>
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 2,
  },
  pillCompact: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    gap: spacing.xs + 2,
  },
  icon: {
    fontSize: 20,
  },
  iconCompact: {
    fontSize: 16,
  },
  label: {
    color: colors.textMutedOnSurface,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  labelCompact: {
    fontSize: 9,
  },
  value: {
    fontSize: 16,
    fontWeight: '800',
  },
  valueCompact: {
    fontSize: 14,
  },
});
