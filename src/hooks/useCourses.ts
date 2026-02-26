import { useCoursesStore } from '@/src/store/courses.store';
import { useEffect } from 'react';

/**
 * Hook to manage courses data
 * Combines courses store with automatic loading
 */
export function useCourses() {
  const {
    courses,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    searchQuery,
    activeFilter,
    loadCourses,
    loadMore,
    setSearch,
    setFilter,
    refresh,
  } = useCoursesStore();

  // Load courses on mount
  useEffect(() => {
    if (courses.length === 0 && !isLoading) {
      loadCourses();
    }
  }, []);

  return {
    courses,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    searchQuery,
    activeFilter,
    loadCourses,
    loadMore,
    setSearch,
    setFilter,
    refresh,
  };
}
