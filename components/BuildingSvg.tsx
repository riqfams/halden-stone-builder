

/*
 * Isometric line drawing of a three-storey building.
 *
 * The whole assembly is driven by ONE inherited CSS custom property, --p
 * (scroll progress 0..1, default 1 = finished). Each part declares its own
 * window with --s (start) and --d (duration) and the shared classes in
 * globals.css turn that into transform / opacity / stroke-dashoffset with
 * calc() + clamp(). No per-element JavaScript runs at load; the hero hook only
 * writes --p once per scroll frame.
 *
 * Stage windows (fraction of the pinned scroll):
 *   foundation 0–0.20, columns + floors 0.20–0.55, glass 0.55–0.80, roof 0.80–1.00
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
const r = (n: number) => +n.toFixed(4);

/** Visible faces of an axis-aligned box: X=max side, Y=max side, top. */
function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  return {
    right: pts(p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x1, y0, z1)),
    left: pts(p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)),
    top: pts(p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)),
  };
}

/** Inline custom properties for a part's animation window. */
const win = (s: number, d: number, extra: Record<string, string | number> = {}) =>
  Object.entries({ "--s": r(s), "--d": r(d), ...extra })
    .map(([k, v]) => `${k}:${v}`)
    .join(";");

const CENTER: Pt = p(3, 2, 0);

// Ground grid, sorted centre-outward so the index-based load stagger reads "from the centre".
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

const STOREYS: [number, number][] = [
  [0.6, 2.6],
  [2.8, 4.8],
  [5.0, 7.0],
];

const COLUMN_GRID = [0, 2, 4, 6]
  .flatMap((X) => [0, 2, 4].map((Y) => ({ X, Y })))
  .sort((a, b) => a.X + a.Y - (b.X + b.Y)); // back corner first

const STOREY_LEN = 0.35 / STOREYS.length;
const FRAME = STOREYS.map(([z0, z1], s) => {
  const start = 0.2 + s * STOREY_LEN;
  return {
    cols: COLUMN_GRID.map(({ X, Y }, i) => ({
      a: p(X, Y, z0), // drawn bottom -> top
      b: p(X, Y, z1),
      style: win(start + (i * STOREY_LEN * 0.3) / (COLUMN_GRID.length - 1), STOREY_LEN * 0.45),
    })),
    slab: box(-0.1, 6.1, -0.1, 4.1, z1, z1 + 0.2),
    slabStyle: win(start + STOREY_LEN * 0.75, STOREY_LEN * 0.25, { "--y": "-16px" }),
  };
});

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

const PANEL_D = 0.06;
const GLASS_STAGGER = (0.25 - PANEL_D) / (GLASS.length - 1);
const LEFT_COUNT = GLASS.filter((g) => g.facade === "left").length;
const LEFT_END = 0.55 + (LEFT_COUNT - 1) * GLASS_STAGGER + PANEL_D;

// Highlight sweep lines: a vertical edge that travels along each facade.
const HL_LEFT = { a: p(0, 4, 0.6), b: p(0, 4, 7.0) }; // travels +X: (+180, +90)
const HL_RIGHT = { a: p(6, 4, 0.6), b: p(6, 4, 7.0) }; // travels -Y: (+120, -60)

const ROOF = box(-0.5, 6.5, -0.5, 4.5, 7.2, 7.55);
const CROWN = box(1, 3.5, 0.8, 2.6, 7.55, 8.6);

/** Callout anchors as % of the SVG box (viewBox 0 40 660 520). */
export const CALLOUT_ANCHORS = {
  facade: { left: (465 / 660) * 100, top: ((230 - 40) / 520) * 100 },
  foundation: { left: (492 / 660) * 100, top: ((381 - 40) / 520) * 100 },
};


