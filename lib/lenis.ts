import type Lenis from "lenis";

/** Module-level handle so sections (e.g. project prev/next) can scroll via Lenis. */
let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

export function getLenis() {
  return instance;
}

export function scrollToY(y: number, immediate = false) {
  if (instance) {
    instance.scrollTo(y, immediate ? { immediate: true, force: true } : { duration: 1.1 });
  } else {
    window.scrollTo({ top: y, behavior: "instant" });
  }
}
