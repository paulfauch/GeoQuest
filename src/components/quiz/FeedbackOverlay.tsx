import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing, stroke } from '@/constants/theme';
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
      <View style={styles.outer}>
        <View style={[styles.edge, correct ? styles.edgeCorrect : styles.edgeWrong]} />
        <View style={[styles.card, shadows.card, correct ? styles.correct : styles.wrong]}>
          <View style={styles.emojiBubble}>
            <Text style={styles.emoji}>{correct ? '🎉' : '😅'}</Text>
          </View>
          <View style={styles.textBlock}>
            <Text style={styles.title}>{correct ? t('feedback.niceOne') : t('feedback.notQuite')}</Text>
            <Text style={styles.text} numberOfLines={2}>
              {message ?? (correct ? t('feedback.correct') : t('feedback.wrong'))}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const DEPTH = stroke.buttonDepth;

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    right: spacing.md,
    zIndex: 100,
  },
  outer: {
    position: 'relative',
    marginBottom: DEPTH,
  },
  edge: {
    position: 'absolute',
    left: stroke.thin,
    right: stroke.thin,
    bottom: 0,
    height: DEPTH,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  edgeCorrect: {
    backgroundColor: colors.successDark,
  },
  edgeWrong: {
    backgroundColor: colors.errorDark,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: stroke.medium,
    marginBottom: DEPTH,
  },
  correct: {
    backgroundColor: colors.success,
    borderColor: colors.successDark,
  },
  wrong: {
    backgroundColor: colors.error,
    borderColor: colors.errorDark,
  },
  emojiBubble: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 28,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '900',
  },
  text: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
});
