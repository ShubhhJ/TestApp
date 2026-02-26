import React, { useEffect } from 'react';
import { Pressable, Text } from 'react-native';
import Animated, {
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface BookmarkButtonProps {
  isBookmarked: boolean;
  onPress: () => void;
}

export function BookmarkButton({ isBookmarked, onPress }: BookmarkButtonProps) {
  const scale = useSharedValue(1);
  const colorProgress = useSharedValue(isBookmarked ? 1 : 0);

  useEffect(() => {
    colorProgress.value = withSpring(isBookmarked ? 1 : 0);
  }, [isBookmarked]);

  const animatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      colorProgress.value,
      [0, 1],
      ['#f3f4f6', '#4f46e5']
    );

    return {
      transform: [{ scale: scale.value }],
      backgroundColor,
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.9);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={animatedStyle}
      className="w-10 h-10 rounded-full items-center justify-center"
    >
      <Text className="text-xl">{isBookmarked ? '🔖' : '📑'}</Text>
    </AnimatedPressable>
  );
}
