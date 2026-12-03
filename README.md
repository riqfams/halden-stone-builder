# Halden Stone Builders — cinematic concept site

A concept site for a **fictional** design-and-build company, made as a portfolio demo.
Next.js 16 (App Router) + React 19.3 + TypeScript + Tailwind CSS v4, GSAP ScrollTrigger for scroll-linked motion, Lenis for smooth scrolling, React `<ViewTransition>` for the shared-element page transition.
The hero building is plain inline SVG.

## Setup

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
```

Requires Node 20+. Deploys to Vercel as-is (no environment variables). On Vercel, `metadataBase` picks up `VERCEL_PROJECT_PRODUCTION_URL`, so the Open Graph image URLs are absolute.

### Assets

```
public/images/   calder-pavilion.jpg, fenwick-lofts.jpg, ashgrove-residence.jpg, quarry-hall.jpg (6:5), story-crew.jpg (3:4)
public/video/    calder-timelapse.mp4 (10 s, 1280×720, no audio), calder-poster-start.jpg, calder-poster-end.jpg
public/building-finished.svg   static copy of the finished hero drawing (contact backdrop)
app/icon.svg, app/apple-icon.png, app/opengraph-image.png, app/twitter-image.png
```

## Folder structure

```
app/
  layout.tsx                       fonts, metadata (OG/Twitter), boot script, CSS preloader, Lenis
  page.tsx                         home: header, five sections, footer, scroll restore
  projects/calder-pavilion/page.tsx  case study
  globals.css                      tokens, hero assembly CSS, preloader, view-transition CSS
components/
  Header.tsx            same header everywhere (in-page anchors on home, routes elsewhere)
  Hero.tsx              section 1 markup
  BuildingSvg.tsx       isometric geometry, emitted as static SVG markup
  Story.tsx  Projects.tsx  Numbers.tsx  Contact.tsx  SiteFooter.tsx
  CardVideo.tsx         Calder card hover video
  CaseStudyHero.tsx     case-study video hero (posters, play once, replay)
  HomeScrollRestore.tsx restores the home scroll position on "Back to projects"
  SmoothScroll.tsx      Lenis + ScrollTrigger sync; one ScrollTrigger.refresh after fonts and load
  Icons.tsx
hooks/
  useHeroAnimation.ts  useStoryAnimation.ts  useProjectsAnimation.ts  useNumbersAnimation.ts  useContactAnimation.ts
lib/
  gsap.ts (plugins + brand eases)  motion.ts (tokens, media conditions)  lenis.ts  navigation.ts  content.ts
docs/audit/             audit report, Lighthouse results, screenshots
```

## How the motion works

**Pinned sections use CSS `position: sticky`, not ScrollTrigger pins.** Each pinned section is taller than the viewport and its stage is sticky:

| Section | Height | Scroll distance |
| --- | --- | --- |
| Hero | 400svh desktop, 300svh mobile | 300svh desktop, 200svh mobile |
| Story | 400svh desktop, 340svh mobile | 300svh desktop, 240svh mobile |
| Projects | 100svh + track width, set in JS | horizontal track |

ScrollTrigger only reads progress (`start: "top top"`, `end: "bottom bottom"`). There are no pin-spacers and no swap to `position: fixed`, so there is no layout shift and no jump when the iOS toolbar collapses.

Every hook uses `gsap.matchMedia()` with `desktop` / `mobile` / `reduce` branches, runs in `useLayoutEffect`, and calls `mm.revert()` on unmount.

| Section | Where | What |
| --- | --- | --- |
| Hero | `hooks/useHeroAnimation.ts` + `.hs-*` rules in `app/globals.css` | The building is driven by one custom property, `--p` (0–1), written once per scroll frame. Each SVG part declares its window (`--s`, `--d`) and CSS turns that into transform, opacity or stroke-dashoffset with `calc()` + `clamp()`: foundation 0–20%, columns and floors 20–55%, glass 55–80%, roof 80–100%. Load-in (grid centre-outward, headline word by word) is a CSS animation. The final glow is a class toggle with CSS transitions. Cursor tilt runs on desktop pointer devices; hover lift is CSS. |
| Story | `hooks/useStoryAnimation.ts` | The progress line and the "02" numeral are scrubbed. Each third swaps the statement with a time-based masked reveal. The initial state comes from CSS. |
| Projects | `hooks/useProjectsAnimation.ts`, `components/CardVideo.tsx` | Desktop: the track `translateX` is scrubbed and snaps per card, without inertia. Scale (1 / 0.86), dim (40%), grayscale (an opacity cross-fade to a grayscale copy) and image parallax follow distance from the centre. The Calder card plays the time-lapse on hover, on fine-pointer devices only. Mobile: stacked cards, each revealed by a cover that scales away. |
| Numbers | `hooks/useNumbersAnimation.ts` | Count-up, dividers, labels; the ticker runs only while the section is visible. |
| Contact | `hooks/useContactAnimation.ts` | Masked headline reveal and the amber full stop. Field lines and the button wipe are CSS. |
| Case study | `components/CaseStudyHero.tsx` | After the page transition (and the preloader on a first visit): end poster → start poster → video plays once (muted, inline, `preload="metadata"`) and holds its last frame. There is a Replay button. Playback pauses when the hero is off screen. If the video fails to load, the end poster shows. Reduced motion: end poster only. |
| Page transition | `<ViewTransition name="calder-hero">` in `Projects.tsx` and `CaseStudyHero.tsx`, CSS in `globals.css` | The card image morphs into the hero in 800ms with `cubic-bezier(.16,1,.3,1)`, and reverses on "Back to projects" (the home scroll position is restored first). Reduced motion: cross-fade only. No View Transitions API: the new page fades in. |
| Preloader | `app/layout.tsx` + `.preloader` CSS | Pure CSS, at most 1.2s: the logo mark draws in amber, then the page reveals. A boot script skips it on repeat visits in the same session and under reduced motion. |

Only transform, opacity and stroke-dashoffset are animated. Smooth scroll is skipped under reduced motion.

## Accessibility notes

- One `h1` per page. Landmarks: `header`, `nav`, `main`, `section`, `footer`.
- The building SVG has `role="img"` and an `aria-label`. Decorative SVG, the faint contact backdrop and the hover video are hidden from assistive tech.
- Real `<a href>`, `<button>`, `<label>` elements everywhere. Icon-only buttons have `aria-label`s, and touch targets are at least 44px.
- Focus ring: 1px amber outline at a 3px offset.
- Reduced motion: no sticky scroll-jacking, no scrub. The hero shows stage 5, numbers show their final values, the ticker is static, Story and Projects are listed, and videos show posters.
