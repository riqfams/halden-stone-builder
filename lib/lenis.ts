import type Lenis from "lenis";

/** Module-level handle so sections (e.g. project prev/next) can scroll via Lenis. */
let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

export function scrollToY(y: number) {
  if (instance) {
    instance.scrollTo(y, { duration: 1.1 });
  } else {
    window.scrollTo({ top: y, behavior: "auto" });
  }
}
