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
    minHeight: 124,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.borderOnSurface,
    borderBottomWidth: 6,
    overflow: 'hidden',
    alignItems: 'stretch',
    justifyContent: 'center',
    padding: spacing.sm,
  },
  pressed: {
    transform: [{ translateY: 3 }],
    borderBottomWidth: 3,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: '#EEF2FF',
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
