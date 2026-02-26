import { Image } from 'expo-image';
import React from 'react';
import { Text, View } from 'react-native';

interface AvatarProps {
  uri?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: { container: 32, text: 'text-sm' },
  md: { container: 48, text: 'text-lg' },
  lg: { container: 64, text: 'text-2xl' },
  xl: { container: 96, text: 'text-4xl' },
};

export function Avatar({ uri, name, size = 'md', className = '' }: AvatarProps) {
  const { container, text } = sizeMap[size];
  const initials = name
    .split(' ')
    .map((n) => n.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{
          width: container,
          height: container,
          borderRadius: container / 2,
        }}
        contentFit="cover"
        className={className}
      />
    );
  }

  return (
    <View
      style={{
        width: container,
        height: container,
        borderRadius: container / 2,
      }}
      className={`bg-primary-600 items-center justify-center ${className}`}
    >
      <Text className={`${text} font-bold text-white`}>{initials}</Text>
    </View>
  );
}
