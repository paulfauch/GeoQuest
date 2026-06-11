import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radius, shadows, spacing, stroke } from '@/constants/theme';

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
    text: colors.textOnSurface,
  },
  success: {
    face: colors.success,
    edge: colors.successDark,
    text: colors.white,
  },
  secondary: {
    face: colors.surface,
    edge: colors.strokeDark,
    text: colors.textOnSurface,
  },
};

export function GameButton({ label, variant = 'primary', style, onPress, ...props }: GameButtonProps) {
  const palette = variantStyles[variant];
  const depth = stroke.buttonDepth;

  return (
    <Pressable
      style={({ pressed }) => [styles.wrapper, pressed && { transform: [{ translateY: depth - 2 }] }, style]}
      onPress={(event) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress?.(event);
      }}
      {...props}
    >
      <View style={[styles.edge, { backgroundColor: palette.edge, height: depth }]} />
      <View
        style={[
          styles.face,
          {
            backgroundColor: palette.face,
            borderColor: palette.edge,
            marginBottom: depth,
          },
        ]}
      >
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    ...shadows.button,
  },
  face: {
    borderRadius: radius.lg,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.medium,
  },
  edge: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  label: {
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
});
