import { request } from '@/shared/api/client';
import type { ManagedClub } from './types';

export interface CreateEventBody {
  name: string;
  description?: string;
  eventType: 'PHYSICAL' | 'ONLINE';
  location?: string;
  onlineLink?: string;
  startAt: string;
  endAt: string;
  applicationStartAt: string;
  applicationEndAt: string;
  applicationType: 'PUBLIC' | 'APPROVAL_REQUIRED';
  capacity: number | null;
}

export const clubManagementApi = {
  managedClubs: () => request<ManagedClub[]>('/me/managed-clubs'),
  createEvent: (clubId: string, body: CreateEventBody) =>
    request(`/clubs/${clubId}/events`, { method: 'POST', body }),
};
