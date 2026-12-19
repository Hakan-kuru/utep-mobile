import { request } from '@/shared/api/client';
import type { UniversitySummary, UniversityTree } from './types';

// Public endpoints: no token is needed to pick a university at login or registration.
export const universitiesApi = {
  list: () => request<UniversitySummary[]>('/universities', { auth: false }),
  getTree: (universityId: string) => request<UniversityTree>(`/universities/${universityId}`, { auth: false }),
};
