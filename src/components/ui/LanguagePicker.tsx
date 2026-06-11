import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';
import { LOCALE_FLAGS, LOCALE_LABELS, LOCALES, type SupportedLocale } from '@/types/settings';

interface LanguagePickerProps {
  selected: SupportedLocale;
  onSelect: (locale: SupportedLocale) => void;
}

export function LanguagePicker({ selected, onSelect }: LanguagePickerProps) {
  return (
    <View style={styles.container}>
      {LOCALES.map((locale) => {
        const active = locale === selected;
        return (
          <Pressable
            key={locale}
            onPress={() => onSelect(locale)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={styles.flag}>{LOCALE_FLAGS[locale]}</Text>
            <Text style={[styles.label, active && styles.labelActive]}>
              {LOCALE_LABELS[locale]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    minWidth: '47%',
    flexGrow: 1,
  },
  chipActive: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.primary,
  },
  flag: {
    fontSize: 20,
  },
  label: {
    color: colors.textMutedOnSurface,
    fontSize: 14,
    fontWeight: '700',
  },
  labelActive: {
    color: colors.primary,
  },
});
