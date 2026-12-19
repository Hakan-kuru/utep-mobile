import { request } from '@/shared/api/client';
import type { EventDetail, EventSummary } from './types';

export const eventsApi = {
  // `query` is a ready-made query string, e.g. "upcoming=true&limit=50".
  list: (query: string) => request<EventSummary[]>(`/events?${query}`),
  get: (eventId: string) => request<EventDetail>(`/events/${eventId}`),
};
