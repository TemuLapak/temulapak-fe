import type {
  Registration,
  RegistrationStatus,
  VerificationType,
} from "@/types/registration";
import { normalizeMsmeProfile, type MsmeBusinessProfile } from "@/services/msme/profile";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? ""
).replace(/\/+$/, "");

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;

  const directToken =
    localStorage.getItem("temulapak_access_token") ??
    sessionStorage.getItem("temulapak_access_token") ??
    localStorage.getItem("token") ??
    localStorage.getItem("accessToken") ??
    localStorage.getItem("access_token") ??
    sessionStorage.getItem("token") ??
    sessionStorage.getItem("accessToken") ??
    sessionStorage.getItem("access_token");

  if (directToken) {
    return directToken.replace(/^Bearer\s+/i, "").trim();
  }

  const sbKey = Object.keys(localStorage).find(
    (key) => key.startsWith("sb-") && key.endsWith("-auth-token")
  );
  if (sbKey) {
    try {
      const raw = localStorage.getItem(sbKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        const sbToken =
          parsed?.access_token ?? parsed?.currentSession?.access_token;
        if (typeof sbToken === "string" && sbToken.length > 0) {
          return sbToken;
        }
      }
    } catch {
      // Abaikan jika gagal mem-parsing JSON sesi Supabase
    }
  }

  return null;
}

function getStoredUserId(): string | null {
  if (typeof window === "undefined") return null;

  const rawUser =
    localStorage.getItem("temulapak_user") ??
    sessionStorage.getItem("temulapak_user") ??
    localStorage.getItem("user");

  if (!rawUser) return null;

  try {
    const parsed = JSON.parse(rawUser) as Record<string, unknown>;
    const candidate = parsed?.id ?? parsed?.userId ?? parsed?.user_id;
    return typeof candidate === "string" && candidate.trim().length > 0
      ? candidate.trim()
      : null;
  } catch {
    return null;
  }
}

