"use client";

import { useState } from "react";
import { useLang } from "@/lib/lang-context";
import NavIcon from "./nav-icon";

export default function NearMeButton({
  active,
  onActivate,
  onDeactivate,
  overridePress,
}: {
  active: boolean;
  onActivate: (lat: number, lng: number) => void;
  onDeactivate: () => void;
  // En el detalle del negocio este botón solo vuelve al inicio.
  overridePress?: () => void;
}) {
  const { t } = useLang();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handlePress() {
    if (overridePress) return overridePress();
    if (active) return onDeactivate();
    setError(null);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError(t.nearMe.noGeolocation);
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLoading(false);
        onActivate(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        setLoading(false);
        setError(t.nearMe.denied);
      }
    );
  }

  // Icono en lima para destacar entre los blancos; activo, cápsula lima.
  return (
    <div className="relative">
      <button
        type="button"
        onClick={handlePress}
        disabled={loading}
        aria-label={loading ? t.nearMe.searching : active ? t.nearMe.activeLabel : t.nearMe.label}
        aria-pressed={active}
        className={`flex h-9 w-11 items-center justify-center rounded-full ${loading ? "opacity-60" : ""} ${
          active ? "bg-lime text-graphite" : "animate-near-pulse text-lime"
        }`}
      >
        <NavIcon name="marker" />
      </button>
      {/* El aviso flota encima de la barra para no ensancharla. */}
      {error && (
        <p className="absolute bottom-[52px] left-1/2 w-[220px] -translate-x-1/2 rounded-[10px] bg-white px-2.5 py-1.5 text-center text-[11px] text-red-600 shadow">
          {error}
        </p>
      )}
    </div>
  );
}
