import { request } from './client';
import { User } from '../types';

export type AuthResult = { token: string; user: User };
export const registerApi = (b: { nama: string; email: string; password: string; no_hp?: string; alamat?: string }) =>
  request<AuthResult>('/api/auth/register', { method: 'POST', body: b });
export const loginApi = (email: string, password: string) =>
  request<AuthResult>('/api/auth/login', { method: 'POST', body: { email, password } });
export const meApi = (token: string) => request<{ user: User }>('/api/auth/me', { token });
