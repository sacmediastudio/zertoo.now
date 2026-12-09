"use client";

import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/lib/lang-context";
import { fetchReels, getDeviceId, type Reel } from "@/lib/eats-api";
import NearMeButton from "./near-me-button";
import ReelViewer from "./reel-viewer";
import NavIcon from "./nav-icon";
import { useRewardsReady } from "@/lib/rewards-ready";

// Orden aleatorio (Fisher–Yates): cada vez que se abre el visor sale una
// mezcla distinta, no "los más recientes primero".
function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const SEEN_REELS_KEY = "zertoo_seen_reels";

function readSeenReels(): Set<string> {
  try {
    const raw = window.localStorage.getItem(SEEN_REELS_KEY);
    return new Set<string>(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

// Mismo ancho que "Cerca de mí", para que los botones queden a la misma
// distancia entre sí: icono arriba y nombre corto abajo.
const SLOT = "relative flex h-[42px] w-[50px] flex-col items-center justify-center gap-[3px] text-white transition-transform active:scale-90";
const LABEL = "text-[9px] font-semibold leading-none text-white/75";
// Punto de aviso sobre la esquina del icono; el borde del color de la barra lo separa del icono.
const BADGE = "absolute right-[11px] top-px h-[11px] w-[11px] rounded-full border-2 border-graphite bg-[#FF3B30]";

// Barra flotante (Reels / Premios / Inicio / Cerca de mí / Perfil) — igual que la
// app nativa. El botón de play precarga los reels (si no hay ninguno, no se
// muestra) y al tocarlo abre el visor a pantalla completa, en orden aleatorio.
export default function BottomNavBar({
  onHomePress,
  nearMeActive,
  onNearMeActivate,
  onNearMeDeactivate,
  onNearMePress,
  onProfilePress,
  onRewardsPress,
}: {
  onHomePress: () => void;
  nearMeActive: boolean;
  onNearMeActivate: (lat: number, lng: number) => void;
  onNearMeDeactivate: () => void;
  onNearMePress?: () => void;
  onProfilePress: () => void;
  onRewardsPress: () => void;
}) {
  const { t } = useLang();
  const [reels, setReels] = useState<Reel[]>([]);
  const [viewerReels, setViewerReels] = useState<Reel[] | null>(null);
  // Ids de reels ya abiertos en el visor (null = todavía leyendo).
  const [seen, setSeen] = useState<Set<string> | null>(null);
  const rewardsReady = useRewardsReady();

  useEffect(() => {
    setSeen(readSeenReels());
  }, []);

  const loadReels = useCallback(async (): Promise<Reel[]> => {
    try {
      const list = await fetchReels(getDeviceId());
      setReels(list);
      return list;
    } catch {
      // sin reels no pasa nada: el botón simplemente no se muestra
      return [];
    }
  }, []);

  useEffect(() => {
    loadReels();
  }, [loadReels]);

  async function openReels() {
    const list = reels.length > 0 ? reels : await loadReels();
    if (list.length === 0) return;
    // Al abrir el visor se dan por vistos todos los reels de hoy.
    const ids = list.map((r) => r.id);
    setSeen(new Set(ids));
    try {
      window.localStorage.setItem(SEEN_REELS_KEY, JSON.stringify(ids));
    } catch {
      // sin almacenamiento: no pasa nada
    }
    setViewerReels(shuffle(list));
  }

  const hasNewReels = seen !== null && reels.some((r) => !seen.has(r.id));

  return (
    <>
      {/* El contenedor no atrapa toques: a los lados de la píldora se sigue pudiendo usar la página. */}
      <nav className="pointer-events-none fixed inset-x-0 bottom-[max(16px,calc(env(safe-area-inset-bottom)-4px))] z-30 flex justify-center">
        {/* Vidrio: desenfoque del contenido que pasa por detrás + el verde de la marca al 80 %
            + un borde fino y claro, más brillante arriba, como el filo de un vidrio. */}
        <div className="pointer-events-auto relative flex h-[58px] items-center gap-0.5 rounded-full border border-white/[0.18] border-t-white/[0.38] bg-graphite/80 px-2 shadow-[0_8px_20px_rgba(0,0,0,0.2)] backdrop-blur-xl">
          {reels.length > 0 && (
            <button type="button" onClick={openReels} aria-label={t.reels.title} className={SLOT}>
              <NavIcon name="play" size={20} />
              <span className={LABEL}>{t.nav.reels}</span>
              {hasNewReels && <span className={BADGE} />}
            </button>
          )}
          <button type="button" onClick={onRewardsPress} aria-label={t.loyalty.title} className={SLOT}>
            <NavIcon name="gift" size={20} />
            <span className={LABEL}>{t.nav.rewards}</span>
            {rewardsReady && <span className={BADGE} />}
          </button>
          <button type="button" onClick={onHomePress} aria-label="Home" className={SLOT}>
            <NavIcon name="home" size={20} />
            <span className={LABEL}>{t.nav.home}</span>
          </button>
          <NearMeButton
            active={nearMeActive}
            onActivate={onNearMeActivate}
            onDeactivate={onNearMeDeactivate}
            overridePress={onNearMePress}
            label={t.nav.nearMe}
          />
          <button type="button" onClick={onProfilePress} aria-label={t.profile.title} className={SLOT}>
            <NavIcon name="user" size={20} />
            <span className={LABEL}>{t.nav.profile}</span>
          </button>
        </div>
      </nav>

      {viewerReels && (
        <ReelViewer
          reels={viewerReels}
          startIndex={0}
          onClose={() => {
            setViewerReels(null);
            loadReels();
          }}
        />
      )}
    </>
  );
}
