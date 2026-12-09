// Cliente de la API pública de Zertoo Eats (saas-platform,
// /api/public/eats/*) — la misma que usa la app nativa. En el navegador
// se pasa por el proxy de este servidor (ver next.config.js).
const API_BASE = "/eats-api";

export interface CategoryOption {
  value: string;
  labelEs: string;
  labelEn: string;
}
export interface PriceRangeOption {
  value: string;
  label: string;
}
export type HoursStatus = "OPEN" | "CLOSED" | "OPENING_SOON" | "CLOSING_SOON";

export interface Listing {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
  heroImageUrl: string | null;
  address: string | null;
  nowCategory: string | null;
  categoryLabelEs: string | null;
  categoryLabelEn: string | null;
  nowSecondaryCategory: string | null;
  secondaryCategoryLabelEs: string | null;
  secondaryCategoryLabelEn: string | null;
  nowPriceRange: string | null;
  priceRangeLabel: string | null;
  avgRating: number | null;
  reviewCount: number;
  distanceKm: number | null;
  nowFeatured: boolean;
  hasPromo: boolean;
  promoKind: "PROMO" | "SPECIAL" | null;
  hoursStatus: HoursStatus;
  hoursStatusLabelEs: string;
  hoursStatusLabelEn: string;
}

export interface ListingsResponse {
  spotlight: Listing[];
  featured: Listing[];
  rest: Listing[];
  nearby: Listing[] | null;
  nearMeActive: boolean;
  availableCategories: CategoryOption[];
  availablePriceRanges: PriceRangeOption[];
}

export interface PromotionSummary {
  id: string;
  kind: "PROMO" | "SPECIAL";
  title: string;
  description: string | null;
  imageUrl: string | null;
}

export interface BusinessDetailData {
  slug: string;
  name: string;
  logoUrl: string | null;
  heroImageUrl: string | null;
  categoryLabelEs: string | null;
  categoryLabelEn: string | null;
  priceRangeLabel: string | null;
  hoursStatus: HoursStatus;
  hoursStatusLabelEs: string;
  hoursStatusLabelEn: string;
  address: string | null;
  contactPhone: string | null;
  latitude: number | null;
  longitude: number | null;
  googleMapsUrl: string | null;
  reservationUrl: string | null;
  avgRating: number | null;
  reviewCount: number;
  menuUrl: string;
  promotions: PromotionSummary[];
}

export interface ListingsParams {
  category?: string | null;
  secondaryCategory?: string | null;
  priceRange?: string | null;
  q?: string;
  lat?: number | null;
  lng?: number | null;
}

export async function fetchListings(params: ListingsParams = {}): Promise<ListingsResponse> {
  const search = new URLSearchParams();
  if (params.category) search.set("category", params.category);
  if (params.secondaryCategory) search.set("secondaryCategory", params.secondaryCategory);
  if (params.priceRange) search.set("priceRange", params.priceRange);
  if (params.q) search.set("q", params.q);
  if (params.lat != null && params.lng != null) {
    search.set("lat", String(params.lat));
    search.set("lng", String(params.lng));
  }
  const qs = search.toString();
  const res = await fetch(`${API_BASE}/listings${qs ? `?${qs}` : ""}`);
  if (!res.ok) throw new Error(`listings failed: ${res.status}`);
  return res.json();
}

export async function fetchBusinessDetail(slug: string): Promise<BusinessDetailData> {
  const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}`);
  if (!res.ok) throw new Error(`detail failed: ${res.status}`);
  return res.json();
}

export interface SubscribePayload {
  name?: string;
  email?: string;
  phone?: string;
  notificationsEnabled?: boolean;
  lang?: "es" | "en";
}

export async function subscribe(payload: SubscribePayload): Promise<void> {
  const res = await fetch(`${API_BASE}/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`subscribe failed: ${res.status}`);
}

export interface MyLoyaltyCard {
  cardId: string;
  businessName: string;
  slug: string;
  logoUrl: string | null;
  active: boolean;
  stamps: number;
  visitsNeeded: number;
  reward: string;
  rewardsRedeemed: number;
  // Premios con código que ya se enviaron por correo y siguen sin usar.
  pendingRewards?: { name: string; expiresAt: string }[];
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    if (typeof body.error === "string") return body.error;
  } catch {
    // sin cuerpo JSON
  }
  return fallback;
}

