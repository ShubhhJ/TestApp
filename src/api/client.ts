import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '@/src/constants/config';
import { SECURE_ACCESS_TOKEN_KEY } from '@/src/constants/storageKeys';
import type { ApiError } from '@/src/types/api.types';
import { secureGet } from '@/src/utils/storage';
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor - attach Bearer token
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await secureGet(SECURE_ACCESS_TOKEN_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401 with token refresh queue
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}> = [];

const processQueue = (error: Error | null, token: string | null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token!);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean; _isRefresh?: boolean };

    // Never retry the refresh endpoint itself — would cause an infinite loop
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest._isRefresh) {
      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Import auth store dynamically to avoid circular dependency
        const { useAuthStore } = await import('@/src/store/auth.store');
        const refreshed = await useAuthStore.getState().refreshToken();

        if (refreshed) {
          const newToken = await secureGet(SECURE_ACCESS_TOKEN_KEY);
          processQueue(null, newToken);
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          return apiClient(originalRequest);
        }

        processQueue(new Error('Refresh failed'), null);
        await useAuthStore.getState().logout();
      } catch (refreshError) {
        processQueue(refreshError as Error, null);
        const { useAuthStore } = await import('@/src/store/auth.store');
        await useAuthStore.getState().logout();
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(normalizeError(error));
  }
);

/**
 * Normalize API errors to consistent format
 */
export function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<any>;
    return {
      message: axiosError.response?.data?.message || axiosError.message || 'An error occurred',
      statusCode: axiosError.response?.status,
      errors: axiosError.response?.data?.errors,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }

  return {
    message: 'An unknown error occurred',
  };
}
