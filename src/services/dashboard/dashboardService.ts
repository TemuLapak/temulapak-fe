import { AUTH_STORAGE_KEYS } from '@/constants/auth';
import {
  DASHBOARD_API_ENDPOINTS,
  DASHBOARD_COPY,
} from '@/constants/dashboard';
import {
  ActivityFeedItem,
  AdminActivityLogRow,
  AdminDashboardData,
  AdminTransactionRow,
  EnrichedRegistrationItem,
  EoDashboardData,
  EoEventProgressItem,
  EventRecord,
  EventRegistrationRecord,
  MsmeDashboardData,
  MsmeProductRecord,
  MsmeRecord,
  PaymentRecord,
  RecommendedEventItem,
  RegistrationStatus,
  VerificationRecord,
  VerificationStatus,
} from '@/types/dashboard';

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

type RegistrationPaymentsMap = Record<string, PaymentRecord[]>;

function getApiBaseUrl(): string {
  const rawUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    '';

  if (!rawUrl.trim()) {
    throw new Error('NEXT_PUBLIC_API_BASE_URL is not configured.');
  }

  return rawUrl.replace(/\/+$/, '').replace(/\/api$/, '');
}

function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(AUTH_STORAGE_KEYS.ACCESS_TOKEN);
}

async function requestApi<T>(
  endpoint: string,
  init: RequestInit = {},
  requireAuth = true
): Promise<T> {
  const token = getAccessToken();
  if (requireAuth && !token) {
    throw new Error(DASHBOARD_COPY.common.unauthenticatedError);
  }

  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });

  const json = (await response.json().catch(() => ({}))) as ApiEnvelope<T> & T;

  if (!response.ok || json.success === false) {
    const error = new Error(
      json.message || `Request failed with status ${response.status}`
    ) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }

  if (json.data !== undefined) {
    return json.data;
  }

  return json as T;
}

export function formatCurrencyIdr(value: number | string): string {
  const numeric = Number(value || 0);
  if (Number.isNaN(numeric)) return 'IDR 0';
  return `IDR ${numeric.toLocaleString('en-US')}`;
}

export function formatCompactIdr(value: number | string): string {
  const numeric = Number(value || 0);
  if (Number.isNaN(numeric)) return 'IDR 0';
  if (numeric >= 1_000_000_000) {
    return `IDR ${(numeric / 1_000_000_000).toFixed(1)}B`;
  }
  if (numeric >= 1_000_000) {
    return `IDR ${(numeric / 1_000_000).toFixed(1)}M`;
  }
  if (numeric >= 1_000) {
    return `IDR ${(numeric / 1_000).toFixed(0)}K`;
  }
  return `IDR ${numeric.toLocaleString('en-US')}`;
}

export function formatRelativeTime(dateInput?: string | null): string {
  if (!dateInput) return 'Recently';
  const target = new Date(dateInput).getTime();
  if (Number.isNaN(target)) return 'Recently';

  const diffSeconds = Math.max(1, Math.floor((Date.now() - target) / 1000));
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays} days ago`;
  return new Date(dateInput).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateRange(startDate: string, endDate: string): string {
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime())) return '';

  const startMonth = start.toLocaleDateString('en-US', { month: 'short' });
  const startDay = start.getDate();
  const endMonth = end.toLocaleDateString('en-US', { month: 'short' });
  const endDay = end.getDate();
  const year = end.getFullYear();

  if (startMonth === endMonth && startDay === endDay) {
    return `${startMonth} ${startDay}, ${year}`;
  }
  if (startMonth === endMonth) {
    return `${startMonth} ${startDay}-${endDay}, ${year}`;
  }
  return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`;
}

async function fetchPaymentsForRegistrations(
  registrations: EventRegistrationRecord[]
): Promise<RegistrationPaymentsMap> {
  const result: RegistrationPaymentsMap = {};
  const slice = registrations.slice(0, 25);

  await Promise.all(
    slice.map(async (reg) => {
      const payments = await requestApi<PaymentRecord[]>(
        DASHBOARD_API_ENDPOINTS.PAYMENTS_BY_REGISTRATION(reg.id),
        { method: 'GET', cache: 'no-store' }
      ).catch(() => []);
      result[reg.id] = Array.isArray(payments) ? payments : [];
    })
  );

  return result;
}

