import type { ApiResponse, PaginatedResponse } from '@/src/types/api.types';
import type { RawProduct } from '@/src/types/course.types';
import { withRetry } from '@/src/utils/retry';
import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';

interface FetchCoursesParams {
  page?: number;
  limit?: number;
  query?: string;
}

/**
 * Fetch courses (products) with pagination
 */
export async function fetchCourses(params: FetchCoursesParams = {}) {
  const { page = 1, limit = 10, query } = params;

  return withRetry(async () => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<RawProduct>>>(
      ENDPOINTS.PUBLIC.COURSES,
      {
        params: {
          page,
          limit,
          query,
        },
      }
    );
    return response.data.data;
  });
}

/**
 * Fetch single course by ID
 */
export async function fetchCourseById(id: string): Promise<RawProduct> {
  return withRetry(async () => {
    const response = await apiClient.get<ApiResponse<RawProduct>>(
      `${ENDPOINTS.PUBLIC.COURSES}/${id}`
    );
    return response.data.data;
  });
}
