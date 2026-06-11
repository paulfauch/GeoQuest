import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, radius, shadows, spacing } from '@/constants/theme';
import { useAuthStore, useIsOnlineProfileAvailable } from '@/store/authStore';
import { useTranslation } from '@/i18n';
import type { TranslationKey } from '@/i18n/translations';

export function OnlineProfileCard() {
  const { t } = useTranslation();
  const available = useIsOnlineProfileAvailable();
  const user = useAuthStore((s) => s.user);
  const syncStatus = useAuthStore((s) => s.syncStatus);
  const syncError = useAuthStore((s) => s.syncError);
  const lastSyncedAt = useAuthStore((s) => s.lastSyncedAt);
  const otpSent = useAuthStore((s) => s.otpSent);
  const sendEmailOtp = useAuthStore((s) => s.sendEmailOtp);
  const verifyEmailOtp = useAuthStore((s) => s.verifyEmailOtp);
  const signOut = useAuthStore((s) => s.signOut);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const syncNow = useAuthStore((s) => s.syncNow);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const clearOtpFlow = useAuthStore((s) => s.clearOtpFlow);

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const resolveError = (key: string | null) => {
    if (!key) return null;
    if (key.startsWith('auth.')) return t(key as TranslationKey);
    return key;
  };

  const handleSendCode = async () => {
    setBusy(true);
    setFormError(null);
    const error = await sendEmailOtp(email);
    setBusy(false);
    setFormError(resolveError(error));
  };

  const handleVerify = async () => {
    setBusy(true);
    setFormError(null);
    const error = await verifyEmailOtp(email, code);
    setBusy(false);
    if (error) {
      setFormError(resolveError(error));
      return;
    }
    setEmail('');
    setCode('');
  };

  const handleSync = async () => {
    setBusy(true);
    setFormError(null);
    const error = await syncNow();
    setBusy(false);
    setFormError(resolveError(error));
  };

  const handleSignOut = async () => {
    setBusy(true);
    await signOut();
    setEmail('');
    setCode('');
    setFormError(null);
    setBusy(false);
  };

  const handleDeleteAccount = () => {
    Alert.alert(t('auth.deleteAccountConfirmTitle'), t('auth.deleteAccountConfirmMessage'), [
      { text: t('auth.deleteAccountCancel'), style: 'cancel' },
      {
        text: t('auth.deleteAccountConfirmButton'),
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          setFormError(null);
          const error = await deleteAccount();
          setBusy(false);
          if (error) {
            setFormError(resolveError(error) ?? t('auth.deleteAccountFailed'));
          }
        },
      },
    ]);
  };

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setFormError(null);
    const error = await signInWithGoogle();
    setBusy(false);
    setFormError(resolveError(error));
  };

  if (!available) {
    return (
      <View style={[styles.card, shadows.card]}>
        <Text style={styles.title}>☁️ {t('auth.title')}</Text>
        <Text style={styles.hint}>{t('auth.notConfiguredHint')}</Text>
      </View>
    );
  }

  if (user) {
    return (
      <View style={[styles.card, shadows.card]}>
        <View style={styles.connectedHeader}>
          <View style={styles.connectedBadge}>
            <Text style={styles.connectedBadgeText}>✓</Text>
          </View>
          <View style={styles.connectedInfo}>
            <Text style={styles.title}>{t('auth.connected')}</Text>
            <Text style={styles.email} numberOfLines={1}>
              {user.email}
            </Text>
          </View>
        </View>

        <Text style={styles.hint}>{t('auth.syncHint')}</Text>

        <View style={styles.syncRow}>
          <Text style={styles.syncLabel}>
            {syncStatus === 'syncing'
              ? t('auth.syncing')
              : syncStatus === 'error'
                ? t('auth.syncError')
                : lastSyncedAt
                  ? t('auth.lastSync', { time: formatSyncTime(lastSyncedAt) })
                  : t('auth.notSyncedYet')}
          </Text>
          {syncStatus === 'syncing' && <ActivityIndicator size="small" color={colors.primary} />}
        </View>

        {syncError && <Text style={styles.errorText}>{syncError}</Text>}

        <View style={styles.actions}>
          <Pressable
            style={[styles.button, styles.buttonPrimary, busy && styles.buttonDisabled]}
            onPress={handleSync}
            disabled={busy}
          >
            <Text style={styles.buttonPrimaryText}>{t('auth.syncNow')}</Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.buttonGhost, busy && styles.buttonDisabled]}
            onPress={handleSignOut}
            disabled={busy}
          >
            <Text style={styles.buttonGhostText}>{t('auth.signOut')}</Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.buttonDanger, busy && styles.buttonDisabled]}
            onPress={handleDeleteAccount}
            disabled={busy}
          >
            <Text style={styles.buttonDangerText}>{t('auth.deleteAccount')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, shadows.card]}>
      <Text style={styles.title}>☁️ {t('auth.title')}</Text>
      <Text style={styles.hint}>{t('auth.signInHint')}</Text>

      <Pressable
        style={[styles.button, styles.buttonGoogle, busy && styles.buttonDisabled]}
        onPress={handleGoogleSignIn}
        disabled={busy}
      >
        {busy ? (
          <ActivityIndicator color={colors.textOnSurface} />
        ) : (
          <Text style={styles.buttonGoogleText}>
            G  {Platform.OS === 'android' ? t('auth.signInGooglePlay') : t('auth.signInGoogle')}
          </Text>
        )}
      </Pressable>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>{t('auth.orDivider')}</Text>
        <View style={styles.dividerLine} />
      </View>

      <Text style={styles.inputLabel}>{t('auth.email')}</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        placeholder={t('auth.emailPlaceholder')}
        placeholderTextColor={colors.textMutedOnSurface}
        editable={!busy}
      />

      {otpSent && (
        <>
          <Text style={styles.inputLabel}>{t('auth.code')}</Text>
          <TextInput
            style={styles.input}
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={8}
            placeholder={t('auth.codePlaceholder')}
            placeholderTextColor={colors.textMutedOnSurface}
            editable={!busy}
          />
        </>
      )}

      {formError && <Text style={styles.errorText}>{formError}</Text>}

      <View style={styles.actions}>
        {!otpSent ? (
          <Pressable
            style={[styles.button, styles.buttonPrimary, busy && styles.buttonDisabled]}
            onPress={handleSendCode}
            disabled={busy || !email.trim()}
          >
            {busy ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonPrimaryText}>{t('auth.sendCode')}</Text>
            )}
          </Pressable>
        ) : (
          <>
            <Pressable
              style={[styles.button, styles.buttonPrimary, busy && styles.buttonDisabled]}
              onPress={handleVerify}
              disabled={busy || code.trim().length < 6}
            >
              {busy ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.buttonPrimaryText}>{t('auth.verifyCode')}</Text>
              )}
            </Pressable>
            <Pressable
              style={[styles.button, styles.buttonGhost, busy && styles.buttonDisabled]}
              onPress={() => {
                clearOtpFlow();
                setCode('');
                setFormError(null);
              }}
              disabled={busy}
            >
              <Text style={styles.buttonGhostText}>{t('auth.changeEmail')}</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

function formatSyncTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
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
  connectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  connectedBadge: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectedBadgeText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '900',
  },
  connectedInfo: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.textOnSurface,
    fontSize: 16,
    fontWeight: '800',
  },
  email: {
    color: colors.textMutedOnSurface,
    fontSize: 13,
    fontWeight: '600',
  },
  hint: {
    color: colors.textMutedOnSurface,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  inputLabel: {
    color: colors.textOnSurface,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.xs,
  },
  input: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    color: colors.textOnSurface,
    fontSize: 15,
    fontWeight: '600',
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  syncLabel: {
    color: colors.textMutedOnSurface,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    fontWeight: '700',
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  button: {
    borderRadius: radius.full,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.primaryDark,
  },
  buttonPrimaryText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
  buttonGoogle: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 2,
    borderColor: colors.borderOnSurfaceStrong,
    marginTop: spacing.xs,
  },
  buttonGoogleText: {
    color: colors.textOnSurface,
    fontSize: 14,
    fontWeight: '800',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderOnSurface,
  },
  dividerText: {
    color: colors.textMutedOnSurface,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  buttonGhost: {
    backgroundColor: colors.surfaceSoft,
    borderWidth: 2,
    borderColor: colors.borderOnSurface,
  },
  buttonGhostText: {
    color: colors.textOnSurface,
    fontSize: 14,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonDanger: {
    backgroundColor: 'rgba(220, 38, 38, 0.1)',
    borderWidth: 2,
    borderColor: colors.error,
  },
  buttonDangerText: {
    color: colors.error,
    fontSize: 14,
    fontWeight: '700',
  },
});
