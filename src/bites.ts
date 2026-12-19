import type { FoodSpec } from "./food";

type Point = [number, number];
interface Segment {
  start: Point;
  c1: Point;
  c2: Point;
  end: Point;
}

const tau = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
function random(seed: number) {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

interface CrumbColors { edge: string; mid: string; light: string; hole: string }
const crumbs: Record<FoodSpec["food"], CrumbColors> = {
  cake: { edge: "#bd7137", mid: "#f5c774", light: "#ffe5a5", hole: "#bb8746" },
  bread: { edge: "#a95d26", mid: "#eed098", light: "#fff1bf", hole: "#ab8348" },
  cookies: { edge: "#a86232", mid: "#e6a958", light: "#f8d28b", hole: "#91542e" },
  cupcakes: { edge: "#bd753b", mid: "#f2c477", light: "#ffe6ad", hole: "#b9803e" },
  muffins: { edge: "#a65a29", mid: "#e9af63", light: "#f9d48d", hole: "#a66a33" },
};

function crumbColors(spec?: FoodSpec): CrumbColors {
  const c = crumbs[spec?.food ?? "cake"];
  if (spec?.stage === "burnt")
    return { edge: "#432627", mid: "#865339", light: "#ad7950", hole: "#43282a" };
  if (spec?.stage === "raw" || spec?.stage === "underbaked")
    return { edge: "#d6a36b", mid: "#f3d39c", light: "#fff0c4", hole: "#d1a778" };
  if (spec?.discovery === "moonlight") return { edge: "#69518f", mid: "#b69bdd", light: "#e1c8f4", hole: "#74569b" };
  if (spec?.discovery === "galaxy") return { edge: "#785299", mid: "#d7a1e5", light: "#f5cdf1", hole: "#915daa" };
  return c;
}

// The scallops grow inwards as each bite is taken. The same path removes
// both the bake and its decorations.
function biteEdge(fraction: number): Segment[] {
  const r = random(157);
  const center = 535 - 460 * fraction;
  const out: Segment[] = [];
  let y = -30, x = center + 4;
  while (y < 430) {
    const height = 36 + r() * 26;
    const endX = center + (r() - .5) * 13;
    const dip = 15 + r() * 12;
    out.push({
      start: [x, y],
      c1: [x - dip, y + height * .20],
      c2: [endX - dip, y + height * .80],
      end: [endX, y + height],
    });
    y += height; x = endX;
  }
  return out;
}
function edgePath(segments: Segment[], offset = 0): Path2D {
  const p = new Path2D();
  p.moveTo(segments[0].start[0] + offset, segments[0].start[1]);
  for (const s of segments)
    p.bezierCurveTo(s.c1[0] + offset, s.c1[1], s.c2[0] + offset, s.c2[1], s.end[0] + offset, s.end[1]);
  return p;
}
function pointOn(s: Segment, t: number): Point {
  const u = 1 - t;
  return [
    u ** 3 * s.start[0] + 3 * u * u * t * s.c1[0] + 3 * u * t * t * s.c2[0] + t ** 3 * s.end[0],
    u ** 3 * s.start[1] + 3 * u * u * t * s.c1[1] + 3 * u * t * t * s.c2[1] + t ** 3 * s.end[1],
  ];
}
function stroke(ctx: CanvasRenderingContext2D, path: Path2D, color: string | CanvasGradient, width: number) {
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke(path);
}
function exposedCrumb(ctx: CanvasRenderingContext2D, segments: Segment[], spec?: FoodSpec) {
  const c = crumbColors(spec);
  const edge = edgePath(segments, -3);
  const strip = edgePath(segments, -18);
  const last = segments[segments.length - 1].end;
  strip.lineTo(last[0] + 2, last[1]);
  for (const s of [...segments].reverse())
    strip.bezierCurveTo(s.c2[0] + 2, s.c2[1], s.c1[0] + 2, s.c1[1], s.start[0] + 2, s.start[1]);
  strip.closePath();
  // Paint only where the original serving still has pixels.
  ctx.save(); ctx.globalCompositeOperation = "source-atop";
  ctx.clip(strip);
  const g = ctx.createLinearGradient(0, 70, 0, 366);
  g.addColorStop(0, c.edge); g.addColorStop(.18, c.light);
  g.addColorStop(.72, c.mid); g.addColorStop(1, c.edge);
  stroke(ctx, edge, c.edge, 21);
  stroke(ctx, edge, g, 15);
  if (spec?.food === "cake" || spec?.food === "cupcakes") {
    // A little filling remains visible between the sponge layers.
    for (const y of [281, 322]) {
      const line = new Path2D();
      line.moveTo(0, y - 10);
      line.bezierCurveTo(180, y + 3, 385, y + 4, 600, y - 13);
      stroke(ctx, line, "#fff0bd", 4);
    }
  }
  const r = random(478);
  for (const s of segments) for (let i = 0; i < 8; i++) {
    const [x, y] = pointOn(s, (i + .35) / 8);
    const xx = x - 3 + (r() - .5) * 8, yy = y + (r() - .5) * 3;
    const a = .6 + r() * 1.7, b = a * (.45 + r() * .32);
    ctx.beginPath(); ctx.ellipse(xx, yy + b * .5, a, b, -.2, 0, tau);
    ctx.fillStyle = c.light; ctx.fill();
    ctx.beginPath(); ctx.ellipse(xx, yy, a * .76, b * .71, -.2, 0, tau);
    ctx.fillStyle = c.hole; ctx.fill();
  }
  ctx.restore();
}
function looseCrumb(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, turn: number, c: CrumbColors) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  ctx.beginPath(); ctx.ellipse(1, size * .45, size * 1.12, size * .38, 0, 0, tau);
  ctx.fillStyle = "rgba(119,65,38,.26)"; ctx.fill();
  const p = new Path2D();
  p.moveTo(-size, -.08 * size);
  p.quadraticCurveTo(-size * .81, -size * .66, -size * .30, -size * .60);
  p.lineTo(size * .13, -size * .75);
  p.quadraticCurveTo(size * .73, -size * .54, size * .89, -size * .09);
  p.quadraticCurveTo(size * 1.03, size * .44, size * .48, size * .54);
  p.lineTo(-size * .39, size * .53);
  p.quadraticCurveTo(-size * .94, size * .37, -size, -.08 * size); p.closePath();
  const g = ctx.createLinearGradient(0, -size, 0, size);
  g.addColorStop(0, c.light); g.addColorStop(.5, c.mid); g.addColorStop(1, c.edge);
  ctx.fillStyle = g; ctx.fill(p); ctx.strokeStyle = c.edge; ctx.lineWidth = Math.max(.7, size * .14); ctx.stroke(p);
  ctx.beginPath(); ctx.ellipse(-size * .25, -size * .23, size * .24, size * .12, -.2, 0, tau);
  ctx.fillStyle = c.light; ctx.fill(); ctx.restore();
}

