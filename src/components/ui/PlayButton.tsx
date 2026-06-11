import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radius, shadows, spacing } from '@/constants/theme';

interface PlayButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  color?: string;
  edgeColor?: string;
  style?: StyleProp<ViewStyle>;
}

export function PlayButton({
  label,
  color = colors.primary,
  edgeColor = colors.primaryDark,
  style,
  onPress,
  ...props
}: PlayButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.wrapper, pressed && styles.pressed, style]}
      onPress={(event) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress?.(event);
      }}
      {...props}
    >
      <View style={[styles.edge, { backgroundColor: edgeColor }]} />
      <View style={[styles.face, { backgroundColor: color }]}>
        <Text style={styles.label}>{label}</Text>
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
    paddingVertical: spacing.md + 2,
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
    color: colors.white,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
