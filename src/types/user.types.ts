export interface RawUser {
  _id: string;
  username: string;
  email: string;
  avatar?: {
    url: string;
    localPath: string;
  };
  role: string;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string;
  role: string;
  isEmailVerified: boolean;
}

export interface AuthResponse {
  user: RawUser;
  accessToken?: string;
  refreshToken?: string;
}

export interface TokenPayload {
  _id: string;
  email: string;
  username: string;
  role: string;
  iat: number;
  exp: number;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}
