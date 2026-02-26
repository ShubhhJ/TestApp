import { Badge } from '@/src/components/ui/Badge';
import { Card } from '@/src/components/ui/Card';
import type { CourseViewModel } from '@/src/types/course.types';
import { formatPrice, formatRating } from '@/src/utils/formatters';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { BookmarkButton } from './BookmarkButton';

interface CourseCardProps {
  course: CourseViewModel;
  isBookmarked: boolean;
  onPress: () => void;
  onBookmark: () => void;
}

export const CourseCard = React.memo(
  ({ course, isBookmarked, onPress, onBookmark }: CourseCardProps) => {
    const handleBookmarkPress = React.useCallback(() => {
      onBookmark();
    }, [onBookmark]);

    return (
      <Card className="mb-4">
        <Pressable onPress={onPress} className="p-4">
          <View className="flex-row">
            {/* Thumbnail */}
            <View className="bg-gray-200 rounded-lg overflow-hidden">
              <Image
                source={{ uri: course.thumbnailUrl }}
                style={{ width: 100, height: 100 }}
                contentFit="cover"
                transition={200}
                placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
              />
            </View>

            {/* Content */}
            <View className="flex-1 ml-4">
              <View className="flex-row items-start justify-between mb-2">
                <Text className="text-base font-bold text-gray-900 flex-1 mr-2" numberOfLines={2}>
                  {course.title}
                </Text>
                <BookmarkButton isBookmarked={isBookmarked} onPress={handleBookmarkPress} />
              </View>

              <Text className="text-sm text-gray-600 mb-2" numberOfLines={1}>
                by {course.instructorName}
              </Text>

              <View className="flex-row items-center mb-2">
                <Badge label={course.category} variant="primary" className="mr-2" />
                <View className="flex-row items-center">
                  <Text className="text-sm text-gray-700 mr-1">⭐</Text>
                  <Text className="text-sm font-semibold text-gray-700">
                    {formatRating(course.rating)}
                  </Text>
                </View>
              </View>

              <Text className="text-lg font-bold text-primary-600">
                {formatPrice(course.price)}
              </Text>
            </View>
          </View>
        </Pressable>
      </Card>
    );
  },
  (prev, next) =>
    prev.course.id === next.course.id &&
    prev.isBookmarked === next.isBookmarked
);

CourseCard.displayName = 'CourseCard';
