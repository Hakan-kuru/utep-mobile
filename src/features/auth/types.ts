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

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
  universityId: string;
  departmentId: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends TokenPair {
  user: User;
}

export interface UniversitySummary {
  id: string;
  name: string;
}

// Faculties and departments of one university, used by the registration form.
export interface UniversityTree {
  id: string;
  name: string;
  faculties: { id: string; name: string; departments: { id: string; name: string }[] }[];
}
