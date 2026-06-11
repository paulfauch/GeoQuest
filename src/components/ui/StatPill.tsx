import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';

interface StatPillProps {
  icon: string;
  label: string;
  value: string | number;
  accent?: string;
}

export function StatPill({ icon, label, value, accent = colors.gold }: StatPillProps) {
  return (
    <View style={[styles.pill, { borderColor: accent }]}>
      <Text style={styles.icon}>{icon}</Text>
      <View>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, { color: accent }]}>{value}</Text>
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
  icon: {
    fontSize: 20,
  },
  label: {
    color: colors.textMutedOnSurface,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 16,
    fontWeight: '800',
  },
});
