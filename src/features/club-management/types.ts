// A club the current user manages, with the role they hold in it.
export interface ManagedClub {
  id: string;
  name: string;
  description: string | null;
  role: 'PRESIDENT' | 'VICE_PRESIDENT' | 'MANAGER';
}
