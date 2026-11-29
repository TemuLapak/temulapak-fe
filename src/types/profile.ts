export type UserRole = 'admin' | 'msme' | 'eo';

export interface UserProfile {
  id: string;
  name: string;
  phone: string | null;
  role: UserRole;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string | null;
  role?: UserRole;
}

export interface UpsertProfilePayload {
  id?: string;
  name: string;
  phone?: string | null;
  role?: UserRole;
}

export interface ProfileFormValues {
  name: string;
  phone: string;
}

export interface ProfileFormErrors {
  name?: string;
  phone?: string;
}

export interface ApiResponseEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}