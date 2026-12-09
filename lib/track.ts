"use client";

// Métricas anónimas de la versión web: solo cuenta visitas (entrada a la web,
// ficha de restaurante abierta, categoría elegida). Se guarda un identificador
// aleatorio en el navegador para contar personas distintas; no se envía ni se
// guarda nada personal. Respeta "No rastrear" del navegador. Todo es "dispara
// y olvida": una falla aquí nunca debe afectar a la web.
const API_BASE = "/eats-api";
const VISITOR_KEY = "zertoo_visitor_id";
const VISIT_SESSION_KEY = "zertoo_visit_sent";

function doNotTrack(): boolean {
  return typeof navigator !== "undefined" && (navigator.doNotTrack === "1" || (window as { doNotTrack?: string }).doNotTrack === "1");
}

function getVisitorId(): string {
  try {
    let id = window.localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      window.localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    // sin almacenamiento (modo privado estricto): no se mide a esta persona
    return "";
  }
}

function send(body: Record<string, string | undefined>) {
  if (typeof window === "undefined" || doNotTrack()) return;
  const visitorId = getVisitorId();
  if (!visitorId) return;
  try {
    fetch(`${API_BASE}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, visitorId }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignorar
  }
}

// Una por sesión del navegador (el servidor además agrupa dentro de 30 min).
export function trackVisit(lang: string) {
  try {
    if (window.sessionStorage.getItem(VISIT_SESSION_KEY)) return;
    window.sessionStorage.setItem(VISIT_SESSION_KEY, "1");
  } catch {
    // sin sessionStorage: se envía igual, el servidor evita duplicados
  }
  send({ kind: "VISIT", lang });
}

export function trackBusiness(slug: string, lang: string) {
  send({ kind: "BUSINESS", slug, lang });
}

export function trackCategory(category: string, lang: string) {
  send({ kind: "CATEGORY", category, lang });
}
