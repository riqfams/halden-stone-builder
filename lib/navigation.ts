"use client";

/**
 * Home <-> case study continuity.
 * Before leaving home for the case study we store the scroll position, so
 * "Back to projects" can land on the same spot with the Calder card centred,
 * which lets the shared-element morph reverse onto it.
 */
const KEY = "hs-home-scroll";

export function saveHomeScroll() {
  try {
    sessionStorage.setItem(KEY, String(Math.round(window.scrollY)));
  } catch {}
}

export function takeHomeScroll(): number | null {
  try {
    const v = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
}

/** Resolves when the current view transition (if any) has finished. */
export function afterViewTransition(maxWait = 1000): Promise<void> {
  const doc = document as Document & { activeViewTransition?: { finished: Promise<void> } | null };
  const vt = doc.activeViewTransition;
  if (!vt) return Promise.resolve();
  return Promise.race([vt.finished.catch(() => undefined), new Promise<void>((r) => setTimeout(r, maxWait))]);
}

/** Resolves when the CSS preloader (if it is showing) has finished. */
export function afterIntro(): Promise<void> {
  if (!document.documentElement.classList.contains("intro")) return Promise.resolve();
  return new Promise((r) => setTimeout(r, 1200));
}
