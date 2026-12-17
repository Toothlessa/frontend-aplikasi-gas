export interface UserState {
  currentUser: User | null;

  loading: boolean;
  loadingOne: boolean;
  loadingButtonCreate: boolean;
  loadingButtonUpdate: boolean;
  hasSaved: boolean;
}

export type UserRole = 'admin' | 'operator';

export interface User {
  id: number,
  username: string,
  email: string,
  role?: UserRole,
}

export interface CreateUserPayload {
  username: string,
  email?: string,
  password: string,
  role: UserRole,
}

