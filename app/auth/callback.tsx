import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { colors } from '@/constants/theme';
import { useAuthStore } from '@/store/authStore';

/** Handles OAuth deep links when the app is opened via geoquest://auth/callback */
export default function AuthCallbackScreen() {
  const router = useRouter();
  const handleOAuthCallback = useAuthStore((s) => s.handleOAuthCallback);

  useEffect(() => {
    async function finish() {
      const url = await Linking.getInitialURL();
      if (url) {
        await handleOAuthCallback(url);
      }
      router.replace('/profile');
    }
    finish();
  }, [handleOAuthCallback, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gradientStart,
  },
});
