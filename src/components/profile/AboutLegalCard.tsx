import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { APP_VERSION, PRIVACY_POLICY_URL, SUPPORT_EMAIL } from '@/constants/app';
import { colors, radius, shadows, spacing } from '@/constants/theme';
import { useTranslation } from '@/i18n';

export function AboutLegalCard() {
  const { t } = useTranslation();
  const version = APP_VERSION;
  const buildNumber =
    Constants.expoConfig?.android?.versionCode ?? Constants.nativeBuildVersion ?? '—';

  const openPrivacy = () => {
    Linking.openURL(PRIVACY_POLICY_URL).catch(() => undefined);
  };

  const openSupport = () => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}`).catch(() => undefined);
  };

  return (
    <View style={[styles.card, shadows.card]}>
      <Text style={styles.title}>ℹ️ {t('about.title')}</Text>
      <Text style={styles.row}>
        {t('about.version')}: {version} ({buildNumber})
      </Text>
      <Text style={styles.hint}>{t('about.dataCredit')}</Text>

      <Pressable style={styles.linkRow} onPress={openPrivacy}>
        <Text style={styles.linkText}>{t('about.privacyPolicy')}</Text>
        <Text style={styles.linkArrow}>›</Text>
      </Pressable>

      <Pressable style={styles.linkRow} onPress={openSupport}>
        <Text style={styles.linkText}>{t('about.contact')}</Text>
        <Text style={styles.linkArrow}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    gap: spacing.sm,
  },
  title: {
    color: colors.textOnSurface,
    fontSize: 16,
    fontWeight: '800',
  },
  row: {
    color: colors.textMutedOnSurface,
    fontSize: 13,
    fontWeight: '600',
  },
  hint: {
    color: colors.textMutedOnSurface,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.borderOnSurface,
    marginTop: spacing.xs,
  },
  linkText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  linkArrow: {
    color: colors.textMutedOnSurface,
    fontSize: 18,
    fontWeight: '700',
  },
});
