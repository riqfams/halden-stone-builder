# Halden Stone Builders — cinematic concept site

A one-page concept site for a **fictional** design-and-build company, made as a portfolio demo.
Next.js (App Router) + TypeScript + Tailwind CSS v4, with GSAP ScrollTrigger for the scroll-linked motion and Lenis for smooth scrolling.
The hero building is plain inline SVG.

## Setup

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
```

Requires Node 20+. Deploys to Vercel as-is (no environment variables).

### Images

The site expects these files in `public/images/` (not included in this repo):

| File | Ratio | Used in |
| --- | --- | --- |
| `calder-pavilion.jpg` | 6:5 | Projects card 02 |
| `fenwick-lofts.jpg` | 6:5 | Projects card 01 |
| `ashgrove-residence.jpg` | 6:5 | Projects card 03 |
| `quarry-hall.jpg` | 6:5 | Projects card 04 |
| `story-crew.jpg` | 3:4 | Story section (desktop ≥1360px) |

Until they are added, each image slot shows the surface colour (`#1A1A17`) and the browser logs a 404.

## Folder structure

```
app/
  layout.tsx          fonts (next/font), metadata, pre-paint "js" class
  page.tsx            header, five sections, footer, smooth scroll
  globals.css         Tailwind import, design tokens (@theme), shared CSS motion
components/
  Header.tsx          fixed header, nav (second row on mobile)
  Hero.tsx            section 1 markup
  BuildingSvg.tsx     isometric building geometry, one <g> per stage/part
  Story.tsx           section 2 markup
  Projects.tsx        section 3 markup
  Numbers.tsx         section 4 markup
  Contact.tsx         section 5 markup + form logic
  SiteFooter.tsx      page footer
  SmoothScroll.tsx    Lenis + ScrollTrigger sync, ScrollTrigger.refresh on fonts/images
  Icons.tsx           inline SVG icons (all aria-hidden)
hooks/
  useHeroAnimation.ts      hero load-in, pinned assembly, glow, tilt, hover lift, cue fade
  useStoryAnimation.ts     story pin, progress line, numeral parallax, statement switching
  useProjectsAnimation.ts  horizontal pinned track + snapping (desktop), clip wipes (mobile)
  useNumbersAnimation.ts   count-up, dividers, labels, ticker
  useContactAnimation.ts   headline mask reveal + amber full stop
lib/
  gsap.ts      plugin registration + the two brand eases ("hs-out", "hs-inout")
  motion.ts    motion tokens and the shared matchMedia conditions
  lenis.ts     shared Lenis handle (used by the project prev/next buttons)
  content.ts   project data, story statements, stage names
```

## Where each section's animation lives

Each hook builds its animations inside `gsap.matchMedia()` with three branches:
`desktop` (≥768px, motion allowed), `mobile` (<768px, motion allowed) and `reduce` (prefers-reduced-motion).
`mm.revert()` on unmount cleans up every tween, ScrollTrigger and pin. Event listeners and ticker callbacks are removed in the branch cleanup.

| Section | Hook | What it does |
| --- | --- | --- |
| Hero | `hooks/useHeroAnimation.ts` | Grid draws in centre-outward on load (40ms stagger), headline words rise 24px (90ms stagger). Pins for 300% of the viewport (200% on mobile). One scrubbed timeline drives foundation (0–20%), columns/slabs per storey (20–55%), glass + highlight sweep (55–80%) and roof + crown (80–100%). At 97% a time-based glow timeline plays: glow, lit windows and callouts. Desktop adds cursor tilt (±4°, lerp 0.08) and a 6px hover lift per part. The scroll cue fades over the first 80px. |
| Story | `hooks/useStoryAnimation.ts` | Pins for 300% (240% on mobile). The amber progress line and the "02" numeral are scrubbed. Each third swaps the statement: the line rises through a mask (700ms), the sub-line fades in 200ms later, and the outgoing statement drifts up 40px and fades. |
| Projects | `hooks/useProjectsAnimation.ts` | Desktop: pins, and scroll drives `translateX` of the track, snapping to each card. Scale, opacity, grayscale and image parallax are set every frame from each card's distance to the centre. The counter updates on snap. Mobile: each image frame reveals with a bottom-to-top `clip-path` wipe. |
| Numbers | `hooks/useNumbersAnimation.ts` | At 40% in view (once): count-up over 1.6s, ease-out-quart, staggered 150ms. Dividers draw in, then labels fade in. On mobile each stat triggers on its own. The ticker drifts at 20px/s. |
| Contact | `hooks/useContactAnimation.ts` | Headline lines rise through masks (120ms stagger), then the amber full stop scales in. Field focus lines and the button wipe are CSS (`app/globals.css`). |

Smooth scroll is in `components/SmoothScroll.tsx`. It drives Lenis from `gsap.ticker`, forwards Lenis scroll events to `ScrollTrigger.update`, and is skipped completely under reduced motion.

## Accessibility notes

- One `h1` (hero). Landmarks: `header`, `nav`, `main`, `section`, `footer`.
- The building SVG has `role="img"` and a descriptive `aria-label`. The faint copy behind the contact form, and all icons, are `aria-hidden`.
- Every interactive element is a real `<a href>` or `<button>`, and the icon-only buttons have `aria-label`s. Touch targets are at least 44px.
- The focus ring is a 1px amber outline at a 3px offset.
- Reduced motion turns off pins and scrub. The hero shows stage 5, numbers show their final values, the ticker is static, the Story statements are listed, and the projects show as a grid.
