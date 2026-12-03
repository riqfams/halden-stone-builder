"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useRef, useState, type CSSProperties } from "react";
import { useProjectsAnimation } from "@/hooks/useProjectsAnimation";
import { PROJECTS, CASE_STUDY, type Project } from "@/lib/content";
import { saveHomeScroll } from "@/lib/navigation";
import { ArrowLeft, ArrowRight } from "./Icons";
import CardVideo from "./CardVideo";

function CardFrame({ p, active }: { p: Project; active: boolean }) {
  const isCase = p.slug === CASE_STUDY.slug;
  const frame = (
    <div data-frame className="relative h-[300px] overflow-hidden border border-line bg-surface md:aspect-[6/5] md:h-auto">
      <div data-parallax className="absolute inset-y-0 -left-[8%] w-[116%]">
        <div className="card-zoom absolute inset-0">
          <Image src={p.image} alt={p.alt} fill sizes="(min-width: 768px) 660px, 100vw" className="object-cover text-transparent" />
          <Image
            data-gray
            src={p.image}
            alt=""
            aria-hidden="true"
            fill
            sizes="(min-width: 768px) 660px, 100vw"
            className="object-cover text-transparent opacity-0 grayscale"
          />
          {isCase && <CardVideo active={active} />}
        </div>
      </div>
      <span className="label absolute top-4 left-4 bg-bg/80 px-2 py-1 text-amber! md:top-[18px] md:left-5">{p.num}</span>
      {/* Mobile reveal: a surface-coloured cover that scales away upward (transform only). */}
      <div data-wipe aria-hidden="true" className="absolute inset-0 origin-top scale-y-0 bg-surface md:hidden" />
    </div>
  );
  // The Calder frame is the shared element that morphs into the case-study hero.
  return isCase ? (
    <ViewTransition name="calder-hero" share="morph" default="none">
      {frame}
    </ViewTransition>
  ) : (
    frame
  );
}

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const goTo = useRef<((i: number) => void) | null>(null);
  const [index, setIndex] = useState(0);
  const [pinned, setPinned] = useState(false);
  useProjectsAnimation(root, setIndex, goTo, setPinned);

  const n = PROJECTS.length;
  const next = PROJECTS[(index + 1) % n];

  return (
    <section
      ref={root}
      id="projects"
      aria-labelledby="projects-title"
      className="relative bg-bg pb-14 md:pb-24 md:motion-safe:pb-0"
      style={{ "--card-w": "min(560px, 40vw, calc((100svh - 470px) * 1.2))" } as CSSProperties}
    >
      {/* Desktop: sticky stage; the section's height (set in the hook) is the horizontal scroll distance. */}
      <div className="md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:flex md:motion-safe:h-svh md:motion-safe:min-h-[720px] md:motion-safe:flex-col md:motion-safe:overflow-hidden">
        {/* Header */}
        <div className="gutter-x pt-[140px] md:pt-[120px]">
          <div className="flex flex-col gap-7 border-b border-line pb-7 md:flex-row md:items-end md:justify-between md:gap-12 md:pb-8">
            <div className="flex flex-col gap-4 md:gap-[18px]">
              <span className="label">(03) — Selected projects</span>
              <h2
                id="projects-title"
                className="m-0 max-w-[760px] font-serif text-[44px] leading-[0.98] font-normal tracking-[-0.02em] md:text-[clamp(48px,4.45vw,64px)] md:leading-[0.95]"
              >
                Four buildings, built to outlast <em className="italic">their brief.</em>
              </h2>
            </div>
            <div className="hidden items-center gap-6 md:motion-safe:flex">
              <span className="label" aria-live="polite">
                <span className="text-ink">0{index + 1}</span> / 0{n}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Previous project"
                  disabled={index === 0}
                  onClick={() => goTo.current?.(Math.max(0, index - 1))}
                  className="flex h-12 w-12 cursor-pointer items-center justify-center border border-muted/50 bg-transparent p-0 text-ink hover:border-ink disabled:cursor-default disabled:opacity-40"
                >
                  <ArrowLeft />
                </button>
                <button
                  type="button"
                  aria-label="Next project"
                  disabled={index === n - 1}
                  onClick={() => goTo.current?.(Math.min(n - 1, index + 1))}
                  className="flex h-12 w-12 cursor-pointer items-center justify-center border border-ink bg-transparent p-0 text-ink hover:border-amber disabled:cursor-default disabled:opacity-40"
                >
                  <ArrowRight />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Track */}
        <div className="relative md:motion-safe:flex-1">
          <div
            data-track
            className="gutter-x flex flex-col gap-12 pt-10 md:motion-reduce:grid md:motion-reduce:grid-cols-2 md:motion-reduce:gap-16 md:motion-safe:absolute md:motion-safe:inset-y-0 md:motion-safe:left-0 md:motion-safe:flex-row md:motion-safe:items-center md:motion-safe:gap-16 md:motion-safe:p-0 md:motion-safe:will-change-transform"
          >
            {PROJECTS.map((p, i) => {
              const active = i === index;
              // Only the Calder Pavilion has a case study; other cards no longer carry a dead "#" link.
              const hasPage = p.slug === CASE_STUDY.slug;
              const linkLive = hasPage && (active || !pinned);
              return (
                <article
                  key={p.name}
                  data-card
                  data-active={active && pinned}
                  className="flex w-full shrink-0 origin-center flex-col gap-4 md:gap-5 md:motion-safe:w-(--card-w)"
                >
                  {/* Scale and the 40% dim apply to the image card; the text below keeps full contrast. */}
                  <div data-dim>
                    <CardFrame p={p} active={active && pinned} />
                  </div>

                  <div className="flex min-h-11 items-end justify-between gap-4 md:gap-6">
                    <div className="flex flex-col gap-2 md:gap-2.5">
                      <h3 className="m-0 font-serif text-[32px] leading-none font-normal md:text-[40px]">{p.name}</h3>
                      <span className="label">
                        {p.place} · {p.year}
                        {p.tag ? ` · ${p.tag}` : ""}
                      </span>
                    </div>
                    {hasPage && (
                      <Link
                        href={CASE_STUDY.href}
                        scroll={false}
                        onClick={saveHomeScroll}
                        tabIndex={linkLive ? undefined : -1}
                        aria-hidden={linkLive ? undefined : true}
                        aria-label={`View project: ${p.name}`}
                        className={`label flex min-h-11 shrink-0 items-center gap-2.5 text-ink! no-underline transition-opacity duration-200 ${
                          linkLive ? "" : "pointer-events-none opacity-0"
                        }`}
                      >
                        View project
                        <ArrowRight className="card-arrow text-amber" />
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Bottom progress (desktop, motion allowed) */}
        <div className="gutter-x hidden items-center gap-8 pt-4 pb-11 md:motion-safe:flex">
          <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
            {PROJECTS.map((p, i) => (
              <span key={p.name} className={`h-0.5 ${i === index ? "bg-amber" : "bg-muted/35"}`} />
            ))}
          </div>
          <span className="label whitespace-nowrap">
            Next — {next.name}, {next.city} · {next.year}
          </span>
        </div>
      </div>
    </section>
  );
}
