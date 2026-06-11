import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radius, shadows, spacing, stroke } from '@/constants/theme';

interface SectionCardProps extends ViewProps {
  children: React.ReactNode;
  accentColor?: string;
  variant?: 'surface' | 'glass';
}

export function SectionCard({
  children,
  style,
  accentColor = colors.primary,
  variant = 'surface',
  ...props
}: SectionCardProps) {
  const isGlass = variant === 'glass';

  if (isGlass) {
    return (
      <View style={[styles.glassOuter, style]} {...props}>
        <View style={[styles.glassAccent, { backgroundColor: accentColor }]} />
        <View style={styles.glassCard}>{children}</View>
      </View>
    );
  }

  return (
    <View style={[styles.outer, shadows.card, style]} {...props}>
      <View style={[styles.edge, { backgroundColor: colors.strokeDark }]} />
      <View style={styles.card}>
        <View style={[styles.accentStripe, { backgroundColor: accentColor }]} />
        <View style={styles.content}>{children}</View>
      </View>
    </View>
  );
}

const DEPTH = 5;

const styles = StyleSheet.create({
  glassOuter: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.panelBorder,
    backgroundColor: colors.panel,
    gap: 0,
  },
  glassAccent: {
    height: 4,
    width: '100%',
    opacity: 0.9,
  },
  glassCard: {
    padding: spacing.md,
    gap: spacing.md,
  },
  outer: {
    marginBottom: DEPTH,
  },
  edge: {
    position: 'absolute',
    left: stroke.thin,
    right: stroke.thin,
    bottom: 0,
    height: DEPTH,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: stroke.medium,
    borderColor: colors.strokeDark,
    overflow: 'hidden',
    marginBottom: DEPTH,
  },
  accentStripe: {
    height: 6,
    width: '100%',
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
});
