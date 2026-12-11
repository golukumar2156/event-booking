import type { AuthResponse, LoginInput, RegisterInput } from '../types';
import { request } from './client';

export const login = (input: LoginInput) =>
  request<AuthResponse>('/auth/login', { method: 'POST', body: input });

export const register = (input: RegisterInput) =>
  request<AuthResponse>('/auth/register', { method: 'POST', body: input });
