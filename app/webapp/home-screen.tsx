"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/lang-context";
import { fetchListings, type ListingsResponse } from "@/lib/eats-api";
import BusinessCard from "./_components/business-card";
import FeaturedGrid from "./_components/featured-grid";
import SpotlightCarousel from "./_components/spotlight-carousel";
import CategoryGrid from "./_components/category-grid";
import SelectSheet from "./_components/select-sheet";
import DealsButton from "./_components/deals-button";
import EatsLangSwitch from "./_components/eats-lang-switch";
import BottomNavBar from "./_components/bottom-nav-bar";
import { useHomeText } from "@/lib/home-text";
import { useHasNewPromos } from "@/lib/new-promos";
import { useAccountFirstName } from "@/lib/rewards-ready";
import { trackCategory } from "@/lib/track";

// Port web de HomeScreen de la app nativa (zertoo-mobile-app): mismo
// encabezado con buscador, saludo, filtros en una fila, categorías
// deslizables y las mismas secciones.
export default function HomeScreen() {
  const { lang, t } = useLang();
  const router = useRouter();
  const [data, setData] = useState<ListingsResponse | null>(null);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const homeText = useHomeText(lang);
  const firstName = useAccountFirstName();
  const hasNewPromos = useHasNewPromos();

  // El spinner de pantalla completa solo en la primera carga; un cambio
  // de filtro sobre datos ya visibles usa un indicador chico.
  const loading = !data && fetching;

  const load = useCallback(async () => {
    setFetching(true);
    setError(false);
    try {
      setData(
        await fetchListings({
          category,
          priceRange,
          q: query || undefined,
          lat: coords?.lat,
          lng: coords?.lng,
        })
      );
    } catch {
      setError(true);
    } finally {
      setFetching(false);
    }
  }, [category, priceRange, query, coords]);

  useEffect(() => {
    const timeout = setTimeout(load, query ? 300 : 0);
    return () => clearTimeout(timeout);
  }, [load, query]);

  const openBusiness = (slug: string) => router.push(`/${slug}`);

  // Elegir una categoría (grilla o lista) cuenta para las métricas; quitarla no.
  const selectCategory = (value: string | null) => {
    setCategory(value);
    if (value) trackCategory(value, lang);
  };

  const nearMeActive = !!coords;
  // Con búsqueda o filtros activos se quitan el carrusel y "Recomendados": los
  // negocios que coinciden salen todos juntos en una sola lista de resultados.
  const filtering = query.trim().length > 0 || !!category || !!priceRange || nearMeActive;
  const sections: { title: string; data: NonNullable<ListingsResponse["rest"]>; isFeatured?: boolean }[] = [];
  if (data) {
    if (nearMeActive && data.nearby) {
      sections.push({ title: t.search.nearestSection, data: data.nearby });
    } else if (filtering) {
      const all = [...data.featured, ...data.rest];
      if (all.length) sections.push({ title: t.search.resultsSection, data: all });
    } else {
      if (data.featured.length) sections.push({ title: t.search.featuredSection, data: data.featured, isFeatured: true });
      if (data.rest.length)
        sections.push({
          title: data.featured.length ? t.search.allBusinessesSection : t.search.businessesSection,
          data: data.rest,
        });
    }
  }
  const totalShown = sections.reduce((sum, s) => sum + s.data.length, 0);

  return (
    <div className="min-h-screen bg-white pb-24">
      <header className="sticky top-0 z-20 rounded-b-3xl bg-eats-header px-5 pb-3.5 pt-3">
        <div className="mx-auto max-w-xl">
          <div className="flex items-center gap-2.5">
            <EatsLangSwitch />
            <div className="relative flex-1">
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 fill-graphite/50"
              >
                <path
                  fillRule="evenodd"
                  d="M10.5 3a7.5 7.5 0 105.2 12.9l4.2 4.2a1 1 0 001.4-1.4l-4.2-4.2A7.5 7.5 0 0010.5 3zm0 2a5.5 5.5 0 110 11 5.5 5.5 0 010-11z"
                />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.search.placeholder}
                className="h-[46px] w-full rounded-full bg-white pl-10 pr-[38px] text-[15px] text-graphite outline-none placeholder:text-graphite/50"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear"
                  className="absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center text-[13px] font-bold text-graphite/50"
                >
                  ✕
                </button>
              )}
              {fetching && data && (
                <span className="absolute right-10 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-graphite/30 border-t-graphite" />
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-xl flex-col gap-5 px-5 pt-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-start pt-1">
            {firstName ? (
              <>
                <p className="max-w-full truncate text-[22px] font-extrabold leading-[27px] tracking-[-0.3px] text-[#0a2808]">
                  {t.greeting(firstName)}
                </p>
                <p className="text-[15px] font-medium leading-5 text-graphite/60">{t.greetingSub}</p>
              </>
            ) : (
              <>
                <span className="animate-tagline-up text-[32px] font-black leading-9 tracking-[-0.5px] text-[#0a2808]">
                  {homeText.title ?? t.taglinePart1}
                </span>
                <span className="animate-tagline-up text-xl font-bold leading-[26px] text-[#dd5152]">
                  {homeText.subtitle ?? t.taglinePart2}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SelectSheet
              grow
              options={(data?.availableCategories ?? []).map((o) => ({ value: o.value, label: lang === "es" ? o.labelEs : o.labelEn }))}
              value={category}
              onChange={selectCategory}
              allLabel={t.allCategories}
              valueLabel={category ? t.gridCategories[category as keyof typeof t.gridCategories] : undefined}
              title={t.categoryTitle}
            />
            <SelectSheet
              options={data?.availablePriceRanges ?? []}
              value={priceRange}
              onChange={setPriceRange}
              allLabel={t.priceRangeAll}
              title={t.priceRangeTitle}
            />
            <DealsButton label={t.dealsButton} badge={hasNewPromos} onClick={() => router.push("/promos")} />
          </div>

          <CategoryGrid value={category} onChange={selectCategory} />

          {!filtering && !!data?.spotlight.length && (
            <div className="flex flex-col gap-2.5">
              <h2 className="text-[17px] font-bold tracking-[-0.2px] text-graphite">{t.search.spotlightSection}</h2>
              <SpotlightCarousel businesses={data.spotlight} onPress={openBusiness} />
            </div>
          )}

          {loading && (
            <div className="flex justify-center py-6">
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-graphite/30 border-t-graphite" />
            </div>
          )}

          {!loading && error && (
            <div className="flex flex-col items-center gap-2.5 py-6">
              <p className="text-[13px] text-graphite/60">{t.errors.loadFailed}</p>
              <button type="button" onClick={load} className="rounded-[14px] bg-graphite px-4 py-2 text-[13px] font-semibold text-white">
                {t.errors.retry}
              </button>
            </div>
          )}

          {!loading && !error && data && totalShown === 0 && (
            <p className="py-6 text-center text-[13px] text-graphite/60">
              {query.trim() ? t.search.noMatchQuery(query) : nearMeActive ? t.search.noNearby : t.search.noMatch}
            </p>
          )}
        </div>

        {!loading &&
          !error &&
          sections.map((section) => (
            <section key={section.title} className="mb-2 flex flex-col gap-2.5">
              <h2 className="text-[17px] font-bold tracking-[-0.2px] text-graphite">{section.title}</h2>
              {section.isFeatured ? (
                <FeaturedGrid businesses={section.data} onPress={openBusiness} />
              ) : (
                <div className="flex flex-col gap-7">
                  {section.data.map((tenant) => (
                    <BusinessCard key={tenant.id} tenant={tenant} onPress={() => openBusiness(tenant.slug)} />
                  ))}
                </div>
              )}
            </section>
          ))}

        <p className="py-4 text-center text-[11px] text-graphite/50">{t.footer}</p>
      </main>

      <BottomNavBar
        onHomePress={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        nearMeActive={nearMeActive}
        onNearMeActivate={(lat, lng) => setCoords({ lat, lng })}
        onNearMeDeactivate={() => setCoords(null)}
        onProfilePress={() => router.push("/profile")}
        onRewardsPress={() => router.push("/profile/loyalty")}
      />
    </div>
  );
}
