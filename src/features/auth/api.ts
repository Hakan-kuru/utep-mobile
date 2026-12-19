import { request } from '@/shared/api/client';
import type { AuthResponse, RegisterInput, TokenPair, UniversitySummary, UniversityTree, User } from './types';

// Public endpoints pass auth: false so no stale token is sent with them.
export const authApi = {
  login: (universityId: string, studentNumber: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: { universityId, studentNumber, password },
      auth: false,
    }),
  register: (input: RegisterInput) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: input, auth: false }),
  refresh: (refreshToken: string) =>
    request<TokenPair>('/auth/refresh', { method: 'POST', body: { refreshToken }, auth: false }),
  logout: (refreshToken: string) =>
    request('/auth/logout', { method: 'POST', body: { refreshToken }, auth: false }),
  me: () => request<User>('/users/me'),
  listUniversities: () => request<UniversitySummary[]>('/universities', { auth: false }),
  getUniversityTree: (universityId: string) =>
    request<UniversityTree>(`/universities/${universityId}`, { auth: false }),
};
