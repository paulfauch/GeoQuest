import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing, stroke } from '@/constants/theme';

interface OptionGridProps {
  children: ReactNode[];
  keys?: string[];
  onSelect: (index: number) => void;
  disabled?: boolean;
  selectedIndex?: number | null;
  showResult?: boolean;
  correctIndex?: number;
  transparentOptions?: boolean;
}

const OPTION_DEPTH = 5;

export function OptionGrid({
  children,
  keys,
  onSelect,
  disabled = false,
  selectedIndex = null,
  showResult = false,
  correctIndex,
  transparentOptions = false,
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
              styles.optionOuter,
              compact && styles.optionOuterCompact,
              pressed && !disabled && styles.pressed,
            ]}
          >
            <View
              style={[
                styles.option,
                compact && styles.optionCompact,
                shadows.card,
                transparentOptions && styles.optionTransparent,
                isSelected && styles.selected,
                transparentOptions && isSelected && styles.selectedTransparent,
                isCorrect && styles.correct,
                isWrong && styles.wrong,
              ]}
            >
              {child}
            </View>
            <View
              style={[
                styles.optionEdge,
                isCorrect && { backgroundColor: colors.successDark },
                isWrong && { backgroundColor: colors.errorDark },
                isSelected && !showResult && { backgroundColor: colors.primaryDark },
                !isSelected && !isCorrect && !isWrong && { backgroundColor: colors.strokeDark },
              ]}
            />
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
  optionOuter: {
    width: '47%',
    position: 'relative',
    marginBottom: OPTION_DEPTH,
  },
  optionOuterCompact: {
    width: '31%',
  },
  option: {
    minHeight: 118,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: stroke.medium,
    borderColor: colors.strokeDark,
    overflow: 'hidden',
    alignItems: 'stretch',
    justifyContent: 'center',
    padding: spacing.sm,
    marginBottom: OPTION_DEPTH,
  },
  optionCompact: {
    minHeight: 92,
    padding: spacing.xs,
  },
  optionTransparent: {
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  optionEdge: {
    position: 'absolute',
    left: stroke.thin,
    right: stroke.thin,
    bottom: 0,
    height: OPTION_DEPTH,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    opacity: 0.7,
  },
  pressed: {
    transform: [{ translateY: 3 }],
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceSoft,
  },
  selectedTransparent: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  correct: {
    borderColor: colors.success,
    backgroundColor: colors.successLight,
  },
  wrong: {
    borderColor: colors.error,
    backgroundColor: colors.errorLight,
  },
});

