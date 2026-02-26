import { CourseList } from '@/src/components/course/CourseList';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { useBookmarks } from '@/src/hooks/useBookmarks';
import { useCoursesStore } from '@/src/store/courses.store';
import type { CourseViewModel } from '@/src/types/course.types';
import { useRouter } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BookmarksScreen() {
  const router = useRouter();
  const courses = useCoursesStore((state) => state.courses);
  const { bookmarkedIds, toggleBookmark, getBookmarkedCourses } = useBookmarks();

  const bookmarkedCourses = getBookmarkedCourses(courses);

  const handleCoursePress = (course: CourseViewModel) => {
    router.push(`/course/${course.id}`);
  };

  if (bookmarkedCourses.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <EmptyState
          title="No Bookmarks Yet"
          message="Start bookmarking courses you're interested in!"
          icon="🔖"
          actionLabel="Browse Courses"
          onAction={() => router.push('/(tabs)')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="flex-1">
        <CourseList
          courses={bookmarkedCourses}
          isLoading={false}
          isLoadingMore={false}
          refreshing={false}
          hasMore={false}
          bookmarkedIds={bookmarkedIds}
          onRefresh={() => {}}
          onLoadMore={() => {}}
          onCoursePress={handleCoursePress}
          onBookmarkToggle={toggleBookmark}
        />
      </View>
    </SafeAreaView>
  );
}
