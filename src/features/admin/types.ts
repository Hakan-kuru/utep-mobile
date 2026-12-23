// Backend response shapes (AdminService.listClubs, PresidencyService.listPending).
export type ClubStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface PersonRef {
  id: string;
  firstName: string;
  lastName: string;
}

export interface ClubRequest {
  id: string;
  name: string;
  description: string | null;
  status: ClubStatus;
  universityId: string;
  representativeId: string;
  representative: PersonRef;
  createdAt: string;
}

export interface PresidencyTransfer {
  id: string;
  status: 'PENDING';
  createdAt: string;
  club: { id: string; name: string };
  requestedBy: PersonRef;
  candidate: PersonRef;
}