function getAuthHeaders(): HeadersInit {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function authorizedFetch(
  endpoint: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  const authHeaders = getAuthHeaders() as Record<string, string>;

  if (authHeaders.Authorization && !headers.has("Authorization")) {
    headers.set("Authorization", authHeaders.Authorization);
  }

  return fetch(endpoint, {
    ...init,
    headers,
  });
}

function normalizeStatus(raw: unknown): RegistrationStatus {
  const val = String(raw ?? "").toLowerCase().trim();
  const valid: RegistrationStatus[] = [
    "pending",
    "approved",
    "rejected",
    "cancelled",
    "paid",
    "refund_requested",
    "refunded",
  ];
  if (valid.includes(val as RegistrationStatus)) {
    return val as RegistrationStatus;
  }
  if (val.includes("approve") || val.includes("setuju")) return "approved";
  if (val.includes("reject") || val.includes("tolak")) return "rejected";
  if (val.includes("cancel") || val.includes("batal")) return "cancelled";
  if (val.includes("paid") || val.includes("lunas")) return "paid";
  return "pending";
}

function normalizeDocuments(
  rawDocs: unknown
): { name: string; url: string; type?: VerificationType }[] {
  if (!Array.isArray(rawDocs)) return [];
  return rawDocs
    .map((doc) => {
      if (typeof doc === "string") {
        return { name: doc.split("/").pop() || "Dokumen", url: doc };
      }
      if (doc && typeof doc === "object") {
        const d = doc as Record<string, unknown>;
        return {
          name: String(d.name ?? d.fileName ?? d.filename ?? "Dokumen"),
          url: String(d.url ?? d.fileUrl ?? d.path ?? ""),
          type:
            typeof d.type === "string"
              ? (d.type.toLowerCase() as VerificationType)
              : undefined,
        };
      }
      return null;
    })
    .filter(
      (d): d is { name: string; url: string; type?: VerificationType } =>
        Boolean(d)
    );
}

export function normalizeEoApplicant(
  raw: Record<string, unknown>
): Registration {
  const msmeObj =
    raw.msme && typeof raw.msme === "object"
      ? (raw.msme as Record<string, unknown>)
      : null;
  const eventObj =
    raw.event && typeof raw.event === "object"
      ? (raw.event as Record<string, unknown>)
      : null;

  return {
    id: String(raw.id ?? ""),
    eventId: String(raw.eventId ?? raw.event_id ?? eventObj?.id ?? ""),
    eventName: String(
      raw.eventName ??
        raw.event_name ??
        eventObj?.event_name ??
        eventObj?.name ??
        eventObj?.title ??
        "Event"
    ),
    eventDate: String(
      raw.eventDate ??
        raw.event_date ??
        eventObj?.start_date ??
        eventObj?.date ??
        new Date().toISOString()
    ),
    msmeId: String(msmeObj?.id ?? raw.msme_id ?? raw.msmeId ?? "") || undefined,
    profileId : String(msmeObj?.profile_id ?? raw.profile_id ?? raw.profileId ?? "") ||
      undefined,
    businessName: String(
      msmeObj?.msme_name ??
        raw.businessName ??
        raw.business_name ??
        raw.umkmName ??
        "MSME"
    ),
    category: String(
      msmeObj?.category ??
        raw.category ??
        raw.msme_category ??
        raw.productCategory ??
        ""
    ).toLowerCase(),
    description: String(
      raw.description ??
        msmeObj?.description ??
        raw.productDescription ??
        ""
    ),
    boothCount: Number(raw.boothCount ?? raw.booth_count ?? 1),
    phone: String(
      raw.phone ??
        msmeObj?.phone ??
        raw.whatsapp ??
        raw.phoneNumber ??
        ""
    ),
    documents: normalizeDocuments(raw.documents),
    status: normalizeStatus(raw.status ?? raw.registration_status),
    rejectionReason: raw.rejectionReason
      ? String(raw.rejectionReason)
      : raw.rejection_reason
        ? String(raw.rejection_reason)
        : undefined,
    agreementSigned: Boolean(
      raw.agreementSigned ?? raw.agreement_signed ?? false
    ),
    createdAt: String(
      raw.registered_at ??
        raw.createdAt ??
        raw.created_at ??
        new Date().toISOString()
    ),
  };
}

export interface EoEventOption {
  id: string;
  name: string;
  profileId?: string;
}

// Ambil hanya event yang dibuat oleh EO yang sedang login
export async function fetchMyEoEvents(): Promise<EoEventOption[]> {
  const userId = getStoredUserId();
  const res = await authorizedFetch(`${API_BASE_URL}/events`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (res.status === 401) {
    throw new Error("Your session has expired or you are not signed in. Please sign in again.");
  }

  if (!res.ok) {
    throw new Error(`Failed to load your events (status ${res.status}).`);
  }

  const json = await res.json();
  const list = Array.isArray(json)
    ? json
    : Array.isArray(json?.data)
      ? json.data
      : [];

  return list
    .filter((ev: Record<string, unknown>) => {
      const ownerId = String(
        ev.profile_id ?? ev.profileId ?? ev.eo_id ?? ev.eoId ?? ""
      );
      return !userId || !ownerId || ownerId === userId;
    })
    .map((ev: Record<string, unknown>) => ({
      id: String(ev.id ?? ""),
      name: String(ev.event_name ?? ev.name ?? ev.title ?? "Event"),
      profileId: ev.profile_id ? String(ev.profile_id) : undefined,
    }));
}

// Ambil daftar UMKM pelamar berdasarkan eventId milik EO
export async function fetchApplicantsByEvent(
  eventId: string,
  status?: RegistrationStatus
): Promise<Registration[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const res = await authorizedFetch(
    `${API_BASE_URL}/registrations/event/${encodeURIComponent(eventId)}${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  if (res.status === 401) {
    throw new Error("Your session has expired or you are not signed in. Please sign in again.");
  }

  if (res.status === 404) {
    return [];
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      json?.message || `Failed to load applicants (status ${res.status}).`
    );
  }

  const list = Array.isArray(json)
    ? json
    : Array.isArray(json?.data)
      ? json.data
      : [];

  return list.map((item: Record<string, unknown>) =>
    normalizeEoApplicant(item)
  );
}

// Ambil detail lengkap satu pelamar UMKM
export async function fetchApplicantById(id: string): Promise<Registration> {
  const res = await authorizedFetch(
    `${API_BASE_URL}/registrations/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  if (res.status === 401) {
    throw new Error("Your session has expired or you are not signed in. Please sign in again.");
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      json?.message || `Failed to load applicant details (status ${res.status}).`
    );
  }

  return normalizeEoApplicant(json?.data ?? json ?? {});
}

// Terima (approved) atau Tolak (rejected) pelamar UMKM
export async function updateApplicantStatus(
  id: string,
  payload: { status: "approved" | "rejected"; rejectionReason?: string }
) {
  const res = await authorizedFetch(
    `${API_BASE_URL}/registrations/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        status: payload.status,
        rejection_reason: payload.rejectionReason,
        rejectionReason: payload.rejectionReason,
      }),
    }
  );

  if (res.status === 401) {
    throw new Error("Your session has expired or you are not signed in. Please sign in again.");
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      data?.message || `Failed to update application status (status ${res.status}).`
    );
  }

  return data;
}

export async function fetchMsmeDetailForEo(ids: {
  msmeId?: string;
  profileId?: string;
}): Promise<MsmeBusinessProfile | null> {
  const endpoint = ids.msmeId
    ? `${API_BASE_URL}/msmes/${encodeURIComponent(ids.msmeId)}`
    : ids.profileId
      ? `${API_BASE_URL}/msmes/by-profile/${encodeURIComponent(ids.profileId)}`
      : null;

  if (!endpoint) return null;

  const res = await authorizedFetch(endpoint, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  if (res.status === 401) {
    throw new Error("Your session has expired or you are not signed in. Please sign in again.");
  }
  if (res.status === 404) return null;

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.message || `Failed to load MSME details (status ${res.status}).`);
  }

  const data = json?.data ?? json;
  if (!data || !data.id) return null;
  return normalizeMsmeProfile(data);
}