/** Show bites in a serving on the fixed 600 × 400 drawing surface. */
export function plate(
  ctx: CanvasRenderingContext2D,
  original: HTMLCanvasElement,
  fraction: number,
  dog: boolean,
  spec?: FoodSpec,
): void {
  const f = Number.isFinite(fraction) ? clamp(fraction, 0, 1) : 0;
  ctx.clearRect(0, 0, 600, 400);
  if (f < 1) {
    ctx.drawImage(original, 0, 0);
    if (!f) return;
    const segments = biteEdge(f);
    const mask = edgePath(segments);
    const last = segments[segments.length - 1].end;
    mask.lineTo(625, last[1]); mask.lineTo(625, -30); mask.closePath();
    ctx.save(); ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000"; ctx.fill(mask); ctx.restore();
    exposedCrumb(ctx, segments, spec);
  } else if (!f) return;
  const c = crumbColors(spec);
  if (dog) {
    looseCrumb(ctx, 300, 292, 12, -.15, c);
    return;
  }
  const count = Math.round(2 + f * 4);
  for (let i = 0; i < count; i++) {
    const x = 465 - 165 * f + Math.sin(i * 8.1) * (36 + 77 * f);
    const y = 272 + Math.cos(i * 2.31) * 36;
    looseCrumb(ctx, x, y, 4 + (i % 3) * 1.1, i * .67, c);
  }
}
