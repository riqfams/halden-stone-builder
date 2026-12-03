# Audit and improvements

Tested against the production build (`npm run build` + `npm run start`) with Playwright (Chrome) at 1440×900 and 390×844 (DPR 2, touch), scrolling every section in 120 px steps. Lighthouse 13 (mobile = default simulated throttling, desktop = desktop preset).

## Step 1: confirmed defects (observed, then fixed)

| # | Defect | Where | Evidence | Fix |
| --- | --- | --- | --- | --- |
| 1 | Huge layout shift while scrolling: CLS 3.97 (desktop) / 2.01 (mobile) | Story, Projects pins | `layout-shift` entries of ~1.0 each, sourced to the pinned sections as ScrollTrigger swapped them to `position: fixed` | Replaced ScrollTrigger pinning with CSS `position: sticky` stages inside tall sections. CLS while scrolling now 0.0008 desktop / 0.0089 mobile |
| 2 | Projects neighbours never shrank to 0.86 (always 1.0) | `useProjectsAnimation` | computed transform of every card = `scale(1)`; `gsap.quickSetter(el, "scale")` writes nothing for the shorthand | Separate `scaleX` / `scaleY` setters. Verified: centre 1.00, neighbours 0.86 / 40% |
| 3 | Forced reflow on every scroll frame in Projects | `apply()` read `offsetWidth` per frame | Lighthouse forced-reflow insight | Measurements moved to `refreshInit`; per-frame code only writes |
| 4 | Four dead "View project" links (`href="#"`) | Projects cards | link scan | Calder Pavilion links to `/projects/calder-pavilion`; the three projects without a page no longer render a link |
| 5 | Focusable but invisible "Scroll to build" link after it faded | Hero cue | Tab reached it with `opacity: 0` | Fades with `autoAlpha`, so it leaves the tab order when hidden |
| 6 | Dimmed project card text failed contrast (1.81:1) | Off-centre cards | Lighthouse `color-contrast` (desktop a11y 97) | 40% dim and grayscale now apply to the image card only; name and place stay full contrast |
| 7 | Amber card index ("02") unreadable over bright skies | Project images | visual check at 390 | Small dark backing behind the index |
| 8 | No favicon (404 on `/favicon.ico`), no Open Graph / Twitter metadata | `<head>` | console 404, meta scan | `app/icon.svg`, `apple-icon.png`, `opengraph-image.png`, `twitter-image.png`, OG/Twitter metadata |
| 9 | Mobile Lighthouse Performance 73 (TBT 1,650 ms) | start-up main thread | trace: ~1 s (4× CPU) spent creating GSAP tweens on ~300 SVG nodes, a GSAP ticker running forever off-screen, React hydrating the SVG | Hero assembly re-built as CSS driven by one custom property (see README); load-in is CSS; hero SVG injected as static markup; ticker runs only while visible; footer uses `content-visibility` |
| 10 | Animations of `color`/`border-color` (`transition-colors`) | nav, buttons, labels | class scan | Removed: only transform, opacity and stroke-dashoffset are animated |
| 11 | Mobile card reveal animated `clip-path` | Projects (mobile) | code | Replaced with a cover that scales away (transform only) |
| 12 | Count-up shifted the layout on mobile (0.046 ×2 + 0.16) | Numbers | `layout-shift` sources: stat numbers, ticker | Numbers and ticker have fixed heights; number width is locked before counting |

Checked and **not** a defect: horizontal overflow (0 px at both widths); console errors (none, other than the favicon 404 above); the hero's 5-stage mapping (0–20–55–80–100% scroll); Story's three statements switching at each third; Numbers count-up; Contact form states (invalid email → inline error + focus, valid → "Received", no network request); images are served as optimised WebP/AVIF via `next/image` at a sensible size (e.g. 828w at 390 px DPR 2); every image has alt text (the grayscale duplicates are `alt=""` + `aria-hidden`).

Not verifiable here: real iOS Safari (no Apple device or WebKit available on this Windows machine). The sticky approach was chosen partly because it avoids the fixed-position swap that jumps when the iOS toolbar collapses, but it has not been run on iOS.

## Lighthouse

| | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Before, mobile (1 run) | 73 | 100 | 96 | 100 | 1.0 s | 0 | 1,650 ms |
| Before, desktop (1 run) | 100 | 97 | 96 | 100 | 0.8 s | 0 | 60 ms |
| After, mobile (5 runs: 81, 90, 86, 94, 92) | **90 median** | 100 | 100 | 100 | 0.8 s | 0 | 390 ms median |
| After, desktop (5 runs) | 100 | 100 | 100 | 100 | 0.2–0.3 s | 0 | 0–10 ms |
| Case study, mobile (2 runs) | 96, 99 | 100 | 100 | 100 | 0.8 s | 0.023 | 90–190 ms |

Mobile performance varies a lot between runs on this machine (the same build scored 69–94 across earlier runs). Lighthouse's lab CLS only covers page load, so the scroll CLS figures in the table above come from the Playwright run.

## Screenshots

`docs/audit/screenshots/`: hero stages 1–5, card hover at 1440, card at 390 (touch: no hover state, photo only), the mid-transition morph, the case study at 1440 (playing, last frame, reduced motion, video failed) and at 390.
