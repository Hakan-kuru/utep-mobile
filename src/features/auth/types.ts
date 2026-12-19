import type { User } from '@/features/users/types';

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
