import api from './axios'

export interface AuthUser {
  id: string
  email: string
  role: 'CUSTOMER' | 'ADMIN'
  isEmailVerified?: boolean
}

export interface AuthResponse {
  success: boolean
  user: AuthUser
  accessToken: string
  refreshToken: string
  accessTokenExpiresIn: number
  refreshTokenExpiresIn: number
}

export interface RegisterResponse {
  success: boolean
  userId: string
  emailSent: boolean
  message?: string
}

export const authApi = {
  register: (email: string, password: string) =>
    api.post<RegisterResponse>('/api/auth/register', { email, password }),

  login: (email: string, password: string) =>
    api.post<AuthResponse>('/api/auth/login', { email, password }),

  verifyEmail: (token: string) =>
    api.get<AuthResponse>('/api/auth/verify-email', { params: { token } }),

  resendVerification: (email: string) =>
    api.post('/api/auth/resend-verification-link', { email }),

  refresh: (refreshToken: string) =>
    api.post<AuthResponse>('/api/auth/refresh', { refreshToken }),

  logout: (refreshToken: string) =>
    api.post('/api/auth/logout', { refreshToken }),
}
