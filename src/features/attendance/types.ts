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
