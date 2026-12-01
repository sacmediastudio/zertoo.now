"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Heart, Play, UtensilsCrossed } from "lucide-react";
import { Reveal } from "./reveal";
import { useLang } from "@/lib/lang-context";

export default function ReelsShowcase() {
  const { t } = useLang();
  const r = t.landing.reelsShowcase;
  const videoRef = useRef<HTMLVideoElement>(null);

  // Quien pide menos movimiento ve el cuadro fijo, sin reproducción automática.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      v.removeAttribute("autoplay");
    }
  }, []);

  const icons = [Play, UtensilsCrossed, Heart];

  return (
    <section id="reels" className="relative overflow-hidden bg-lime py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2 lg:gap-8 lg:px-10">
        {/* IZQUIERDA — texto */}
        <div className="order-2 lg:order-1">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-graphite px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-lime">
              <Play className="h-3 w-3 fill-lime" strokeWidth={0} aria-hidden />
              {r.badge}
            </span>
            <h2 className="mt-6 max-w-xl text-[2.35rem] font-extrabold leading-[1.05] tracking-tight text-graphite sm:text-5xl lg:text-[3.25rem]">
              {r.titleLine1} <span className="text-coral">{r.titleHighlight}</span>
            </h2>
            <p className="mt-5 max-w-md text-base font-medium leading-relaxed text-graphite/80 sm:text-lg">{r.subtitle}</p>
          </Reveal>

          <Reveal delay={0.12}>
            <ul className="mt-9 space-y-4">
              {r.points.map((point, i) => {
                const Icon = icons[i] ?? Play;
                return (
                  <li key={point} className="flex items-center gap-3.5 text-[0.95rem] font-semibold text-graphite">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-graphite">
                      <Icon className="h-[1.05rem] w-[1.05rem] text-lime" strokeWidth={1.8} aria-hidden />
                    </span>
                    {point}
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal delay={0.2}>
            <a
              href="#download"
              className="mt-10 inline-flex w-fit items-center justify-center rounded-full bg-graphite px-9 py-3.5 text-sm font-bold text-white transition-colors hover:bg-charcoal active:scale-[0.98]"
            >
              {r.cta}
            </a>
          </Reveal>
        </div>

        {/* DERECHA — mockup del teléfono con el video */}
        <div className="order-1 flex justify-center lg:order-2 lg:justify-end lg:pr-6 xl:pr-14">
          <motion.div
            initial={{ opacity: 0, y: 36, rotate: 6 }}
            whileInView={{ opacity: 1, y: 0, rotate: 4 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative w-[min(72vw,17rem)] sm:w-[19rem] lg:w-[20rem]"
          >
            <div className="rounded-[2.6rem] border-[7px] border-graphite bg-graphite shadow-[0_32px_60px_-18px_rgba(0,45,9,0.55)]">
              <video
                ref={videoRef}
                className="block aspect-[1290/2796] w-full rounded-[2.05rem] bg-graphite object-cover"
                src="/landing/reels-demo.mp4"
                poster="/landing/reels-demo-poster.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={r.videoLabel}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
