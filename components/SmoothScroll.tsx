"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/lenis";

/**
 * Lenis smooth scroll (lives in the root layout so it persists across routes),
 * driven by GSAP's ticker so ScrollTrigger and Lenis stay in sync. Skipped
 * entirely when the user prefers reduced motion. Calls ScrollTrigger.refresh
 * once, after both web fonts and the window load event have settled.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const loaded = new Promise<void>((r) =>
      document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true }),
    );
    const fonts = document.fonts?.ready ?? Promise.resolve();
    let cancelled = false;
    Promise.all([loaded, fonts]).then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      return () => {
        cancelled = true;
      };
    }

    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      cancelled = true;
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
