import { SEARCH_DEBOUNCE_MS } from '@/src/constants/config';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

interface SearchBarProps {
  value: string;
  onSearch: (query: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onSearch,
  placeholder = 'Search courses...',
}: SearchBarProps) {
  const [localValue, setLocalValue] = useState(value);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onSearch(localValue);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [localValue]);

  // Sync with external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <View className="px-4 py-3 bg-white border-b border-gray-200">
      <View className="flex-row items-center bg-gray-100 rounded-lg px-4 py-3">
        <Text className="text-lg mr-2">🔍</Text>
        <TextInput
          value={localValue}
          onChangeText={setLocalValue}
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          className="flex-1 text-base text-gray-900"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {localValue.length > 0 && (
          <Pressable onPress={() => setLocalValue('')}>
            <Text className="text-gray-500 text-lg">✕</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
