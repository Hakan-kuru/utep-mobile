import type { Applicant } from '@/features/applications/types';

export interface AttendanceRow {
  id: string;
  status: 'ATTENDED' | 'NOT_ATTENDED' | null;
  application: { id: string; status: string; user: Applicant };
}

export interface ScanResult {
  id: string;
  status: string;
  alreadyRecorded: boolean;
}

// Öğrencinin kendi yoklama kayıtları (GET /me/attendance). Taslak.
export type MyAttendance = {
  id: string;
  status: string;
  event: { id: string; title: string; startsAt: string };
};
