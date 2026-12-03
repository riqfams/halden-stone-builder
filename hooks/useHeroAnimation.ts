"use client";

import { useEffect, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { DUR, EASE, MEDIA, type MediaConditions } from "@/lib/motion";
import { GLASS_COUNT, GLASS_LEFT_COUNT, STOREYS } from "@/components/BuildingSvg";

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
 * Hero: load-in (grid + headline), pinned scroll assembly (scrubbed),
 * a time-based final glow, desktop tilt + hover lift, and the scroll cue.
 */
export function useHeroAnimation(rootRef: RefObject<HTMLElement | null>, onStage: (stage: number) => void) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add(MEDIA, (ctx) => {
      const { desktop, reduce } = ctx.conditions as MediaConditions;
      const q = gsap.utils.selector(root);

      const building = q("[data-hero-building]");
      const words = q("[data-hero-word]");
      const callouts = q("[data-callout]");
      const cue = q("[data-cue]");

      // ---------- Reduced motion: finished state, cross-fade only ----------
      if (reduce) {
        gsap.set(building, { autoAlpha: 1 });
        gsap.set(words, { autoAlpha: 1, y: 0 });
        gsap.set(callouts, { autoAlpha: 1 });
        onStage(5);
        return;
      }

      // ---------- Initial (empty site) state ----------
      gsap.set(q('[data-part="grid-line"]'), { strokeDashoffset: 1 });
      gsap.set(q('[data-part="footprint"]'), { opacity: 0 });
      gsap.set(q('[data-part="foundation"]'), { y: 24 });
      gsap.set(q('[data-part="foundation-outline"]'), { strokeDashoffset: 1 });
      gsap.set(q('[data-part="foundation-fill"]'), { opacity: 0 });
      STOREYS.forEach((_, s) => {
        gsap.set(q(`[data-part="col-${s}"]`), { strokeDashoffset: 1 });
        gsap.set(q(`[data-part="slab-${s}"]`), { y: -16, opacity: 0 });
      });
      gsap.set(q('[data-part="glass"]'), { y: -10, opacity: 0 });
      gsap.set(q('[data-part="lit"]'), { opacity: 0 });
      gsap.set(q('[data-part="roof"]'), { y: -30, opacity: 0 });
      gsap.set(q('[data-part="crown-glow"]'), { opacity: 0 });
      gsap.set(q('[data-part="glow"]'), { opacity: 0 });
      gsap.set(callouts, { autoAlpha: 0 });
      gsap.set(building, { autoAlpha: 1 });
      onStage(1);

      // ---------- Load-in (time-based, 0–1.2s) ----------
      const intro = gsap.timeline({ defaults: { ease: EASE.out } });
      intro
        .to(q('[data-part="grid-line"]'), { strokeDashoffset: 0, duration: 0.3, stagger: 0.04, ease: "none" }, 0)
        .to(q('[data-part="footprint"]'), { opacity: 1, duration: DUR.base }, 0.8)
        .fromTo(words, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: DUR.slow, stagger: 0.09 }, 0.2);

      // ---------- Final glow (time-based, toggled by scroll) ----------
      const glow = gsap
        .timeline({ paused: true, defaults: { ease: EASE.out } })
        .to(q('[data-part="glow"]'), { opacity: 1, duration: DUR.cinematic }, 0)
        .to(q('[data-part="lit"]'), { opacity: 1, duration: DUR.slow }, 0.1)
        .to(callouts, { autoAlpha: 1, duration: DUR.base, stagger: 0.12 }, 0.4);

      // ---------- Scrubbed assembly (10 units = 100% of the pin) ----------
      const tl = gsap.timeline({ defaults: { ease: "none" } });

      // 0–2: foundation. Outline draws, then fill fades; group rises 24px.
      tl.to(q('[data-part="foundation"]'), { y: 0, duration: 2 }, 0)
        .to(q('[data-part="foundation-outline"]'), { strokeDashoffset: 0, duration: 1.2 }, 0)
        .to(q('[data-part="foundation-fill"]'), { opacity: 1, duration: 0.8 }, 1.1);

      // 2–5.5: three storeys. Columns grow back corner first, then the slab drops 16px.
      const storeyLen = 3.5 / STOREYS.length;
      STOREYS.forEach((_, s) => {
        const start = 2 + s * storeyLen;
        tl.to(
          q(`[data-part="col-${s}"]`),
          { strokeDashoffset: 0, duration: storeyLen * 0.45, stagger: { amount: storeyLen * 0.3 } },
          start,
        ).to(
          q(`[data-part="slab-${s}"]`),
          { y: 0, opacity: 1, duration: storeyLen * 0.25 },
          start + storeyLen * 0.75,
        );
      });

      // 5.5–8: glass, bay by bay, left to right, with a highlight sweep per facade.
      const panelDur = 0.6;
      const glassStagger = (2.5 - panelDur) / (GLASS_COUNT - 1);
      tl.to(q('[data-part="glass"]'), { y: 0, opacity: 1, duration: panelDur, stagger: glassStagger }, 5.5);
      const leftEnd = 5.5 + (GLASS_LEFT_COUNT - 1) * glassStagger + panelDur;
      tl.fromTo(
        q('[data-part="hl-left"]'),
        { x: 0, y: 0, opacity: 0 },
        { x: 180, y: 90, duration: leftEnd - 5.5, keyframes: { opacity: [0, 0.7, 0.7, 0] } },
        5.5,
      ).fromTo(
        q('[data-part="hl-right"]'),
        { x: 0, y: 0, opacity: 0 },
        { x: 120, y: -60, duration: 8 - leftEnd, keyframes: { opacity: [0, 0.7, 0.7, 0] } },
        leftEnd,
      );

      // 8–10: roof lowers 30px, crown lights.
      tl.to(q('[data-part="roof"]'), { y: 0, opacity: 1, duration: 1.4 }, 8).to(
        q('[data-part="crown-glow"]'),
        { opacity: 1, duration: 0.8 },
        9.2,
      );

      let stage = 1;
      let glowOn = false;
      const pin = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: desktop ? "+=300%" : "+=200%",
        pin: true,
        scrub: true,
        animation: tl,
        onUpdate: (self) => {
          const next = stageFor(self.progress);
          if (next !== stage) {
            stage = next;
            onStage(next);
          }
          if (self.progress >= GLOW_AT && !glowOn) {
            glowOn = true;
            glow.play();
          } else if (self.progress < GLOW_AT && glowOn) {
            glowOn = false;
            glow.reverse();
          }
        },
      });

      // ---------- Scroll cue fades out over the first 80px ----------
      gsap.to(cue, {
        opacity: 0,
        ease: "none",
        scrollTrigger: { start: 0, end: 80, scrub: true },
      });

      // ---------- Desktop only: cursor tilt + hover lift ----------
      const cleanups: (() => void)[] = [];
      if (desktop) {
        const tiltEl = root.querySelector<HTMLElement>("[data-tilt]");
        if (tiltEl) {
          gsap.set(tiltEl, { transformPerspective: 1200 });
          const target = { x: 0, y: 0 };
          const current = { x: 0, y: 0 };
          const onMove = (e: PointerEvent) => {
            const r = root.getBoundingClientRect();
            target.y = ((e.clientX - r.left) / r.width - 0.5) * 8; // ±4deg
            target.x = -((e.clientY - r.top) / r.height - 0.5) * 8;
          };
          const onLeave = () => {
            target.x = 0;
            target.y = 0;
          };
          const tick = () => {
            current.x += (target.x - current.x) * 0.08;
            current.y += (target.y - current.y) * 0.08;
            gsap.set(tiltEl, { rotationX: current.x, rotationY: current.y });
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

        q('[data-part="hover"]').forEach((el) => {
          const enter = () => gsap.to(el, { y: -6, duration: DUR.base, ease: EASE.out, overwrite: "auto" });
          const leave = () => gsap.to(el, { y: 0, duration: DUR.base, ease: EASE.out, overwrite: "auto" });
          el.addEventListener("pointerenter", enter);
          el.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            el.removeEventListener("pointerenter", enter);
            el.removeEventListener("pointerleave", leave);
          });
        });
      }

      return () => {
        cleanups.forEach((fn) => fn());
        pin.kill();
        glow.kill();
        intro.kill();
      };
    });

    return () => mm.revert();
  }, [rootRef, onStage]);
}
