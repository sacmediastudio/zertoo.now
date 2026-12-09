"use client";

import { useEffect, useState } from "react";
import { fetchHomeText, type HomeText } from "./eats-api";
import type { Lang } from "./i18n";

const CACHE_KEY = "zertoo_home_text";

// Saludo del inicio ("¿Hambre?" / "Tenemos opciones.") que el admin puede
// cambiar desde el dashboard. Se guarda el último valor en el navegador para
// que ya salga el texto vigente mientras se consulta el servidor. Sin nada
// (o sin conexión) devuelve null en cada línea y la pantalla usa el de fábrica.
export function useHomeText(lang: Lang): { title: string | null; subtitle: string | null } {
  const [text, setText] = useState<HomeText | null>(null);

  useEffect(() => {
    let active = true;
    try {
      const raw = window.localStorage.getItem(CACHE_KEY);
      if (raw) setText(JSON.parse(raw) as HomeText);
    } catch {
      // dato corrupto: se ignora
    }
    fetchHomeText()
      .then((fresh) => {
        if (!active) return;
        setText(fresh);
        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
        } catch {
          // sin almacenamiento: no pasa nada
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const clean = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null);
  return lang === "es"
    ? { title: clean(text?.titleEs), subtitle: clean(text?.subtitleEs) }
    : { title: clean(text?.titleEn), subtitle: clean(text?.subtitleEn) };
}
