"use client";

import { useEffect, useState } from "react";
import { Globe } from "lucide-react";

// Botón flotante, siempre abajo a la derecha, que lleva a la versión web de
// la app (el subdominio "app." del mismo sitio).
export default function WebVersionButton() {
  const [href, setHref] = useState("https://app.zertooeats.com");

  useEffect(() => {
    // Mismo dominio en producción y en pruebas locales (app.localhost:3000).
    const { protocol, host } = window.location;
    if (!host.startsWith("app.")) setHref(`${protocol}//app.${host}`);
  }, []);

  return (
    <a
      href={href}
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-50 inline-flex items-center gap-2 rounded-full bg-graphite px-5 py-3 text-sm font-bold text-lime shadow-[0_10px_28px_rgba(0,45,9,0.35)] transition-transform hover:scale-[1.03] active:scale-[0.97]"
    >
      <Globe className="h-4 w-4" strokeWidth={2.2} aria-hidden />
      Web Version
    </a>
  );
}
