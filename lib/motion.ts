/** Motion tokens (seconds, for GSAP). Mirrors the CSS custom properties. */
export const DUR = {
  fast: 0.2,
  base: 0.4,
  slow: 0.7,
  cinematic: 1.2,
} as const;

export const EASE = {
  out: "hs-out", // cubic-bezier(.16,1,.3,1)
  inOut: "hs-inout", // cubic-bezier(.65,0,.35,1)
  quartOut: "power3.out", // GSAP power3 = quartic
} as const;

/**
 * Shared media conditions for gsap.matchMedia().
 * Mobile rules apply under 768px; reduced motion overrides both.
 */
export const MEDIA = {
  desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

export type MediaConditions = { desktop: boolean; mobile: boolean; reduce: boolean };

