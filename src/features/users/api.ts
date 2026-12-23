import { request } from '@/shared/api/client';
import type { User } from './types';

export const usersApi = {
  me: () => request<User>('/users/me'),
};
