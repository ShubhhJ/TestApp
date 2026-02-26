import { fetchCourses } from '@/src/api/courses.api';
import { fetchInstructors } from '@/src/api/instructors.api';
import { PAGE_SIZE } from '@/src/constants/config';
import type { CourseViewModel, Instructor, RawProduct } from '@/src/types/course.types';
import type { RawUser } from '@/src/types/user.types';
import { create } from 'zustand';

interface CoursesState {
  courses: CourseViewModel[];
  instructors: Instructor[];
  page: number;
  hasMore: boolean;
  searchQuery: string;
  activeFilter: string | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;

  // Actions
  loadCourses: () => Promise<void>;
  loadMore: () => Promise<void>;
  setSearch: (query: string) => void;
  setFilter: (filter: string | null) => void;
  refresh: () => Promise<void>;
}

/**
 * Map RawUser to Instructor
 */
function mapInstructor(rawUser: RawUser): Instructor {
  return {
    id: rawUser._id,
    username: rawUser.username ?? 'Unknown',
    email: rawUser.email ?? '',
    avatarUrl: rawUser.avatar?.url,
  };
}

/**
 * Map RawProduct to CourseViewModel with instructor assignment
 */
function mapCourse(product: RawProduct, instructors: Instructor[], index: number): CourseViewModel {
  const instructor = instructors[index % instructors.length];

  return {
    id: String(product.id),
    title: product.title,
    description: product.description,
    thumbnailUrl: product.thumbnail,
    price: product.price,
    rating: product.rating,
    category: product.category,
    instructorName: instructor?.username || product.brand || 'Unknown',
    instructor,
    enrollmentCount: Math.floor(Math.random() * 10000), // Random enrollment (API doesn't provide)
  };
}

export const useCoursesStore = create<CoursesState>((set, get) => ({
  courses: [],
  instructors: [],
  page: 1,
  hasMore: true,
  searchQuery: '',
  activeFilter: null,
  isLoading: false,
  isLoadingMore: false,
  error: null,

  /**
   * Load first page of courses
   */
  loadCourses: async () => {
    try {
      set({ isLoading: true, error: null });

      // Fetch instructors if not already loaded
      let { instructors } = get();
      if (instructors.length === 0) {
        const instructorsData = await fetchInstructors({ page: 1, limit: 20 });
        instructors = instructorsData.data.map(mapInstructor);
        set({ instructors });
      }

      const { searchQuery, activeFilter } = get();
      const coursesData = await fetchCourses({
        page: 1,
        limit: PAGE_SIZE,
        query: searchQuery || undefined,
      });

      const mappedCourses = coursesData.data.map((product, index) =>
        mapCourse(product, instructors, index)
      );

      // Apply category filter if active
      const filteredCourses = activeFilter
        ? mappedCourses.filter((course) => course.category === activeFilter)
        : mappedCourses;

      set({
        courses: filteredCourses,
        page: 1,
        hasMore: coursesData.hasNextPage,
        isLoading: false,
      });
    } catch (error: any) {
      const message = error.message || 'Failed to load courses';
      set({ error: message, isLoading: false });
    }
  },

  /**
   * Load next page of courses (infinite scroll)
   */
  loadMore: async () => {
    const { hasMore, isLoadingMore, isLoading } = get();
    if (!hasMore || isLoadingMore || isLoading) return;

    try {
      set({ isLoadingMore: true });

      const { page, searchQuery, activeFilter, instructors, courses } = get();
      const nextPage = page + 1;

      const coursesData = await fetchCourses({
        page: nextPage,
        limit: PAGE_SIZE,
        query: searchQuery || undefined,
      });

      const mappedCourses = coursesData.data.map((product, index) =>
        mapCourse(product, instructors, courses.length + index)
      );

      // Apply category filter if active
      const filteredCourses = activeFilter
        ? mappedCourses.filter((course) => course.category === activeFilter)
        : mappedCourses;

      set({
        courses: [...courses, ...filteredCourses],
        page: nextPage,
        hasMore: coursesData.hasNextPage,
        isLoadingMore: false,
      });
    } catch (error: any) {
      const message = error.message || 'Failed to load more courses';
      set({ error: message, isLoadingMore: false });
    }
  },

  /**
   * Set search query and reload courses
   */
  setSearch: (query: string) => {
    set({ searchQuery: query });
    get().loadCourses();
  },

  /**
   * Set category filter and reload courses
   */
  setFilter: (filter: string | null) => {
    set({ activeFilter: filter });
    get().loadCourses();
  },

  /**
   * Refresh courses (pull-to-refresh)
   */
  refresh: async () => {
    set({ page: 1 });
    await get().loadCourses();
  },
}));
