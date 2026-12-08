"use client";

import { useLang } from "@/lib/lang-context";
import TintIcon from "./tint-icon";

// Las 10 categorías de comida más buscadas, en el mismo orden que la app
// nativa. Son un acceso directo al mismo filtro de la lista "Todas las
// categorías". Grilla fija de 2 filas de 5.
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
    <div className="flex flex-wrap">
      {OPTIONS.map((opt) => {
        const active = value === opt.value;
        const label = t.gridCategories[opt.value];
        // Una palabra larga se achica un poco para no cortarse.
        const longWord = !label.includes(" ") && label.length > 11;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? null : opt.value)}
            className="mb-3.5 flex w-1/5 flex-col items-center gap-1.5 px-0.5"
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full border-2 bg-eats-header ${active ? "border-eats-secondary" : "border-transparent"}`}
            >
              <TintIcon src={opt.icon} size={22} color="#0a2808" />
            </span>
            <span
              className={`line-clamp-2 text-center leading-3 text-eats-secondary ${longWord ? "text-[9px] tracking-tight" : "text-[10px]"} ${active ? "font-extrabold" : "font-semibold"}`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
