import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { QUIZ_MODES } from '@/constants/modes';
import { colors, radius, spacing } from '@/constants/theme';
import type { GameMode } from '@/types/country';
import { useTranslation } from '@/i18n';

const SCREEN_W = Dimensions.get('window').width;
const CARD_W = Math.round(SCREEN_W * 0.44);
const CARD_GAP = spacing.sm;

interface QuizModeTabsProps {
  selected: GameMode;
  unlockedLevels: Record<GameMode, number>;
  disabledModes?: GameMode[];
  onSelect: (mode: GameMode) => void;
}

export function QuizModeTabs({ selected, unlockedLevels, disabledModes = [], onSelect }: QuizModeTabsProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={CARD_W + CARD_GAP}
        snapToAlignment="start"
        contentContainerStyle={styles.scroll}
      >
        {QUIZ_MODES.map((meta) => {
          const active = meta.mode === selected;
          const disabled = disabledModes.includes(meta.mode);
          return (
            <Pressable
              key={meta.mode}
              onPress={() => {
                if (disabled) return;
                Haptics.selectionAsync();
                onSelect(meta.mode);
              }}
              style={[
                styles.tab,
                { width: CARD_W },
                active && styles.tabActive,
                disabled && styles.tabDisabled,
              ]}
            >
              <Text style={styles.emoji}>{meta.emoji}</Text>
              <Text style={[styles.title, active && styles.titleActive]}>
                {t(meta.titleKey)}
              </Text>
              <Text style={styles.desc} numberOfLines={2}>
                {t(meta.descKey)}
              </Text>
              <View style={[styles.levelBadge, active && styles.levelBadgeActive]}>
                <Text style={[styles.levelText, active && styles.levelTextActive]}>
                  Lv {unlockedLevels[meta.mode]}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <LinearGradient
        colors={['transparent', colors.panel]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.fadeRight}
        pointerEvents="none"
      />
      <Text style={styles.scrollHint}>›</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    marginHorizontal: -spacing.xs,
  },
  scroll: {
    gap: CARD_GAP,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    paddingRight: spacing.xl,
  },
  tab: {
    minHeight: 128,
    padding: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1.5,
    backgroundColor: colors.panelItem,
    borderColor: colors.panelItemBorder,
    gap: spacing.xs,
  },
  tabActive: {
    backgroundColor: colors.panelItemActive,
    borderColor: colors.accentBlue,
    borderWidth: 2,
  },
  tabDisabled: {
    opacity: 0.45,
  },
  emoji: {
    fontSize: 26,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textSecondary,
  },
  titleActive: {
    color: colors.text,
  },
  desc: {
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 15,
    color: colors.textMuted,
    flex: 1,
  },
  levelBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: colors.panelItem,
  },
  levelBadgeActive: {
    backgroundColor: colors.accentBlue,
  },
  levelText: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
  },
  levelTextActive: {
    color: colors.white,
  },
  fadeRight: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 36,
  },
  scrollHint: {
    position: 'absolute',
    right: 4,
    top: '50%',
    marginTop: -10,
    color: colors.textMuted,
    fontSize: 18,
    fontWeight: '700',
  },
});
