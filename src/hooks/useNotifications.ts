import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

// expo-notifications throws during module init on Android Expo Go (SDK 53+).
// We must NOT statically import it — use lazy require() instead.
const IS_EXPO_GO = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
const NOTIFICATIONS_SUPPORTED = !(IS_EXPO_GO && Platform.OS === 'android');

type NotifModule = typeof import('expo-notifications');

// Loaded once, null when unsupported (Expo Go on Android)
let N: NotifModule | null = null;

if (NOTIFICATIONS_SUPPORTED) {
  try {
    N = require('expo-notifications') as NotifModule;
    N.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch {
    N = null;
  }
}

type PermissionStatus = 'granted' | 'denied' | 'undetermined';

/**
 * Hook for managing local notifications.
 * Gracefully no-ops on Android Expo Go (SDK 53+).
 */
export function useNotifications() {
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('undetermined');

  useEffect(() => {
    if (!N) return;
    N.getPermissionsAsync()
      .then(({ status }) => setPermissionStatus(status as PermissionStatus))
      .catch(() => {});
  }, []);

  const requestPermission = async (): Promise<boolean> => {
    if (!N) return false;
    try {
      const { status: existingStatus } = await N.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await N.requestPermissionsAsync();
        finalStatus = status;
      }
      setPermissionStatus(finalStatus as PermissionStatus);
      return finalStatus === 'granted';
    } catch {
      return false;
    }
  };

  const scheduleLocalNotification = async (
    title: string,
    body: string,
    data?: Record<string, unknown>,
    trigger?: any
  ): Promise<string | null> => {
    if (!N) return null;
    try {
      const hasPermission = await requestPermission();
      if (!hasPermission) {
        return null;
      }
      return await N.scheduleNotificationAsync({
        content: { title, body, data, sound: true },
        trigger: trigger ?? null,
      });
    } catch (error) {
      return null;
    }
  };

  const cancelNotification = async (identifier: string) => {
    if (!N) return;
    try {
      await N.cancelScheduledNotificationAsync(identifier);
    } catch (error) {
    }
  };

  const cancelAllNotifications = async () => {
    if (!N) return;
    try {
      await N.cancelAllScheduledNotificationsAsync();
    } catch (error) {
    }
  };

  return {
    permissionStatus,
    requestPermission,
    scheduleLocalNotification,
    cancelNotification,
    cancelAllNotifications,
  };
}

/**
 * Schedule bookmark milestone notification (5 bookmarks).
 * No-ops silently on Android Expo Go (SDK 53+).
 */
export async function scheduleBookmarkMilestoneNotification() {
  if (!N) return;
  try {
    const { status } = await N.getPermissionsAsync();
    if (status !== 'granted') return;
    await N.scheduleNotificationAsync({
      content: {
        title: "You're on a roll! 🎉",
        body: "You've bookmarked 5 courses. Time to start learning!",
        data: { screen: 'bookmarks' },
        sound: true,
      },
      trigger: null,
    });
  } catch (error) {
  }
}

/**
 * Schedule a daily learning reminder (24 h from now).
 * No-ops silently on Android Expo Go (SDK 53+) and web.
 */
export async function scheduleDailyReminder() {
  if (!N || Platform.OS === 'web') return;
  try {
    const { status: existingStatus } = await N.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await N.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return;

    await N.cancelAllScheduledNotificationsAsync();
    await N.scheduleNotificationAsync({
      content: {
        title: 'Continue learning! 📚',
        body: 'You have courses waiting for you.',
        data: { screen: 'home' },
        sound: true,
      },
      trigger: {
        type: N.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 24 * 60 * 60,
        repeats: false,
      },
    });
  } catch (error) {
  }
}
