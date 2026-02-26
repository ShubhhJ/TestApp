import { MMKV_BOOKMARKS_KEY } from '@/src/constants/storageKeys';
import type { CourseViewModel } from '@/src/types/course.types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface BookmarkState {
  bookmarkedIds: string[];
  enrolledIds: string[];

  // Actions
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  enrollCourse: (id: string) => void;
  isEnrolled: (id: string) => boolean;
  getBookmarkedCourses: (allCourses: CourseViewModel[]) => CourseViewModel[];
  clearAll: () => void;
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set, get) => ({
      bookmarkedIds: [],
      enrolledIds: [],

      /**
       * Toggle bookmark for a course
       */
      toggleBookmark: (id: string) => {
        set((state) => {
          const isCurrentlyBookmarked = state.bookmarkedIds.includes(id);
          const newBookmarkedIds = isCurrentlyBookmarked
            ? state.bookmarkedIds.filter((bookmarkId) => bookmarkId !== id)
            : [...state.bookmarkedIds, id];

          return { bookmarkedIds: newBookmarkedIds };
        });
      },

      /**
       * Check if a course is bookmarked
       */
      isBookmarked: (id: string) => {
        return get().bookmarkedIds.includes(id);
      },

      /**
       * Enroll in a course
       */
      enrollCourse: (id: string) => {
        set((state) => {
          if (state.enrolledIds.includes(id)) return state;
          return { enrolledIds: [...state.enrolledIds, id] };
        });
      },

      /**
       * Check if enrolled in a course
       */
      isEnrolled: (id: string) => {
        return get().enrolledIds.includes(id);
      },

      /**
       * Get all bookmarked courses from a list of courses
       */
      getBookmarkedCourses: (allCourses: CourseViewModel[]) => {
        const bookmarkedIds = get().bookmarkedIds;
        const bookmarkedSet = new Set(bookmarkedIds);
        return allCourses.filter((course) => bookmarkedSet.has(course.id));
      },

      /**
       * Clear all bookmarks
       */
      clearAll: () => {
        set({ bookmarkedIds: [] });
      },
    }),
    {
      name: MMKV_BOOKMARKS_KEY,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
