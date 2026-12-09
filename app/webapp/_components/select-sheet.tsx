"use client";

import { useState } from "react";

export interface SheetOption {
  value: string;
  label: string;
}

// Selector en píldora que abre una "hoja" desde abajo — equivalente a
// CategorySelect / PriceRangeSelect de la app nativa. Con un valor elegido
// la píldora se pinta en verde oscuro con texto lima.
export default function SelectSheet({
  options,
  value,
  onChange,
  allLabel,
  valueLabel,
  title,
  grow,
}: {
  options: SheetOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  allLabel: string;
  // Nombre de lo elegido cuando no está en `options`: la grilla permite elegir
  // una categoría que todavía no tiene ningún negocio.
  valueLabel?: string;
  title: string;
  grow?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selectedLabel = value ? options.find((o) => o.value === value)?.label ?? valueLabel ?? allLabel : allLabel;

  function select(next: string | null) {
    onChange(next);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex h-10 items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-semibold ${
          value ? "border-graphite bg-graphite text-lime" : "border-graphite/10 bg-white text-graphite"
        } ${grow ? "min-w-0 flex-1" : "shrink-0"}`}
      >
        <span className="truncate">{selectedLabel}</span>
        <span className={`text-xs ${value ? "text-lime" : "text-graphite/50"}`}>▾</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35" onClick={() => setOpen(false)}>
          <div
            className="w-full max-w-xl rounded-t-[20px] bg-white px-5 pb-8 pt-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-graphite/50">{title}</p>
            <div className="max-h-[360px] overflow-y-auto">
              {[{ value: "", label: allLabel }, ...options].map((o) => {
                const active = o.value === "" ? !value : value === o.value;
                return (
                  <button
                    key={o.value || "all"}
                    type="button"
                    onClick={() => select(o.value === "" ? null : o.value)}
                    className="flex w-full items-center justify-between border-b border-graphite/10 py-3.5 text-left text-[15px] text-graphite"
                  >
                    <span className={active ? "font-bold" : ""}>{o.label}</span>
                    {active && <span className="font-bold">✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
