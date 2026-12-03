import { useId } from "react";

/*
 * Isometric line drawing of a three-storey building.
 * Pure geometry, rendered in its finished state (stage 5). The hero hook
 * (hooks/useHeroAnimation.ts) sets the initial "empty site" state and drives
 * each group; the contact section reuses it as a static, faint backdrop.
 *
 * Every animatable group carries a data-part attribute so hooks can select it.
 */

const U = 30;
const OX = 300;
const OY = 300;

type Pt = [number, number];
const p = (X: number, Y: number, Z: number): Pt => [
  +(OX + (X - Y) * U).toFixed(1),
  +(OY + ((X + Y) * U) / 2 - Z * U).toFixed(1),
];
const pts = (...ps: Pt[]) => ps.map(([x, y]) => `${x},${y}`).join(" ");

/** Visible faces of an axis-aligned box: X=max side, Y=max side, top. */
function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  return {
    right: pts(p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x1, y0, z1)),
    left: pts(p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)),
    top: pts(p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)),
  };
}

const CENTER: Pt = p(3, 2, 0);

// Ground grid, sorted centre-outward so a plain stagger reads as "from the centre".
const GRID = (() => {
  const lines: { a: Pt; b: Pt }[] = [];
  for (let Y = -3; Y <= 7; Y++) lines.push({ a: p(-3, Y, 0), b: p(9, Y, 0) });
  for (let X = -3; X <= 9; X++) lines.push({ a: p(X, -3, 0), b: p(X, 7, 0) });
  const d = (l: { a: Pt; b: Pt }) =>
    Math.hypot((l.a[0] + l.b[0]) / 2 - CENTER[0], (l.a[1] + l.b[1]) / 2 - CENTER[1]);
  return lines.sort((l1, l2) => d(l1) - d(l2));
})();

const FOOTPRINT = pts(p(0, 0, 0), p(6, 0, 0), p(6, 4, 0), p(0, 4, 0));
const FOUNDATION = box(-0.2, 6.2, -0.2, 4.2, 0, 0.6);

export const STOREYS: [number, number][] = [
  [0.6, 2.6],
  [2.8, 4.8],
  [5.0, 7.0],
];

const COLUMN_GRID = [0, 2, 4, 6]
  .flatMap((X) => [0, 2, 4].map((Y) => ({ X, Y })))
  .sort((a, b) => a.X + a.Y - (b.X + b.Y)); // back corner first

const FRAME = STOREYS.map(([z0, z1]) => ({
  cols: COLUMN_GRID.map(({ X, Y }) => ({ a: p(X, Y, z0), b: p(X, Y, z1) })), // drawn bottom -> top
  slab: box(-0.1, 6.1, -0.1, 4.1, z1, z1 + 0.2),
}));

// Glass: Y=4 facade (screen-left) and X=6 facade (screen-right), sorted left to right.
const GLASS = (() => {
  const panels: { points: string; minX: number; lit: boolean; facade: "left" | "right" }[] = [];
  STOREYS.forEach(([z0, z1], s) => {
    for (let x = 0; x < 6; x++) {
      const a = p(x + 0.08, 4, z0 + 0.1);
      panels.push({
        points: pts(a, p(x + 0.92, 4, z0 + 0.1), p(x + 0.92, 4, z1 - 0.1), p(x + 0.08, 4, z1 - 0.1)),
        minX: a[0] + s * 0.01,
        lit: (x + s) % 2 === 0,
        facade: "left",
      });
    }
    for (let y = 3; y >= 0; y--) {
      const a = p(6, y + 0.92, z0 + 0.1);
      panels.push({
        points: pts(p(6, y + 0.08, z0 + 0.1), a, p(6, y + 0.92, z1 - 0.1), p(6, y + 0.08, z1 - 0.1)),
        minX: a[0] + s * 0.01,
        lit: (y + s) % 2 === 1,
        facade: "right",
      });
    }
  });
  return panels.sort((a, b) => a.minX - b.minX);
})();

export const GLASS_COUNT = GLASS.length;
export const GLASS_LEFT_COUNT = GLASS.filter((g) => g.facade === "left").length;

// Highlight sweep lines: a vertical edge that travels along each facade.
const HL_LEFT = { a: p(0, 4, 0.6), b: p(0, 4, 7.0) }; // moves +X: (+30, +15) per unit
const HL_RIGHT = { a: p(6, 4, 0.6), b: p(6, 4, 7.0) }; // moves -Y: (+30, -15) per unit

const ROOF = box(-0.5, 6.5, -0.5, 4.5, 7.2, 7.55);
const CROWN = box(1, 3.5, 0.8, 2.6, 7.55, 8.6);

/** Callout anchors as % of the SVG box (viewBox 0 40 660 520). */
export const CALLOUT_ANCHORS = {
  facade: { left: (465 / 660) * 100, top: ((230 - 40) / 520) * 100 },
  foundation: { left: (492 / 660) * 100, top: ((381 - 40) / 520) * 100 },
};

type Props = {
  /** Faint, non-interactive copy (contact backdrop). */
  decorative?: boolean;
  className?: string;
};

