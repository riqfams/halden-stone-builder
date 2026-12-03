"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EASE, MEDIA, type MediaConditions } from "@/lib/motion";

function format(v: number, decimals: number, suffix: string) {
  return `${v.toFixed(decimals)}${suffix}`;
}

/**
 * Numbers: count-up (once, at 40% in view), dividers drawing in, labels
 * fading in after each number lands, and the material ticker drifting left.
 */
export function useNumbersAnimation(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add(MEDIA, (ctx) => {
      const { desktop, reduce } = ctx.conditions as MediaConditions;
      if (reduce) return; // final values are already in the markup; ticker stays static

      const q = gsap.utils.selector(root);
      const stats = q("[data-stat]");

      const countTween = (el: Element) => {
        const to = Number(el.getAttribute("data-to"));
        const decimals = Number(el.getAttribute("data-decimals") ?? 0);
        const suffix = el.getAttribute("data-suffix") ?? "";
        const obj = { v: 0 };
        el.textContent = format(0, decimals, suffix);
        return gsap.to(obj, {
          v: to,
          duration: 1.6,
          ease: EASE.quartOut,
          onUpdate: () => {
            el.textContent = format(obj.v, decimals, suffix);
          },
        });
      };

      // Initial hidden state
      gsap.set(q("[data-divider], [data-divider-top]"), { scaleX: 0 });
      gsap.set(q("[data-vdivider]"), { scaleY: 0 });
      gsap.set(q("[data-stat-label]"), { opacity: 0, y: 8 });
      q("[data-count]").forEach((el) => {
        // Lock the width of the final value first, so counting from 0 never shifts the layout.
        // (the span is inline-block from the server markup, so only min-width changes here)
        const h = el as HTMLElement;
        h.style.minWidth = `${h.getBoundingClientRect().width}px`;
        el.textContent = format(0, Number(el.getAttribute("data-decimals") ?? 0), el.getAttribute("data-suffix") ?? "");
      });

      if (desktop) {
        const tl = gsap.timeline({
          paused: true,
          scrollTrigger: { trigger: root, start: "top 60%", once: true },
        });
        tl.to(q("[data-divider], [data-divider-top]"), { scaleX: 1, duration: 0.9, ease: EASE.out }, 0).to(
          q("[data-vdivider]"),
          { scaleY: 1, duration: 0.9, ease: EASE.out },
          0.1,
        );
        stats.forEach((stat, i) => {
          const at = i * 0.15;
          const counter = stat.querySelector("[data-count]");
          if (counter) tl.add(countTween(counter), at);
          tl.to(stat.querySelectorAll("[data-stat-label]"), { opacity: 1, y: 0, duration: 0.4, ease: EASE.out, stagger: 0.08 }, at + 1.3);
        });
      } else {
        stats.forEach((stat) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: stat, start: "top 80%", once: true },
          });
          tl.to(stat.querySelectorAll("[data-divider]"), { scaleX: 1, duration: 0.9, ease: EASE.out }, 0);
          const counter = stat.querySelector("[data-count]");
          if (counter) tl.add(countTween(counter), 0);
          tl.to(stat.querySelectorAll("[data-stat-label]"), { opacity: 1, y: 0, duration: 0.4, ease: EASE.out, stagger: 0.08 }, 1.3);
        });
        // Top border of the list draws with the first stat
        gsap.to(q("[data-divider-top]"), {
          scaleX: 1,
          duration: 0.9,
          ease: EASE.out,
          scrollTrigger: { trigger: stats[0], start: "top 80%", once: true },
        });
      }

      // Ticker: 20px/s, seamless loop over two identical halves.
      const ticker = q("[data-ticker]")[0];
      let tickerTween: gsap.core.Tween | null = null;
      if (ticker) {
        const half = ticker.scrollWidth / 2;
        tickerTween = gsap.to(ticker, { x: -half, duration: half / 20, ease: "none", repeat: -1, paused: true });
        // Only run while the section is on screen (no per-frame work otherwise).
        ScrollTrigger.create({
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? tickerTween?.play() : tickerTween?.pause()),
        });
      }

      return () => {
        tickerTween?.kill();
        q("[data-count]").forEach((el) => {
          (el as HTMLElement).style.minWidth = "";
        });
        q("[data-count]").forEach((el) => {
          el.textContent = format(
            Number(el.getAttribute("data-to")),
            Number(el.getAttribute("data-decimals") ?? 0),
            el.getAttribute("data-suffix") ?? "",
          );
        });
      };
    });

    return () => mm.revert();
  }, [rootRef]);
}
