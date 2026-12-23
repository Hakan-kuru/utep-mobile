export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
  systemRole: 'STUDENT' | 'ADMIN';
  universityId: string;
  departmentId: string;
  createdAt: string;
}
