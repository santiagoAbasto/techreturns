export type Role = 'ADMIN' | 'USER';

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}