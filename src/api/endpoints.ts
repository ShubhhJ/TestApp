export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/v1/users/login',
    REGISTER: '/api/v1/users/register',
    REFRESH: '/api/v1/users/refresh-token',
    PROFILE: '/api/v1/users/current-user',
    AVATAR: '/api/v1/users/avatar',
  },
  PUBLIC: {
    COURSES: '/api/v1/public/randomproducts',
    INSTRUCTORS: '/api/v1/public/randomusers',
  },
} as const;
