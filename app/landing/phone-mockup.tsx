"use client";

import { useLang } from "@/lib/lang-context";

// Teléfono con la pantalla real de la app (captura del diseño actual de
// Zertoo Eats), en español o inglés según el idioma de la landing. El marco
// es CSS (no una imagen) para que se vea nítido en cualquier pantalla y para
// poder cambiar la captura sin rehacer el marco.
const ALT = {
  es: "App de Zertoo Eats en un teléfono: buscador, categorías de comida y restaurantes recomendados",
  en: "Zertoo Eats app on a smartphone: search, food categories and recommended restaurants",
};

export default function PhoneMockup({ className = "" }: { className?: string }) {
  const { lang } = useLang();
  return (
    <div className={`relative ${className}`}>
      {/* Botones laterales */}
      <span aria-hidden className="absolute -left-[1.1%] top-[16%] h-[3.2%] w-[1.3%] rounded-l-sm bg-[#3a3a3d]" />
      <span aria-hidden className="absolute -left-[1.1%] top-[22%] h-[6.2%] w-[1.3%] rounded-l-sm bg-[#3a3a3d]" />
      <span aria-hidden className="absolute -left-[1.1%] top-[30%] h-[6.2%] w-[1.3%] rounded-l-sm bg-[#3a3a3d]" />
      <span aria-hidden className="absolute -right-[1.1%] top-[26%] h-[9.5%] w-[1.3%] rounded-r-sm bg-[#3a3a3d]" />

      {/* Marco: titanio oscuro con un filo claro */}
      <div className="rounded-[14%/6.3%] bg-[#0c0c0d] p-[2.7%] shadow-[inset_0_0_0_2px_#7a7a7f,inset_0_0_0_4px_#1b1b1d]">
        <div className="relative overflow-hidden rounded-[12%/5.5%] bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/landing/app-screen-${lang === "en" ? "en" : "es"}.webp`}
            alt={ALT[lang === "en" ? "en" : "es"]}
            loading="lazy"
            decoding="async"
            className="block w-full"
          />
          {/* Isla dinámica */}
          <span aria-hidden className="absolute left-1/2 top-[1.3%] h-[1.7%] w-[31%] -translate-x-1/2 rounded-full bg-black" />
          {/* Indicador de inicio */}
          <span aria-hidden className="absolute bottom-[0.9%] left-1/2 h-[0.45%] w-[34%] -translate-x-1/2 rounded-full bg-black/80" />
        </div>
      </div>
    </div>
  );
}
