import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing } from '@/constants/theme';

interface GameCardProps {
  title: string;
  description: string;
  color: string;
  emoji: string;
  onPress: () => void;
  badge?: string;
}

export function GameCard({ title, description, color, emoji, onPress, badge }: GameCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrapper, pressed && styles.pressed]}
    >
      <View style={[styles.card, shadows.card]}>
        <View style={[styles.emojiBubble, { backgroundColor: `${color}22`, borderColor: color }]}>
          <Text style={styles.emoji}>{emoji}</Text>
        </View>
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            {badge && (
              <View style={[styles.badge, { backgroundColor: color }]}>
                <Text style={styles.badgeText}>⭐ {badge}</Text>
              </View>
            )}
          </View>
          <Text style={styles.description}>{description}</Text>
        </View>
        <View style={[styles.playBtn, { backgroundColor: color }]}>
          <Text style={styles.playBtnText}>▶</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 2,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.92,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
  },
  emojiBubble: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  emoji: {
    fontSize: 28,
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: 4,
  },
  title: {
    color: colors.textOnSurface,
    fontSize: 17,
    fontWeight: '800',
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  badgeText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '800',
  },
  description: {
    color: colors.textMutedOnSurface,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 2,
  },
});
