"use client";

import { Fragment, useRef } from "react";
import { useNumbersAnimation } from "@/hooks/useNumbersAnimation";

const STATS = [
  {
    index: "01",
    to: 214,
    decimals: 0,
    suffix: "",
    unit: "",
    title: "Projects completed",
    line: "Homes, workplaces and civic buildings across nine countries.",
  },
  {
    index: "02",
    to: 28,
    decimals: 0,
    suffix: "",
    unit: "",
    title: "Years in business",
    line: "Founded in 1998 by a stonemason and a structural engineer.",
  },
  {
    index: "03",
    to: 1.2,
    decimals: 1,
    suffix: "M",
    unit: "m²",
    title: "Square meters built",
    line: "Gross floor area handed over, from single homes to concert halls.",
  },
];

const MATERIALS = ["Concrete", "Glass", "Timber", "Steel", "Stone"];

function TickerHalf() {
  return (
    <span className="flex shrink-0 items-center gap-5 pr-5 md:gap-8 md:pr-8">
      {Array.from({ length: 4 }).flatMap((_, r) =>
        MATERIALS.map((m) => (
          <Fragment key={`${r}-${m}`}>
            <span>{m}</span>
            <span className="text-amber">—</span>
          </Fragment>
        )),
      )}
    </span>
  );
}

export default function Numbers() {
  const root = useRef<HTMLElement>(null);
  useNumbersAnimation(root);

  return (
    <section ref={root} id="numbers" aria-labelledby="numbers-title" className="overflow-hidden bg-bg pt-[140px] md:pt-[120px]">
      <div className="gutter-x flex flex-col gap-4 pb-7 md:flex-row md:items-end md:justify-between md:gap-12 md:pb-10">
        <div className="flex flex-col gap-4 md:gap-[18px]">
          <span className="label">(04) — In numbers</span>
          <h2
            id="numbers-title"
            className="m-0 max-w-[820px] font-serif text-[40px] leading-none font-normal tracking-[-0.02em] md:text-[clamp(44px,3.9vw,56px)]"
          >
            Twenty-eight years, measured in what <em className="italic">still stands.</em>
          </h2>
        </div>
        <span className="label hidden md:block">As of 2026</span>
      </div>

      <div className="gutter-x">
        <div data-divider-top className="h-px origin-left bg-line" />
        <div className="grid md:grid-cols-3">
          {STATS.map((s, i) => (
            <div
              key={s.index}
              data-stat
              className={`relative flex items-end justify-between gap-4 py-6 md:flex-col md:items-start md:justify-start md:gap-5 md:py-12 ${
                i === 0 ? "md:pr-10" : i === 1 ? "md:px-10" : "md:pl-10"
              }`}
            >
              <span className="label hidden text-amber! md:block">{s.index}</span>
              <span className="flex h-[0.82em] items-baseline font-serif text-[96px] leading-[0.82] tracking-[-0.03em] tabular-nums md:text-[clamp(96px,10.5vw,152px)]">
                <span data-count data-to={s.to} data-decimals={s.decimals} data-suffix={s.suffix} className="inline-block">
                  {s.to.toFixed(s.decimals)}
                  {s.suffix}
                </span>
                {s.unit && (
                  <span className="ml-1 text-[30px] tracking-normal text-muted md:ml-2 md:text-[48px]">{s.unit}</span>
                )}
              </span>
              <div className="flex max-w-[150px] flex-col gap-1.5 text-right md:max-w-[300px] md:gap-5 md:text-left">
                <span data-stat-label className="label text-ink!">
                  {s.title}
                </span>
                <span data-stat-label className="text-[13px] leading-[1.45] text-muted md:text-[15px] md:leading-[1.55]">
                  {s.line}
                </span>
              </div>
              {/* Dividers */}
              <span data-divider aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px origin-left bg-line md:hidden" />
              {i < STATS.length - 1 && (
                <span
                  data-vdivider
                  aria-hidden="true"
                  className="absolute top-0 right-0 bottom-0 hidden w-px origin-top bg-line md:block"
                />
              )}
            </div>
          ))}
        </div>
        <div data-divider aria-hidden="true" className="hidden h-px origin-left bg-line md:block" />
      </div>

      <div aria-hidden="true" className="label h-20 overflow-hidden whitespace-nowrap md:h-[88px]">
        <div data-ticker className="flex h-20 w-max items-center will-change-transform md:h-[88px]">
          <TickerHalf />
          <TickerHalf />
        </div>
      </div>
    </section>
  );
}
