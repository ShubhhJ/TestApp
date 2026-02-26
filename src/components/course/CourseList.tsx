import { EmptyState } from '@/src/components/ui/EmptyState';
import type { CourseViewModel } from '@/src/types/course.types';
import { LegendList } from '@legendapp/list';
import React from 'react';
import { ActivityIndicator, RefreshControl, View } from 'react-native';
import { CourseCard } from './CourseCard';
import { CourseCardSkeleton } from './CourseCardSkeleton';

const CARD_HEIGHT = 132;

interface CourseListProps {
  courses: CourseViewModel[];
  isLoading: boolean;
  isLoadingMore: boolean;
  refreshing: boolean;
  hasMore: boolean;
  bookmarkedIds: string[];
  onRefresh: () => void;
  onLoadMore: () => void;
  onCoursePress: (course: CourseViewModel) => void;
  onBookmarkToggle: (courseId: string) => void;
}

export function CourseList({
  courses,
  isLoading,
  isLoadingMore,
  refreshing,
  hasMore,
  bookmarkedIds,
  onRefresh,
  onLoadMore,
  onCoursePress,
  onBookmarkToggle,
}: CourseListProps) {
  const bookmarkedSet = React.useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  if (isLoading && courses.length === 0) {
    return (
      <View className="flex-1 px-4 pt-4">
        {[...Array(6)].map((_, index) => (
          <CourseCardSkeleton key={index} />
        ))}
      </View>
    );
  }

  if (!isLoading && courses.length === 0) {
    return (
      <EmptyState
        title="No Courses Found"
        message="Try adjusting your search or filters"
        icon="📚"
      />
    );
  }

  const renderItem = React.useCallback(
    ({ item }: { item: CourseViewModel }) => (
      <CourseCard
        course={item}
        isBookmarked={bookmarkedSet.has(item.id)}
        onPress={() => onCoursePress(item)}
        onBookmark={() => onBookmarkToggle(item.id)}
      />
    ),
    [bookmarkedSet, onCoursePress, onBookmarkToggle]
  );

  return (
    <LegendList
      data={courses}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={{ padding: 16 }}
      estimatedItemSize={CARD_HEIGHT}
      recycleItems
      drawDistance={250}
      onEndReachedThreshold={0.3}
      onEndReached={() => {
        if (hasMore && !isLoadingMore) {
          onLoadMore();
        }
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#4f46e5"
          colors={['#4f46e5']}
        />
      }
      ListFooterComponent={
        isLoadingMore ? (
          <View key="loading-footer" className="py-4">
            <ActivityIndicator size="large" color="#4f46e5" />
          </View>
        ) : null
      }
    />
  );
}
