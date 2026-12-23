// Backend response shapes (ClubsService: publicClubSelect / clubSelect).
export interface ClubSummary {
  id: string;
  name: string;
  description: string | null;
  universityId: string;
  createdAt: string;
}

export interface ClubDetail extends ClubSummary {
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  representativeId: string;
  // The viewer's active membership role; null for guests and non-members.
  myRole: 'PRESIDENT' | 'VICE_PRESIDENT' | 'MANAGER' | null;
}