export async function fetchAdminDashboardData(): Promise<AdminDashboardData> {
  const [eventsRes, verificationsRes] = await Promise.all([
    requestApi<EventRecord[]>(
      DASHBOARD_API_ENDPOINTS.EVENTS,
      { method: 'GET', cache: 'no-store' },
      false
    ),
    requestApi<VerificationRecord[]>(DASHBOARD_API_ENDPOINTS.VERIFICATIONS, {
      method: 'GET',
      cache: 'no-store',
    }),
  ]);

  const events = Array.isArray(eventsRes) ? eventsRes : [];
  const verifications = Array.isArray(verificationsRes) ? verificationsRes : [];
  const eventMap = new Map(events.map((ev) => [ev.id, ev]));

  const sampledEvents = events.slice(0, 12);
  const registrationChunks = await Promise.all(
    sampledEvents.map((ev) =>
      requestApi<EventRegistrationRecord[]>(
        DASHBOARD_API_ENDPOINTS.REGISTRATIONS_BY_EVENT(ev.id),
        { method: 'GET', cache: 'no-store' }
      ).catch(() => [])
    )
  );

  const registrations = registrationChunks.flat();
  const paymentMap = await fetchPaymentsForRegistrations(registrations);

  const transactions: AdminTransactionRow[] = [];
  for (const reg of registrations) {
    const regPayments = paymentMap[reg.id] ?? [];
    const resolvedEvent = reg.event ?? eventMap.get(reg.event_id);
    const payerName =
      reg.msme?.msme_name || `MSME #${reg.msme_id.slice(0, 6).toUpperCase()}`;
    const eventName = resolvedEvent?.event_name || 'Event Booth';

    for (const payment of regPayments) {
      transactions.push({
        payment,
        payerName,
        eventName,
      });
    }
  }

  const logs: AdminActivityLogRow[] = [];

  for (const ver of verifications.slice(0, 8)) {
    const targetName =
      ver.profiles?.name || `Profile #${ver.profile_id.slice(0, 6)}`;
    const ts = ver.reviewed_at || ver.created_at || new Date().toISOString();
    logs.push({
      id: `ver-${ver.id}`,
      timeLabel: new Date(ts).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      actorRole: ver.status === 'pending' ? ver.profiles?.role || 'msme' : 'admin',
      action:
        ver.status === 'pending'
          ? `Submitted verification (${ver.type.replace('_', ' ')}) by ${targetName}`
          : `${ver.status === 'approved' ? 'Approved' : 'Rejected'} verification for ${targetName}`,
      sortTime: new Date(ts).getTime() || 0,
    });
  }

  for (const ev of events.slice(0, 6)) {
    const ts = ev.registration_start || ev.start_date;
    logs.push({
      id: `ev-${ev.id}`,
      timeLabel: new Date(ts).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      actorRole: 'eo',
      action: `Published event ${ev.event_name}`,
      sortTime: new Date(ts).getTime() || 0,
    });
  }

  for (const reg of registrations.slice(0, 6)) {
    const evName =
      reg.event?.event_name ||
      eventMap.get(reg.event_id)?.event_name ||
      'an event';
    const msmeName =
      reg.msme?.msme_name || `MSME #${reg.msme_id.slice(0, 6)}`;
    logs.push({
      id: `reg-${reg.id}`,
      timeLabel: new Date(reg.registered_at).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
      actorRole: 'msme',
      action: `${msmeName} applied to ${evName}`,
      sortTime: new Date(reg.registered_at).getTime() || 0,
    });
  }

  logs.sort((a, b) => b.sortTime - a.sortTime);

  const monthBuckets = new Map<
    string,
    { month: string; eventsCount: number; registrationsCount: number; order: number }
  >();

  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    monthBuckets.set(key, {
      month: d.toLocaleDateString('en-US', { month: 'short' }),
      eventsCount: 0,
      registrationsCount: 0,
      order: d.getFullYear() * 12 + d.getMonth(),
    });
  }

  for (const ev of events) {
    const d = new Date(ev.start_date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = monthBuckets.get(key);
    if (bucket) bucket.eventsCount += 1;
  }

  for (const reg of registrations) {
    const d = new Date(reg.registered_at);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = monthBuckets.get(key);
    if (bucket) bucket.registrationsCount += 1;
  }

  const monthlySeries = Array.from(monthBuckets.values())
    .sort((a, b) => a.order - b.order)
    .map(({ month, eventsCount, registrationsCount }) => ({
      month,
      eventsCount,
      registrationsCount,
    }));

  return {
    events,
    verifications,
    registrations,
    transactions,
    activityLogs: logs.slice(0, 7),
    monthlySeries,
  };
}

