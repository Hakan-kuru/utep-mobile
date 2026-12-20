import { request } from '@/shared/api/client';
import type { AttendanceRow, MyAttendance, ScanResult } from './types';

export const attendanceApi = {
  // Student history: own attendance records.
  listMine: () => request<MyAttendance[]>('/me/attendance'),
  // Student scans the QR code shown by the club.
  scan: (token: string) => request<ScanResult>('/attendance/scan', { method: 'POST', body: { token } }),

  // Manager side: the rotating QR token for an event in progress.
  qrToken: (eventId: string) => request<string>(`/events/${eventId}/attendance-qr`),
  listForEvent: (eventId: string) => request<AttendanceRow[]>(`/events/${eventId}/attendance`),
  setStatus: (attendanceId: string, status: 'ATTENDED' | 'NOT_ATTENDED') =>
    request(`/attendance/${attendanceId}`, { method: 'PATCH', body: { status } }),
};
