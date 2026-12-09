"use client";

import { useEffect } from "react";
import { useLang } from "@/lib/lang-context";
import { trackVisit } from "@/lib/track";

// Registra la entrada a la web (una por sesión) sin importar por qué página llegue la persona.
export default function VisitTracker() {
  const { lang } = useLang();
  useEffect(() => {
    trackVisit(lang);
    // solo al entrar: cambiar de idioma no es una visita nueva
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