export async function fetchEoDashboardData(): Promise<EoDashboardData> {
  const eventsRes = await requestApi<EventRecord[]>(
    DASHBOARD_API_ENDPOINTS.MY_EVENTS,
    { method: 'GET', cache: 'no-store' }
  );
  const events = Array.isArray(eventsRes) ? eventsRes : [];
  const eventMap = new Map(events.map((ev) => [ev.id, ev]));

  const registrationChunks = await Promise.all(
    events.map((ev) =>
      requestApi<EventRegistrationRecord[]>(
        DASHBOARD_API_ENDPOINTS.REGISTRATIONS_BY_EVENT(ev.id),
        { method: 'GET', cache: 'no-store' }
      ).catch(() => [])
    )
  );

  const registrations = registrationChunks.flat().map((reg) => ({
    ...reg,
    event: reg.event ?? eventMap.get(reg.event_id) ?? null,
  }));

  const paymentMap = await fetchPaymentsForRegistrations(registrations);
  const payments = Object.values(paymentMap).flat();

  const now = Date.now();
  const eventProgress: EoEventProgressItem[] = events.map((ev) => {
    const evRegs = registrations.filter((r) => r.event_id === ev.id);
    const approvedCount = evRegs.filter(
      (r) => r.status === 'approved' || r.status === 'paid'
    ).length;
    const pendingCount = evRegs.filter((r) => r.status === 'pending').length;
    const regEnd = new Date(ev.registration_end).getTime();
    const isFull = ev.booth_quota > 0 && approvedCount >= ev.booth_quota;
    const isClosingSoon =
      !isFull && regEnd > now && regEnd - now <= 7 * 24 * 60 * 60 * 1000;

    let statusLabel = 'Registration open';
    let statusTone: 'teal' | 'orange' | 'neutral' = 'teal';

    if (isFull) {
      statusLabel = 'Full';
      statusTone = 'neutral';
    } else if (regEnd < now) {
      statusLabel = 'Closed';
      statusTone = 'neutral';
    } else if (isClosingSoon) {
      statusLabel = 'Closing soon';
      statusTone = 'orange';
    }

    return {
      event: ev,
      approvedCount,
      pendingCount,
      statusLabel,
      statusTone,
    };
  });

  const weeklyRegistrations = Array.from({ length: 6 }, (_, index) => {
    const weeksAgo = 5 - index;
    const bucketEnd = now - weeksAgo * 7 * 24 * 60 * 60 * 1000;
    const bucketStart = bucketEnd - 7 * 24 * 60 * 60 * 1000;
    const count = registrations.filter((reg) => {
      const time = new Date(reg.registered_at).getTime();
      return time >= bucketStart && time < bucketEnd;
    }).length;

    return {
      label: `W${index + 1}`,
      count,
      isLatest: index === 5,
    };
  });

  const activities: ActivityFeedItem[] = [];
  for (const reg of registrations.slice(0, 4)) {
    const msmeName =
      reg.msme?.msme_name || `MSME #${reg.msme_id.slice(0, 6)}`;
    const evName = reg.event?.event_name || 'your event';
    activities.push({
      id: `reg-${reg.id}`,
      title: `${msmeName} applied to ${evName}`,
      timestamp: formatRelativeTime(reg.registered_at),
      tone: reg.status === 'pending' ? 'orange' : 'teal',
    });
  }

  for (const pay of payments.filter((p) => p.status === 'paid').slice(0, 3)) {
    activities.push({
      id: `pay-${pay.id}`,
      title: `Payment of ${formatCurrencyIdr(pay.amount)} received for booth`,
      timestamp: formatRelativeTime(pay.paid_at),
      tone: 'teal',
    });
  }

  return {
    events,
    registrations,
    payments,
    eventProgress,
    weeklyRegistrations,
    activities: activities.slice(0, 5),
  };
}

