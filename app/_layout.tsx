import 'react-native-gesture-handler';
import { useEffect } from 'react';
import { Platform, StyleSheet } from 'react-native';
import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { colors } from '@/constants/theme';
import { initSentry } from '@/lib/sentry';
import { useProgressStore } from '@/store/progressStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useProfileStatsStore } from '@/store/profileStatsStore';
import { useAuthStore } from '@/store/authStore';

initSentry();

SplashScreen.preventAutoHideAsync().catch(() => {});

const NAV_BAR_COLOR = colors.gradientEnd;

async function applySystemChrome() {
  await SystemUI.setBackgroundColorAsync(NAV_BAR_COLOR);
  if (Platform.OS === 'android') {
    await NavigationBar.setBackgroundColorAsync(NAV_BAR_COLOR);
    await NavigationBar.setButtonStyleAsync('light');
  }
}

export default function RootLayout() {
  const router = useRouter();
  const hydrateProgress = useProgressStore((s) => s.hydrate);
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const hydrateProfileStats = useProfileStatsStore((s) => s.hydrate);
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const handleOAuthCallback = useAuthStore((s) => s.handleOAuthCallback);

  useEffect(() => {
    async function boot() {
      try {
        await applySystemChrome();
        await Promise.all([hydrateProgress(), hydrateSettings(), hydrateProfileStats()]);
        await hydrateAuth();
      } finally {
        await SplashScreen.hideAsync();
      }
    }
    boot();
  }, [hydrateProgress, hydrateSettings, hydrateProfileStats, hydrateAuth]);

  useEffect(() => {
    async function handleUrl(url: string) {
      if (!url.includes('access_token') && !url.includes('code=')) return;
      await handleOAuthCallback(url);
    }

    Linking.getInitialURL().then((url) => {
      if (url) handleUrl(url);
    });

    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleUrl(url);
    });

    return () => subscription.remove();
  }, [handleOAuthCallback]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider style={styles.root}>
        <ErrorBoundary onReset={() => router.replace('/')}>
          <StatusBar style="light" backgroundColor={NAV_BAR_COLOR} />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.gradientStart },
              headerTintColor: colors.white,
              headerTitleStyle: { fontWeight: '800', fontSize: 17 },
              headerShadowVisible: false,
              contentStyle: { backgroundColor: colors.gradientStart },
            }}
          >
            <Stack.Screen name="index" options={{ title: 'GeoQuest', headerShown: false }} />
            <Stack.Screen name="profile" options={{ headerShown: false }} />
            <Stack.Screen name="auth/callback" options={{ headerShown: false }} />
            <Stack.Screen name="game/[mode]" options={{ headerShown: false }} />
            <Stack.Screen name="results" options={{ title: 'Results', headerShown: false }} />
          </Stack>
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: NAV_BAR_COLOR,
  },
});