export default function BuildingSvg({ decorative = false, className }: Props) {
  const uid = useId().replace(/:/g, "");
  const clipId = `glass-clip-${uid}`;
  const part = (name: string) => (decorative ? {} : { "data-part": name });

  return (
    <svg
      viewBox="0 40 660 520"
      className={className}
      style={{ display: "block", width: "100%", height: "auto", overflow: "visible" }}
      {...(decorative
        ? { "aria-hidden": true, focusable: false }
        : {
            role: "img",
            "aria-label":
              "Line drawing of a three-storey building assembling on a ground grid: foundation slab, columns and floor slabs, glass facade panels, and a roof with a lit crown.",
          })}
    >
      <defs>
        <clipPath id={clipId}>
          {GLASS.map((g, i) => (
            <polygon key={i} points={g.points} />
          ))}
        </clipPath>
      </defs>

      {/* Stage 5 glow (behind everything) */}
      <g {...part("glow")}>
        <ellipse cx="330" cy="250" rx="210" ry="150" fill="#D9A441" opacity="0.16" style={{ filter: "blur(60px)" }} />
        <ellipse cx="330" cy="420" rx="260" ry="60" fill="#D9A441" opacity="0.14" style={{ filter: "blur(30px)" }} />
      </g>

      {/* Stage 1: ground grid + footprint */}
      <g stroke="#EDE8E0" strokeOpacity="0.13" strokeWidth="1" fill="none">
        {GRID.map((l, i) => (
          <line
            key={i}
            {...part("grid-line")}
            x1={l.a[0]}
            y1={l.a[1]}
            x2={l.b[0]}
            y2={l.b[1]}
            pathLength={1}
            strokeDasharray="1"
          />
        ))}
      </g>
      <polygon
        {...part("footprint")}
        points={FOOTPRINT}
        fill="none"
        stroke="#D9A441"
        strokeWidth="1"
        strokeDasharray="4 6"
      />

      {/* Stage 2: foundation (outline + fill as separate layers) */}
      <g {...part("hover")}>
        <g {...part("foundation")}>
          <g {...part("foundation-fill")} fill="#12120F" stroke="none">
            <polygon points={FOUNDATION.right} />
            <polygon points={FOUNDATION.left} />
            <polygon points={FOUNDATION.top} fill="#161613" />
          </g>
          <g stroke="#D9A441" strokeWidth="1" fill="none" strokeLinejoin="round">
            {[FOUNDATION.right, FOUNDATION.left, FOUNDATION.top].map((pt, i) => (
              <polygon key={i} {...part("foundation-outline")} points={pt} pathLength={1} strokeDasharray="1" />
            ))}
          </g>
        </g>
      </g>

      {/* Stage 3: columns and floor slabs, one group per storey */}
      {FRAME.map((storey, s) => (
        <g key={s} data-hover="" {...part("hover")}>
          <g {...part(`storey-${s}`)} stroke="#EDE8E0" strokeWidth="1.2" fill="#0E0E0C" strokeLinejoin="round">
            {storey.cols.map((c, i) => (
              <line
                key={i}
                {...part(`col-${s}`)}
                x1={c.a[0]}
                y1={c.a[1]}
                x2={c.b[0]}
                y2={c.b[1]}
                pathLength={1}
                strokeDasharray="1"
              />
            ))}
            <g {...part(`slab-${s}`)}>
              <polygon points={storey.slab.right} />
              <polygon points={storey.slab.left} />
              <polygon points={storey.slab.top} fill="#141411" />
            </g>
          </g>
        </g>
      ))}

      {/* Stage 4: glass panels + highlight sweep */}
      <g {...part("hover")}>
        <g stroke="#D9A441" strokeOpacity="0.75" strokeWidth="0.8" fill="#D9A441" fillOpacity="0.06">
          {GLASS.map((g, i) => (
            <polygon key={i} {...part("glass")} points={g.points} />
          ))}
        </g>
        <g {...part("lit")} fill="#D9A441" fillOpacity="0.2" stroke="none">
          {GLASS.filter((g) => g.lit).map((g, i) => (
            <polygon key={i} {...part("lit-panel")} points={g.points} />
          ))}
        </g>
        {!decorative && (
          <g clipPath={`url(#${clipId})`} stroke="#EDE8E0" strokeWidth="2" opacity="1">
            <line data-part="hl-left" x1={HL_LEFT.a[0]} y1={HL_LEFT.a[1]} x2={HL_LEFT.b[0]} y2={HL_LEFT.b[1]} opacity="0" />
            <line data-part="hl-right" x1={HL_RIGHT.a[0]} y1={HL_RIGHT.a[1]} x2={HL_RIGHT.b[0]} y2={HL_RIGHT.b[1]} opacity="0" />
          </g>
        )}
      </g>

      {/* Stage 5: roof + crown */}
      <g {...part("hover")}>
        <g {...part("roof")} stroke="#EDE8E0" strokeWidth="1.2" fill="#0E0E0C" strokeLinejoin="round">
          <polygon points={ROOF.right} />
          <polygon points={ROOF.left} />
          <polygon points={ROOF.top} fill="#151512" />
          <g stroke="#D9A441">
            <polygon points={CROWN.right} />
            <polygon points={CROWN.left} />
            <polygon points={CROWN.top} fill="#1A1A17" />
          </g>
          <g {...part("crown-glow")} fill="#D9A441" fillOpacity="0.35" stroke="none">
            <polygon points={CROWN.right} />
            <polygon points={CROWN.left} />
            <polygon points={CROWN.top} />
          </g>
        </g>
      </g>
    </svg>
  );
}
