import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, shadows, spacing } from '@/constants/theme';

type GameButtonVariant = 'primary' | 'success' | 'secondary';

interface GameButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: GameButtonVariant;
  style?: StyleProp<ViewStyle>;
}

const variantStyles = {
  primary: {
    face: colors.primary,
    edge: colors.primaryDark,
    text: colors.white,
  },
  success: {
    face: colors.success,
    edge: colors.successDark,
    text: colors.white,
  },
  secondary: {
    face: colors.surface,
    edge: colors.borderOnSurface,
    text: colors.textOnSurface,
  },
};

export function GameButton({ label, variant = 'primary', style, ...props }: GameButtonProps) {
  const palette = variantStyles[variant];

  return (
    <Pressable
      style={({ pressed }) => [styles.wrapper, pressed && styles.pressed, style]}
      {...props}
    >
      <View style={[styles.edge, { backgroundColor: palette.edge }]} />
      <View style={[styles.face, { backgroundColor: palette.face }]}>
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    ...shadows.button,
  },
  pressed: {
    transform: [{ translateY: 3 }],
  },
  face: {
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    marginBottom: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  edge: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 5,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  label: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
