"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/lang-context";
import { fetchPromotions, type PromotionItem } from "@/lib/eats-api";
import { markPromosSeen } from "@/lib/new-promos";

type Filter = "ALL" | "PROMO" | "SPECIAL";

// Port web de PromosScreen de la app nativa: promociones y especiales que los
// negocios publican desde su dashboard. Tocar una abre el negocio.
export default function PromosScreen() {
  const { lang, t } = useLang();
  const router = useRouter();
  const [items, setItems] = useState<PromotionItem[] | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<Filter>("ALL");

  const load = useCallback(async () => {
    setError(false);
    try {
      const list = await fetchPromotions();
      setItems(list);
      // Al abrir la pantalla se dan por vistas todas las vigentes (apaga el puntito del inicio).
      markPromosSeen(list.map((p) => p.id));
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = (items ?? []).filter((p) => filter === "ALL" || (p.kind ?? "PROMO") === filter);
  const chips: { key: Filter; label: string }[] = [
    { key: "ALL", label: t.all },
    { key: "PROMO", label: t.promos.promosTab },
    { key: "SPECIAL", label: t.promos.specialsTab },
  ];

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === "es" ? "es" : "en", { day: "numeric", month: "short" });

  return (
    <div className="min-h-screen bg-eats-bg pb-10">
      <header className="rounded-b-3xl bg-eats-header px-5 py-4">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          <h1 className="text-lg font-bold text-graphite">{t.promos.title}</h1>
          <button
            type="button"
            onClick={() => router.back()}
            aria-label={t.promos.close}
            className="text-lg font-semibold text-graphite/60"
          >
            ✕
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-xl flex-col px-5">
        <div className="flex gap-2 pb-1 pt-3.5">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setFilter(c.key)}
              aria-pressed={filter === c.key}
              className={`rounded-full px-3.5 py-2 text-[13px] font-semibold ${
                filter === c.key ? "bg-graphite text-white" : "bg-white text-graphite"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {items === null && !error ? (
          <div className="flex justify-center py-10">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-graphite/30 border-t-graphite" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 py-10">
            <p className="text-[13px] text-graphite/60">{t.promos.loadFailed}</p>
            <button type="button" onClick={load} className="rounded-[14px] bg-graphite px-4 py-2 text-[13px] font-semibold text-white">
              {t.promos.retry}
            </button>
          </div>
        ) : visible.length === 0 ? (
          <p className="py-10 text-center text-[13px] text-graphite/60">{t.promos.empty}</p>
        ) : (
          <div className="flex flex-col gap-3.5 pt-4">
            {visible.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => router.push(`/${item.tenantSlug}`)}
                aria-label={`${item.tenantName}: ${item.title}`}
                className="overflow-hidden rounded-2xl bg-white text-left shadow-[0_8px_20px_rgba(0,0,0,0.06)] transition-opacity active:opacity-85"
              >
                {item.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt="" className="aspect-video w-full object-cover" />
                )}
                <div className="flex flex-col gap-1.5 p-3.5">
                  <div className="flex items-center gap-2.5">
                    {item.tenantLogoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.tenantLogoUrl} alt="" className="h-7 w-7 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-graphite text-[13px] font-bold text-white">
                        {item.tenantName.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-graphite/60">{item.tenantName}</span>
                    <span
                      className={`shrink-0 rounded-full px-[9px] py-[3px] text-[11px] font-bold ${
                        item.kind === "SPECIAL" ? "bg-eats-special/[0.12] text-eats-special" : "bg-eats-promo/[0.14] text-eats-promo"
                      }`}
                    >
                      {item.kind === "SPECIAL" ? t.business.specialTag : t.business.promoTag}
                    </span>
                  </div>
                  <p className="text-base font-bold text-graphite">{item.title}</p>
                  {item.description && <p className="text-[13px] leading-[19px] text-graphite/60">{item.description}</p>}
                  {item.endsAt && <p className="text-xs text-graphite/50">{t.promos.until(formatDate(item.endsAt))}</p>}
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
