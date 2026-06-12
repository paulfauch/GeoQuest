import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { colors, radius, spacing, stroke } from '@/constants/theme';

interface PlayButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  color?: string;
  edgeColor?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const GRADIENT_TOP = '#C8ED3A';

export function PlayButton({
  label,
  color = colors.accent,
  edgeColor = colors.accentDark,
  disabled = false,
  style,
  onPress,
  ...props
}: PlayButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.wrapper,
        pressed && !disabled && styles.pressed,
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
      <LinearGradient
        colors={[GRADIENT_TOP, color, edgeColor]}
        locations={[0, 0.45, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.face}
      >
        <LinearGradient
          colors={['rgba(255,255,255,0.45)', 'rgba(255,255,255,0.08)', 'transparent']}
          locations={[0, 0.35, 0.7]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.shine}
          pointerEvents="none"
        />
        <View style={styles.iconBubble}>
          <Text style={styles.playIcon}>▶</Text>
        </View>
        <Text style={styles.label} numberOfLines={2}>
          {label}
        </Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
  },
  pressed: {
    transform: [{ scale: 0.97 }, { translateY: 2 }],
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  disabled: {
    opacity: 0.5,
  },
  face: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm + 2,
    borderRadius: radius.xl,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
    borderWidth: stroke.medium,
    borderColor: colors.strokeDark,
    overflow: 'hidden',
  },
  shine: {
    ...StyleSheet.absoluteFillObject,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.thin,
    borderColor: colors.strokeDark,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
  playIcon: {
    fontSize: 15,
    color: colors.textOnSurface,
    fontWeight: '900',
    marginLeft: 2,
  },
  label: {
    flexShrink: 1,
    fontSize: 17,
    fontWeight: '900',
    color: colors.textOnSurface,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
});
