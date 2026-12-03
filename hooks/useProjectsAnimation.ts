"use client";

import { useLayoutEffect, type MutableRefObject, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EASE, MEDIA, type MediaConditions } from "@/lib/motion";
import { scrollToY } from "@/lib/lenis";

/**
 * Projects.
 * Desktop: the section gets a height of 100svh + track distance and its stage is
 * CSS-sticky; vertical scroll drives translateX of the track (scrubbed) and
 * snaps per card. Scale / opacity / grayscale / image parallax interpolate
 * continuously with distance from the centre.
 * Mobile: stacked cards, each revealed by a cover that scales away upward.
 */
export function useProjectsAnimation(
  rootRef: RefObject<HTMLElement | null>,
  onIndex: (i: number) => void,
  goToRef: MutableRefObject<((i: number) => void) | null>,
  onPinned: (pinned: boolean) => void,
) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add(MEDIA, (ctx) => {
      const { desktop, mobile } = ctx.conditions as MediaConditions;
      const q = gsap.utils.selector(root);
      const cards = q("[data-card]");
      const n = cards.length;

      if (mobile) {
        const tweens = q("[data-wipe]").map((cover) =>
          gsap.fromTo(
            cover,
            { scaleY: 1 },
            {
              scaleY: 0,
              duration: 0.6,
              ease: EASE.out,
              scrollTrigger: { trigger: cover.parentElement, start: "top 88%", once: true },
            },
          ),
        );
        return () => tweens.forEach((t) => t.scrollTrigger?.kill());
      }

      if (!desktop) return; // reduced motion: static grid, nothing to animate

      const track = q("[data-track]")[0];
      const dims = q("[data-dim]");
      const frames = q("[data-frame]");
      // "scale" is a shorthand that quickSetter cannot write; set both axes explicitly.
      const setScaleX = cards.map((c) => gsap.quickSetter(c, "scaleX"));
      const setScaleY = cards.map((c) => gsap.quickSetter(c, "scaleY"));
      const setAlpha = dims.map((c) => gsap.quickSetter(c, "opacity"));
      const setGray = q("[data-gray]").map((g) => gsap.quickSetter(g, "opacity"));
      const setPara = q("[data-parallax]").map((p) => gsap.quickSetter(p, "x", "px"));

      // Layout reads happen only here (on refresh), never inside the per-frame update.
      let step = 0;
      let startX = 0;
      let frameW = 0;
      const measure = () => {
        step = cards[1].offsetLeft - cards[0].offsetLeft;
        startX = (window.innerWidth - cards[0].offsetWidth) / 2 - cards[0].offsetLeft;
        frameW = frames[0]?.offsetWidth ?? 0;
        root.style.height = `calc(100svh + ${step * (n - 1)}px)`;
      };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      const apply = (progress: number) => {
        const centre = progress * (n - 1);
        cards.forEach((_, i) => {
          const d = i - centre;
          const ad = Math.min(Math.abs(d), 1);
          setScaleX[i](1 - 0.14 * ad);
          setScaleY[i](1 - 0.14 * ad);
          setAlpha[i](1 - 0.6 * ad);
          setGray[i]?.(ad);
          setPara[i]?.(gsap.utils.clamp(-1, 1, d) * -0.075 * frameW);
        });
      };

      const tween = gsap.fromTo(track, { x: () => startX }, { x: () => startX - step * (n - 1), ease: "none" });

      const st = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        animation: tween,
        invalidateOnRefresh: true,
        snap: {
          snapTo: 1 / (n - 1),
          inertia: false, // snap to the nearest card, never fling past it
          duration: { min: 0.2, max: 0.6 },
          delay: 0.05,
          ease: "power1.inOut",
          onComplete: (self) => onIndex(Math.round(self.progress * (n - 1))),
        },
        onUpdate: (self) => {
          apply(self.progress);
          // Keep the counter right when the track rests exactly on a card (e.g. scroll restored on "Back").
          const c = self.progress * (n - 1);
          if (Math.abs(c - Math.round(c)) < 0.01) onIndex(Math.round(c));
        },
        onRefresh: (self) => {
          apply(self.progress);
          onIndex(Math.round(self.progress * (n - 1)));
        },
      });

      apply(st.progress);
      onIndex(Math.round(st.progress * (n - 1)));
      onPinned(true);
      goToRef.current = (i: number) => {
        scrollToY(st.start + ((st.end - st.start) * i) / (n - 1));
        onIndex(i);
      };

      return () => {
        goToRef.current = null;
        onPinned(false);
        ScrollTrigger.removeEventListener("refreshInit", measure);
        st.kill();
        tween.kill();
        root.style.height = "";
        // quickSetter values are not tracked by the context; clear them explicitly.
        gsap.set([...cards, ...dims, ...q("[data-gray]"), ...q("[data-parallax]"), track], { clearProps: "transform,opacity" });
      };
    });

    return () => mm.revert();
  }, [rootRef, onIndex, goToRef, onPinned]);
}
