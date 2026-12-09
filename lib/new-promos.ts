"use client";

import { useEffect, useState } from "react";
import { fetchPromotions } from "./eats-api";

const SEEN_KEY = "zertoo_seen_promos";

function readSeen(): Set<string> {
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    return new Set<string>(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

// Al abrir la pantalla de promos: todo lo vigente queda visto.
export function markPromosSeen(ids: string[]) {
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(ids));
  } catch {
    // sin almacenamiento: no pasa nada
  }
}

// Hay alguna promo o special vigente que esta persona todavía no vio (puntito
// de la llama). Se revisa al abrir el inicio y cada vez que la pestaña vuelve a verse.
export function useHasNewPromos(): boolean {
  const [hasNew, setHasNew] = useState(false);

  useEffect(() => {
    let active = true;
    const check = () =>
      fetchPromotions()
        .then((items) => {
          if (!active) return;
          const seen = readSeen();
          setHasNew(items.some((p) => !seen.has(p.id)));
        })
        .catch(() => {});
    check();
    const onVisible = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return hasNew;
}
