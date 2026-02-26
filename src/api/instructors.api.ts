import type { ApiResponse, PaginatedResponse } from '@/src/types/api.types';
import type { RawUser } from '@/src/types/user.types';
import { withRetry } from '@/src/utils/retry';
import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';

interface FetchInstructorsParams {
  page?: number;
  limit?: number;
}

/**
 * Fetch instructors (random users) with pagination
 */
export async function fetchInstructors(params: FetchInstructorsParams = {}) {
  const { page = 1, limit = 10 } = params;

  return withRetry(async () => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<RawUser>>>(
      ENDPOINTS.PUBLIC.INSTRUCTORS,
      {
        params: {
          page,
          limit,
        },
      }
    );
    return response.data.data;
  });
}

/**
 * Fetch single instructor by ID
 */
export async function fetchInstructorById(id: string): Promise<RawUser> {
  return withRetry(async () => {
    const response = await apiClient.get<ApiResponse<RawUser>>(
      `${ENDPOINTS.PUBLIC.INSTRUCTORS}/${id}`
    );
    return response.data.data;
  });
}
