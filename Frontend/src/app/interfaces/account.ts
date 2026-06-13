import { User } from './user';

export interface Account {
  id: number;
  user: User;
  balance: number;
  status: 'ACTIVE' | 'BLOCKED';
}
