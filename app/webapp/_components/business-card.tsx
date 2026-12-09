"use client";

import { useLang } from "@/lib/lang-context";
import { hoursStatusColor, listingLabels } from "@/lib/eats-ui";
import type { Listing } from "@/lib/eats-api";

// Tarjeta "foto primero" — igual que BusinessCard de la app nativa: la portada
// arriba (con el estado de horario y la promo encima) y debajo solo lo
// esencial en texto simple. Sin contenedor ni sombra: la foto es la tarjeta.
export default function BusinessCard({ tenant, onPress }: { tenant: Listing; onPress: () => void }) {
  const { lang } = useLang();
  const labels = listingLabels(tenant, lang);
  const hoursColor = hoursStatusColor(tenant.hoursStatus);

  const distance =
    tenant.distanceKm !== null && tenant.distanceKm !== undefined
      ? tenant.distanceKm < 1
        ? `${Math.round(tenant.distanceKm * 1000)} m`
        : `${tenant.distanceKm.toFixed(1)} km`
      : null;
  const meta = [labels.category, labels.secondary, tenant.priceRangeLabel, distance].filter(Boolean).join(" · ");

  return (
    <button type="button" onClick={onPress} className="flex w-full flex-col gap-1 text-left transition-opacity active:opacity-90">
      <div className="relative mb-1.5 w-full">
        {tenant.heroImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={tenant.heroImageUrl} alt="" className="aspect-[2/1] w-full rounded-2xl bg-eats-chip object-cover" />
        ) : (
          <div className="flex aspect-[2.4/1] w-full items-center justify-center rounded-2xl bg-[#EEF1E4]">
            {tenant.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tenant.logoUrl} alt="" className="h-[52%] w-[46%] object-contain" />
            ) : (
              <span className="flex h-[72px] w-[72px] items-center justify-center rounded-[20px] bg-graphite text-[30px] font-extrabold text-lime">
                {tenant.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        )}

        {labels.hours && (
          <span className="absolute left-3 top-3 flex max-w-[70%] items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-[5px]">
            <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ backgroundColor: hoursColor }} />
            <span className="truncate text-[11px] font-bold" style={{ color: hoursColor }}>
              {labels.hours}
            </span>
          </span>
        )}

        {tenant.promoKind && (
          <span
            className={`absolute right-3 top-3 rounded-full px-2.5 py-[5px] text-[10px] font-extrabold uppercase tracking-[0.4px] text-white ${
              tenant.promoKind === "SPECIAL" ? "bg-eats-special" : "bg-eats-promo"
            }`}
          >
            {tenant.promoKind === "SPECIAL" ? "Special" : "Promo"}
          </span>
        )}

        {tenant.heroImageUrl && tenant.logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={tenant.logoUrl} alt="" className="absolute bottom-3 left-3 h-11 w-11 rounded-xl border-2 border-white bg-white object-cover" />
        )}
      </div>

      <div className="flex items-baseline justify-between gap-2.5">
        <p className="min-w-0 flex-1 truncate text-[17px] font-extrabold tracking-[-0.2px] text-graphite">{tenant.name}</p>
        {tenant.avgRating !== null && (
          <span className="shrink-0 text-sm font-bold text-graphite">
            ★ {tenant.avgRating.toFixed(1)}
            {tenant.reviewCount > 0 && <span className="font-medium text-graphite/50"> ({tenant.reviewCount})</span>}
          </span>
        )}
      </div>
      {!!meta && <p className="truncate text-[13px] text-graphite/60">{meta}</p>}
    </button>
  );
}
