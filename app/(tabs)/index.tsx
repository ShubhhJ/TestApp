import { CourseList } from '@/src/components/course/CourseList';
import { FilterBar } from '@/src/components/course/FilterBar';
import { SearchBar } from '@/src/components/course/SearchBar';
import { useBookmarks } from '@/src/hooks/useBookmarks';
import { useCourses } from '@/src/hooks/useCourses';
import { useRefreshControl } from '@/src/hooks/useRefreshControl';
import type { CourseViewModel } from '@/src/types/course.types';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();
  const {
    courses,
    isLoading,
    isLoadingMore,
    hasMore,
    searchQuery,
    activeFilter,
    setSearch,
    setFilter,
    loadMore,
    refresh,
  } = useCourses();

  const { bookmarkedIds, toggleBookmark } = useBookmarks();
  const { refreshing, onRefresh } = useRefreshControl(refresh);

  // Extract unique categories from courses
  const categories = useMemo(() => {
    const uniqueCategories = new Set(courses.map((course) => course.category));
    return Array.from(uniqueCategories).sort();
  }, [courses]);

  const handleCoursePress = (course: CourseViewModel) => {
    router.push(`/course/${course.id}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="flex-1">
        {/* Search Bar */}
        <SearchBar value={searchQuery} onSearch={setSearch} />

        {/* Filter Bar */}
        {categories.length > 0 && (
          <FilterBar
            categories={categories}
            activeFilter={activeFilter}
            onFilterChange={setFilter}
          />
        )}

        {/* Course List */}
        <CourseList
          courses={courses}
          isLoading={isLoading}
          isLoadingMore={isLoadingMore}
          refreshing={refreshing}
          hasMore={hasMore}
          bookmarkedIds={bookmarkedIds}
          onRefresh={onRefresh}
          onLoadMore={loadMore}
          onCoursePress={handleCoursePress}
          onBookmarkToggle={toggleBookmark}
        />
      </View>
    </SafeAreaView>
  );
}
