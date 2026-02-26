import React from 'react';
import { Pressable, ScrollView, Text } from 'react-native';

interface FilterBarProps {
  categories: string[];
  activeFilter: string | null;
  onFilterChange: (category: string | null) => void;
}

export function FilterBar({ categories, activeFilter, onFilterChange }: FilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="bg-white border-b border-gray-200"
      contentContainerClassName="gap-2 px-4 py-3"
    >
      <Pressable
        onPress={() => onFilterChange(null)}
        className={`px-4 py-2 rounded-full ${activeFilter === null ? 'bg-primary-600' : 'bg-gray-100'
          }`}
      >
        <Text
          className={`font-semibold ${activeFilter === null ? 'text-white' : 'text-gray-700'
            }`}
        >
          All
        </Text>
      </Pressable>

      {categories.map((category) => (
        <Pressable
          key={category}
          onPress={() => onFilterChange(category)}
          className={`px-4 py-2 rounded-full ${activeFilter === category ? 'bg-primary-600' : 'bg-gray-100'
            }`}
        >
          <Text
            className={`font-semibold ${activeFilter === category ? 'text-white' : 'text-gray-700'
              }`}
          >
            {category}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
