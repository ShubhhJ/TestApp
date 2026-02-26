import '@/global.css';
import { ErrorBoundary } from '@/src/components/layout/ErrorBoundary';
import { OfflineBanner } from '@/src/components/layout/OfflineBanner';
import { scheduleDailyReminder } from '@/src/hooks/useNotifications';
import { useAuthStore } from '@/src/store/auth.store';
import { usePreferencesStore } from '@/src/store/preferences.store';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Suppress known warnings that originate from Expo Go internals / third-party
// libraries and cannot be fixed at the source in our own code.
LogBox.ignoreLogs([
  'SafeAreaView has been deprecated',
  'expo-notifications: Android Push notifications',
  '`expo-notifications` functionality is not fully supported in Expo Go',
]);

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [appReady, setAppReady] = useState(false);
  const initialize = useAuthStore((state) => state.initialize);
  const setLastOpenedAt = usePreferencesStore((state) => state.setLastOpenedAt);

  useEffect(() => {
    async function prepare() {
      try {
        setLastOpenedAt(new Date().toISOString());
        // Only critical work: resolve auth state so routing works immediately
        await initialize();
      } catch (error) {
      } finally {
        setAppReady(true);
        // Never await — if this rejects the splash would be permanently stuck
        SplashScreen.hideAsync().catch(() => {});
      }
    }

    prepare().then(() => {
      // Non-critical: fires after splash is dismissed so it never blocks startup.
      // On iOS this is also the right time to show the notification permission dialog.
      scheduleDailyReminder().catch(() => {});
    });
  }, []);

  if (!appReady) {
    return null;
  }

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="course/[id]"
              options={{ presentation: 'modal', headerShown: true, title: 'Course Details' }}
            />
            <Stack.Screen
              name="course/webview/[id]"
              options={{ presentation: 'fullScreenModal', headerShown: true, title: 'Course Content' }}
            />
          </Stack>
          <OfflineBanner />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
