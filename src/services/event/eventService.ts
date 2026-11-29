import {
  EVENT_API_ENDPOINTS,
  EVENT_PAGE_COPY,
  EVENT_THEME_LABELS,
} from '@/constants/event';
import {
  EventFormValues,
  EventItem,
  EventTheme,
  MsmeEventRegistration,
  MsmeProfileSummary,
  RegistrationWindowState,
  UpsertEventPayload,
} from '@/types/event';
import { AUTH_STORAGE_KEYS } from '@/constants/auth';

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

function getApiBaseUrl(): string {
  const rawUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!rawUrl) {
    throw new Error(
      'NEXT_PUBLIC_API_BASE_URL is not configured in environment variables.'
    );
  }
  const normalized = rawUrl.replace(/\/+$/, '');
  return normalized.endsWith('/api') ? normalized : `${normalized}/api`;
}

function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;

  const directToken =
    window.localStorage.getItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN) ||
    window.localStorage.getItem('access_token');
  if (directToken) return directToken;

  const rawUser =
    window.localStorage.getItem(AUTH_STORAGE_KEYS.USER) ||
    window.localStorage.getItem('user');
  if (!rawUser) return null;

  try {
    const parsed = JSON.parse(rawUser) as {
      access_token?: string;
      accessToken?: string;
      token?: string;
      session?: { access_token?: string };
    };
    return (
      parsed.access_token ||
      parsed.accessToken ||
      parsed.session?.access_token ||
      parsed.token ||
      null
    );
  } catch {
    return null;
  }
}

async function requestEventApi<T>(
  endpoint: string,
  init: RequestInit = {},
  requireAuth = true
): Promise<T> {
  const token = getAccessToken();
  if (requireAuth && !token) {
    throw new Error(EVENT_PAGE_COPY.common.unauthenticatedError);
  }

  const isFormData =
    typeof FormData !== 'undefined' && init.body instanceof FormData;

  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    ...init,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });

  const json = (await response.json().catch(() => ({}))) as ApiEnvelope<T> & T;

  if (!response.ok || json.success === false) {
    const err = new Error(
      json.message || `Request failed with status ${response.status}`
    ) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }

  if (json.data !== undefined) {
    return json.data;
  }

  return json as T;
}

export async function fetchAllEvents(filters?: {
  city?: string;
  province?: string;
  theme?: EventTheme;
}): Promise<EventItem[]> {
  const params = new URLSearchParams();
  if (filters?.city) params.set('city', filters.city);
  if (filters?.province) params.set('province', filters.province);
  if (filters?.theme) params.set('theme', filters.theme);

  const query = params.toString();
  const endpoint = query
    ? `${EVENT_API_ENDPOINTS.LIST}?${query}`
    : EVENT_API_ENDPOINTS.LIST;

  const data = await requestEventApi<EventItem[]>(
    endpoint,
    { method: 'GET', cache: 'no-store' },
    false
  );
  return Array.isArray(data) ? data : [];
}

export async function fetchMyEvents(): Promise<EventItem[]> {
  const data = await requestEventApi<EventItem[]>(
    EVENT_API_ENDPOINTS.MINE,
    { method: 'GET', cache: 'no-store' },
    true
  );
  return Array.isArray(data) ? data : [];
}

export async function fetchEventById(id: string): Promise<EventItem> {
  return requestEventApi<EventItem>(
    EVENT_API_ENDPOINTS.BY_ID(id),
    { method: 'GET', cache: 'no-store' },
    false
  );
}

export async function uploadEventBannerFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('banner', file);

  const result = await requestEventApi<{
    banner_url?: string;
    url?: string;
  }>(
    EVENT_API_ENDPOINTS.UPLOAD_BANNER,
    {
      method: 'POST',
      body: formData,
    },
    true
  );

  const uploadedUrl = result.banner_url || result.url;
  if (!uploadedUrl) {
    throw new Error('Server did not return an uploaded banner URL.');
  }

  return uploadedUrl;
}

export async function createEvent(
  payload: UpsertEventPayload
): Promise<EventItem> {
  return requestEventApi<EventItem>(
    EVENT_API_ENDPOINTS.LIST,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    true
  );
}

export async function updateEvent(
  id: string,
  payload: Partial<UpsertEventPayload>
): Promise<EventItem> {
  return requestEventApi<EventItem>(
    EVENT_API_ENDPOINTS.BY_ID(id),
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    true
  );
}

export async function deleteEvent(id: string): Promise<void> {
  await requestEventApi<unknown>(
    EVENT_API_ENDPOINTS.BY_ID(id),
    { method: 'DELETE' },
    true
  );
}

export async function fetchMsmeProfileByUserId(
  profileId: string
): Promise<MsmeProfileSummary | null> {
  return requestEventApi<MsmeProfileSummary>(
    EVENT_API_ENDPOINTS.MSME_BY_PROFILE(profileId),
    { method: 'GET', cache: 'no-store' },
    true
  ).catch(() => null);
}

export async function fetchMsmeRegistrations(
  msmeId: string
): Promise<MsmeEventRegistration[]> {
  const data = await requestEventApi<MsmeEventRegistration[]>(
    EVENT_API_ENDPOINTS.REGISTRATIONS_BY_MSME(msmeId),
    { method: 'GET', cache: 'no-store' },
    true
  ).catch(() => []);
  return Array.isArray(data) ? data : [];
}

