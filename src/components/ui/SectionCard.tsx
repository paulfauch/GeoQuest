import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radius, shadows, spacing } from '@/constants/theme';

interface SectionCardProps extends ViewProps {
  children: React.ReactNode;
  accentColor?: string;
}

export function SectionCard({ children, style, accentColor = colors.primary, ...props }: SectionCardProps) {
  return (
    <View style={[styles.card, shadows.card, style]} {...props}>
      <View style={[styles.accentStripe, { backgroundColor: accentColor }]} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.borderOnSurface,
    overflow: 'hidden',
  },
  accentStripe: {
    height: 4,
    width: '100%',
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
});
