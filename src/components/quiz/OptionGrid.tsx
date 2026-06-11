import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing } from '@/constants/theme';

interface OptionGridProps {
  children: ReactNode[];
  keys?: string[];
  onSelect: (index: number) => void;
  disabled?: boolean;
  selectedIndex?: number | null;
  showResult?: boolean;
  correctIndex?: number;
}

export function OptionGrid({
  children,
  keys,
  onSelect,
  disabled = false,
  selectedIndex = null,
  showResult = false,
  correctIndex,
}: OptionGridProps) {
  const compact = children.length > 4;

  return (
    <View style={styles.grid}>
      {children.map((child, index) => {
        const isSelected = selectedIndex === index;
        const isCorrect = showResult && correctIndex === index;
        const isWrong = showResult && isSelected && !isCorrect;

        return (
          <Pressable
            key={keys?.[index] ?? index}
            disabled={disabled}
            onPress={() => onSelect(index)}
            style={({ pressed }) => [
              styles.option,
              compact && styles.optionCompact,
              shadows.card,
              pressed && !disabled && styles.pressed,
              isSelected && styles.selected,
              isCorrect && styles.correct,
              isWrong && styles.wrong,
            ]}
          >
            {child}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  option: {
    width: '47%',
    minHeight: 118,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.borderOnSurface,
    borderBottomWidth: 5,
    overflow: 'hidden',
    alignItems: 'stretch',
    justifyContent: 'center',
    padding: spacing.sm,
  },
  optionCompact: {
    width: '31%',
    minHeight: 92,
    padding: spacing.xs,
  },
  pressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 3,
    opacity: 0.95,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceSoft,
  },
  correct: {
    borderColor: colors.success,
    borderBottomColor: colors.successDark,
    backgroundColor: '#DCFCE7',
  },
  wrong: {
    borderColor: colors.error,
    borderBottomColor: colors.errorDark,
    backgroundColor: '#FEE2E2',
  },
});
