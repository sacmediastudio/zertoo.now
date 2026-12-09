"use client";

const FLAME_PATH =
  "M12,24c-5.514,0-10-4.486-10-10h0c0-3.358,1.505-5.459,3.765-7.58l2.448-2.299-.792,3.263c-.275,1.136-.347,4.606,1.112,6.461,.611,.777,1.418,1.155,2.467,1.155,1.107,0,1.986-.884,2-2.013,.014-1.117-.458-2.042-.958-3.02-.512-1.002-1.042-2.037-1.042-3.295,0-2.711,1.412-5.168,1.472-5.271L13.3-.021l.881,1.391c.849,1.339,1.994,2.587,3.103,3.794,2.319,2.524,4.717,5.136,4.717,8.837,0,5.514-4.486,10-10,10Z";

// Botón de promociones: una llama roja que parpadea sin parar (rojo → naranja)
// y un puntito amarillo-naranja cuando hay una promo o special que todavía no
// se ha visto. Solo icono; el texto queda como etiqueta de accesibilidad.
export default function DealsButton({ label, onClick, badge }: { label: string; onClick: () => void; badge?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="relative -mr-2 flex h-11 w-11 shrink-0 items-center justify-center transition-transform active:scale-90"
    >
      <span className="flame-sway block h-7 w-7">
        <span className="flame-flicker relative block h-7 w-7">
          <svg aria-hidden viewBox="0 0 24 24" className="absolute inset-0 h-full w-full" fill="#dd5152">
            <path d={FLAME_PATH} />
          </svg>
          <svg aria-hidden viewBox="0 0 24 24" className="flame-ember absolute inset-0 h-full w-full" fill="#FF9A3C">
            <path d={FLAME_PATH} />
          </svg>
        </span>
      </span>
      {badge && <span className="absolute right-1 top-1 h-3 w-3 rounded-full border-2 border-white bg-[#FFA400]" />}
    </button>
  );
}
