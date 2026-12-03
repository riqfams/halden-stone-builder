"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "@/lib/gsap";
import { DUR, EASE, MEDIA, type MediaConditions } from "@/lib/motion";

/** Contact: headline reveals line by line through a mask; the amber full stop scales in last. */
export function useContactAnimation(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add(MEDIA, (ctx) => {
      const { reduce } = ctx.conditions as MediaConditions;
      const q = gsap.utils.selector(root);
      const lines = q("[data-contact-line]");
      const stop = q("[data-contact-stop]");

      if (reduce) {
        gsap.set([...lines, ...stop], { autoAlpha: 1 });
        return;
      }

      gsap.set(lines, { autoAlpha: 1, yPercent: 105 });
      gsap.set(stop, { autoAlpha: 1, scale: 0, transformOrigin: "50% 80%" });

      gsap
        .timeline({ scrollTrigger: { trigger: q("[data-contact-headline]")[0], start: "top 75%", once: true } })
        .to(lines, { yPercent: 0, duration: DUR.slow, ease: EASE.out, stagger: 0.12 })
        .to(stop, { scale: 1, duration: DUR.base, ease: EASE.out }, "-=0.2");
    });

    return () => mm.revert();
  }, [rootRef]);
}
