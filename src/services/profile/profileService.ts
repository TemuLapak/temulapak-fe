import { AUTH_STORAGE_KEYS } from '@/constants/auth';
import {
  PROFILE_API_ENDPOINTS,
  PROFILE_PAGE_COPY,
} from '@/constants/profile';
import {
  ApiResponseEnvelope,
  UpdateProfilePayload,
  UpsertProfilePayload,
  UserProfile,
} from '@/types/profile';

function getApiBaseUrl(): string {
  const rawUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    '';

  if (!rawUrl.trim()) {
    throw new Error(
      'NEXT_PUBLIC_API_BASE_URL is not configured in environment.'
    );
  }

  return rawUrl.replace(/\/+$/, '').replace(/\/api$/, '');
}

export function getStoredAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
}

export function syncStoredProfileSnapshot(updatedProfile: UserProfile): void {
  if (typeof window === 'undefined') return;

  const rawUser = window.localStorage.getItem(AUTH_STORAGE_KEYS.USER);
  if (!rawUser) return;

  try {
    const parsed = JSON.parse(rawUser) as Record<string, unknown>;
    window.localStorage.setItem(
      AUTH_STORAGE_KEYS.USER,
      JSON.stringify({
        ...parsed,
        name: updatedProfile.name,
        phone: updatedProfile.phone,
        role: updatedProfile.role,
      })
    );
  } catch {
    return;
  }
}

async function requestProfileApi<T>(
  endpoint: string,
  init: RequestInit = {}
): Promise<T> {
  const token = getStoredAccessToken();
  if (!token) {
    throw new Error(PROFILE_PAGE_COPY.validation.unauthenticatedError);
  }

  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });

  const json = (await response.json().catch(() => ({}))) as ApiResponseEnvelope<T> &
    T;

  if (!response.ok || json.success === false) {
    throw new Error(json.message || PROFILE_PAGE_COPY.validation.genericError);
  }

  if (json.data !== null && json.data !== undefined) {
    return json.data;
  }

  return json as T;
}

export async function fetchMyProfile(): Promise<UserProfile> {
  return requestProfileApi<UserProfile>(PROFILE_API_ENDPOINTS.ME, {
    method: 'GET',
    cache: 'no-store',
  });
}

export async function updateProfileById(
  id: string,
  payload: UpdateProfilePayload
): Promise<UserProfile> {
  const updated = await requestProfileApi<UserProfile>(
    PROFILE_API_ENDPOINTS.BY_ID(id),
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
  syncStoredProfileSnapshot(updated);
  return updated;
}

export async function upsertMyProfile(
  payload: UpsertProfilePayload
): Promise<UserProfile> {
  const saved = await requestProfileApi<UserProfile>(PROFILE_API_ENDPOINTS.ME, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  syncStoredProfileSnapshot(saved);
  return saved;
}