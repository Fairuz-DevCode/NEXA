import type { User } from '@/types';

export const mockCustomerUser: User = {
  id: 1,
  name: 'Budi Santoso',
  email: 'budi@nexa.test',
  role: 'user',
};

export const mockAdminUser: User = {
  id: 99,
  name: 'Nexa Admin',
  email: 'admin@nexa.test',
  role: 'admin',
};
