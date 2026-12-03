"use client";

import { useLayoutEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { scrollToY } from "@/lib/lenis";
import { takeHomeScroll } from "@/lib/navigation";

/** Scroll position at which the Calder card (index 1) sits centred / in view. */
function calderY(): number | null {
  const section = document.getElementById("projects");
  if (!section) return null;
  const st = ScrollTrigger.getAll().find((t) => t.trigger === section);
  if (st) return st.start + (st.end - st.start) / 3; // desktop horizontal track: 4 cards, snap points at thirds
  const frame = section.querySelectorAll("[data-card]")[1] as HTMLElement | undefined;
  return frame ? frame.getBoundingClientRect().top + window.scrollY - 140 : section.offsetTop;
}

/**
 * Rendered last on the home page, so its layout effect runs after every
 * section hook has created its ScrollTriggers. Coming back from the case
 * study it restores the saved scroll position (or centres the Calder card
 * for a direct "/#projects" link) and applies all scrubbed states before the
 * browser captures the new view-transition snapshot, so the morph reverses
 * onto the card.
 */
export default function HomeScrollRestore() {
  useLayoutEffect(() => {
    const saved = takeHomeScroll();
    const wantsProjects = window.location.hash === "#projects";
    if (saved === null && !wantsProjects) return;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    ScrollTrigger.refresh();
    const y = saved ?? calderY();
    if (y === null) return;
    scrollToY(y, true);
    window.scrollTo(0, y);
    ScrollTrigger.update();
  }, []);
  return null;
}
