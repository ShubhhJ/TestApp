import { Button } from '@/src/components/ui/Button';
import React from 'react';
import { Text, View } from 'react-native';

interface WebViewErrorProps {
  code?: number;
  description?: string;
  onRetry: () => void;
}

export function WebViewError({ code, description, onRetry }: WebViewErrorProps) {
  return (
    <View className="flex-1 items-center justify-center p-8 bg-white">
      <Text className="text-6xl mb-4">⚠️</Text>
      <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
        Failed to Load Content
      </Text>
      {code && (
        <Text className="text-sm text-gray-600 mb-2">Error Code: {code}</Text>
      )}
      {description && (
        <Text className="text-base text-gray-600 mb-6 text-center">
          {description}
        </Text>
      )}
      <Button title="Retry" onPress={onRetry} variant="primary" />
    </View>
  );
}