export async function applyForEventBooth(
  msmeId: string,
  eventId: string
): Promise<MsmeEventRegistration> {
  return requestEventApi<MsmeEventRegistration>(
    EVENT_API_ENDPOINTS.REGISTRATIONS,
    {
      method: 'POST',
      body: JSON.stringify({
        msme_id: msmeId,
        event_id: eventId,
      }),
    },
    true
  );
}

export function formatCurrencyIdr(value: number | string): string {
  const numeric = Number(value || 0);
  if (Number.isNaN(numeric)) {
    return `${EVENT_PAGE_COPY.common.currencyPrefix} 0`;
  }
  return `${EVENT_PAGE_COPY.common.currencyPrefix} ${numeric.toLocaleString('en-US')}`;
}

export function formatEventDateRange(
  startDateInput?: string | null,
  endDateInput?: string | null
): string {
  if (!startDateInput) return '';
  const start = new Date(startDateInput);
  if (Number.isNaN(start.getTime())) return '';

  const startMonth = start.toLocaleDateString('en-US', { month: 'short' });
  const startDay = start.getDate();
  const startYear = start.getFullYear();

  if (!endDateInput) {
    return `${startMonth} ${startDay}, ${startYear}`;
  }

  const end = new Date(endDateInput);
  if (Number.isNaN(end.getTime())) {
    return `${startMonth} ${startDay}, ${startYear}`;
  }

  const endMonth = end.toLocaleDateString('en-US', { month: 'short' });
  const endDay = end.getDate();
  const endYear = end.getFullYear();

  if (
    startMonth === endMonth &&
    startDay === endDay &&
    startYear === endYear
  ) {
    return `${startMonth} ${startDay}, ${startYear}`;
  }

  if (startMonth === endMonth && startYear === endYear) {
    return `${startMonth} ${startDay}\u2013${endDay}, ${startYear}`;
  }

  if (startYear === endYear) {
    return `${startMonth} ${startDay} \u2013 ${endMonth} ${endDay}, ${startYear}`;
  }

  return `${startMonth} ${startDay}, ${startYear} \u2013 ${endMonth} ${endDay}, ${endYear}`;
}

export function formatSingleShortDate(dateInput?: string | null): string {
  if (!dateInput) return '';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMonthDayOnly(dateInput?: string | null): string {
  if (!dateInput) return '';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getThemeDisplayLabel(theme?: string | null): string {
  if (!theme) return EVENT_PAGE_COPY.form.preview.placeholderTheme;
  return (
    EVENT_THEME_LABELS[theme as EventTheme] ??
    theme.charAt(0).toUpperCase() + theme.slice(1).replace('_', ' ')
  );
}

export function getRegistrationWindowSummary(event: {
  registration_start?: string | null;
  registration_end?: string | null;
  booth_quota?: number | string;
  registered_count?: number;
}): {
  state: RegistrationWindowState;
  label: string;
  daysUntilClose: number | null;
} {
  const now = Date.now();
  const quota = Number(event.booth_quota || 0);
  const registered = Number(event.registered_count || 0);

  if (quota > 0 && registered >= quota) {
    return {
      state: 'full',
      label: EVENT_PAGE_COPY.status.registrationClosed,
      daysUntilClose: 0,
    };
  }

  const regStart = event.registration_start
    ? new Date(event.registration_start).getTime()
    : NaN;
  const regEnd = event.registration_end
    ? new Date(event.registration_end).getTime()
    : NaN;

  if (!Number.isNaN(regStart) && now < regStart) {
    const opensLabel = `${EVENT_PAGE_COPY.status.opensPrefix} ${formatMonthDayOnly(
      event.registration_start
    )}`;
    return {
      state: 'upcoming',
      label: opensLabel,
      daysUntilClose: null,
    };
  }

  if (!Number.isNaN(regEnd) && now > regEnd) {
    return {
      state: 'closed',
      label: EVENT_PAGE_COPY.status.registrationClosed,
      daysUntilClose: 0,
    };
  }

  const daysUntilClose = !Number.isNaN(regEnd)
    ? Math.max(0, Math.ceil((regEnd - now) / (1000 * 60 * 60 * 24)))
    : null;

  return {
    state: 'open',
    label: EVENT_PAGE_COPY.status.registrationOpen,
    daysUntilClose,
  };
}

export function toDateInputString(isoDate?: string | null): string {
  if (!isoDate) return '';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toIsoStartOfDay(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00.000Z`).toISOString();
}

export function toIsoEndOfDay(dateStr: string): string {
  return new Date(`${dateStr}T23:59:59.000Z`).toISOString();
}

export function mapEventToFormValues(event?: EventItem | null): EventFormValues {
  if (!event) {
    return {
      event_name: '',
      theme: '',
      description: '',
      location: '',
      city: '',
      province: '',
      start_date: '',
      end_date: '',
      registration_start: '',
      registration_end: '',
      booth_price: '',
      booth_quota: '',
      banner: '',
    };
  }

  return {
    event_name: event.event_name || '',
    theme: event.theme || 'general',
    description: event.description || '',
    location: event.location || '',
    city: event.city || '',
    province: event.province || '',
    start_date: toDateInputString(event.start_date),
    end_date: toDateInputString(event.end_date),
    registration_start: toDateInputString(event.registration_start),
    registration_end: toDateInputString(event.registration_end),
    booth_price: String(event.booth_price ?? 0),
    booth_quota: String(event.booth_quota ?? ''),
    banner: event.banner || '',
  };
}