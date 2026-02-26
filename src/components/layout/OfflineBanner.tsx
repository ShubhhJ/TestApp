import { useNetworkStatus } from '@/src/hooks/useNetworkStatus';
import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

export function OfflineBanner() {
  const { isOnline } = useNetworkStatus();
  const translateY = useSharedValue(-48);

  useEffect(() => {
    if (!isOnline) {
      // Slide down
      translateY.value = withTiming(0, {
        duration: 300,
        easing: Easing.out(Easing.ease),
      });
    } else {
      // Slide up
      translateY.value = withTiming(-48, {
        duration: 300,
        easing: Easing.in(Easing.ease),
      });
    }
  }, [isOnline]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[animatedStyle]}
      className="absolute top-0 left-0 right-0 z-50"
      pointerEvents="none"
    >
      <View className="bg-amber-500 px-4 py-3 flex-row items-center">
        <Text className="text-white text-sm font-semibold mr-2">📡</Text>
        <Text className="text-white text-sm font-semibold flex-1">
          You're offline. Some features may be limited.
        </Text>
      </View>
    </Animated.View>
  );
}
