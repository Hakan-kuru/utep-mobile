export interface Applicant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentNumber: string;
}

// Application as seen by the club's managers.
export interface ManagerApplication {
  id: string;
  eventId: string;
  userId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WAITLISTED' | 'WITHDRAWN';
  appliedAt: string;
  rejectionReason: string | null;
  user: Applicant;
}
