import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { QUIZ_MODES } from '@/constants/modes';
import { colors, radius, spacing } from '@/constants/theme';
import type { GameMode } from '@/types/country';
import { useTranslation } from '@/i18n';

interface QuizModeTabsProps {
  selected: GameMode;
  unlockedLevels: Record<GameMode, number>;
  onSelect: (mode: GameMode) => void;
}

export function QuizModeTabs({ selected, unlockedLevels, onSelect }: QuizModeTabsProps) {
  const { t } = useTranslation();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      {QUIZ_MODES.map((meta) => {
        const active = meta.mode === selected;
        return (
          <Pressable
            key={meta.mode}
            onPress={() => {
              Haptics.selectionAsync();
              onSelect(meta.mode);
            }}
            style={[
              styles.tab,
              active ? styles.tabActive : styles.tabIdle,
              active && { borderColor: meta.color },
            ]}
          >
            <Text style={styles.emoji}>{meta.emoji}</Text>
            <View style={styles.textBlock}>
              <Text
                style={[
                  styles.title,
                  active ? { color: meta.color } : styles.titleIdle,
                ]}
              >
                {t(meta.titleKey)}
              </Text>
              <Text
                style={[styles.desc, active ? styles.descActive : styles.descIdle]}
                numberOfLines={1}
              >
                {t(meta.descKey)}
              </Text>
            </View>
            <View
              style={[
                styles.levelBadge,
                active
                  ? { backgroundColor: meta.color }
                  : { backgroundColor: colors.surfaceGlass },
              ]}
            >
              <Text style={[styles.levelText, active && styles.levelTextActive]}>
                {unlockedLevels[meta.mode]}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  tab: {
    width: 150,
    flexDirection: 'column',
    gap: spacing.xs,
    padding: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 2,
  },
  tabIdle: {
    backgroundColor: colors.surfaceGlass,
    borderColor: colors.surfaceGlassBorder,
  },
  tabActive: {
    backgroundColor: colors.surface,
  },
  emoji: {
    fontSize: 22,
  },
  textBlock: {
    gap: 2,
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '800',
  },
  titleIdle: {
    color: colors.text,
  },
  desc: {
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 13,
  },
  descIdle: {
    color: colors.textMuted,
  },
  descActive: {
    color: colors.textMutedOnSurface,
  },
  levelBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  levelText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
  },
  levelTextActive: {
    color: colors.white,
  },
});
