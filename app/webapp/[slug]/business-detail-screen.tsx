"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/lang-context";
import { fetchBusinessDetail, type BusinessDetailData } from "@/lib/eats-api";
import EatsLangSwitch from "../_components/eats-lang-switch";
import { hoursStatusColor } from "@/lib/eats-ui";
import { trackBusiness } from "@/lib/track";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://zertooeats.com";

// Port web de BusinessDetailScreen de la app nativa.
export default function BusinessDetailScreen({ slug }: { slug: string }) {
  const { lang, t } = useLang();
  const [tenant, setTenant] = useState<BusinessDetailData | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [promoOpen, setPromoOpen] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    let cancelled = false;
    setState("loading");
    fetchBusinessDetail(slug)
      .then((data) => {
        if (cancelled) return;
        setTenant(data);
        setState("ready");
        trackBusiness(data.slug, lang);
      })
      .catch(() => !cancelled && setState("error"));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state !== "ready" || !tenant) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-eats-bg">
        {state === "loading" ? (
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-graphite/30 border-t-graphite" />
        ) : (
          <div className="flex flex-col items-center gap-3 px-5 text-center">
            <p className="text-[13px] text-graphite/60">{t.errors.loadFailed}</p>
            <Link href="/" className="rounded-[14px] bg-graphite px-4 py-2 text-[13px] font-semibold text-white">
              {t.business.backLink}
            </Link>
          </div>
        )}
      </div>
    );
  }

  const categoryLabel = lang === "es" ? tenant.categoryLabelEs : tenant.categoryLabelEn;
  const hasSpecial = tenant.promotions.some((p) => p.kind === "SPECIAL");
  const shareUrl = `${SITE_URL}/${tenant.slug}`;
  const shareText = t.actions.shareText(tenant.name);

  // Prioridad: el link de Google Maps que cargó el negocio (su pin real) →
  // coordenadas geocodificadas → dirección en texto.
  const directionsUrl =
    tenant.googleMapsUrl ||
    (tenant.latitude !== null && tenant.longitude !== null
      ? `https://www.google.com/maps/dir/?api=1&destination=${tenant.latitude},${tenant.longitude}`
      : tenant.address
        ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(tenant.address)}`
        : null);
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}: ${shareUrl}`)}`;
  const phoneUrl = tenant.contactPhone ? `tel:${tenant.contactPhone.replace(/[^\d+]/g, "")}` : null;

  async function handleShare() {
    // Con hoja de compartir del sistema si el navegador la tiene; si no, WhatsApp.
    if (canNativeShare) {
      try {
        await navigator.share({ title: tenant!.name, text: shareText, url: shareUrl });
      } catch {
        // el usuario canceló, no es un error real
      }
    } else {
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  }

  const hoursLabel = lang === "es" ? tenant.hoursStatusLabelEs : tenant.hoursStatusLabelEn;
  const hoursColor = hoursStatusColor(tenant.hoursStatus);
  const meta = [categoryLabel, tenant.priceRangeLabel].filter(Boolean).join(" · ");

  const logoBox =
    "h-[68px] w-[68px] rounded-[18px] border-[3px] border-white bg-white shadow-[0_4px_10px_rgba(0,0,0,0.18)]";
  const logo = tenant.logoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={tenant.logoUrl} alt={tenant.name} className={`${logoBox} object-cover`} />
  ) : (
    <div className={`${logoBox} flex items-center justify-center !bg-graphite text-[26px] font-extrabold text-lime`}>
      {tenant.name.charAt(0).toUpperCase()}
    </div>
  );

  const tile =
    "flex flex-1 flex-col items-center gap-1.5 rounded-[18px] bg-[#F3F5EC] py-3.5 text-xs font-bold text-graphite transition active:scale-[0.98] active:opacity-85";
  const tileIcon = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const infoIcon = { ...tileIcon, width: 18, height: 18, className: "mt-0.5 shrink-0 text-graphite/60" };

  return (
    <div className="min-h-screen bg-white pb-[calc(54px+28px+env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-xl">
        {tenant.heroImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={tenant.heroImageUrl} alt="" className="h-[270px] w-full bg-eats-chip object-cover" />
        ) : (
          <div className="h-[170px] w-full bg-eats-header" />
        )}

        <div className="relative -mt-7 rounded-t-[28px] bg-white px-5 pt-11">
          {tenant.heroImageUrl ? (
            <div className="absolute -top-[34px] left-5">{logo}</div>
          ) : (
            <div className="absolute inset-x-0 -top-[62px] flex justify-center">{logo}</div>
          )}

          <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.5px] text-graphite">{tenant.name}</h1>
          <div className="mt-1.5 text-[15px]">
            {tenant.avgRating !== null && (
              <span className="font-bold text-graphite">
                ★ {tenant.avgRating.toFixed(1)}
                {tenant.reviewCount > 0 && <span className="font-medium text-graphite/50"> ({tenant.reviewCount})</span>}
              </span>
            )}
            {!!meta && (
              <span className="text-graphite/60">
                {tenant.avgRating !== null ? " · " : ""}
                {meta}
              </span>
            )}
          </div>
          {!!hoursLabel && (
            <div className="mt-2 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: hoursColor }} />
              <span className="text-sm font-bold" style={{ color: hoursColor }}>
                {hoursLabel}
              </span>
            </div>
          )}

          <div className="mt-5 flex gap-2.5">
            {directionsUrl && (
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className={tile}>
                <svg {...tileIcon}>
                  <path d="M3 11l18-8-8 18-2-8-8-2z" />
                </svg>
                <span className="truncate">{t.actions.directions}</span>
              </a>
            )}
            {phoneUrl && (
              <a href={phoneUrl} className={tile}>
                <svg {...tileIcon}>
                  <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
                </svg>
                <span className="truncate">{t.actions.call}</span>
              </a>
            )}
            <button type="button" onClick={handleShare} className={tile}>
              <svg {...tileIcon}>
                <path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
              </svg>
              <span className="truncate">{t.actions.share}</span>
            </button>
            {tenant.promotions.length > 0 && (
              <button
                type="button"
                onClick={() => setPromoOpen(true)}
                className={`${tile} !bg-[#FFF3EA] ${hasSpecial ? "!text-eats-special" : "!text-eats-promo"}`}
              >
                <svg {...tileIcon}>
                  <path d="M3 12V4h8l10 10-8 8L3 12z" />
                  <circle cx={7.5} cy={8.5} r={1.2} fill="currentColor" />
                </svg>
                <span className="truncate">{hasSpecial ? t.business.viewSpecial : t.business.viewPromo}</span>
              </button>
            )}
          </div>

          {(tenant.address || tenant.contactPhone) && (
            <div className="mt-5 flex flex-col gap-3.5">
              {tenant.address &&
                (directionsUrl ? (
                  <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3">
                    <svg {...infoIcon}>
                      <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" />
                      <circle cx={12} cy={10} r={2.5} />
                    </svg>
                    <span className="flex-1 text-[15px] leading-[21px] text-graphite">{tenant.address}</span>
                  </a>
                ) : (
                  <div className="flex items-start gap-3">
                    <svg {...infoIcon}>
                      <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" />
                      <circle cx={12} cy={10} r={2.5} />
                    </svg>
                    <span className="flex-1 text-[15px] leading-[21px] text-graphite">{tenant.address}</span>
                  </div>
                ))}
              {tenant.contactPhone && phoneUrl && (
                <a href={phoneUrl} className="flex items-start gap-3">
                  <svg {...infoIcon}>
                    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
                  </svg>
                  <span className="flex-1 text-[15px] leading-[21px] text-graphite">{tenant.contactPhone}</span>
                </a>
              )}
            </div>
          )}

          <p className="py-7 text-center text-[11px] text-graphite/50">{t.footer}</p>
        </div>
      </div>

      {/* Controles flotantes sobre la foto. */}
      <div className="pointer-events-none fixed inset-x-0 top-2 z-30">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4">
          <Link
            href="/"
            aria-label={t.business.backLink}
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-graphite"
          >
            <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </Link>
          <div className="pointer-events-auto">
            <EatsLangSwitch />
          </div>
        </div>
      </div>

      {/* Acciones principales siempre a la mano. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-graphite/10 bg-white pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-xl gap-2.5 px-5">
          {tenant.reservationUrl && (
            <a
              href={tenant.reservationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-[54px] flex-1 items-center justify-center rounded-full border-[1.5px] border-graphite text-[15px] font-bold text-graphite transition active:scale-[0.98] active:opacity-85"
            >
              {t.actions.bookNow}
            </a>
          )}
          <a
            href={tenant.menuUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[54px] flex-[1.4] items-center justify-center rounded-full bg-graphite text-[17px] font-extrabold text-lime transition active:scale-[0.98] active:opacity-85"
          >
            {t.business.viewMenu}
          </a>
        </div>
      </div>

      {promoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6" onClick={() => setPromoOpen(false)}>
          <div
            className="max-h-[85vh] w-full max-w-[360px] overflow-y-auto rounded-[20px] bg-white p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-graphite/50">{t.business.promoTitle}</p>
              <button type="button" onClick={() => setPromoOpen(false)} className="text-base font-semibold text-graphite/50" aria-label="Close">
                ✕
              </button>
            </div>
            {tenant.promotions.map((promo, idx) => (
              <div key={promo.id} className={`flex flex-col gap-1.5 ${idx > 0 ? "mt-4 border-t border-graphite/10 pt-4" : ""}`}>
                {promo.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={promo.imageUrl} alt="" className="mb-1 aspect-video w-full rounded-xl object-cover" />
                )}
                <span
                  className={`self-start rounded-full px-[9px] py-[3px] text-[10px] font-bold uppercase tracking-[0.3px] text-white ${
                    promo.kind === "SPECIAL" ? "bg-eats-special" : "bg-eats-promo"
                  }`}
                >
                  {promo.kind === "SPECIAL" ? t.business.specialTag : t.business.promoTag}
                </span>
                <p className="text-base font-bold text-graphite">{promo.title}</p>
                {promo.description && <p className="text-[13px] leading-[19px] text-graphite/60">{promo.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
