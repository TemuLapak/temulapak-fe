import type {
  EventSummary,
  Registration,
  RegistrationFormValues,
  RegistrationStatus,
  VerificationType,
} from "@/types/registration";
import type { PaymentMethod } from "@/types/payment";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? ""
).replace(/\/+$/, "");

let cachedMsmeId: string | null = null;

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

function extractMsmeIdFromObject(obj: unknown): string | null {
  if (!obj || typeof obj !== "object") return null;
  const record = obj as Record<string, unknown>;
  const nested =
    record.msme && typeof record.msme === "object"
      ? (record.msme as Record<string, unknown>)
      : record.profile && typeof record.profile === "object"
        ? (record.profile as Record<string, unknown>)
        : null;

  const candidate =
    nested?.msme_id ??
    nested?.msmeId ??
    nested?.id ??
    record.msme_id ??
    record.msmeId ??
    record.id;

  return typeof candidate === "string" && candidate.trim().length > 0
    ? candidate.trim()
    : null;
}

function getStoredMsmeId(): string | null {
  if (typeof window === "undefined") return null;

  if (cachedMsmeId) return cachedMsmeId;

  const directId =
    localStorage.getItem("temulapak_msme_id") ??
    localStorage.getItem("msmeId") ??
    localStorage.getItem("msme_id") ??
    sessionStorage.getItem("temulapak_msme_id") ??
    sessionStorage.getItem("msmeId") ??
    sessionStorage.getItem("msme_id");

  if (directId && directId.trim().length > 0) {
    cachedMsmeId = directId.trim();
    return cachedMsmeId;
  }

  const rawUser =
    localStorage.getItem("temulapak_user") ??
    sessionStorage.getItem("temulapak_user") ??
    localStorage.getItem("user");

  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser);
      const fromUser = extractMsmeIdFromObject(parsed);
      if (fromUser) {
        cachedMsmeId = fromUser;
        return cachedMsmeId;
      }
    } catch {
      // Abaikan jika gagal mem-parsing JSON user
    }
  }

  return null;
}

