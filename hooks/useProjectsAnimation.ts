"use client";

import { useEffect, type MutableRefObject, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EASE, MEDIA, type MediaConditions } from "@/lib/motion";
import { scrollToY } from "@/lib/lenis";

/**
 * Projects.
 * Desktop: pinned horizontal track scrubbed by vertical scroll, snapping per
 * card; scale / opacity / grayscale / image parallax interpolate continuously
 * with distance from the centre.
 * Mobile: stacked cards, each revealed by a bottom-to-top clip wipe.
 */
export function useProjectsAnimation(
  rootRef: RefObject<HTMLElement | null>,
  onIndex: (i: number) => void,
  goToRef: MutableRefObject<((i: number) => void) | null>,
  onPinned: (pinned: boolean) => void,
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add(MEDIA, (ctx) => {
      const { desktop, mobile } = ctx.conditions as MediaConditions;
      const q = gsap.utils.selector(root);
      const cards = q("[data-card]");
      const n = cards.length;

      if (mobile) {
        const tweens = q("[data-frame]").map((frame) =>
          gsap.fromTo(
            frame,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.6,
              ease: EASE.out,
              scrollTrigger: { trigger: frame, start: "top 88%", once: true },
            },
          ),
        );
        return () => tweens.forEach((t) => t.scrollTrigger?.kill());
      }

      if (!desktop) return; // reduced motion: static grid, nothing to animate

      const track = q("[data-track]")[0];
      const frames = q("[data-frame]");
      const setScale = cards.map((c) => gsap.quickSetter(c, "scale"));
      const setAlpha = cards.map((c) => gsap.quickSetter(c, "opacity"));
      const setGray = q("[data-gray]").map((g) => gsap.quickSetter(g, "opacity"));
      const setPara = q("[data-parallax]").map((p) => gsap.quickSetter(p, "x", "px"));

      const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
      const startX = () => (window.innerWidth - cards[0].offsetWidth) / 2 - cards[0].offsetLeft;
      const distance = () => step() * (n - 1);

      const apply = (progress: number) => {
        const centre = progress * (n - 1);
        const fw = frames[0]?.offsetWidth ?? 0;
        cards.forEach((_, i) => {
          const d = i - centre;
          const ad = Math.min(Math.abs(d), 1);
          setScale[i](1 - 0.14 * ad);
          setAlpha[i](1 - 0.6 * ad);
          setGray[i]?.(ad);
          setPara[i]?.(gsap.utils.clamp(-1, 1, d) * -0.075 * fw);
        });
      };

      const tween = gsap.fromTo(track, { x: startX }, { x: () => startX() - distance(), ease: "none" });

      const st = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        scrub: true,
        animation: tween,
        invalidateOnRefresh: true,
        snap: {
          snapTo: 1 / (n - 1),
          duration: { min: 0.2, max: 0.6 },
          delay: 0.05,
          ease: "power1.inOut",
          onComplete: (self) => onIndex(Math.round(self.progress * (n - 1))),
        },
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      });

      apply(0);
      onIndex(0);
      onPinned(true);
      goToRef.current = (i: number) => {
        const target = st.start + ((st.end - st.start) * i) / (n - 1);
        scrollToY(target);
        onIndex(i);
      };

      return () => {
        goToRef.current = null;
        onPinned(false);
        st.kill();
        tween.kill();
        // quickSetter values are not tracked by the context; clear them explicitly.
        gsap.set([...cards, ...q("[data-gray]"), ...q("[data-parallax]"), track], { clearProps: "transform,opacity" });
      };
    });

    return () => mm.revert();
  }, [rootRef, onIndex, goToRef, onPinned]);
}
