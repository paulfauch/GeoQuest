import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { colors, radius, spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/i18n';

/** Handles OAuth deep links when the app is opened via geoquest://auth/callback */
export default function AuthCallbackScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const handleOAuthCallback = useAuthStore((s) => s.handleOAuthCallback);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function finish() {
      const url = await Linking.getInitialURL();
      if (url) {
        const result = await handleOAuthCallback(url);
        if (result) {
          setError(result.startsWith('auth.') ? t(result as 'auth.oauthFailed') : result);
          return;
        }
      }
      router.replace('/profile');
    }
    finish();
  }, [handleOAuthCallback, router, t]);

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.emoji}>⚠️</Text>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.button} onPress={() => router.replace('/profile')}>
          <Text style={styles.buttonText}>{t('common.back')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.loadingText}>{t('auth.oauthRedirecting')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gradientStart,
    padding: spacing.xl,
    gap: spacing.md,
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  emoji: {
    fontSize: 40,
  },
  errorText: {
    color: colors.error,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 22,
  },
  button: {
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.full,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
});
