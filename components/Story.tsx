"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useStoryAnimation } from "@/hooks/useStoryAnimation";
import { STATEMENTS } from "@/lib/content";

export default function Story() {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  useStoryAnimation(root, setIndex);

  return (
    <section
      ref={root}
      id="story"
      aria-labelledby="story-title"
      className="relative bg-bg motion-safe:h-[340svh] md:motion-safe:h-[400svh]"
    >
      <div className="relative overflow-hidden motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:min-h-[640px] motion-reduce:pt-[200px] motion-reduce:pb-32">
      <h2 id="story-title" className="sr-only">
        How we work
      </h2>

      {/* Background numeral (0.6x parallax while pinned) */}
      <span
        aria-hidden="true"
        data-numeral
        className="pointer-events-none absolute top-[110px] -right-[30px] font-serif text-[440px] leading-[0.8] tracking-[-0.04em] text-numeral select-none md:top-10 md:-right-10 md:text-[820px]"
      >
        02
      </span>

      {/* Header row */}
      <div className="gutter-x absolute inset-x-0 top-[116px] md:top-[112px]">
        <div className="flex items-center justify-between border-b border-line pb-4 md:pb-5">
          <span className="label">(02) — How we work</span>
          <span className="label">
            <span className="text-ink">0{index + 1}</span> / 03
          </span>
        </div>
      </div>

      {/* Progress line + step labels (scrubbed) */}
      <div className="absolute top-[200px] bottom-[96px] left-(--margin) w-px bg-muted/35 motion-reduce:hidden md:top-[208px] md:bottom-[112px]">
        <div data-progress-fill className="absolute inset-0 origin-top bg-amber" style={{ transform: "scaleY(0)" }} />
      </div>
      <ol className="absolute top-[200px] bottom-[96px] left-[calc(var(--margin)+24px)] m-0 hidden list-none flex-col justify-between p-0 md:top-[200px] md:bottom-[104px] md:motion-safe:flex">
        {STATEMENTS.map((s, i) => (
          <li key={s.step} className={`label ${i === index ? "text-amber!" : ""}`}>
            {s.step}
          </li>
        ))}
      </ol>

      {/* Statements: stacked in one grid cell while pinned, listed when motion is reduced */}
      <div className="gutter-x relative pl-[52px]! motion-safe:absolute motion-safe:inset-x-0 motion-safe:top-[34%] md:pl-[220px]! md:motion-safe:top-[30%]">
        <div className="motion-safe:grid motion-reduce:flex motion-reduce:flex-col motion-reduce:gap-20">
          {STATEMENTS.map((s, i) => (
            <div
              key={s.word}
              data-statement
              {...(i > 0 ? { "data-reveal": "" } : {})}
              className="flex flex-col gap-6 motion-safe:[grid-area:1/1] md:gap-8"
            >
              <span className={`label md:hidden ${i === index ? "text-amber!" : ""}`}>{s.step}</span>
              <p className="m-0 overflow-hidden pb-[0.06em] font-serif text-[96px] leading-[0.88] tracking-[-0.03em] md:text-[clamp(120px,12.8vw,184px)]">
                <span data-line className="block">
                  {s.word}
                </span>
              </p>
              <div data-sub className="flex items-start gap-6">
                <span aria-hidden="true" className="mt-3.5 hidden h-px w-10 shrink-0 bg-amber md:block" />
                <p className="m-0 max-w-[460px] text-[17px] leading-[1.55] text-muted md:text-xl md:leading-normal">
                  {s.line}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Image (wide desktop) */}
      <figure className="absolute top-1/2 right-(--margin) m-0 hidden w-[288px] -translate-y-[40%] flex-col gap-3 min-[1360px]:flex">
        <div className="relative h-[384px] w-[288px] overflow-hidden border border-line bg-surface">
          <Image
            src="/images/story-crew.jpg"
            alt="Construction crew raising timber columns on the second level of the Calder Pavilion frame"
            fill
            sizes="288px"
            className="object-cover text-transparent"
          />
        </div>
        <figcaption className="text-[13px] text-muted">Fig. 02 — Calder Pavilion, level 2 frame</figcaption>
      </figure>
      </div>
    </section>
  );
}
