import { request } from '@/shared/api/client';
import type { ClubDetail, ClubSummary } from './types';

// Club discovery, follow and membership (student side).
export const clubsApi = {
  list: () => request<ClubSummary[]>('/clubs', { auth: false }),
  get: (clubId: string) => request<ClubDetail>(`/clubs/${clubId}`),
  myFollows: () => request<ClubSummary[]>('/me/follows'),
  follow: (clubId: string) => request<void>(`/clubs/${clubId}/follow`, { method: 'POST' }),
  unfollow: (clubId: string) => request<void>(`/clubs/${clubId}/follow`, { method: 'DELETE' }),
  // Backend rejects this with 409 for the president until the presidency is transferred.
  leave: (clubId: string) => request<void>(`/clubs/${clubId}/membership`, { method: 'DELETE' }),
};
