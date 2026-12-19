export interface EventSummary {
  id: string;
  name: string;
  eventType: 'PHYSICAL' | 'ONLINE';
  startAt: string;
  location: string | null;
  // The viewer's own application, when logged in.
  applicationStatus: string | null;
}

export interface EventDetail extends EventSummary {
  description: string | null;
  status: 'PUBLISHED' | 'COMPLETED' | 'CANCELLED';
  applicationType: 'PUBLIC' | 'APPROVAL_REQUIRED';
  endAt: string;
  onlineLink: string | null;
  applicationStartAt: string;
  applicationEndAt: string;
  capacity: number | null;
}
