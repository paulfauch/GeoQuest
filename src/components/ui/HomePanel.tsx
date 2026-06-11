import { StyleSheet, Text, View, type ViewProps } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';

interface HomePanelProps extends ViewProps {
  children: React.ReactNode;
}

export function HomePanel({ children, style, ...props }: HomePanelProps) {
  return (
    <View style={[styles.panel, style]} {...props}>
      {children}
    </View>
  );
}

interface HomeStepHeaderProps {
  step: number;
  stepLabel: string;
  title?: string;
  hint?: string;
}

export function HomeStepHeader({ step, stepLabel, title, hint }: HomeStepHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.stepRow}>
        <View style={styles.stepBadge}>
          <Text style={styles.stepNumber}>{step}</Text>
        </View>
        <Text style={styles.stepLabel}>{stepLabel}</Text>
      </View>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.panel,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.panelBorder,
    padding: spacing.md,
    gap: spacing.md,
  },
  header: {
    gap: spacing.xs,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    backgroundColor: colors.accentBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumber: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '900',
  },
  stepLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  hint: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
});
