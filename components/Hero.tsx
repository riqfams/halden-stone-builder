"use client";

import { useRef, useState, type CSSProperties } from "react";
import BuildingSvg, { CALLOUT_ANCHORS } from "./BuildingSvg";
import { useHeroAnimation } from "@/hooks/useHeroAnimation";
import { STAGE_NAMES } from "@/lib/content";

const LABEL_LEFT = 90; // % of the building box where callout labels start

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const [stage, setStage] = useState(5);
  useHeroAnimation(root, setStage);

  const f = CALLOUT_ANCHORS.facade;
  const fd = CALLOUT_ANCHORS.foundation;

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      className="relative bg-bg motion-safe:h-[300svh] md:motion-safe:h-[400svh]"
    >
      {/* Sticky stage: the section's extra height is the scroll distance (200svh mobile, 300svh desktop). */}
      <div className="sticky top-0 flex h-svh min-h-[640px] flex-col overflow-hidden pt-[116px] md:block md:min-h-[720px] md:pt-0">
      {/* Label */}
      <div className="order-1 gutter-x flex flex-col gap-3 md:absolute md:left-0 md:top-[136px] md:gap-3.5">
        <span className="label">(01) — Design &amp; build since 1998</span>
        <span aria-hidden="true" className="block h-px w-6 bg-amber md:w-10" />
      </div>

      {/* Building */}
      <div
        data-hero-building
        className="relative order-3 mx-auto mt-2 w-[min(108vw,calc((100svh-470px)*1.27))] md:absolute md:top-24 md:left-[calc(50%-var(--bw)*0.3158)] md:mt-0 md:w-(--bw)"
        style={{ "--bw": "min(760px, 52.8vw, calc((100svh - 220px) * 1.27))" } as CSSProperties}
      >
        <div data-tilt className="relative will-change-transform">
          <BuildingSvg />

          {/* Stage 5 callouts (wide desktop only, where there is room for labels) */}
          <div data-callout className="pointer-events-none absolute inset-0 hidden xl:block">
            <span
              className="absolute flex h-3 w-3 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-amber"
              style={{ left: `${f.left}%`, top: `${f.top}%` }}
            >
              <span className="h-1 w-1 rounded-full bg-amber" />
            </span>
            <span
              className="absolute h-px bg-amber"
              style={{ left: `calc(${f.left}% + 6px)`, top: `${f.top}%`, width: `calc(${LABEL_LEFT - f.left}% - 18px)` }}
            />
            <span
              className="absolute flex w-[212px] -translate-y-1/2 flex-col gap-1.5 border border-amber/60 bg-surface px-3.5 py-3"
              style={{ left: `${LABEL_LEFT}%`, top: `${f.top}%` }}
            >
              <span className="label text-amber!">Facade · Level 03</span>
              <span className="text-sm leading-snug text-ink">Low-iron glass in 3.2 m bays, timber mullions behind.</span>
            </span>
          </div>
          <div data-callout className="pointer-events-none absolute inset-0 hidden xl:block">
            <span
              className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-muted"
              style={{ left: `${fd.left}%`, top: `${fd.top}%` }}
            />
            <span
              className="absolute h-px bg-muted/60"
              style={{ left: `calc(${fd.left}% + 4px)`, top: `${fd.top}%`, width: `calc(${LABEL_LEFT - fd.left}% - 16px)` }}
            />
            <span
              className="absolute flex w-[212px] -translate-y-1/2 flex-col gap-1"
              style={{ left: `${LABEL_LEFT}%`, top: `${fd.top}%` }}
            >
              <span className="label">Foundation</span>
              <span className="text-sm leading-snug text-muted">0.6 m raft slab, recycled aggregate.</span>
            </span>
          </div>
        </div>
      </div>

      {/* Headline */}
      <h1
        id="hero-title"
        className="order-2 m-0 mt-5 px-[22px] font-serif text-[70px] leading-[0.86] font-normal tracking-[-0.025em] md:absolute md:bottom-[112px] md:left-[60px] md:mt-0 md:px-0 md:text-[clamp(96px,11.67vw,168px)]"
      >
        <span className="hero-word inline-block" style={{ "--i": 0 } as CSSProperties}>We</span>{" "}
        <span className="hero-word inline-block" style={{ "--i": 1 } as CSSProperties}>build</span>
        <br />
        <span className="hero-word inline-block" style={{ "--i": 2 } as CSSProperties}>what</span>{" "}
        <em className="hero-word inline-block italic" style={{ "--i": 3 } as CSSProperties}>lasts.</em>
      </h1>

      {/* Stage + intro */}
      <div className="order-4 mt-auto gutter-x flex flex-col gap-3 md:absolute md:right-0 md:mt-0 md:bottom-[120px] md:w-[calc(300px+var(--margin))] md:gap-5 md:pl-0">
        <div className="flex flex-col gap-2.5">
          <span className="label" aria-live="polite">
            Stage 0{stage} / 05 — {STAGE_NAMES[stage - 1]}
          </span>
          <div className="flex gap-1" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className={`h-0.5 flex-1 ${n <= stage ? "bg-amber" : "bg-muted/35"}`}
              />
            ))}
          </div>
        </div>
        <p className="m-0 max-w-[300px] text-[15px] leading-[1.55] text-muted md:text-base md:leading-[1.6]">
          A design-and-build practice for homes, workplaces and civic buildings that are meant to stand for a century.
        </p>
      </div>

      {/* Footer strip */}
      <div className="order-5 gutter-x flex justify-center py-4 md:absolute md:inset-x-0 md:bottom-0 md:grid md:h-[72px] md:grid-cols-3 md:items-center md:border-t md:border-line md:py-0">
        <span className="label hidden md:block">Residential · Commercial · Civic</span>
        <a
          href="#story"
          data-cue
          className="label flex min-h-11 items-center gap-3.5 text-ink! no-underline md:justify-self-center"
        >
          <span aria-hidden="true" className="relative block h-8 w-px overflow-hidden bg-muted/40">
            <span className="cue-dot absolute top-0 left-0 block h-3 w-px bg-amber" />
          </span>
          Scroll to build
        </a>
        <span className="label hidden md:block md:justify-self-end">Site 01 — Harbour District</span>
      </div>
      </div>
    </section>
  );
}
