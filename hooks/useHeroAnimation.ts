"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { MEDIA, type MediaConditions } from "@/lib/motion";

/** Scroll progress -> stage number (1..5). */
function stageFor(p: number) {
  if (p <= 0.001) return 1;
  if (p < 0.2) return 2;
  if (p < 0.55) return 3;
  if (p < 0.8) return 4;
  return 5;
}

const GLOW_AT = 0.97;

/**
 * Hero.
 * - The building assembly is pure CSS driven by one custom property, --p,
 *   that this hook writes once per scroll frame (see BuildingSvg + globals.css).
 *   That keeps start-up work near zero: no per-element tweens are created.
 * - Load-in (grid + headline) is a CSS animation, so it runs before hydration.
 * - At 97% the time-based glow is toggled with the .is-lit class (CSS transitions).
 * - Desktop pointer devices: cursor tilt (±4°, lerp 0.08). Hover lift is CSS.
 * - The scroll cue fades over the first 80px.
 */
export function useHeroAnimation(rootRef: RefObject<HTMLElement | null>, onStage: (stage: number) => void) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add(MEDIA, (ctx) => {
      const { desktop, reduce } = ctx.conditions as MediaConditions;

      if (reduce) {
        root.style.setProperty("--p", "1");
        root.classList.add("is-lit");
        onStage(5);
        return () => {
          root.style.removeProperty("--p");
          root.classList.remove("is-lit");
        };
      }

      let stage = 0;
      let lit = false;
      const apply = (progress: number) => {
        root.style.setProperty("--p", progress.toFixed(4));
        const next = stageFor(progress);
        if (next !== stage) {
          stage = next;
          onStage(next);
        }
        const shouldLight = progress >= GLOW_AT;
        if (shouldLight !== lit) {
          lit = shouldLight;
          root.classList.toggle("is-lit", lit);
        }
      };

      // The section is tall and its stage is CSS-sticky, so no ScrollTrigger pin is needed
      // (no pin-spacer, no position:fixed swap, no layout shift, stable on iOS Safari).
      const st = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      });
      apply(st.progress);

      // autoAlpha also sets visibility:hidden at 0, so the cue leaves the tab order once faded.
      const cueTween = gsap.to(root.querySelectorAll("[data-cue]"), {
        autoAlpha: 0,
        ease: "none",
        scrollTrigger: { start: 0, end: 80, scrub: true },
      });

      const cleanups: (() => void)[] = [];
      if (desktop && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const tiltEl = root.querySelector<HTMLElement>("[data-tilt]");
        if (tiltEl) {
          gsap.set(tiltEl, { transformPerspective: 1200 });
          const target = { x: 0, y: 0 };
          const current = { x: 0, y: 0 };
          let idle = true;
          const onMove = (e: PointerEvent) => {
            const r = root.getBoundingClientRect();
            target.y = ((e.clientX - r.left) / r.width - 0.5) * 8; // ±4deg
            target.x = -((e.clientY - Math.max(r.top, 0)) / window.innerHeight - 0.5) * 8;
            idle = false;
          };
          const onLeave = () => {
            target.x = 0;
            target.y = 0;
            idle = false;
          };
          const tick = () => {
            if (idle) return;
            current.x += (target.x - current.x) * 0.08;
            current.y += (target.y - current.y) * 0.08;
            gsap.set(tiltEl, { rotationX: current.x, rotationY: current.y });
            if (Math.abs(target.x - current.x) < 0.01 && Math.abs(target.y - current.y) < 0.01) idle = true;
          };
          root.addEventListener("pointermove", onMove);
          root.addEventListener("pointerleave", onLeave);
          gsap.ticker.add(tick);
          cleanups.push(() => {
            root.removeEventListener("pointermove", onMove);
            root.removeEventListener("pointerleave", onLeave);
            gsap.ticker.remove(tick);
          });
        }
      }

      return () => {
        cleanups.forEach((fn) => fn());
        st.kill();
        cueTween.scrollTrigger?.kill();
        root.style.removeProperty("--p");
        root.classList.remove("is-lit");
      };
    });

    return () => mm.revert();
  }, [rootRef, onStage]);
}
