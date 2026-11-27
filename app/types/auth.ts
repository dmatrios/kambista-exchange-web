export interface AuthUser {
  id: string;
  nombre: string;
  email: string;
  rol: 'user' | 'admin';
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  nombre: string;
}

export interface LoginResponse {
  access_token: string;
  usuario: AuthUser;
}

export type RegisterResponse = AuthUser;
