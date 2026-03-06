export interface LoginRequest {
  email: string;
  password: string;
}
export interface Root {
  user: User;
  accessToken: string;
  refreshToken: string;
  sessionId: string;
}
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  isEmailVerified: boolean;
  googleId: number;
  provider: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}
export interface otpRequest {
  email: string;
  code: string;
}

export type LoginResponse = Root & User;
export type RegisterResponse = Root & User;
