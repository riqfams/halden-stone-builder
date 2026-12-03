"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { DUR, EASE, MEDIA, type MediaConditions } from "@/lib/motion";

/**
 * Story: pinned (300vh desktop / 240vh mobile). The progress line and the
 * background numeral are scrubbed; each third of the pin switches the active
 * statement with a time-based masked reveal.
 */
export function useStoryAnimation(rootRef: RefObject<HTMLElement | null>, onIndex: (i: number) => void) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add(MEDIA, (ctx) => {
      const { reduce } = ctx.conditions as MediaConditions;
      if (reduce) {
        onIndex(0);
        return;
      }

      const q = gsap.utils.selector(root);
      const items = q("[data-statement]");
      const lines = items.map((el) => el.querySelector("[data-line]"));
      const subs = items.map((el) => el.querySelector("[data-sub]"));

      // Initial state (only the first statement visible) comes from CSS (globals.css, "Story"),
      // so nothing is written to the DOM here.

      let active = 0;
      onIndex(0);

      const show = (from: number, to: number) => {
        // Outgoing: drift up 40px and fade to 15%, then clear.
        gsap
          .timeline()
          .to(items[from], { y: -40, opacity: 0.15, duration: DUR.base, ease: EASE.out, overwrite: "auto" })
          .to(items[from], { autoAlpha: 0, duration: DUR.fast });
        // Incoming: line rises through its mask, sub-line 200ms later.
        gsap.set(items[to], { autoAlpha: 1, y: 0, overwrite: "auto" });
        // y: 0 matters: GSAP parses the CSS start state (translateY(100%)) into a pixel `y`,
        // which would otherwise stay on top of yPercent and leave the word stuck under its mask.
        gsap.fromTo(
          lines[to],
          { yPercent: 100, y: 0 },
          { yPercent: 0, y: 0, duration: DUR.slow, ease: EASE.out, overwrite: "auto" },
        );
        gsap.fromTo(subs[to], { opacity: 0 }, { opacity: 1, duration: DUR.base, delay: 0.2, ease: EASE.out, overwrite: "auto" });
      };

      const tl = gsap
        .timeline({ defaults: { ease: "none" } })
        .fromTo(q("[data-progress-fill]"), { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0)
        .fromTo(
          q("[data-numeral]"),
          { y: () => window.innerHeight * 0.12 },
          { y: () => -window.innerHeight * 0.12, duration: 1 },
          0,
        );

      const st = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom", // section height = 100svh + 300svh (desktop) / 240svh (mobile); stage is CSS-sticky
        scrub: true,
        animation: tl,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const next = Math.min(items.length - 1, Math.floor(self.progress * items.length));
          if (next !== active) {
            show(active, next);
            active = next;
            onIndex(next);
          }
        },
      });

      return () => st.kill();
    });

    return () => mm.revert();
  }, [rootRef, onIndex]);
}