const ln = (a: Pt, b: Pt, attrs = "") => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${attrs}/>`;
const pg = (points: string, attrs = "") => `<polygon points="${points}" ${attrs}/>`;
const boxFaces = (b: ReturnType<typeof box>, topFill?: string) =>
  pg(b.right) + pg(b.left) + pg(b.top, topFill ? `fill="${topFill}"` : "");

/*
 * The drawing is emitted as a markup string and injected with
 * dangerouslySetInnerHTML: React then does not create (or hydrate) a fiber
 * for each of the ~300 SVG nodes, which noticeably cuts start-up main-thread
 * time on mobile. Nothing inside needs React: it is animated purely by CSS.
 */
export const BUILDING_SVG = `<svg viewBox="0 40 660 520" class="hs-svg" style="display:block;width:100%;height:auto;overflow:visible" role="img" aria-label="Line drawing of a three-storey building assembling on a ground grid: foundation slab, columns and floor slabs, glass facade panels, and a roof with a lit crown.">
<defs><clipPath id="hs-glass-clip">${GLASS.map((g) => pg(g.points)).join("")}</clipPath></defs>
<g data-part="glow" class="hs-lit-glow"><ellipse cx="330" cy="250" rx="210" ry="150" fill="#D9A441" opacity="0.16" style="filter:blur(60px)"/><ellipse cx="330" cy="420" rx="260" ry="60" fill="#D9A441" opacity="0.14" style="filter:blur(30px)"/></g>
<g stroke="#EDE8E0" stroke-opacity="0.13" stroke-width="1" fill="none">${GRID.map((l, i) => ln(l.a, l.b, `class="hs-grid" style="--i:${i}" pathLength="1" stroke-dasharray="1"`)).join("")}</g>
${pg(FOOTPRINT, 'class="hs-footprint" fill="none" stroke="#D9A441" stroke-width="1" stroke-dasharray="4 6"')}
<g data-part="hover" class="hs-hover"><g class="hs-move" style="${win(0, 0.2, { "--y": "24px" })}">
<g class="hs-fade" style="${win(0.11, 0.08)}" fill="#12120F" stroke="none">${boxFaces(FOUNDATION, "#161613")}</g>
<g stroke="#D9A441" stroke-width="1" fill="none" stroke-linejoin="round">${[FOUNDATION.right, FOUNDATION.left, FOUNDATION.top]
  .map((pt) => pg(pt, `class="hs-draw" style="${win(0, 0.12)}" pathLength="1" stroke-dasharray="1"`))
  .join("")}</g>
</g></g>
${FRAME.map(
  (storey) => `<g data-part="hover" class="hs-hover"><g stroke="#EDE8E0" stroke-width="1.2" fill="#0E0E0C" stroke-linejoin="round">${storey.cols
    .map((c) => ln(c.a, c.b, `class="hs-draw" style="${c.style}" pathLength="1" stroke-dasharray="1"`))
    .join("")}<g class="hs-rise" style="${storey.slabStyle}">${boxFaces(storey.slab, "#141411")}</g></g></g>`,
).join("")}
<g data-part="hover" class="hs-hover">
<g stroke="#D9A441" stroke-opacity="0.75" stroke-width="0.8" fill="#D9A441" fill-opacity="0.06">${GLASS.map((g, i) =>
  pg(g.points, `class="hs-rise" style="${win(0.55 + i * GLASS_STAGGER, PANEL_D, { "--y": "-10px" })}"`),
).join("")}</g>
<g data-part="lit" class="hs-lit-windows" fill="#D9A441" fill-opacity="0.2" stroke="none">${GLASS.filter((g) => g.lit)
  .map((g) => pg(g.points))
  .join("")}</g>
<g clip-path="url(#hs-glass-clip)" stroke="#EDE8E0" stroke-width="2">${ln(HL_LEFT.a, HL_LEFT.b, `class="hs-sweep" style="${win(0.55, LEFT_END - 0.55, { "--dx": "180px", "--dy": "90px" })}"`)}${ln(
  HL_RIGHT.a,
  HL_RIGHT.b,
  `class="hs-sweep" style="${win(LEFT_END, 0.8 - LEFT_END, { "--dx": "120px", "--dy": "-60px" })}"`,
)}</g>
</g>
<g data-part="hover" class="hs-hover"><g class="hs-rise" style="${win(0.8, 0.14, { "--y": "-30px" })}" stroke="#EDE8E0" stroke-width="1.2" fill="#0E0E0C" stroke-linejoin="round">
${boxFaces(ROOF, "#151512")}<g stroke="#D9A441">${boxFaces(CROWN, "#1A1A17")}</g>
<g class="hs-fade" style="${win(0.92, 0.08)}" fill="#D9A441" fill-opacity="0.35" stroke="none">${boxFaces(CROWN)}</g>
</g></g>
</svg>`;

/** The hero building. Static markup (see BUILDING_SVG); all motion is CSS driven by --p. */
export default function BuildingSvg() {
  return <div className="contents" dangerouslySetInnerHTML={{ __html: BUILDING_SVG }} />;
}
