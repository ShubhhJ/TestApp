import type { ApiResponse } from '@/src/types/api.types';
import type { AuthResponse, LoginInput, RawUser, RegisterInput } from '@/src/types/user.types';
import { apiClient } from './client';
import { ENDPOINTS } from './endpoints';

/**
 * Login user
 */
export async function loginUser(credentials: LoginInput): Promise<AuthResponse> {
  const response = await apiClient.post<ApiResponse<AuthResponse>>(
    ENDPOINTS.AUTH.LOGIN,
    credentials
  );
  return response.data.data;
}

/**
 * Register new user
 */
export async function registerUser(data: RegisterInput): Promise<AuthResponse> {
  const response = await apiClient.post<ApiResponse<AuthResponse>>(
    ENDPOINTS.AUTH.REGISTER,
    data
  );
  return response.data.data;
}

/**
 * Refresh access token.
 * Marked with _isRefresh so the 401 interceptor skips this request
 * (prevents infinite refresh loop when the refresh token itself is expired).
 */
export async function refreshToken(refreshToken: string): Promise<AuthResponse> {
  const response = await apiClient.post<ApiResponse<AuthResponse>>(
    ENDPOINTS.AUTH.REFRESH,
    { refreshToken },
    { _isRefresh: true } as any
  );
  return response.data.data;
}

/**
 * Get current user profile
 */
export async function getCurrentUser(): Promise<RawUser> {
  const response = await apiClient.get<ApiResponse<RawUser>>(ENDPOINTS.AUTH.PROFILE);
  return response.data.data;
}

/**
 * Update user avatar
 */
export async function updateAvatar(formData: FormData): Promise<RawUser> {
  const response = await apiClient.patch<ApiResponse<RawUser>>(
    ENDPOINTS.AUTH.AVATAR,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data.data;
}
