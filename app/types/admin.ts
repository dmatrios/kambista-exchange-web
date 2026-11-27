import type { Transaction } from './exchange';

export interface UserOption {
  id: string;
  nombre: string;
  email: string;
}
export interface AdminTransaction extends Transaction {
  usuario: UserOption | null;
}
