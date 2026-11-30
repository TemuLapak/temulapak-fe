const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? ""
).replace(/\/+$/, "");

export interface MsmeProductItem {
  id: string;
  msme_id?: string;
  product_name: string;
}

export interface MsmeBusinessProfile {
  id: string;
  profile_id: string;
  msme_name: string;
  description: string;
  category: string;
  city: string;
  province: string;
  products: MsmeProductItem[];
}

export interface MsmeProfilePayload {
  msme_name: string;
  description: string;
  category: string;
  city: string;
  province: string;
}

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  const token =
    localStorage.getItem("temulapak_access_token") ??
    sessionStorage.getItem("temulapak_access_token") ??
    localStorage.getItem("token") ??
    localStorage.getItem("accessToken");
  return token ? token.replace(/^Bearer\s+/i, "").trim() : null;
}

function getStoredUserId(): string | null {
  if (typeof window === "undefined") return null;
  const raw =
    localStorage.getItem("temulapak_user") ??
    sessionStorage.getItem("temulapak_user") ??
    localStorage.getItem("user");
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed?.id ?? parsed?.userId ?? null;
  } catch {
    return null;
  }
}

async function authorizedFetch(endpoint: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = getStoredToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(endpoint, { ...init, headers });
}

export function normalizeMsmeProfile(raw: Record<string, unknown>): MsmeBusinessProfile {
  const rawProducts = Array.isArray(raw.products) ? raw.products : [];
  return {
    id: String(raw.id ?? ""),
    profile_id: String(raw.profile_id ?? ""),
    msme_name: String(raw.msme_name ?? ""),
    description: String(raw.description ?? ""),
    category: String(raw.category ?? ""),
    city: String(raw.city ?? ""),
    province: String(raw.province ?? ""),
    products: rawProducts.map((p: Record<string, unknown>) => ({
      id: String(p.id ?? ""),
      msme_id: p.msme_id ? String(p.msme_id) : undefined,
      product_name: String(p.product_name ?? ""),
    })),
  };
}

// GET /msmes/by-profile/{profileId}
export async function fetchMyMsmeProfile(): Promise<MsmeBusinessProfile | null> {
  const userId = getStoredUserId();
  if (!userId) return null;

  const res = await authorizedFetch(
    `${API_BASE_URL}/msmes/by-profile/${encodeURIComponent(userId)}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    }
  );

  if (res.status === 404) {
    return null;
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.message || `Failed to load business profile (status ${res.status}).`);
  }

  const data = json?.data ?? json;
  if (!data || !data.id) return null;

  const normalized = normalizeMsmeProfile(data);
  if (normalized.id) {
    localStorage.setItem("temulapak_msme_id", normalized.id);
  }
  return normalized;
}

// POST /msmes
export async function createMsmeProfile(
  payload: MsmeProfilePayload
): Promise<MsmeBusinessProfile> {
  const userId = getStoredUserId();
  const res = await authorizedFetch(`${API_BASE_URL}/msmes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      profile_id: userId,
    }),
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.message || `Failed to create business profile (status ${res.status}).`);
  }

  const normalized = normalizeMsmeProfile(json?.data ?? json);
  if (normalized.id) {
    localStorage.setItem("temulapak_msme_id", normalized.id);
  }
  return normalized;
}

// PATCH /msmes/{id}
export async function updateMsmeProfile(
  msmeId: string,
  payload: MsmeProfilePayload
): Promise<MsmeBusinessProfile> {
  const res = await authorizedFetch(
    `${API_BASE_URL}/msmes/${encodeURIComponent(msmeId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      json?.message || `Failed to update business profile (status ${res.status}).`
    );
  }

  return normalizeMsmeProfile(json?.data ?? json);
}

// POST /msmes/{id}/products
export async function addMsmeProduct(
  msmeId: string,
  productName: string
): Promise<MsmeProductItem> {
  const res = await authorizedFetch(
    `${API_BASE_URL}/msmes/${encodeURIComponent(msmeId)}/products`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_name: productName }),
    }
  );

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.message || `Failed to add product (status ${res.status}).`);
  }

  const data = json?.data ?? json;
  return {
    id: String(data.id ?? ""),
    msme_id: msmeId,
    product_name: String(data.product_name ?? productName),
  };
}

// DELETE /msmes/{id}/products/{productId}
export async function removeMsmeProduct(
  msmeId: string,
  productId: string
): Promise<void> {
  const res = await authorizedFetch(
    `${API_BASE_URL}/msmes/${encodeURIComponent(msmeId)}/products/${encodeURIComponent(productId)}`,
    {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    }
  );

  if (!res.ok) {
    const json = await res.json().catch(() => null);
    throw new Error(json?.message || `Failed to remove product (status ${res.status}).`);
  }
}