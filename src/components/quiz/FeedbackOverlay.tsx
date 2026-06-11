import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing } from '@/constants/theme';
import { useTranslation } from '@/i18n';

interface FeedbackOverlayProps {
  visible: boolean;
  correct: boolean;
  message?: string;
}

export function FeedbackOverlay({ visible, correct, message }: FeedbackOverlayProps) {
  const { t } = useTranslation();

  if (!visible) return null;

  return (
    <View style={styles.wrapper} pointerEvents="none">
      <View style={[styles.card, shadows.card, correct ? styles.correct : styles.wrong]}>
        <Text style={styles.emoji}>{correct ? '🎉' : '😅'}</Text>
        <View style={styles.textBlock}>
          <Text style={styles.title}>{correct ? t('feedback.niceOne') : t('feedback.notQuite')}</Text>
          <Text style={styles.text} numberOfLines={2}>
            {message ?? (correct ? t('feedback.correct') : t('feedback.wrong'))}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    right: spacing.md,
    zIndex: 100,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderBottomWidth: 6,
  },
  correct: {
    backgroundColor: colors.success,
    borderColor: colors.successDark,
  },
  wrong: {
    backgroundColor: colors.error,
    borderColor: colors.errorDark,
  },
  emoji: {
    fontSize: 32,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '800',
  },
  text: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
});
