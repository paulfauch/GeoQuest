import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radius, shadows, spacing, stroke } from '@/constants/theme';

interface PlayButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  color?: string;
  edgeColor?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function PlayButton({
  label,
  color = colors.accentBlue,
  edgeColor = colors.accentBlueDark,
  disabled = false,
  style,
  onPress,
  ...props
}: PlayButtonProps) {
  const depth = stroke.buttonDepth;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.wrapper,
        pressed && !disabled && { transform: [{ translateY: depth - 2 }] },
        disabled && styles.disabled,
        style,
      ]}
      onPress={(event) => {
        if (disabled) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress?.(event);
      }}
      disabled={disabled}
      {...props}
    >
      <View style={[styles.edge, { backgroundColor: edgeColor, height: depth }]} />
      <View style={[styles.face, { backgroundColor: color, borderColor: edgeColor, marginBottom: depth }]}>
        <Text style={styles.playIcon}>▶</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    ...shadows.button,
  },
  disabled: {
    opacity: 0.5,
  },
  face: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    borderWidth: stroke.thin,
  },
  edge: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  playIcon: {
    fontSize: 14,
    color: colors.white,
    fontWeight: '900',
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 0.1,
  },
});
