"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

let registered = false;

/** Register plugins and the two brand eases exactly once (client only). */
export function setupGsap() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, CustomEase);
  CustomEase.create("hs-out", "0.16,1,0.3,1");
  CustomEase.create("hs-inout", "0.65,0,0.35,1");
  registered = true;
}

setupGsap();

export { gsap, ScrollTrigger };
