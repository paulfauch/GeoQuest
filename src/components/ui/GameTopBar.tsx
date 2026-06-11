import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { getModeMeta } from '@/constants/modes';
import { colors, radius, spacing, stroke } from '@/constants/theme';
import type { GameMode } from '@/types/country';
import { useTranslation } from '@/i18n';

interface GameTopBarProps {
  mode: GameMode;
  score: number;
  onBack: () => void;
}

export function GameTopBar({ mode, score, onBack }: GameTopBarProps) {
  const { t } = useTranslation();
  const meta = getModeMeta(mode);

  return (
    <View style={styles.bar}>
      <Pressable
        style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onBack();
        }}
        hitSlop={8}
      >
        <Text style={styles.backText}>←</Text>
      </Pressable>

      <View style={[styles.modeBadge, { borderColor: meta.color }]}>
        <View style={[styles.modeEmojiBubble, { backgroundColor: meta.color }]}>
          <Text style={styles.modeEmoji}>{meta.emoji}</Text>
        </View>
        <Text style={styles.modeTitle} numberOfLines={1}>
          {t(meta.titleKey)}
        </Text>
      </View>

      <View style={styles.scoreBadge}>
        <Text style={styles.scoreLabel}>⭐ {t('common.score')}</Text>
        <Text style={styles.scoreValue}>{score}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.medium,
    borderColor: colors.strokeDark,
    marginBottom: 3,
  },
  backBtnPressed: {
    transform: [{ translateY: 2 }],
  },
  backText: {
    color: colors.textOnSurface,
    fontSize: 18,
    fontWeight: '900',
  },
  modeBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: stroke.medium,
    borderColor: colors.strokeDark,
  },
  modeEmojiBubble: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeEmoji: {
    fontSize: 14,
  },
  modeTitle: {
    flex: 1,
    color: colors.textOnSurface,
    fontSize: 13,
    fontWeight: '900',
  },
  scoreBadge: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: stroke.medium,
    borderColor: colors.primaryDark,
    minWidth: 56,
    marginBottom: 3,
  },
  scoreLabel: {
    color: colors.textOnSurface,
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
    opacity: 0.8,
  },
  scoreValue: {
    color: colors.textOnSurface,
    fontSize: 18,
    fontWeight: '900',
  },
});