// Error de la API con el `code` opcional que manda el servidor (ej.
// "UNVERIFIED" cuando el correo todavía no se confirmó).
export class ApiError extends Error {
  code?: string;
  status: number;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function postAccount<T>(path: string, body: unknown, fallback: string): Promise<T> {
  const res = await fetch(`${API_BASE}/account/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let data: { error?: unknown; code?: string } | null = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) throw new ApiError(typeof data?.error === "string" ? data.error : fallback, res.status, data?.code);
  return data as T;
}

export interface AccountSession {
  accessToken: string;
  name: string | null;
}

export function registerAccount(p: { name: string; email: string; password: string; lang: "es" | "en" }) {
  return postAccount<{ ok: true }>("register", { ...p, language: p.lang }, "No se pudo crear la cuenta.");
}

export function verifyAccount(email: string, code: string) {
  return postAccount<AccountSession>("verify", { email, code }, "No se pudo confirmar el código.");
}

export function loginAccount(email: string, password: string, lang: "es" | "en") {
  return postAccount<AccountSession>("login", { email, password, language: lang }, "No se pudo iniciar sesión.");
}

export function requestPasswordReset(email: string, lang: "es" | "en") {
  return postAccount<{ ok: true }>("forgot", { email, language: lang }, "No se pudo enviar el código.");
}

export function resetPassword(email: string, code: string, password: string) {
  return postAccount<AccountSession>("reset", { email, code, password }, "No se pudo cambiar la contraseña.");
}

export async function fetchMyLoyaltyCards(email: string, token: string): Promise<MyLoyaltyCard[]> {
  const search = new URLSearchParams({ email, token });
  const res = await fetch(`${API_BASE}/loyalty-account/cards?${search.toString()}`);
  if (!res.ok) throw new ApiError(await parseErrorMessage(res, "No se pudieron cargar tus sellos."), res.status);
  const body = await res.json();
  return body.cards as MyLoyaltyCard[];
}

export async function deleteLoyaltyAccount(email: string, token: string): Promise<void> {
  const res = await fetch(`${API_BASE}/loyalty-account/delete`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, token }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "No se pudo eliminar la cuenta."));
}

// ---------- Reels ----------

export interface ReelBusiness {
  slug: string;
  name: string;
  logoUrl: string | null;
  tagline: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  googleMapsUrl: string | null;
  menuUrl: string;
}

export interface Reel {
  id: string;
  videoUrl: string;
  posterUrl: string;
  durationSec: number;
  width: number;
  height: number;
  caption: string | null;
  likes: number;
  liked: boolean;
  business: ReelBusiness;
}

// Identificador anónimo del navegador (sin cuenta) — un "me gusta" por reel.
export function getDeviceId(): string {
  const key = "zertoo_device_id";
  try {
    let id = window.localStorage.getItem(key);
    if (!id) {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 12)}`;
      window.localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "anon-session";
  }
}

export async function fetchReels(deviceId: string): Promise<Reel[]> {
  const res = await fetch(`${API_BASE}/reels?deviceId=${encodeURIComponent(deviceId)}`);
  if (!res.ok) throw new Error(`reels failed: ${res.status}`);
  const body = await res.json();
  return body.reels as Reel[];
}

export async function toggleReelLike(reelId: string, deviceId: string): Promise<{ liked: boolean; likes: number }> {
  const res = await fetch(`${API_BASE}/reels/${encodeURIComponent(reelId)}/like`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deviceId }),
  });
  if (!res.ok) throw new Error(`like failed: ${res.status}`);
  return res.json();
}

// ---------- Promos y especiales ----------

export interface PromotionItem {
  id: string;
  kind: "PROMO" | "SPECIAL";
  title: string;
  description: string | null;
  imageUrl: string | null;
  startsAt: string | null;
  endsAt: string | null;
  tenantName: string;
  tenantSlug: string;
  tenantLogoUrl: string | null;
}

// Promos y especiales vigentes de todos los negocios.
export async function fetchPromotions(): Promise<PromotionItem[]> {
  const res = await fetch(`${API_BASE}/promotions`);
  if (!res.ok) throw new Error(`promotions failed: ${res.status}`);
  const body: { promotions: PromotionItem[] } = await res.json();
  return body.promotions;
}

// ---------- Saludo editable del inicio ----------

// Los cambia el admin de Zertoo; cada campo es null si no se personalizó.
export interface HomeText {
  titleEs: string | null;
  subtitleEs: string | null;
  titleEn: string | null;
  subtitleEn: string | null;
}

export async function fetchHomeText(): Promise<HomeText> {
  const res = await fetch(`${API_BASE}/home-text`);
  if (!res.ok) throw new Error(`home-text failed: ${res.status}`);
  return res.json();
}