export async function fetchMsmeDashboardData(
  profileId: string
): Promise<MsmeDashboardData> {
  const [msme, allEventsRes] = await Promise.all([
    requestApi<MsmeRecord>(
      DASHBOARD_API_ENDPOINTS.MSME_BY_PROFILE(profileId),
      { method: 'GET', cache: 'no-store' }
    ).catch(() => null),
    requestApi<EventRecord[]>(
      DASHBOARD_API_ENDPOINTS.EVENTS,
      { method: 'GET', cache: 'no-store' },
      false
    ).catch(() => []),
  ]);

  const allEvents = Array.isArray(allEventsRes) ? allEventsRes : [];
  const eventMap = new Map(allEvents.map((ev) => [ev.id, ev]));

  let products: MsmeProductRecord[] = [];
  let rawRegistrations: EventRegistrationRecord[] = [];

  if (msme) {
    const [productsRes, regsRes] = await Promise.all([
      requestApi<MsmeProductRecord[]>(
        DASHBOARD_API_ENDPOINTS.MSME_PRODUCTS(msme.id),
        { method: 'GET', cache: 'no-store' }
      ).catch(() => []),
      requestApi<EventRegistrationRecord[]>(
        DASHBOARD_API_ENDPOINTS.REGISTRATIONS_BY_MSME(msme.id),
        { method: 'GET', cache: 'no-store' }
      ).catch(() => []),
    ]);

    products = Array.isArray(productsRes) ? productsRes : [];
    rawRegistrations = Array.isArray(regsRes) ? regsRes : [];
  }

  const paymentMap = await fetchPaymentsForRegistrations(rawRegistrations);

  const registrations: EnrichedRegistrationItem[] = rawRegistrations.map(
    (reg) => {
      const regPayments = paymentMap[reg.id] ?? [];
      return {
        ...reg,
        resolvedEvent: reg.event ?? eventMap.get(reg.event_id) ?? null,
        latestPayment: regPayments[0] ?? null,
      };
    }
  );

  const appliedEventIds = new Set(registrations.map((r) => r.event_id));
  const accentRotation: ('teal' | 'orange' | 'peach')[] = [
    'teal',
    'orange',
    'peach',
  ];

  const recommendedEvents: RecommendedEventItem[] = allEvents
    .filter((ev) => !appliedEventIds.has(ev.id))
    .map((ev) => {
      let score = 70;
      if (msme?.category && (ev.theme as string) === (msme.category as string)) {
        score += 18;
      } else if (ev.theme === 'general') {
        score += 8;
      }
      if (
        msme?.city &&
        ev.city.toLowerCase().trim() === msme.city.toLowerCase().trim()
      ) {
        score += 8;
      } else if (
        msme?.province &&
        ev.province.toLowerCase().trim() === msme.province.toLowerCase().trim()
      ) {
        score += 4;
      }
      return {
        event: ev,
        matchScore: Math.min(98, score),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3)
    .map((item, idx) => ({
      ...item,
      accentTone: accentRotation[idx % accentRotation.length],
    }));

  const now = Date.now();
  const approvedUpcoming = registrations
    .filter(
      (r) =>
        (r.status === 'approved' || r.status === 'paid') &&
        r.resolvedEvent &&
        new Date(r.resolvedEvent.end_date).getTime() >= now
    )
    .map((r) => r.resolvedEvent as EventRecord);

  const upcomingEvents =
    approvedUpcoming.length > 0
      ? approvedUpcoming.slice(0, 3)
      : allEvents
          .filter((ev) => new Date(ev.start_date).getTime() >= now)
          .slice(0, 3);

  const activities: ActivityFeedItem[] = registrations
    .slice(0, 5)
    .map((reg) => {
      const evName = reg.resolvedEvent?.event_name || 'Event booth';
      if (reg.status === 'approved' || reg.status === 'paid') {
        return {
          id: `reg-app-${reg.id}`,
          title: `${evName} approved your registration`,
          timestamp: formatRelativeTime(reg.registered_at),
          tone: 'teal',
        };
      }
      if (reg.status === 'rejected') {
        return {
          id: `reg-rej-${reg.id}`,
          title: `${evName} declined your booth application`,
          timestamp: formatRelativeTime(reg.registered_at),
          tone: 'orange',
        };
      }
      return {
        id: `reg-sub-${reg.id}`,
        title: `You applied to ${evName}`,
        timestamp: formatRelativeTime(reg.registered_at),
        tone: 'orange',
      };
    });

  return {
    msme,
    products,
    registrations,
    recommendedEvents,
    upcomingEvents,
    activities,
  };
}

export async function reviewVerificationItem(
  verificationId: string,
  status: Extract<VerificationStatus, 'approved' | 'rejected'>,
  notes?: string
): Promise<VerificationRecord> {
  return requestApi<VerificationRecord>(
    DASHBOARD_API_ENDPOINTS.VERIFICATION_REVIEW(verificationId),
    {
      method: 'PATCH',
      body: JSON.stringify({ status, notes }),
    }
  );
}

export async function deletePlatformEvent(eventId: string): Promise<void> {
  await requestApi<unknown>(DASHBOARD_API_ENDPOINTS.EVENT_BY_ID(eventId), {
    method: 'DELETE',
  });
}

export async function confirmPaymentPaid(
  paymentId: string
): Promise<PaymentRecord> {
  return requestApi<PaymentRecord>(
    DASHBOARD_API_ENDPOINTS.PAYMENT_MARK_PAID(paymentId),
    {
      method: 'PATCH',
      body: JSON.stringify({
        method: 'manual_transfer',
        paid_at: new Date().toISOString(),
      }),
    }
  );
}

export async function updateBoothRegistrationStatus(
  registrationId: string,
  status: Extract<RegistrationStatus, 'approved' | 'rejected'>
): Promise<EventRegistrationRecord> {
  return requestApi<EventRegistrationRecord>(
    DASHBOARD_API_ENDPOINTS.REGISTRATION_STATUS(registrationId),
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
}