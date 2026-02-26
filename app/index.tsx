import { useAuthStore } from '@/src/store/auth.store';
import { useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
  const router = useRouter();
  const segments = useSegments();
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    // Don't navigate if we're still loading
    if (status === 'idle' || status === 'loading') {
      return;
    }

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    if (status === 'authenticated' && !inTabsGroup) {
      // User is authenticated but not in tabs, redirect to tabs
      router.replace('/(tabs)');
    } else if (status === 'unauthenticated' && !inAuthGroup) {
      // User is not authenticated and not in auth group, redirect to login
      router.replace('/(auth)/login');
    } else if (status === 'error' && !inAuthGroup) {
      // On error, redirect to login
      router.replace('/(auth)/login');
    }
  }, [status, segments]);

  // Show loading while determining auth status
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <ActivityIndicator size="large" color="#4f46e5" />
    </View>
  );
}
