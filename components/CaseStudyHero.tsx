"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CASE_STUDY } from "@/lib/content";
import { afterIntro, afterViewTransition } from "@/lib/navigation";
import { scrollToY } from "@/lib/lenis";
import { ArrowLeft, Replay } from "./Icons";

type Phase = "end" | "start" | "playing" | "done" | "failed";

/**
 * Case-study hero.
 * Layers (bottom → top): start poster, video, end poster.
 * - The end poster matches the card photo, so it is what the shared-element
 *   morph expands into.
 * - After the page transition (and the preloader, on a first visit) it fades
 *   to the start poster, the video is attached (lazy, preload="metadata") and
 *   plays once, muted, inline, then holds its last frame.
 * - Reduced motion: only the end poster, no video.
 * - Load error: back to the end poster, no Replay.
 */
export default function CaseStudyHero() {
  const video = useRef<HTMLVideoElement>(null);
  const section = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("end");
  const [attach, setAttach] = useState(false);
  const [reduced, setReduced] = useState(false);
  const wasPlaying = useRef(false);

  // Start at the top of the page before the view-transition snapshot is taken.
  useLayoutEffect(() => {
    scrollToY(0, true);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reduce);
    if (reduce) return;
    let cancelled = false;
    (async () => {
      await afterViewTransition();
      await afterIntro();
      if (cancelled) return;
      setPhase("start");
      setAttach(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Play once the source is attached and can play.
  useEffect(() => {
    const v = video.current;
    if (!attach || !v) return;
    const onCanPlay = () => {
      v.play()
        .then(() => setPhase((p) => (p === "failed" ? p : "playing")))
        .catch(() => setPhase("failed"));
    };
    if (v.readyState >= 3) onCanPlay();
    else v.addEventListener("canplay", onCanPlay, { once: true });
    return () => v.removeEventListener("canplay", onCanPlay);
  }, [attach]);

  // Pause when out of the viewport; resume if it was mid-play.
  useEffect(() => {
    const v = video.current;
    const el = section.current;
    if (!attach || !v || !el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) {
        wasPlaying.current = !v.paused && !v.ended;
        v.pause();
      } else if (wasPlaying.current) {
        v.play().catch(() => undefined);
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [attach]);

  const replay = () => {
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    v.play()
      .then(() => setPhase("playing"))
      .catch(() => setPhase("failed"));
  };

  const showEndPoster = phase === "end" || phase === "failed" || reduced;
  const showVideo = !reduced && (phase === "playing" || phase === "done");
  const canReplay = !reduced && attach && (phase === "playing" || phase === "done");

  return (
    <section ref={section} aria-labelledby="cs-title" className="relative h-svh min-h-[560px] overflow-hidden bg-bg">
      <ViewTransition name="calder-hero" share="morph" default="none">
        <div className="absolute inset-0 overflow-hidden bg-surface">
          <Image
            src={CASE_STUDY.posterStart}
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            className="object-cover"
          />
          {attach && !reduced && (
            <video
              ref={video}
              src={CASE_STUDY.video}
              poster={CASE_STUDY.posterStart}
              muted
              playsInline
              preload="metadata"
              disablePictureInPicture
              aria-label="Time-lapse of the Calder Pavilion being built, from empty site to finished building"
              onEnded={() => setPhase("done")}
              onError={() => setPhase("failed")}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-400 ${showVideo ? "opacity-100" : "opacity-0"}`}
            />
          )}
          <Image
            src={CASE_STUDY.posterEnd}
            alt="Calder Pavilion, a timber-and-glass civic pavilion beside the water"
            fill
            priority
            sizes="100vw"
            className={`object-cover transition-opacity duration-400 ease-hs-out ${showEndPoster ? "opacity-100" : "opacity-0"}`}
          />
          {/* Warm dark wash over the cool grade, plus a bottom gradient (to ~60%) for text contrast. */}
          <div aria-hidden="true" className="absolute inset-0 bg-bg/25" />
          <div aria-hidden="true" className="absolute inset-0 bg-amber/10 mix-blend-soft-light" />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[60%] bg-[linear-gradient(to_top,rgba(14,14,12,0.94)_0%,rgba(14,14,12,0.78)_35%,rgba(14,14,12,0)_100%)]"
          />
        </div>
      </ViewTransition>

      <div className="gutter-x absolute inset-x-0 top-[116px] md:top-[112px]">
        <Link href="/#projects" scroll={false} className="text-link label inline-flex min-h-11 items-center gap-2.5 text-ink! no-underline">
          <ArrowLeft className="text-amber" />
          Back to projects
        </Link>
      </div>

      <div className="gutter-x absolute inset-x-0 bottom-0 flex flex-col gap-6 pb-10 md:flex-row md:items-end md:justify-between md:pb-14">
        <div className="flex flex-col gap-4 md:gap-5">
          <h1
            id="cs-title"
            className="m-0 font-serif text-[64px] leading-[0.88] font-normal tracking-[-0.03em] md:text-[clamp(96px,11.67vw,168px)]"
          >
            Calder Pavilion
          </h1>
          <span className="label text-ink!">Oslo, Norway · 2023 · Civic</span>
        </div>
        {canReplay && (
          <button
            type="button"
            onClick={replay}
            aria-label="Replay the time-lapse"
            className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center border border-ink/60 bg-bg/40 p-0 text-ink hover:border-amber"
          >
            <Replay />
          </button>
        )}
      </div>
    </section>
  );
}
