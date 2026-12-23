import { request } from '@/shared/api/client';
import type { ManagerApplication, MyApplication } from './types';

// Student actions and manager decisions on applications.
export const applicationsApi = {
  // Student history: all own applications.
  listMine: () => request<MyApplication[]>('/me/applications'),
  apply: (eventId: string) => request(`/events/${eventId}/applications`, { method: 'POST' }),
  withdraw: (eventId: string) => request(`/events/${eventId}/application/withdraw`, { method: 'POST' }),

  listForEvent: (eventId: string) => request<ManagerApplication[]>(`/events/${eventId}/applications`),
  accept: (applicationId: string) => request(`/applications/${applicationId}/accept`, { method: 'POST' }),
  waitlist: (applicationId: string) => request(`/applications/${applicationId}/waitlist`, { method: 'POST' }),
  // The backend validates a body on reject, so an empty object is sent.
  reject: (applicationId: string) =>
    request(`/applications/${applicationId}/reject`, { method: 'POST', body: {} }),
};
