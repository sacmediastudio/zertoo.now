"use client";

import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/lib/lang-context";
import { fetchReels, getDeviceId, type Reel } from "@/lib/eats-api";
import NearMeButton from "./near-me-button";
import ReelViewer from "./reel-viewer";
import NavIcon from "./nav-icon";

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

// Mismo ancho que la cápsula de "Cerca de mí", para que los iconos queden
// a la misma distancia entre sí.
const SLOT = "flex h-9 w-11 items-center justify-center text-white transition-transform active:scale-90";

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
    if (list.length > 0) setViewerReels(shuffle(list));
  }

  return (
    <>
      {/* El contenedor no atrapa toques: a los lados de la píldora se sigue pudiendo usar la página. */}
      <nav className="pointer-events-none fixed inset-x-0 bottom-[max(16px,calc(env(safe-area-inset-bottom)-4px))] z-30 flex justify-center">
        <div className="pointer-events-auto flex h-[60px] items-center gap-2.5 rounded-full bg-graphite px-2.5 shadow-[0_8px_20px_rgba(0,0,0,0.25)]">
          {reels.length > 0 && (
            <button type="button" onClick={openReels} aria-label={t.reels.title} className={SLOT}>
              <NavIcon name="play" />
            </button>
          )}
          <button type="button" onClick={onRewardsPress} aria-label={t.loyalty.title} className={SLOT}>
            <NavIcon name="gift" />
          </button>
          <button type="button" onClick={onHomePress} aria-label="Home" className={SLOT}>
            <NavIcon name="home" />
          </button>
          <NearMeButton
            active={nearMeActive}
            onActivate={onNearMeActivate}
            onDeactivate={onNearMeDeactivate}
            overridePress={onNearMePress}
          />
          <button type="button" onClick={onProfilePress} aria-label={t.profile.title} className={SLOT}>
            <NavIcon name="user" />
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
