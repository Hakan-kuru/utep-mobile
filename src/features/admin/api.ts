import { request } from '@/shared/api/client';
import type { ClubRequest, ClubStatus, PresidencyTransfer } from './types';

// System admin operations. The backend enforces ADMIN via RolesGuard.
export const adminApi = {
  clubs: (status?: ClubStatus) => request<ClubRequest[]>(`/admin/clubs${status ? `?status=${status}` : ''}`),
  approveClub: (clubId: string) => request<void>(`/admin/clubs/${clubId}/approve`, { method: 'POST' }),
  rejectClub: (clubId: string) => request<void>(`/admin/clubs/${clubId}/reject`, { method: 'POST' }),
  suspendClub: (clubId: string) => request<void>(`/admin/clubs/${clubId}/suspend`, { method: 'POST' }),

  presidencyTransfers: () => request<PresidencyTransfer[]>('/admin/presidency-transfers'),
  approveTransfer: (transferId: string) =>
    request<void>(`/admin/presidency-transfers/${transferId}/approve`, { method: 'POST' }),
  rejectTransfer: (transferId: string) =>
    request<void>(`/admin/presidency-transfers/${transferId}/reject`, { method: 'POST' }),

  cancelEvent: (eventId: string) => request<void>(`/admin/events/${eventId}/cancel`, { method: 'POST' }),
};