async function resolveMsmeId(): Promise<string | null> {
  const existing = getStoredMsmeId();
  if (existing) return existing;

  if (typeof window === "undefined") return null;

  const candidateEndpoints = ["/profiles/me", "/msme/me", "/auth/me"];

  for (const path of candidateEndpoints) {
    try {
      const res = await authorizedFetch(`${API_BASE_URL}${path}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      if (!res.ok) continue;

      const json = await res.json().catch(() => null);
      const payload = json?.data ?? json;
      const resolved = extractMsmeIdFromObject(payload);

      if (resolved) {
        cachedMsmeId = resolved;
        localStorage.setItem("temulapak_msme_id", resolved);
        return resolved;
      }
    } catch {
      // Lanjut ke endpoint kandidat berikutnya
    }
  }

  return null;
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

export function normalizeEventSummary(
  raw: Record<string, unknown>
): EventSummary {
  const boothFee = Number(
    raw.boothFee ?? raw.booth_fee ?? raw.price ?? raw.fee ?? 0
  );
  const available = raw.availableBooths ?? raw.available_booths ?? raw.quota;

  return {
    id: String(raw.id ?? ""),
    name: String(raw.name ?? raw.event_name ?? raw.title ?? "Event"),
    eoName: raw.eoName
      ? String(raw.eoName)
      : raw.organizerName
        ? String(raw.organizerName)
        : undefined,
    date: String(
      raw.date ?? raw.startDate ?? raw.start_date ?? new Date().toISOString()
    ),
    location: String(raw.location ?? ""),
    boothFee: Number.isNaN(boothFee) ? 0 : boothFee,
    theme: raw.theme
      ? String(raw.theme)
      : raw.event_theme
        ? String(raw.event_theme)
        : undefined,
    availableBooths:
      available !== undefined && available !== null
        ? Number(available)
        : undefined,
    description: raw.description ? String(raw.description) : undefined,
  };
}

export function normalizeRegistration(
  raw: Record<string, unknown>
): Registration {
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
        raw.eventTitle ??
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
        eventObj?.startDate ??
        new Date().toISOString()
    ),
    businessName: String(
      raw.businessName ?? raw.business_name ?? raw.umkmName ?? ""
    ),
    category: String(
      raw.category ?? raw.msme_category ?? raw.productCategory ?? ""
    ).toLowerCase(),
    description: String(raw.description ?? raw.productDescription ?? ""),
    boothCount: Number(raw.boothCount ?? raw.booth_count ?? 1),
    phone: String(raw.phone ?? raw.whatsapp ?? raw.phoneNumber ?? ""),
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

export async function fetchEvents(): Promise<EventSummary[]> {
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
    throw new Error(`Failed to load events (status ${res.status}).`);
  }

  const json = await res.json();
  const list = Array.isArray(json)
    ? json
    : Array.isArray(json?.data)
      ? json.data
      : [];

  return list.map((item: Record<string, unknown>) =>
    normalizeEventSummary(item)
  );
}

export async function createRegistration(
  eventId: string,
  values: RegistrationFormValues
): Promise<Registration> {
  const hasFiles = Boolean(values.documents && values.documents.length > 0);
  const endpoint = `${API_BASE_URL}/registrations`;

  let res: Response;
  if (hasFiles) {
    const formData = new FormData();
    formData.append("eventId", eventId);
    formData.append("event_id", eventId);
    formData.append("businessName", values.businessName);
    formData.append("category", values.category);
    formData.append("description", values.description);
    formData.append("boothCount", String(values.boothCount));
    formData.append("phone", values.phone);
    formData.append("agree", String(values.agree));

    Array.from(values.documents!).forEach((file) => {
      formData.append("documents", file);
    });

    res = await authorizedFetch(endpoint, {
      method: "POST",
      body: formData,
    });
  } else {
    res = await authorizedFetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        eventId,
        event_id: eventId,
        businessName: values.businessName,
        category: values.category,
        description: values.description,
        boothCount: values.boothCount,
        phone: values.phone,
        agree: values.agree,
      }),
    });
  }

  if (res.status === 401) {
    throw new Error("Your session has expired or you are not signed in. Please sign in again.");
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      data?.message || `Failed to submit application (status ${res.status}).`
    );
  }

  return normalizeRegistration(data?.data ?? data ?? {});
}

export async function fetchMyRegistrations(): Promise<Registration[]> {
  const msmeId = await resolveMsmeId();
  if (!msmeId) {
    throw new Error("Your session has expired or you are not signed in. Please sign in again.");
  }

  const res = await authorizedFetch(
    `${API_BASE_URL}/registrations/msme/${encodeURIComponent(msmeId)}`,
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

  if (!res.ok) {
    throw new Error(`Failed to load applications (status ${res.status}).`);
  }

  const json = await res.json();
  const list = Array.isArray(json)
    ? json
    : Array.isArray(json?.data)
      ? json.data
      : [];

  return list.map((item: Record<string, unknown>) => normalizeRegistration(item));
}

export async function fetchRegistrationById(id: string): Promise<Registration> {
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

  if (!res.ok) {
    throw new Error(`Failed to load application details (status ${res.status}).`);
  }

  const json = await res.json();
  return normalizeRegistration(json?.data ?? json);
}

export async function signAgreement(
  id: string,
  payload: { agreed: boolean; signatoryName: string }
) {
  const res = await authorizedFetch(
    `${API_BASE_URL}/registrations/${encodeURIComponent(id)}/agreement`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (res.status === 401) {
    throw new Error("Your session has expired or you are not signed in. Please sign in again.");
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      data?.message || `Failed to save the MoU agreement (status ${res.status}).`
    );
  }
  return data;
}

export async function submitPayment(
  id: string,
  payload: { paymentMethod: PaymentMethod }
) {
  const res = await authorizedFetch(
    `${API_BASE_URL}/registrations/${encodeURIComponent(id)}/payment`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (res.status === 401) {
    throw new Error("Your session has expired or you are not signed in. Please sign in again.");
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      data?.message || `Failed to process payment (status ${res.status}).`
    );
  }
  return data;
}