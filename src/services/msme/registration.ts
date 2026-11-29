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

function getAuthHeaders(): HeadersInit {
  if (typeof window === "undefined") return {};
  const token =
    localStorage.getItem("token") ?? localStorage.getItem("accessToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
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
    name: String(raw.name ?? raw.title ?? "Event"),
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
      available !== undefined && available !== null ? Number(available) : undefined,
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
        eventObj?.name ??
        eventObj?.title ??
        "Event"
    ),
    eventDate: String(
      raw.eventDate ??
        raw.event_date ??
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
      raw.createdAt ?? raw.created_at ?? new Date().toISOString()
    ),
  };
}

export async function fetchEvents(): Promise<EventSummary[]> {
  const res = await fetch(`${API_BASE_URL}/events`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat event (status ${res.status})`);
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
    formData.append("businessName", values.businessName);
    formData.append("category", values.category);
    formData.append("description", values.description);
    formData.append("boothCount", String(values.boothCount));
    formData.append("phone", values.phone);
    formData.append("agree", String(values.agree));

    Array.from(values.documents!).forEach((file) => {
      formData.append("documents", file);
    });

    res = await fetch(endpoint, {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
      },
      body: formData,
    });
  } else {
    res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify({
        eventId,
        businessName: values.businessName,
        category: values.category,
        description: values.description,
        boothCount: values.boothCount,
        phone: values.phone,
        agree: values.agree,
      }),
    });
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      data?.message || `Gagal mengirim pendaftaran (status ${res.status})`
    );
  }

  return normalizeRegistration(data?.data ?? data ?? {});
}

export async function fetchMyRegistrations(): Promise<Registration[]> {
  const res = await fetch(`${API_BASE_URL}/registrations/my`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat pendaftaran (status ${res.status})`);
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
  const res = await fetch(`${API_BASE_URL}/registrations/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat detail pendaftaran (status ${res.status})`);
  }

  const json = await res.json();
  return normalizeRegistration(json?.data ?? json);
}

export async function signAgreement(
  id: string,
  payload: { agreed: boolean; signatoryName: string }
) {
  const res = await fetch(`${API_BASE_URL}/registrations/${id}/agreement`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      data?.message || `Gagal menyimpan perjanjian MoU (status ${res.status})`
    );
  }
  return data;
}

export async function submitPayment(
  id: string,
  payload: { paymentMethod: PaymentMethod }
) {
  const res = await fetch(`${API_BASE_URL}/registrations/${id}/payment`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      data?.message || `Gagal memproses pembayaran (status ${res.status})`
    );
  }
  return data;
}