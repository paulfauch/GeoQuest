import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { getModeMeta } from '@/constants/modes';
import { colors, radius, spacing } from '@/constants/theme';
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
        style={styles.backBtn}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onBack();
        }}
        hitSlop={8}
      >
        <Text style={styles.backText}>← {t('common.back')}</Text>
      </Pressable>

      <View style={[styles.modeBadge, { borderColor: meta.color }]}>
        <Text style={styles.modeEmoji}>{meta.emoji}</Text>
        <Text style={styles.modeTitle} numberOfLines={1}>
          {t(meta.titleKey)}
        </Text>
      </View>

      <View style={styles.scoreBadge}>
        <Text style={styles.scoreLabel}>{t('common.score')}</Text>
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
    paddingVertical: spacing.xs,
    paddingRight: spacing.xs,
  },
  backText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  modeBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 2,
  },
  modeEmoji: {
    fontSize: 16,
  },
  modeTitle: {
    flex: 1,
    color: colors.textOnSurface,
    fontSize: 13,
    fontWeight: '800',
  },
  scoreBadge: {
    alignItems: 'flex-end',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.accent,
    minWidth: 52,
  },
  scoreLabel: {
    color: colors.textMutedOnSurface,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  scoreValue: {
    color: colors.accentDark,
    fontSize: 16,
    fontWeight: '900',
  },
});
