"use client";

import { useEffect, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { DUR, EASE, MEDIA, type MediaConditions } from "@/lib/motion";

/**
 * Story: pinned (300vh desktop / 240vh mobile). The progress line and the
 * background numeral are scrubbed; each third of the pin switches the active
 * statement with a time-based masked reveal.
 */
export function useStoryAnimation(rootRef: RefObject<HTMLElement | null>, onIndex: (i: number) => void) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add(MEDIA, (ctx) => {
      const { desktop, reduce } = ctx.conditions as MediaConditions;
      if (reduce) {
        onIndex(0);
        return;
      }

      const q = gsap.utils.selector(root);
      const items = q("[data-statement]");
      const lines = items.map((el) => el.querySelector("[data-line]"));
      const subs = items.map((el) => el.querySelector("[data-sub]"));

      // Only the first statement is visible at the start.
      gsap.set(items, { autoAlpha: 0, y: 0 });
      gsap.set(items[0], { autoAlpha: 1 });
      gsap.set(lines, { yPercent: 100 });
      gsap.set(lines[0], { yPercent: 0 });
      gsap.set(subs, { opacity: 0 });
      gsap.set(subs[0], { opacity: 1 });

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
        gsap.fromTo(lines[to], { yPercent: 100 }, { yPercent: 0, duration: DUR.slow, ease: EASE.out, overwrite: "auto" });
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
        end: desktop ? "+=300%" : "+=240%",
        pin: true,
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
