"use client";

import { useLang } from "@/lib/lang-context";
import TintIcon from "./tint-icon";

// Las 10 categorías de comida más buscadas, en el mismo orden que la app
// nativa. Son un acceso directo al mismo filtro de la lista "Todas las
// categorías". Van en una sola fila que se desliza a los lados.
const OPTIONS = [
  { value: "BURGERS", icon: "/nav/categories/burgers.svg" },
  { value: "PIZZERIA", icon: "/nav/categories/pizzeria.svg" },
  { value: "STEAKHOUSE", icon: "/nav/categories/steakhouse.svg" },
  { value: "MEXICAN", icon: "/nav/categories/mexican.svg" },
  { value: "ITALIAN", icon: "/nav/categories/italian.svg" },
  { value: "SUSHI", icon: "/nav/categories/sushi.svg" },
  { value: "SEAFOOD", icon: "/nav/categories/seafood.svg" },
  { value: "BBQ_GRILL", icon: "/nav/categories/bbq-grill.svg" },
  { value: "INTERNATIONAL", icon: "/nav/categories/international.svg" },
  { value: "ICE_CREAM_GELATO", icon: "/nav/categories/ice-cream.svg" },
] as const;

export default function CategoryGrid({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const { t } = useLang();
  return (
    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
      {OPTIONS.map((opt) => {
        const active = value === opt.value;
        const label = t.gridCategories[opt.value];
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? null : opt.value)}
            className="flex w-20 shrink-0 flex-col items-center gap-1.5"
          >
            <span className={`flex h-[60px] w-[60px] items-center justify-center rounded-full ${active ? "bg-graphite" : "bg-[#EEF1E4]"}`}>
              <TintIcon src={opt.icon} size={26} color={active ? "#E7FF00" : "#0a2808"} />
            </span>
            <span
              className={`line-clamp-2 w-full text-center text-[11px] leading-[13px] ${
                active ? "font-extrabold text-graphite" : "font-semibold text-graphite/60"
              }`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
