import { illustration, paintSprite, paintExpression, type Illustration } from './bake-art';
import type { BakeSpec } from './appearance';

/** Canvas food illustrations. All coordinates are in a 600 by 400 drawing space. */
export interface FoodSpec extends BakeSpec {
  /** Seconds elapsed and position on the oven timer, respectively. */
  time?: number;
  progress?: number;
  /** Transient oven effects, never applied to a saved plate. */
  spread?: number;
  holdGlitter?: boolean;
}

type Shape = 'oval' | 'heart' | 'rect' | 'loaf' | 'dome' | 'puddle' | 'cloud' | 'crescent' | 'balloon' | 'bundt';
interface Piece {
  shape: Shape;
  x: number;
  y: number;
  rx: number;
  ry: number;
  depth: number;
  seed: number;
}

const tau = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const disasterKey = (s: FoodSpec) => (s.disaster || '').toLowerCase().replace(/[^a-z]/g, '');
const isDisaster = (s: FoodSpec, name: string) => disasterKey(s) === name;
type DiscoveryId = NonNullable<BakeSpec['discovery']>;
const secretFood: Record<DiscoveryId, FoodSpec['food']> = {
  volcano: 'cake', cloud: 'bread', moonlight: 'cookies', galaxy: 'cupcakes', treasure: 'muffins',
};
const secret = (s: FoodSpec, id: DiscoveryId) => !s.disaster && s.discovery === id && s.food === secretFood[id];

function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Smooth closed contours are used for melted batter and irregular baked edges.
function closedCurve(points: [number, number][]): Path2D {
  const p = new Path2D();
  const n = points.length;
  p.moveTo(...points[0]);
  for (let i = 0; i < n; i++) {
    const a = points[(i + n - 1) % n], b = points[i];
    const c = points[(i + 1) % n], d = points[(i + 2) % n];
    p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6,
      c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, ...c);
  }
  p.closePath();
  return p;
}

function surface(q: Piece, dy = 0, hole = false): Path2D {
  const p = new Path2D();
  const x = q.x, y = q.y + dy, a = q.rx, b = q.ry;
  const m = (u: number, v: number) => p.moveTo(x + u * a, y + v * b);
  const c = (u: number, v: number, w: number, z: number, t: number, k: number) =>
    p.bezierCurveTo(x + u * a, y + v * b, x + w * a, y + z * b, x + t * a, y + k * b);
  switch (q.shape) {
    case 'heart':
      m(0, -.57);
      c(-.42, -1.34, -1.04, -.91, -1, -.24);
      c(-.98, .25, -.48, .66, 0, 1);
      c(.48, .66, .98, .25, 1, -.24);
      c(1.04, -.91, .42, -1.34, 0, -.57);
      p.closePath();
      break;
    case 'rect':
      m(-.78, -1);
      c(-1, -1, -1.03, -.78, -.98, -.47);
      c(-.96, -.12, -1, .52, -.94, .75);
      c(-.91, .97, -.75, 1, -.59, 1);
      c(-.13, 1.01, .51, 1.01, .74, .96);
      c(.95, .91, .99, .69, .98, .47);
      c(.98, .05, 1, -.57, .94, -.78);
      c(.90, -.96, .78, -1, .57, -1);
      c(.08, -1.01, -.53, -1.02, -.78, -1);
      p.closePath();
      break;
    case 'loaf':
      m(-1, .35);
      c(-1.03, -.12, -.80, -.76, -.39, -.96);
      c(-.04, -1.17, .49, -1.01, .74, -.72);
      c(.96, -.47, 1.05, -.04, .98, .34);
      c(.95, .62, .80, .82, .52, .89);
      c(.04, 1, -.52, .98, -.83, .76);
      c(-.94, .69, -1, .56, -1, .35);
      p.closePath();
      break;
    case 'cloud':
      m(-.94, .26);
      c(-1.10, .03, -.94, -.28, -.76, -.32);
      c(-.79, -.65, -.52, -.86, -.29, -.72);
      c(-.15, -1.11, .28, -1.12, .43, -.76);
      c(.72, -.92, .91, -.60, .88, -.37);
      c(1.11, -.28, 1.11, .05, .96, .24);
      c(1.07, .55, .84, .82, .62, .75);
      c(.47, 1.04, .16, 1.05, .02, .87);
      c(-.22, 1.10, -.52, 1.01, -.63, .81);
      c(-.87, .87, -1.08, .58, -.94, .26);
      p.closePath();
      break;
    case 'balloon':
      m(-1, .30);
      c(-1.10, -.16, -.81, -.72, -.46, -.72);
      c(-.24, -1.14, .13, -1.18, .38, -.86);
      c(.66, -1.00, .95, -.75, .93, -.45);
      c(1.13, -.22, 1.09, .23, .92, .48);
      c(.99, .77, .69, .97, .42, .83);
      c(.16, 1.08, -.11, .98, -.24, .82);
      c(-.55, 1.04, -.87, .86, -.91, .59);
      c(-1.02, .54, -1.06, .43, -1, .30);
      p.closePath();
      break;
    case 'bundt': {
      const points: [number, number][] = [];
      for (let i = 0; i < 72; i++) {
        const t = tau * i / 72, r = 1 + .035 * Math.cos(12 * t);
        points.push([x + a * r * Math.cos(t), y + b * r * Math.sin(t)]);
      }
      p.addPath(closedCurve(points));
      break;
    }
    case 'crescent':
      m(.91, -.47);
      c(.35, -1.10, -.62, -1.11, -.96, -.35);
      c(-1.26, .34, -.67, 1.03, .04, .99);
      c(.48, 1.00, .80, .69, .98, .33);
      c(.39, .64, -.10, .49, -.29, .17);
      c(-.57, -.34, .18, -.72, .91, -.47);
      p.closePath();
      break;
    case 'dome':
      m(-1, .24);
      c(-1.02, -.05, -.86, -.25, -.75, -.29);
      c(-.68, -.70, -.35, -.98, -.03, -1);
      c(.34, -1.03, .67, -.75, .75, -.38);
      c(.94, -.34, 1.04, -.06, .98, .25);
      c(1.04, .49, .93, .69, .72, .70);
      c(.60, .99, .33, 1.02, .16, .91);
      c(-.08, 1.08, -.34, 1, -.47, .88);
      c(-.73, .92, -.96, .72, -1, .48);
      c(-1.01, .40, -1.01, .33, -1, .24);
      p.closePath();
      break;
    case 'puddle': {
      const points: [number, number][] = [];
      for (let i = 0; i < 40; i++) {
        const t = tau * i / 40;
        const r = 1 + .085 * Math.sin(7 * t + .4) + .055 * Math.sin(11 * t + 1);
        points.push([x + a * r * Math.cos(t), y + b * r * Math.sin(t)]);
      }
      return closedCurve(points);
    }
    default:
      p.ellipse(x, y, a, b, 0, 0, tau);
  }
  if (hole) {
    // Opposite winding makes the opening work with the normal nonzero fill rule.
    const h = new Path2D();
    h.ellipse(x, y - b * .22, a * .34, b * .32, 0, 0, tau, q.shape !== 'heart' && q.shape !== 'rect');
    p.addPath(h);
  }
  return p;
}

function pieces(s: FoodSpec): Piece[] {
  const stage = s.stage;
  const lift = { raw: 0, underbaked: .50, rising: .76, perfect: 1, overbaked: 1, burnt: .89 }[stage];
  // A little growth during the rising stage makes the oven animation continuous.
  const growth = stage === 'rising' && s.progress != null
    ? clamp((s.progress - .52) / .24, 0, 1) * .12 : 0;
  const rise = clamp(lift + growth, 0, 1);
  if (s.food === 'cake') {
    const shape: Shape = isDisaster(s, 'cratercake') ? 'bundt' : s.pan === 'heart' ? 'heart' : s.pan === 'sheet' || s.pan === 'loaf' ? 'rect' : 'oval';
    return [{ shape, x: 300, y: 225 - 65 * rise, rx: 222, ry: 88 + 28 * rise,
      depth: 12 + 78 * rise, seed: 173 }];
  }
  if (s.food === 'bread') {
    const balloon = isDisaster(s, 'balloonbread');
    if (secret(s, 'cloud')) return [{ shape: 'cloud', x: 300, y: 218 - 52 * rise,
      rx: 205, ry: 73 + 49 * rise, depth: 12 + 52 * rise, seed: 284 }];
    const flat = s.pan === 'sheet' && !balloon;
    const shape: Shape = flat ? 'puddle' : s.pan === 'heart' ? 'heart' : 'loaf';
    return [{ shape: balloon ? 'balloon' : shape, x: 300, y: flat ? 203 - 25 * rise : 226 - (balloon ? 49 : 65) * rise,
      rx: flat ? 224 : balloon ? 211 : 205, ry: flat ? 97 + 13 * rise : 72 + (balloon ? 62 : 51) * rise,
      depth: flat ? 8 + 16 * rise : 12 + 54 * rise, seed: 284 }];
  }
  if (s.food === 'cookies') {
    if (isDisaster(s, 'cookiepuddle')) return [{ shape: 'puddle', x: 300, y: 212, rx: 233, ry: 126, depth: 9, seed: 519 }];
    const measure = (id: string) => Number.isFinite(s.mix[id]) ? Math.max(0, s.mix[id]) : 0;
    const fat = measure('butter') + measure('fairyButter') + measure('cream') * .35 + measure('yogurt') * .2;
    const flour = Math.max(1, measure('flour') + measure('moonFlour'));
    const spread = clamp((fat / flour - .70) / .70, 0, 1);
    const flatten = (ps: Piece[]) => ps.map(q => ({
      ...q, rx: q.rx * (1 + .10 * spread), ry: q.ry * (1 - .16 * spread), depth: q.depth * (1 - .32 * spread),
    }));
    if (secret(s, 'moonlight')) return flatten([
      { shape: 'crescent', x: 167, y: 139, rx: 107, ry: 59 + 8 * rise, depth: 6 + 19 * rise, seed: 318 },
      { shape: 'crescent', x: 419, y: 142, rx: 107, ry: 59 + 8 * rise, depth: 6 + 19 * rise, seed: 512 },
      { shape: 'crescent', x: 300, y: 251, rx: 115, ry: 64 + 9 * rise, depth: 6 + 20 * rise, seed: 714 },
    ]);
    if (s.pan === 'round' || s.pan === 'heart') {
      return flatten([{ shape: s.pan === 'heart' ? 'heart' : 'oval', x: 300, y: 203 - 22 * rise,
        rx: 216 + (1 - rise) * 9, ry: 100 + 17 * rise, depth: 7 + 24 * rise, seed: 318 }]);
    }
    return flatten([
      { shape: 'oval', x: 167, y: 139, rx: 107, ry: 59 + 8 * rise, depth: 6 + 19 * rise, seed: 318 },
      { shape: 'oval', x: 419, y: 142, rx: 107, ry: 59 + 8 * rise, depth: 6 + 19 * rise, seed: 512 },
      { shape: 'oval', x: 300, y: 251, rx: 115, ry: 64 + 9 * rise, depth: 6 + 20 * rise, seed: 714 },
    ]);
  }
  const muffin = s.food === 'muffins';
  if (muffin && isDisaster(s, 'glittermuffin')) {
    return [{ shape: 'dome', x: 300, y: 202 - 12 * rise, rx: 155, ry: 49 + 38 * rise, depth: 63 + 37 * rise, seed: 852 }];
  }
  const d = 53 + 40 * rise;
  const h = 30 + (muffin ? 42 : 37) * rise;
  return [
    { shape: 'dome', x: 158, y: 169 - 18 * rise, rx: 101, ry: h * .85, depth: d * .88, seed: 917 },
    { shape: 'dome', x: 441, y: 165 - 18 * rise, rx: 101, ry: h * .85, depth: d * .88, seed: 723 },
    { shape: 'dome', x: 300, y: 246 - 18 * rise, rx: 115, ry: h, depth: d, seed: 852 },
  ];
}

/** The same upper contours used for painting, suitable for clipping icing and decorations. */
export function topPath(spec: FoodSpec): Path2D {
  const p = new Path2D();
  const frame = illustration(spec);
  if (frame) {
    for (const q of frame.pieces) p.addPath(q.top);
    return p;
  }
  const hole = isDisaster(spec, 'cratercake') || isDisaster(spec, 'cupcakevolcanoes');
  for (const q of pieces(spec)) p.addPath(surface(q, 0, hole));
  return p;
}

interface Colors {
  light: string;
  mid: string;
  edge: string;
  side: string;
  dark: string;
  pore: string;
}
const palettes: Record<FoodSpec['stage'], Colors> = {
  raw:        { light: '#fff2cb', mid: '#f5d995', edge: '#e9b871', side: '#e9b77b', dark: '#cb8851', pore: '#dcaa67' },
  underbaked: { light: '#ffe9ac', mid: '#f3c46a', edge: '#df973f', side: '#e8a547', dark: '#b96524', pore: '#c78234' },
  rising:     { light: '#ffe095', mid: '#f6b94c', edge: '#d78223', side: '#edaa40', dark: '#ae591b', pore: '#bc7025' },
  perfect:    { light: '#ffda77', mid: '#f5aa37', edge: '#d4731d', side: '#f1a537', dark: '#9c4917', pore: '#b7621e' },
  overbaked:  { light: '#efad4c', mid: '#d67b24', edge: '#a84b17', side: '#cc7022', dark: '#763014', pore: '#914016' },
  burnt:      { light: '#92512c', mid: '#66301e', edge: '#3e2022', side: '#774020', dark: '#281821', pore: '#331c1a' },
};
const breadCrust: Partial<Record<FoodSpec['stage'], Colors>> = {
  rising: { light: '#ffdb85', mid: '#efab42', edge: '#c57423', side: '#de8d30', dark: '#94501d', pore: '#ac6020' },
  perfect: { light: '#ffca66', mid: '#df8628', edge: '#b4571b', side: '#c87424', dark: '#793415', pore: '#9f491b' },
  overbaked: { light: '#efa645', mid: '#bf6021', edge: '#8b3717', side: '#a44b1c', dark: '#602414', pore: '#87391b' },
};
const secretCrust: Partial<Record<DiscoveryId, Colors>> = {
  cloud: { light: '#ffe6a2', mid: '#e9a544', edge: '#b96421', side: '#cf8131', dark: '#844119', pore: '#af6928' },
  moonlight: { light: '#d4b8fb', mid: '#9175ce', edge: '#654b9b', side: '#8061b0', dark: '#443066', pore: '#624787' },
  galaxy: { light: '#f5bded', mid: '#a77bdc', edge: '#674496', side: '#8962bd', dark: '#4c2d73', pore: '#704894' },
};

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, b: number, color: string, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), angle, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
}
function stroke(ctx: CanvasRenderingContext2D, path: Path2D, color: string, width: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(path);
}
function starPath(x: number, y: number, r: number, points = 5, inner = .47): Path2D {
  const p = new Path2D();
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / points, d = i % 2 ? r * inner : r;
    const xx = x + Math.cos(a) * d, yy = y + Math.sin(a) * d;
    if (i) p.lineTo(xx, yy); else p.moveTo(xx, yy);
  }
  p.closePath();
  return p;
}
function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const p = new Path2D();
  p.moveTo(x, y - r);
  p.quadraticCurveTo(x + r * .12, y - r * .13, x + r * .75, y);
  p.quadraticCurveTo(x + r * .12, y + r * .13, x, y + r);
  p.quadraticCurveTo(x - r * .12, y + r * .13, x - r * .75, y);
  p.quadraticCurveTo(x - r * .12, y - r * .13, x, y - r);
  ctx.fillStyle = color;
  ctx.fill(p);
}
function jewel(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const p = new Path2D();
  p.moveTo(x, y - r); p.lineTo(x + r * .75, y - r * .24);
  p.lineTo(x + r * .48, y + r * .48); p.lineTo(x, y + r);
  p.lineTo(x - r * .68, y + r * .16); p.lineTo(x - r * .7, y - r * .3); p.closePath();
  ctx.fillStyle = color; ctx.fill(p);
  ctx.strokeStyle = '#ffc964'; ctx.lineWidth = Math.max(.7, r * .11); ctx.stroke(p);
  const facet = new Path2D();
  facet.moveTo(x, y - r * .86); facet.lineTo(x - r * .19, y - r * .16);
  facet.lineTo(x - r * .58, y - r * .27); facet.closePath();
  ctx.fillStyle = '#fff3c9'; ctx.fill(facet);
  const f = new Path2D();
  f.moveTo(x - r * .19, y - r * .16); f.lineTo(x + r * .57, y - r * .25);
  f.lineTo(x, y + r * .8); f.closePath();
  ctx.fillStyle = 'rgba(255,255,255,.38)'; ctx.fill(f);
}

const magicKeys = ['rainbowMilk', 'fairyButter', 'dragonEggs', 'rainbowDust', 'unicornSugar', 'moonFlour', 'edibleStars', 'pixieDust'];
const has = (s: FoodSpec, key: string) => (s.mix[key] || 0) > 0;
const rainbow = ['#ff579c', '#ff8a44', '#ffe36d', '#76dd78', '#40cbe7', '#7774f4', '#c25ef0'];

function volumePath(q: Piece): Path2D {
  const p = new Path2D();
  const n = Math.max(3, Math.ceil(q.depth / 2.5));
  for (let i = 0; i <= n; i++) p.addPath(surface(q, q.depth * i / n));
  return p;
}

function shadow(ctx: CanvasRenderingContext2D, q: Piece) {
  ctx.save();
  const y = q.y + q.ry * .79 + q.depth;
  const g = ctx.createRadialGradient(q.x, y, 4, q.x, y, q.rx * 1.05);
  g.addColorStop(0, 'rgba(80,27,32,.34)');
  g.addColorStop(.67, 'rgba(98,37,34,.20)');
  g.addColorStop(1, 'rgba(98,37,34,0)');
  ctx.translate(q.x, y); ctx.scale(1, .18); ctx.translate(-q.x, -y);
  ctx.fillStyle = g;
  ctx.fillRect(q.x - q.rx * 1.1, y - q.rx * 1.1, q.rx * 2.2, q.rx * 2.2);
  ctx.restore();
}

function sideGrain(ctx: CanvasRenderingContext2D, q: Piece, c: Colors, clip: Path2D, stage: FoodSpec['stage'], food: FoodSpec['food']) {
  if (q.depth < 15) return;
  const r = random(q.seed + 39);
  const dark = new Path2D(), light = new Path2D(), pits = new Path2D(), pitLight = new Path2D();
  const count = Math.round(q.rx * q.depth / 17);
  for (let i = 0; i < count; i++) {
    const x = q.x + (r() * 2 - 1) * q.rx * 1.03;
    const y = q.y + (r() * (q.ry + q.depth) * 1.03);
    const z = r();
    const a = .32 + r() * (z > .92 ? 3.0 : 1.15);
    const b = a * (.34 + r() * .37);
    const path = z > .92 ? pits : z > .42 ? dark : light;
    path.moveTo(x + a, y); path.ellipse(x, y, a, b, 0, 0, tau);
    if (z > .92) {
      pitLight.moveTo(x + a, y + b * .65);
      pitLight.ellipse(x, y + b * .65, a * .88, b * .5, 0, 0, tau);
    }
  }
  ctx.save(); ctx.clip(clip);
  ctx.globalAlpha = stage === 'burnt' ? .64 : .48;
  ctx.fillStyle = c.pore; ctx.fill(dark);
  ctx.fillStyle = c.light; ctx.fill(light);
  ctx.fillStyle = c.dark; ctx.fill(pits);
  ctx.globalAlpha = .58; ctx.fillStyle = c.light; ctx.fill(pitLight);
  if (stage !== 'raw' && q.depth > 35 && food !== 'bread') {
    // Air pockets in the exposed crumb have a darker upper wall and a lit lip.
    const lip = new Path2D(), core = new Path2D(), deep = new Path2D();
    const count = Math.round(q.rx * q.depth / 100);
    for (let i = 0; i < count; i++) {
      const x = q.x + (r() * 2 - 1) * q.rx;
      const y = q.y + r() * (q.ry + q.depth);
      const a = 1.4 + r() * 3.3, b = a * (.38 + r() * .40), angle = (r() - .5) * .55;
      lip.moveTo(x + a, y + b * .48); lip.ellipse(x, y + b * .48, a, b, angle, 0, tau);
      core.moveTo(x + a * .85, y); core.ellipse(x, y, a * .85, b * .78, angle, 0, tau);
      if (i % 3 === 0) {
        deep.moveTo(x + a * .47, y - b * .18);
        deep.ellipse(x, y - b * .18, a * .47, b * .35, angle, 0, tau);
      }
    }
    ctx.globalAlpha = .61; ctx.fillStyle = c.light; ctx.fill(lip);
    ctx.globalAlpha = .56; ctx.fillStyle = c.pore; ctx.fill(core);
    ctx.globalAlpha = .32; ctx.fillStyle = c.dark; ctx.fill(deep);
  }
  ctx.restore();
}

function rainbowBands(ctx: CanvasRenderingContext2D, q: Piece, clip: Path2D) {
  ctx.save(); ctx.clip(clip);
  const colors = ['#fd619e', '#ff994e', '#ffe264', '#72d888', '#4cc9e6', '#a36ae4'];
  const top = q.y + q.ry * .37, step = (q.ry * .72 + q.depth) / colors.length;
  for (let i = 0; i < colors.length; i++) {
    const y = top + step * i, p = new Path2D();
    p.moveTo(q.x - q.rx * 1.1, y - 24);
    p.bezierCurveTo(q.x - q.rx * .45, y + 28, q.x + q.rx * .5, y + 28, q.x + q.rx * 1.1, y - 24);
    p.lineTo(q.x + q.rx * 1.1, y + step - 24);
    p.bezierCurveTo(q.x + q.rx * .5, y + step + 28, q.x - q.rx * .45, y + step + 28, q.x - q.rx * 1.1, y + step - 24);
    p.closePath(); ctx.fillStyle = colors[i]; ctx.fill(p);
  }
  ctx.restore();
}

function cakeLayers(ctx: CanvasRenderingContext2D, q: Piece, clip: Path2D) {
  if (q.depth < 32) return;
  const front = (t: number) => q.shape === 'heart'
    ? 1 - 1.24 * Math.pow(Math.abs(t), .75)
    : q.shape === 'rect' ? 1 - .25 * Math.pow(Math.abs(t), 9)
      : Math.sqrt(Math.max(0, 1 - t * t));
  ctx.save(); ctx.clip(clip);
  for (const fraction of [.32, .67]) {
    const band = new Path2D(), edge = new Path2D();
    const width = Math.max(2.5, q.depth * .065);
    const points: [number, number][] = [];
    for (let i = 0; i <= 48; i++) {
      const t = -1 + 2 * i / 48;
      points.push([q.x + t * q.rx, q.y + q.ry * front(t) + q.depth * fraction + Math.sin(i * .57) * .6]);
    }
    band.moveTo(...points[0]); edge.moveTo(...points[0]);
    for (const [x, y] of points.slice(1)) { band.lineTo(x, y); edge.lineTo(x, y); }
    for (const [x, y] of [...points].reverse()) band.lineTo(x, y + width);
    band.closePath();
    stroke(ctx, edge, 'rgba(142,66,31,.39)', width + 2);
    ctx.fillStyle = '#ffe6ad'; ctx.fill(band);
    stroke(ctx, edge, 'rgba(255,247,197,.74)', 1.3);
  }
  ctx.restore();
}

function drawBody(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec, c: Colors) {
  const vol = volumePath(q);
  const g = ctx.createLinearGradient(q.x, q.y - q.ry * .1, q.x, q.y + q.ry + q.depth);
  g.addColorStop(0, c.edge); g.addColorStop(.53, c.side);
  g.addColorStop(.77, c.side); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(vol);
  if (s.magic && has(s, 'rainbowMilk') && s.food === 'cake') rainbowBands(ctx, q, vol);
  if (s.food === 'cake' && !isDisaster(s, 'cratercake') && s.stage !== 'raw') cakeLayers(ctx, q, vol);
  ctx.save(); ctx.clip(vol);
  const shade = ctx.createLinearGradient(q.x - q.rx, 0, q.x + q.rx, 0);
  shade.addColorStop(0, 'rgba(112,46,26,.24)');
  shade.addColorStop(.16, 'rgba(255,224,146,.13)');
  shade.addColorStop(.40, 'rgba(255,236,167,.16)');
  shade.addColorStop(.75, 'rgba(120,46,22,0)');
  shade.addColorStop(1, 'rgba(89,35,32,.32)');
  ctx.fillStyle = shade; ctx.fillRect(q.x - q.rx * 1.1, q.y - q.ry * 1.2, q.rx * 2.2, q.ry * 2.4 + q.depth);
  ctx.restore();
  sideGrain(ctx, q, c, vol, s.stage, s.food);
}

function drawWrapper(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec) {
  const x = q.x, y = q.y, a = q.rx, b = q.ry, d = q.depth;
  const p = new Path2D();
  p.moveTo(x - a * .91, y + b * .13);
  p.lineTo(x - a * .66, y + b * .92 + d * .85);
  p.bezierCurveTo(x - a * .46, y + b + d * 1.08, x + a * .46, y + b + d * 1.08, x + a * .66, y + b * .92 + d * .85);
  p.lineTo(x + a * .91, y + b * .13); p.closePath();
  const muffin = s.food === 'muffins';
  const g = ctx.createLinearGradient(x - a, 0, x + a, 0);
  g.addColorStop(0, muffin ? '#743098' : '#b92d71');
  g.addColorStop(.24, muffin ? '#ca6eec' : '#ff86b8');
  g.addColorStop(.58, muffin ? '#ae52df' : '#f65598');
  g.addColorStop(1, muffin ? '#602878' : '#a62764');
  ctx.fillStyle = g; ctx.fill(p);
  ctx.save(); ctx.clip(p);
  for (let i = 0; i <= 16; i++) {
    const t = -1 + i / 8;
    const topX = x + a * .94 * t, bottomX = x + a * .69 * t;
    const topY = y + b * (.16 + .17 * (1 - t * t)), bottomY = y + b + d * 1.08;
    const stripe = new Path2D();
    stripe.moveTo(topX - a * .028, topY);
    stripe.lineTo(bottomX - a * .018, bottomY);
    stripe.lineTo(bottomX + a * .025, bottomY);
    stripe.lineTo(topX + a * .039, topY); stripe.closePath();
    ctx.fillStyle = i % 2 ? 'rgba(91,19,78,.27)' : 'rgba(255,225,234,.35)'; ctx.fill(stripe);
    const line = new Path2D();
    line.moveTo(topX - a * .035, topY); line.lineTo(bottomX - a * .022, bottomY);
    stroke(ctx, line, 'rgba(255,229,241,.37)', .9);
  }
  const base = ctx.createLinearGradient(0, y + b * .3, 0, y + b + d);
  base.addColorStop(0, 'rgba(85,22,62,.26)'); base.addColorStop(.35, 'rgba(255,255,255,0)');
  base.addColorStop(1, 'rgba(91,26,82,.24)');
  ctx.fillStyle = base; ctx.fillRect(x - a, y, a * 2, b + d + 5);
  ctx.restore();
  stroke(ctx, p, 'rgba(120,38,83,.42)', 1.3);
}

function topGrain(ctx: CanvasRenderingContext2D, q: Piece, path: Path2D, c: Colors, stage: FoodSpec['stage']) {
  const r = random(q.seed);
  const groups = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  const n = Math.round(q.rx * q.ry / 32);
  for (let i = 0; i < n; i++) {
    const x = q.x + (r() * 2 - 1) * q.rx * 1.07;
    const y = q.y + (r() * 2 - 1) * q.ry * 1.07;
    const v = r(), a = .35 + r() * (v > .95 ? 2.3 : 1.12), b = a * (.3 + r() * .45);
    const group = groups[v < .38 ? 0 : v < .72 ? 1 : v < .95 ? 2 : 3];
    group.moveTo(x + a, y); group.ellipse(x, y, a, b, 0, 0, tau);
  }
  ctx.save(); ctx.clip(path);
  const colors = [c.light, c.pore, c.edge, c.dark];
  ctx.globalAlpha = stage === 'raw' ? .15 : .43;
  for (let i = 0; i < groups.length; i++) { ctx.fillStyle = colors[i]; ctx.fill(groups[i]); }
  ctx.restore();
}

function toastedSurface(ctx: CanvasRenderingContext2D, q: Piece, path: Path2D, s: FoodSpec, c: Colors) {
  if (s.stage === 'raw' || s.stage === 'underbaked') return;
  const r = random(q.seed + 249);
  ctx.save(); ctx.clip(path);
  // Broad, irregular patches of toasted color sit beneath the finer grain.
  for (let i = 0; i < 22; i++) {
    const x = q.x + (r() * 2 - 1) * q.rx, y = q.y + (r() * 2 - 1) * q.ry;
    const a = q.rx * (.035 + r() * .10), b = a * (.30 + r() * .28);
    ctx.save(); ctx.translate(x, y); ctx.scale(1, b / a);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, a);
    g.addColorStop(0, i % 3 ? 'rgba(171,76,19,.17)' : 'rgba(255,240,164,.30)');
    g.addColorStop(1, i % 3 ? 'rgba(171,76,19,0)' : 'rgba(255,240,164,0)');
    ctx.fillStyle = g; ctx.fillRect(-a, -a, a * 2, a * 2); ctx.restore();
  }
  const rim = surface(q);
  stroke(ctx, rim, s.stage === 'burnt' ? 'rgba(34,20,24,.60)' : s.food === 'bread' ? 'rgba(140,63,20,.15)' : 'rgba(158,74,21,.38)', 3.5);
  if (s.food === 'bread' && s.stage !== 'burnt') {
    // Thin lacquered glints on the bread crust, scattered along its lit shoulder.
    for (let i = 0; i < 24; i++) {
      const x = q.x + (r() * 1.45 - .78) * q.rx;
      const y = q.y - q.ry * (.37 + r() * .49);
      ellipse(ctx, x, y, 1.5 + r() * 4.2, .7 + r() * 1.4, 'rgba(255,238,183,.64)', -.35);
    }
  } else if (s.stage !== 'burnt') {
    const lights = new Path2D();
    for (let i = 0; i < Math.round(q.rx * q.ry / 110); i++) {
      const x = q.x + (r() * 2 - 1) * q.rx, y = q.y + (r() * 2 - 1) * q.ry;
      const a = .65 + r() * 1.5;
      lights.moveTo(x + a, y); lights.ellipse(x, y, a, a * .39, -.3, 0, tau);
    }
    ctx.fillStyle = 'rgba(255,239,169,.55)'; ctx.fill(lights);
  }
  ctx.restore();
}

function muffinCrust(ctx: CanvasRenderingContext2D, q: Piece, top: Path2D, c: Colors) {
  const r = random(q.seed + 1081);
  ctx.save(); ctx.clip(top);
  // Broken, raised pieces of muffin crust catch light along their split edges.
  for (let i = 0; i < 9; i++) {
    const x = q.x + (r() * 1.6 - .8) * q.rx, y = q.y + (r() * 1.45 - .75) * q.ry;
    const a = q.rx * (.075 + r() * .08), b = a * (.31 + r() * .28);
    const p = new Path2D();
    p.moveTo(x - a, y + b * .2);
    p.quadraticCurveTo(x - a * .83, y - b * .55, x - a * .42, y - b * .62);
    p.lineTo(x - a * .03, y - b); p.quadraticCurveTo(x + a * .60, y - b * .86, x + a, y - b * .10);
    p.lineTo(x + a * .72, y + b * .25); p.lineTo(x + a * .20, y + b * .18);
    p.quadraticCurveTo(x - a * .32, y + b * .81, x - a, y + b * .2); p.closePath();
    const g = ctx.createLinearGradient(x, y - b, x, y + b);
    g.addColorStop(0, c.light); g.addColorStop(.46, c.mid); g.addColorStop(1, c.edge);
    ctx.fillStyle = g; ctx.fill(p);
    const edge = new Path2D();
    edge.moveTo(x - a, y + b * .2); edge.quadraticCurveTo(x - a * .32, y + b * .81, x + a * .2, y + b * .18);
    edge.lineTo(x + a * .72, y + b * .25);
    stroke(ctx, edge, 'rgba(148,67,24,.48)', 1.4);
    const hi = new Path2D(); hi.moveTo(x - a * .7, y - b * .3);
    hi.quadraticCurveTo(x - a * .1, y - b * 1.08, x + a * .47, y - b * .56);
    stroke(ctx, hi, 'rgba(255,229,153,.67)', 1.4);
  }
  ctx.restore();
}

function drawTop(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec, c: Colors, hole: boolean) {
  const top = surface(q, 0, hole);
  const g = ctx.createRadialGradient(q.x - q.rx * .40, q.y - q.ry * .72, 3,
    q.x + q.rx * .10, q.y + q.ry * .08, q.rx * 1.16);
  g.addColorStop(0, c.light); g.addColorStop(.48, c.mid); g.addColorStop(.80, c.edge); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(top);
  ctx.save(); ctx.clip(top);
  const sheen = ctx.createLinearGradient(0, q.y - q.ry, 0, q.y + q.ry);
  sheen.addColorStop(0, 'rgba(255,242,193,.11)');
  sheen.addColorStop(.31, 'rgba(255,242,193,.10)');
  sheen.addColorStop(.68, 'rgba(255,232,153,0)');
  sheen.addColorStop(1, 'rgba(125,48,21,.20)');
  ctx.fillStyle = sheen; ctx.fillRect(q.x - q.rx * 1.1, q.y - q.ry * 1.2, q.rx * 2.2, q.ry * 2.4);
  ctx.restore();
  topGrain(ctx, q, top, c, s.stage);
  if (s.stage === 'raw' || s.stage === 'underbaked') {
    ctx.save(); ctx.clip(top);
    const gloss = new Path2D();
    gloss.moveTo(q.x - q.rx * .68, q.y - q.ry * .28);
    gloss.bezierCurveTo(q.x - q.rx * .46, q.y - q.ry * .70, q.x - q.rx * .12, q.y - q.ry * .70, q.x + q.rx * .11, q.y - q.ry * .61);
    stroke(ctx, gloss, 'rgba(255,255,224,.52)', Math.max(2, q.rx * .025));
    const r = random(q.seed + 13);
    for (let i = 0; i < 12; i++) {
      const x = q.x + (r() * 1.6 - .8) * q.rx, y = q.y + (r() * 1.5 - .75) * q.ry;
      ellipse(ctx, x, y, 1.4 + r() * 2.6, .8 + r(), 'rgba(255,255,231,.55)');
    }
    ctx.restore();
  }
}

function crackLines(ctx: CanvasRenderingContext2D, q: Piece, path: Path2D, c: Colors, stage: FoodSpec['stage']) {
  if (stage !== 'overbaked' && stage !== 'burnt') return;
  const r = random(q.seed + 54);
  ctx.save(); ctx.clip(path);
  for (let i = 0; i < 6; i++) {
    let x = q.x + (r() * 1.6 - .8) * q.rx, y = q.y + (r() * 1.5 - .75) * q.ry;
    const p = new Path2D(); p.moveTo(x, y);
    for (let j = 0; j < 5; j++) {
      x += (r() - .42) * q.rx * .12; y += (r() - .2) * q.ry * .12;
      p.lineTo(x, y);
    }
    stroke(ctx, p, c.dark, Math.max(1, q.rx * .009));
  }
  ctx.restore();
}

function loafScores(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec, c: Colors, path: Path2D) {
  ctx.save(); ctx.clip(path);
  const raw = s.stage === 'raw';
  for (let i = 0; i < 3; i++) {
    const x = q.x + q.rx * (-.59 + i * .43), y = q.y - q.ry * (.06 + i * .045);
    const a = q.rx, b = q.ry;
    const cut = new Path2D();
    cut.moveTo(x - a * .18, y + b * .55);
    cut.bezierCurveTo(x - a * .26, y + b * .08, x - a * .02, y - b * .46, x + a * .21, y - b * .70);
    cut.bezierCurveTo(x + a * .15, y - b * .34, x - a * .03, y + b * .20, x - a * .18, y + b * .55);
    cut.closePath();
    const g = ctx.createLinearGradient(x - a * .22, y + b * .46, x + a * .20, y - b * .66);
    g.addColorStop(0, raw ? c.mid : c.edge); g.addColorStop(.30, raw ? c.light : '#ffe29a');
    g.addColorStop(.72, raw ? c.mid : c.light); g.addColorStop(1, c.edge);
    ctx.fillStyle = g; ctx.fill(cut);
    const lip = new Path2D();
    lip.moveTo(x - a * .18, y + b * .55);
    lip.bezierCurveTo(x - a * .24, y + b * .04, x - a * .02, y - b * .47, x + a * .21, y - b * .70);
    stroke(ctx, lip, raw ? 'rgba(255,250,218,.48)' : c.dark, Math.max(1.4, a * .016));
    const shine = new Path2D();
    shine.moveTo(x - a * .11, y + b * .34);
    shine.bezierCurveTo(x - a * .12, y + b * .01, x + a * .02, y - b * .30, x + a * .12, y - b * .46);
    stroke(ctx, shine, 'rgba(255,241,174,.66)', Math.max(1.4, a * .016));
  }
  if (s.stage === 'perfect' || s.stage === 'rising') {
    const shine = new Path2D();
    shine.moveTo(q.x - q.rx * .88, q.y - q.ry * .04);
    shine.bezierCurveTo(q.x - q.rx * .82, q.y - q.ry * .43, q.x - q.rx * .64, q.y - q.ry * .70, q.x - q.rx * .39, q.y - q.ry * .78);
    stroke(ctx, shine, 'rgba(255,233,160,.45)', 4);
  }
  ctx.restore();
}

function dimples(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec, path: Path2D, c: Colors) {
  const r = random(q.seed + 210);
  ctx.save(); ctx.clip(path);
  const n = s.food === 'bread' ? 24 : 11;
  for (let i = 0; i < n; i++) {
    const x = q.x + (r() * 1.85 - .925) * q.rx, y = q.y + (r() * 1.7 - .85) * q.ry;
    const a = 2.5 + r() * (s.food === 'bread' ? 10 : 5), b = a * .47;
    ellipse(ctx, x, y + b * .45, a, b, 'rgba(255,229,148,.35)');
    ellipse(ctx, x, y, a * .86, b * .77, c.edge);
    ellipse(ctx, x + a * .12, y - b * .11, a * .53, b * .44, 'rgba(116,51,27,.18)');
  }
  ctx.restore();
}

function candyChip(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, candy: boolean) {
  ellipse(ctx, x + r * .18, y + r * .36, r * 1.08, r * .50, 'rgba(87,35,28,.30)', -.18);
  if (candy) {
    const g = ctx.createRadialGradient(x - r * .36, y - r * .48, r * .06, x, y, r);
    g.addColorStop(0, '#fff3b5'); g.addColorStop(.17, color); g.addColorStop(.75, color); g.addColorStop(1, '#953a44');
    ctx.beginPath(); ctx.ellipse(x, y, r, r * .70, -.18, 0, tau); ctx.fillStyle = g; ctx.fill();
    ellipse(ctx, x - r * .30, y - r * .31, r * .27, r * .11, 'rgba(255,255,224,.70)', -.18);
  } else {
    const p = new Path2D();
    p.moveTo(x - r, y + r * .10);
    p.bezierCurveTo(x - r * .83, y - r * .18, x - r * .71, y - r * .68, x - r * .13, y - r * .75);
    p.bezierCurveTo(x + r * .34, y - r * .92, x + r * .68, y - r * .53, x + r * .76, y - r * .20);
    p.quadraticCurveTo(x + r * 1.18, y + r * .16, x + r * .70, y + r * .41);
    p.quadraticCurveTo(x + r * .02, y + r * .72, x - r * .75, y + r * .40);
    p.quadraticCurveTo(x - r * 1.07, y + r * .30, x - r, y + r * .10); p.closePath();
    const g = ctx.createLinearGradient(x, y - r, x, y + r * .6);
    g.addColorStop(0, '#ae6943'); g.addColorStop(.44, '#874127'); g.addColorStop(1, '#5c2d23');
    ctx.fillStyle = g; ctx.fill(p);
    const hi = new Path2D(); hi.moveTo(x - r * .56, y - r * .10);
    hi.quadraticCurveTo(x - r * .27, y - r * .62, x + r * .13, y - r * .53);
    stroke(ctx, hi, 'rgba(255,187,127,.64)', Math.max(1, r * .12));
  }
}

function cookieBits(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec, path: Path2D) {
  const r = random(q.seed + 90);
  ctx.save(); ctx.clip(path);
  const n = Math.max(8, Math.round(q.rx * q.ry / 1000));
  for (let i = 0; i < n; i++) {
    const t = i * 2.39996 + r() * .44;
    const d = Math.sqrt((i + .5) / n) * .90;
    const x = q.x + Math.cos(t) * q.rx * d, y = q.y + Math.sin(t) * q.ry * d;
    const size = Math.min(q.rx * .105, 8 + r() * 5);
    candyChip(ctx, x, y, size, '#733421', false);
  }
  ctx.restore();
}

function marshmallow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn);
  ellipse(ctx, 2, r * .60, r * 1.1, r * .47, 'rgba(122,62,29,.27)');
  const p = new Path2D();
  p.moveTo(-r * .72, -r * .53);
  p.quadraticCurveTo(-r * .74, -r * .84, -r * .27, -r * .88);
  p.lineTo(r * .52, -r * .72); p.quadraticCurveTo(r * .89, -r * .64, r * .92, -r * .23);
  p.lineTo(r * .83, r * .46); p.quadraticCurveTo(r * .74, r * .77, r * .33, r * .79);
  p.lineTo(-r * .52, r * .67); p.quadraticCurveTo(-r * .88, r * .60, -r * .89, r * .21);
  p.closePath();
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, '#fffef0'); g.addColorStop(.43, '#fff1df'); g.addColorStop(1, '#e9bfae');
  ctx.fillStyle = g; ctx.fill(p); stroke(ctx, p, 'rgba(187,126,100,.48)', 1);
  const hi = new Path2D(); hi.moveTo(-r * .48, -r * .58);
  hi.quadraticCurveTo(-r * .06, -r * .75, r * .38, -r * .51);
  stroke(ctx, hi, '#fffef5', Math.max(1, r * .10));
  ctx.restore();
}

function mixIns(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec, top: Path2D) {
  const kinds = ['marshmallows', 'candy', 'sprinkles', 'gummyWorms'] as const;
  const colors = ['#f95282', '#ffb23d', '#67cc81', '#46bfe3', '#a66ce1'];
  const flour = Math.max(1, (s.mix.flour || 0) + (s.mix.moonFlour || 0));
  ctx.save(); ctx.clip(top);
  if (s.stage === 'burnt') ctx.globalAlpha = .72;
  for (const [kindIndex, kind] of kinds.entries()) {
    const amount = s.mix[kind] || 0;
    if (!(amount > 0) || !Number.isFinite(amount)) continue;
    const r = random(q.seed + 601 + kindIndex * 937);
    const n = clamp(Math.round(amount / flour * q.rx * q.ry / 1050), 2, kind === 'sprinkles' ? 42 : 15);
    for (let i = 0; i < n; i++) {
      const angle = i * 2.39996 + kindIndex * 1.35 + r() * .3, d = Math.sqrt((i + .6) / n) * .84;
      const x = q.x + Math.cos(angle) * q.rx * d, y = q.y + Math.sin(angle) * q.ry * d;
      if (kind === 'marshmallows') marshmallow(ctx, x, y, Math.min(q.rx * .115, 8 + r() * 5), (r() - .5) * .8);
      else if (kind === 'candy') {
        if (secret(s, 'treasure')) jewel(ctx, x, y, Math.min(11, q.rx * .11), colors[i % colors.length]);
        else candyChip(ctx, x, y, Math.min(q.rx * .095, 7 + r() * 4), colors[i % colors.length], true);
      } else if (kind === 'sprinkles') {
        const p = new Path2D(); p.moveTo(x - 3, y - 2); p.lineTo(x + 3, y + 2);
        stroke(ctx, p, colors[i % colors.length], 3.2);
        stroke(ctx, p, 'rgba(255,246,199,.42)', .8);
      } else {
        const p = new Path2D(); p.moveTo(x - 9, y + 3);
        p.bezierCurveTo(x - 3, y - 7, x + 3, y + 8, x + 10, y - 3);
        stroke(ctx, p, '#ad416d', 7); stroke(ctx, p, colors[i % colors.length], 5);
        ellipse(ctx, x - 3, y - 1, 1.1, 2, '#ffe192');
      }
    }
  }
  ctx.restore();
}

function crater(ctx: CanvasRenderingContext2D, q: Piece, c: Colors) {
  const x = q.x, y = q.y - q.ry * .22, a = q.rx * .34, b = q.ry * .32;
  ctx.save();
  // A steep, ridged inner wall sits below the broken cake rim.
  const g = ctx.createRadialGradient(x + a * .1, y + b * .32, 2, x, y, a * 1.15);
  g.addColorStop(0, c.dark); g.addColorStop(.43, '#9e4d1b'); g.addColorStop(.72, '#d17b24'); g.addColorStop(1, c.light);
  ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, tau); ctx.fillStyle = g; ctx.fill();
  const r = random(731);
  for (let i = 0; i < 23; i++) {
    const t = tau * i / 23, p = new Path2D();
    const px = x + Math.cos(t) * a, py = y + Math.sin(t) * b;
    p.moveTo(px, py);
    p.quadraticCurveTo(x + Math.cos(t + .06) * a * .83, y + b * .24 + Math.sin(t) * b * .78,
      x + Math.cos(t + .07) * a * .52, y + b * .30 + Math.sin(t) * b * .42);
    stroke(ctx, p, i % 2 ? 'rgba(255,193,80,.57)' : 'rgba(114,48,20,.40)', 1.5 + r() * 2.2);
  }
  const rim = new Path2D();
  rim.ellipse(x, y, a, b, 0, 0, tau);
  stroke(ctx, rim, c.edge, 3.5);
  // Little broken pieces make the rim look baked and collapsed.
  for (let i = 0; i < 34; i++) {
    const t = tau * i / 34, xx = x + Math.cos(t) * a, yy = y + Math.sin(t) * b;
    const size = 2 + r() * 3.5;
    ellipse(ctx, xx, yy + 1, size, size * .47, c.edge, -.25);
    ellipse(ctx, xx - .8, yy - 1, size * .70, size * .31, c.light, -.25);
  }
  ctx.restore();
  // Long toasted folds down the front of the collapsed cake.
  for (let i = 0; i < 11; i++) {
    const t = -.93 + i * .186;
    const xx = q.x + q.rx * t;
    const y0 = q.y + q.ry * Math.sqrt(1 - t * t) * .93;
    const p = new Path2D();
    p.moveTo(xx, y0 - 8);
    p.bezierCurveTo(xx + 5, y0 + 14, xx + 11, y0 + q.depth * .75, xx + 4, y0 + q.depth * .94);
    stroke(ctx, p, 'rgba(132,58,22,.32)', 3);
  }
}

function balloonFolds(ctx: CanvasRenderingContext2D, q: Piece, top: Path2D) {
  ctx.save(); ctx.clip(top);
  // Tapered seams let the inflated puffs tuck under one another.
  for (let i = 0; i < 3; i++) {
    const x = q.x + q.rx * (-.60 + i * .45), y = q.y + q.ry * (.52 - i * .08);
    const p = new Path2D();
    p.moveTo(x - q.rx * .19, y + q.ry * .13);
    p.bezierCurveTo(x - q.rx * .21, y - q.ry * .38, x + q.rx * .03, y - q.ry * .78, x + q.rx * .22, y - q.ry * .59);
    p.bezierCurveTo(x + q.rx * .07, y - q.ry * .67, x - q.rx * .10, y - q.ry * .26, x - q.rx * .19, y + q.ry * .13);
    p.closePath();
    const g = ctx.createLinearGradient(x, y - q.ry * .7, x, y + q.ry * .15);
    g.addColorStop(0, 'rgba(255,226,150,.25)'); g.addColorStop(.48, '#f5af4b'); g.addColorStop(1, '#ad5c20');
    ctx.fillStyle = g; ctx.fill(p);
  }
  ctx.restore();
  ctx.save(); ctx.clip(volumePath(q));
  const y = q.y + q.ry * .75, a = q.rx * .78, bottom = q.y + q.ry + q.depth * .82;
  const pan = new Path2D();
  pan.moveTo(q.x - a, y); pan.lineTo(q.x - a * .82, bottom);
  pan.quadraticCurveTo(q.x, bottom + 16, q.x + a * .82, bottom);
  pan.lineTo(q.x + a, y); pan.closePath();
  const metal = ctx.createLinearGradient(q.x - a, y, q.x + a, bottom);
  metal.addColorStop(0, '#57cfc0'); metal.addColorStop(.35, '#279f9b'); metal.addColorStop(.72, '#36b6a8'); metal.addColorStop(1, '#087b80');
  ctx.fillStyle = metal; ctx.fill(pan); stroke(ctx, pan, '#167c7a', 2);
  ctx.save(); ctx.clip(pan);
  for (let i = 0; i < 11; i++) {
    const xx = q.x - a + i * a / 5, line = new Path2D();
    line.moveTo(xx, y); line.lineTo(q.x + (xx - q.x) * .82, bottom + 6);
    stroke(ctx, line, i % 2 ? 'rgba(0,94,96,.24)' : 'rgba(170,255,223,.43)', 3);
  }
  ctx.restore();
  for (const u of [-.63, .03, .61]) {
    const x = q.x + q.rx * u, yy = y - 13;
    const p = new Path2D();
    p.moveTo(x - 36, yy - 11);
    p.bezierCurveTo(x - 42, yy + 8, x - 31, yy + 35, x - 8, yy + 34);
    p.bezierCurveTo(x + 19, yy + 37, x + 30, yy + 13, x + 36, yy - 10); p.closePath();
    const g = ctx.createLinearGradient(x, yy - 12, x, yy + 36);
    g.addColorStop(0, 'rgba(242,162,59,0)'); g.addColorStop(.32, '#f3a43b');
    g.addColorStop(.70, '#e18b2e'); g.addColorStop(1, '#ab5922');
    ctx.fillStyle = g; ctx.fill(p);
  }
  ctx.restore();
}

function puddleDrips(ctx: CanvasRenderingContext2D, q: Piece) {
  for (const [i, u] of [-.78, -.36, .15, .65].entries()) {
    const x = q.x + q.rx * u, y = q.y + q.ry * Math.sqrt(1 - u * u) * .88;
    const h = 10 + (i % 3) * 6, p = new Path2D();
    p.moveTo(x - 18, y - 14); p.bezierCurveTo(x - 6, y - 8, x - 11, y + h, x - 1, y + h + 3);
    p.bezierCurveTo(x + 10, y + h + 5, x + 5, y - 5, x + 18, y - 14);
    const edge = new Path2D(p); p.quadraticCurveTo(x, y - 19, x - 18, y - 14); p.closePath();
    const g = ctx.createLinearGradient(q.x - q.rx, q.y - q.ry, q.x + q.rx, q.y + q.ry);
    rainbow.forEach((v, j) => g.addColorStop(j / (rainbow.length - 1), v));
    ctx.fillStyle = g; ctx.fill(p); stroke(ctx, edge, 'rgba(148,66,92,.42)', 1.4);
    ellipse(ctx, x - 3, y + h - 2, 3, 1.6, 'rgba(255,245,192,.76)', -.35);
  }
}

function rainbowSpill(ctx: CanvasRenderingContext2D, q: Piece, path: Path2D) {
  ctx.save(); ctx.clip(path);
  const g = ctx.createLinearGradient(q.x - q.rx, q.y - q.ry, q.x + q.rx, q.y + q.ry);
  rainbow.forEach((v, i) => g.addColorStop(i / (rainbow.length - 1), v));
  ctx.globalAlpha = .84; ctx.fillStyle = g;
  ctx.fillRect(q.x - q.rx * 1.1, q.y - q.ry * 1.1, q.rx * 2.2, q.ry * 2.2);
  for (let i = 0; i < 5; i++) {
    const p = new Path2D(), y = q.y + (i - 2) * q.ry * .25;
    p.moveTo(q.x - q.rx, y);
    p.bezierCurveTo(q.x - q.rx * .4, y + q.ry * .52, q.x + q.rx * .25, y - q.ry * .52, q.x + q.rx, y);
    stroke(ctx, p, 'rgba(255,248,191,.29)', 5);
  }
  ctx.restore();
}

function spiral(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, b: number) {
  ctx.save();
  const oval = new Path2D(); oval.ellipse(x, y, a, b, -.12, 0, tau); ctx.clip(oval);
  const g = ctx.createRadialGradient(x - a * .3, y - b * .3, 2, x, y, a);
  g.addColorStop(0, '#b05eee'); g.addColorStop(.32, '#652988'); g.addColorStop(.68, '#2e1f59'); g.addColorStop(1, '#713a87');
  ctx.fillStyle = g; ctx.fill(oval);
  for (let k = 0; k < 2; k++) {
    const p = new Path2D();
    for (let i = 0; i < 110; i++) {
      const t = i / 109, ang = t * tau * 2.3 + k * Math.PI;
      const xx = x + Math.cos(ang) * a * t * .96, yy = y + Math.sin(ang) * b * t * .96;
      if (i) p.lineTo(xx, yy); else p.moveTo(xx, yy);
    }
    stroke(ctx, p, k ? '#d884ed' : '#fc9fe7', Math.max(1.5, a * .035));
  }
  const r = random(419);
  for (let i = 0; i < 32; i++) sparkle(ctx, x + (r() * 2 - 1) * a, y + (r() * 2 - 1) * b, 1 + r() * 2.4, '#ffe89c');
  ctx.restore();
  stroke(ctx, oval, '#eab369', 3);
}

function cloudPuffs(ctx: CanvasRenderingContext2D, q: Piece, top: Path2D) {
  ctx.save(); ctx.clip(top);
  const puffs = [[-.66, .05, .32], [-.36, -.32, .38], [.04, -.38, .44], [.45, -.29, .36], [.71, .05, .28]];
  for (const [u, v, scale] of puffs) {
    const x = q.x + u * q.rx, y = q.y + v * q.ry, a = scale * q.rx, b = a * .59;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, b / a);
    const g = ctx.createRadialGradient(-a * .28, -a * .36, 1, 0, 0, a);
    g.addColorStop(0, 'rgba(255,239,173,.70)'); g.addColorStop(.66, 'rgba(255,193,91,.34)');
    g.addColorStop(1, 'rgba(183,97,32,0)');
    ctx.fillStyle = g; ctx.fillRect(-a, -a, 2 * a, 2 * a); ctx.restore();
    const shine = new Path2D();
    shine.moveTo(x - a * .71, y - b * .12);
    shine.quadraticCurveTo(x - a * .40, y - b * .80, x + a * .09, y - b * .77);
    stroke(ctx, shine, 'rgba(255,238,176,.61)', 3);
  }
  ctx.restore();
}

function rainbowVolcano(ctx: CanvasRenderingContext2D, q: Piece, top: Path2D) {
  const x = q.x, y = q.y - q.ry * .22, a = q.rx * .34, b = q.ry * .32;
  // Flowing sugar runs down the sponge and gathers at the base.
  ctx.save(); ctx.clip(volumePath(q));
  for (const [i, u] of [-.39, .05, .43].entries()) {
    const sx = x + [-.75, 0, .75][i] * a, ex = x + u * q.rx;
    const startY = y + b * [.38, .88, .38][i];
    const endY = q.y + q.ry * .92 + q.depth * [.54, .95, .67][i];
    const p = new Path2D();
    p.moveTo(sx - 11, startY);
    p.bezierCurveTo(sx - 23, startY + q.ry * .40, ex - 13, q.y + q.ry * .89, ex - 11, endY - 5);
    p.quadraticCurveTo(ex, endY + 13, ex + 11, endY - 5);
    p.bezierCurveTo(ex + 19, q.y + q.ry * .85, sx + 21, startY + q.ry * .34, sx + 11, startY);
    p.closePath();
    const g = ctx.createLinearGradient(ex - 14, 0, ex + 15, 0);
    rainbow.forEach((c, j) => g.addColorStop(j / (rainbow.length - 1), c));
    ctx.fillStyle = g; ctx.fill(p); stroke(ctx, p, 'rgba(145,56,85,.50)', 1.7);
  }
  ctx.restore();
  ctx.save(); ctx.clip(top);
  const pool = new Path2D(); pool.ellipse(x, y, a, b, 0, 0, tau);
  const g = ctx.createRadialGradient(x - a * .20, y - b * .22, 2, x, y, a);
  ['#fff2ab', '#ff658e', '#ffad4e', '#ffe566', '#5edc9c', '#52cce6', '#a56ee7'].forEach(
    (c, i) => g.addColorStop(i / 6, c));
  ctx.fillStyle = g; ctx.fill(pool);
  for (let k = 0; k < 3; k++) {
    const p = new Path2D();
    for (let i = 0; i < 85; i++) {
      const t = i / 84, ang = t * tau * 1.45 + k * tau / 3;
      const xx = x + Math.cos(ang) * a * t * .96, yy = y + Math.sin(ang) * b * t * .96;
      if (i) p.lineTo(xx, yy); else p.moveTo(xx, yy);
    }
    stroke(ctx, p, ['#ff82af', '#ffed92', '#78e4db'][k], 3.5);
  }
  stroke(ctx, pool, '#f5ad62', 3);
  sparkle(ctx, x - a * .33, y - b * .33, 8, '#fff9db');
  ctx.restore();
}

function galaxySwirl(ctx: CanvasRenderingContext2D, q: Piece, top: Path2D) {
  const x = q.x, y = q.y, a = q.rx, b = q.ry;
  ctx.save(); ctx.clip(top);
  const g = ctx.createLinearGradient(x - a, y - b, x + a, y + b);
  ['#f7a6df', '#9559d7', '#49317f', '#293276', '#4da4d8', '#ac6ad8'].forEach(
    (c, i) => g.addColorStop(i / 5, c));
  ctx.fillStyle = g; ctx.fillRect(x - a * 1.1, y - b * 1.2, a * 2.2, b * 2.4);
  for (let k = 0; k < 3; k++) {
    const p = new Path2D();
    for (let i = 0; i < 100; i++) {
      const t = i / 99, angle = t * tau * 1.22 + k * tau / 3;
      const xx = x + Math.cos(angle) * a * t * .93, yy = y + Math.sin(angle) * b * t * .93;
      if (i) p.lineTo(xx, yy); else p.moveTo(xx, yy);
    }
    stroke(ctx, p, ['rgba(244,126,214,.65)', 'rgba(111,210,237,.65)', 'rgba(192,127,250,.66)'][k], 9);
    stroke(ctx, p, 'rgba(255,215,244,.52)', 2);
  }
  const r = random(q.seed + 502);
  for (let i = 0; i < 40; i++) {
    const xx = x + (r() * 2 - 1) * a, yy = y + (r() * 2 - 1) * b;
    if (i % 6 === 0) sparkle(ctx, xx, yy, 3 + r() * 4, '#fff0bc');
    else ellipse(ctx, xx, yy, .7 + r() * 1.4, .7 + r(), '#fff1d9');
  }
  ctx.restore();
  const hx = x + a * .07, hy = y - b * .53, h = a * .39;
  const horn = new Path2D();
  horn.moveTo(hx - h * .41, hy + h * .15);
  horn.bezierCurveTo(hx - h * .44, hy - h * .31, hx - h * .08, hy - h * .75, hx + h * .14, hy - h * 1.07);
  horn.bezierCurveTo(hx + h * .07, hy - h * .54, hx + h * .48, hy - h * .18, hx + h * .39, hy + h * .15);
  horn.quadraticCurveTo(hx, hy + h * .40, hx - h * .41, hy + h * .15); horn.closePath();
  const gold = ctx.createLinearGradient(hx - h * .4, hy, hx + h * .4, hy);
  gold.addColorStop(0, '#cb7629'); gold.addColorStop(.35, '#fff0a4'); gold.addColorStop(.68, '#f7bd46'); gold.addColorStop(1, '#a85d26');
  ctx.fillStyle = gold; ctx.fill(horn); stroke(ctx, horn, '#a65e2b', 1.6);
  ctx.save(); ctx.clip(horn);
  for (let i = 0; i < 4; i++) {
    const yy = hy - h * i * .25, line = new Path2D();
    line.moveTo(hx - h * .5, yy - h * .12); line.quadraticCurveTo(hx, yy + h * .20, hx + h * .5, yy);
    stroke(ctx, line, 'rgba(169,95,31,.65)', 1.7);
  }
  ctx.restore();
}

function dragonScales(ctx: CanvasRenderingContext2D, q: Piece, top: Path2D) {
  ctx.save(); ctx.clip(top);
  const colors = ['#24b6b7', '#8e54bf', '#dd69ad'];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) {
    const x = q.x + (col - 2.5 + (row % 2 ? .5 : 0)) * q.rx * .30;
    const y = q.y + (row - 1.8) * q.ry * .41;
    const a = q.rx * .18, b = q.ry * .29, p = new Path2D();
    p.moveTo(x - a, y - b * .48);
    p.quadraticCurveTo(x, y - b * 1.10, x + a, y - b * .48);
    p.quadraticCurveTo(x + a * .88, y + b * .30, x, y + b);
    p.quadraticCurveTo(x - a * .88, y + b * .30, x - a, y - b * .48); p.closePath();
    const g = ctx.createLinearGradient(x, y - b, x, y + b);
    g.addColorStop(0, '#f4b0ea'); g.addColorStop(.30, colors[(row + col) % 3]); g.addColorStop(1, '#594081');
    ctx.fillStyle = g; ctx.fill(p); stroke(ctx, p, '#ffc76b', 1.5);
    const glint = new Path2D(); glint.moveTo(x - a * .58, y - b * .30);
    glint.quadraticCurveTo(x - a * .17, y - b * .70, x + a * .18, y - b * .55);
    stroke(ctx, glint, 'rgba(255,238,214,.70)', 1.5);
  }
  for (const [u, v, col] of [[-.55, -.28, '#52d9da'], [.10, .08, '#e772bd'], [.57, -.20, '#7e8fee']] as const)
    jewel(ctx, q.x + u * q.rx, q.y + v * q.ry, Math.min(11, q.rx * .12), col);
  ctx.restore();
}

function magicGlaze(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec, top: Path2D) {
  if (!s.magic) return;
  const active = magicKeys.some(k => has(s, k));
  ctx.save(); ctx.clip(top);
  if (has(s, 'rainbowMilk') && s.food !== 'cake') rainbowSpill(ctx, q, top);
  if (has(s, 'fairyButter')) {
    for (let i = 0; i < 3; i++) {
      const y = q.y + (i - 1) * q.ry * .39, p = new Path2D();
      p.moveTo(q.x - q.rx * .88, y + q.ry * .20);
      p.bezierCurveTo(q.x - q.rx * .42, y - q.ry * .62, q.x + q.rx * .32, y + q.ry * .47, q.x + q.rx * .90, y - q.ry * .22);
      stroke(ctx, p, 'rgba(152,44,119,.24)', Math.max(3, q.ry * .06));
      stroke(ctx, p, 'rgba(255,123,197,.65)', Math.max(2, q.ry * .038));
      stroke(ctx, p, 'rgba(255,218,238,.70)', Math.max(1, q.ry * .012));
    }
  }
  if (has(s, 'moonFlour') && s.food !== 'bread') {
    const r = random(q.seed + 877);
    for (let i = 0; i < 22; i++) {
      const x = q.x + (r() * 2 - 1) * q.rx, y = q.y + (r() * 2 - 1) * q.ry;
      ellipse(ctx, x, y, 2 + r() * 6, 1 + r() * 2.8, 'rgba(113,71,164,.46)', -.2);
    }
  }
  const rand = random(q.seed + 691);
  const small = Math.max(18, Math.round(q.rx * q.ry / 550));
  if (has(s, 'rainbowDust') || has(s, 'unicornSugar') || has(s, 'pixieDust') || !active) {
    for (let i = 0; i < small; i++) {
      const x = q.x + (rand() * 2 - 1) * q.rx, y = q.y + (rand() * 2 - 1) * q.ry;
      const size = 1.3 + rand() * 2.5;
      if (has(s, 'rainbowDust')) {
        ellipse(ctx, x, y, size, size * .51, rainbow[i % rainbow.length], -.2);
      } else if (has(s, 'unicornSugar')) {
        const p = new Path2D(); p.moveTo(x, y - size); p.lineTo(x + size, y);
        p.lineTo(x, y + size * .8); p.lineTo(x - size * .72, y); p.closePath();
        ctx.fillStyle = i % 3 ? '#ffebec' : '#b6e8fa'; ctx.fill(p);
      } else {
        sparkle(ctx, x, y, size * 1.4, i % 2 ? '#fff0ac' : '#fff5dc');
      }
    }
  }
  if (has(s, 'edibleStars') || has(s, 'dragonEggs')) {
    const n = Math.max(3, Math.round(q.rx * q.ry / 5500));
    for (let i = 0; i < n; i++) {
      const t = i * 2.39996 + .5, d = Math.sqrt((i + .7) / n) * .80;
      const x = q.x + Math.cos(t) * q.rx * d, y = q.y + Math.sin(t) * q.ry * d;
      const size = Math.min(11, q.rx * .085);
      if (has(s, 'dragonEggs') && i % 2 === 0) {
        jewel(ctx, x, y, size, ['#ac51dc', '#24c5d1', '#ff629b'][i % 3]);
      } else {
        const p = starPath(x, y, size);
        ctx.fillStyle = '#ffc844'; ctx.fill(p); stroke(ctx, p, '#bc7226', 1.2);
        sparkle(ctx, x - size * .18, y - size * .30, size * .28, '#fff5c5');
      }
    }
  }
  ctx.restore();
}

function dragonHorns(ctx: CanvasRenderingContext2D, q: Piece) {
  for (const sign of [-1, 1]) {
    const x = q.x + sign * q.rx * .49, y = q.y - q.ry * .64, size = q.rx * .23;
    const p = new Path2D();
    p.moveTo(x - size * .52, y + size * .23);
    p.bezierCurveTo(x - size * .70, y - size * .26, x - sign * size * .08, y - size * 1.18, x + sign * size * .30, y - size * 1.43);
    p.bezierCurveTo(x + size * .07, y - size * .92, x + size * .70, y - size * .23, x + size * .48, y + size * .24);
    p.quadraticCurveTo(x, y + size * .53, x - size * .52, y + size * .23); p.closePath();
    const g = ctx.createLinearGradient(x - size * .6, y, x + size * .6, y);
    g.addColorStop(0, '#e79425'); g.addColorStop(.35, '#ffe087'); g.addColorStop(.68, '#fcb631'); g.addColorStop(1, '#b96621');
    ctx.fillStyle = g; ctx.fill(p); stroke(ctx, p, '#b36523', 1.3);
    ctx.save(); ctx.clip(p);
    for (let i = 1; i < 4; i++) {
      const line = new Path2D(), yy = y - size * i * .3;
      line.moveTo(x - size, yy); line.quadraticCurveTo(x, yy + size * .25, x + size, yy);
      stroke(ctx, line, 'rgba(172,92,24,.55)', 1.4);
    }
    ctx.restore();
  }
}

function disasterFace(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const ink = '#46233a';
  for (const sign of [-1, 1]) {
    const ex = x + sign * size * .34, ey = y - size * .12;
    ellipse(ctx, ex, ey, size * .13, size * .19, ink);
    ellipse(ctx, ex - size * .035, ey - size * .065, size * .045, size * .063, '#fff3db');
    ellipse(ctx, x + sign * size * .58, y + size * .13, size * .15, size * .064, '#f77486');
  }
  const mouth = new Path2D();
  mouth.moveTo(x - size * .13, y + size * .18);
  mouth.quadraticCurveTo(x, y + size * .02, x + size * .13, y + size * .18);
  mouth.quadraticCurveTo(x + size * .16, y + size * .46, x, y + size * .47);
  mouth.quadraticCurveTo(x - size * .16, y + size * .46, x - size * .13, y + size * .18);
  ctx.fillStyle = '#73314b'; ctx.fill(mouth); stroke(ctx, mouth, ink, 1.4);
  ellipse(ctx, x, y + size * .38, size * .09, size * .046, '#ef7392');
}

function volcano(ctx: CanvasRenderingContext2D, q: Piece) {
  const x = q.x, y = q.y - q.ry * .22;
  ellipse(ctx, x, y, q.rx * .34, q.ry * .32, '#c35874');
  ellipse(ctx, x, y + q.ry * .045, q.rx * .24, q.ry * .19, '#733555');
  const g = ctx.createLinearGradient(x, y - q.ry * 1.1, x, y + q.ry * .3);
  g.addColorStop(0, '#ffabc9'); g.addColorStop(.48, '#ff639e'); g.addColorStop(1, '#e5417b');
  for (const u of [-.74, .69]) {
    const xx = x + q.rx * u, yy = q.y + q.ry * .64, end = yy + q.depth * .50;
    const flow = new Path2D();
    flow.moveTo(x + q.rx * u * .32, y + q.ry * .11);
    flow.quadraticCurveTo(xx - 13, y + q.ry * .27, xx - 15, yy - 9);
    flow.quadraticCurveTo(xx, yy + 1, xx + 15, yy - 9);
    flow.quadraticCurveTo(xx + 6, y + q.ry * .30, x + q.rx * u * .32, y + q.ry * .11);
    flow.closePath(); ctx.fillStyle = g; ctx.fill(flow);
    const drip = new Path2D(); drip.moveTo(xx - 15, yy - 9);
    drip.bezierCurveTo(xx - 6, yy + 5, xx - 11, end - 4, xx - 2, end);
    drip.quadraticCurveTo(xx + 9, end + 4, xx + 8, end - 7);
    drip.bezierCurveTo(xx + 8, yy + 5, xx + 10, yy - 1, xx + 15, yy - 9);
    const fill = new Path2D(drip); fill.closePath(); ctx.fillStyle = g; ctx.fill(fill);
    stroke(ctx, drip, 'rgba(189,61,112,.40)', 1.2);
    const shine = new Path2D(); shine.moveTo(xx - 3, yy + 4);
    shine.quadraticCurveTo(xx - 5, yy + 11, xx - 2, end - 5);
    stroke(ctx, shine, 'rgba(255,208,225,.74)', 2);
  }
  for (let i = -2; i <= 2; i++) {
    const dx = i * q.rx * .26, h = q.ry * (1.08 - Math.abs(i) * .22);
    const p = new Path2D();
    p.moveTo(x + i * 2, y + q.ry * .08);
    p.bezierCurveTo(x + dx * .05, y - h * .55, x + dx * .58, y - h * 1.14, x + dx, y - h);
    p.bezierCurveTo(x + dx * 1.23, y - h * .91, x + dx * .94, y - h * .67, x + dx * .81, y - h * .72);
    p.bezierCurveTo(x + dx * .42, y - h * .76, x + i * 3, y - h * .2, x + i * 2, y + q.ry * .08);
    ctx.fillStyle = g; ctx.fill(p); stroke(ctx, p, 'rgba(197,54,112,.65)', 1.2);
    ellipse(ctx, x + dx * 1.23, y - h * 1.18, 3.6, 2.7, '#ff8db7', -.5);
  }
  disasterFace(ctx, x, q.y + q.ry * .63, q.rx * .29);
}

function glitterBurst(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec) {
  const x = q.x, y = q.y - q.ry * .72;
  const r = random(8544);
  for (let i = 0; i < 7; i++) {
    const dx = (i - 3) * q.rx * .30, height = q.ry * (.90 - Math.abs(i - 3) * .13);
    const p = new Path2D(); p.moveTo(x + (i - 3) * 3, y + 8);
    p.bezierCurveTo(x + dx * .14, y - height * .69, x + dx * .68, y - height * 1.4, x + dx, y - height);
    p.quadraticCurveTo(x + dx * 1.12, y - height * .86, x + dx * .96, y - height * .86);
    stroke(ctx, p, 'rgba(145,63,116,.42)', 7);
    stroke(ctx, p, rainbow[i], 5); stroke(ctx, p, 'rgba(255,246,202,.75)', 1.3);
    sparkle(ctx, x + dx, y - height, 5 + (i % 3) * 2, '#ffe79d');
  }
  for (let i = 0; i < 40; i++) {
    const xx = x + (r() * 2 - 1) * q.rx * 1.06, yy = y - r() * q.ry * 1.3;
    sparkle(ctx, xx, yy, 1.4 + r() * 5, i % 3 ? '#ffe47c' : '#fff6d4');
  }
  if (s.magic) jewel(ctx, x, q.y - q.ry * .18, 15, '#55d8ee');
  disasterFace(ctx, x, q.y + q.ry * .37, q.rx * .30);
}

function paintIllustration(ctx: CanvasRenderingContext2D, s: FoodSpec, frame: Illustration) {
  frame.pieces.forEach((part, i) => {
    const { x, y, w, h, top } = part;
    paintSprite(ctx, s, frame, part);
    const q: Piece = {
      x,
      y: y + h * 0.42,
      rx: w * 0.48,
      ry: h * 0.37,
      depth: h * 0.15,
      shape: 'oval',
      seed: 173 + i * 127,
    };
    if (!s.disaster) {
      const mix = { ...s.mix };
      // The illustrated secret already contains its two signature ingredients.
      if (s.discovery === 'cloud') mix.marshmallows = 0;
      if (s.discovery === 'treasure') mix.candy = 0;
      mixIns(ctx, q, { ...s, mix }, top);
      if (!s.discovery) {
        for (const id of magicKeys) {
          if (!has(s, id) || id === 'pixieDust') continue;
          const single = { ...s, mix: { [id]: s.mix[id] } };
          if (id === 'moonFlour' && s.food === 'bread') {
            ctx.save();
            ctx.clip(top);
            spiral(ctx, x, y + h * 0.38, w * 0.16, h * 0.18);
            ctx.restore();
          } else if (id === 'rainbowMilk' && s.food === 'cake') rainbowBands(ctx, q, top);
          else magicGlaze(ctx, q, single, top);
        }
      }
    }
    if (has(s, 'pixieDust') || s.discovery) {
      for (let j = 0; j < 12; j++) {
        const a = (tau * j) / 12;
        const xx = x + w * 0.5 * Math.cos(a),
          yy = y + h * (0.5 + 0.48 * Math.sin(a));
        ctx.save();
        ctx.shadowColor = '#ffc52c';
        ctx.shadowBlur = 10;
        sparkle(ctx, xx, yy, w * (j % 3 === 0 ? 0.037 : 0.018), j % 2 ? '#ffdf5c' : '#fffde3');
        ctx.restore();
      }
    }
    paintExpression(ctx, s, frame, i);
    if (s.stage === 'burnt' && !s.disaster) {
      if (!frame.cookie && !frame.art.treat) {
        const size = Math.min(w * 0.31, h * 0.48);
        const cy = y + h * 0.58;
        for (const side of [-1, 1]) {
          ellipse(ctx, x + size * side * 0.43, cy, size * 0.28, size * 0.28, '#ffebc6');
          const eye = new Path2D();
          for (let j = 0; j <= 42; j++) {
            const t = j / 42,
              a = t * 11;
            eye.lineTo(x + size * side * 0.43 + size * 0.22 * t * Math.cos(a), cy + size * 0.22 * t * Math.sin(a));
          }
          stroke(ctx, eye, '#421936', size * 0.05);
        }
        ellipse(ctx, x, cy + 0.36 * size, 0.17 * size, 0.14 * size, '#ff8e99');
      }
      for (const side of [-1, 1]) {
        const curl = new Path2D();
        const a = x + side * w * 0.19;
        curl.moveTo(a, y + h * 0.1);
        curl.bezierCurveTo(a - 30, y - 12, a + 26, y - 10, a, y - 28);
        stroke(ctx, curl, 'rgba(226,217,226,.8)', w * 0.018);
      }
    }
  });
}

/** Draw one food on a transparent canvas, in a 600 by 400 logical coordinate space. */
export function drawFood(ctx: CanvasRenderingContext2D, spec: FoodSpec): void {
  const frame = illustration(spec);
  if (frame) return paintIllustration(ctx, spec, frame);
  // Keep the original silhouettes and icing coordinates for pre-V4 recipes.
  const c = (spec.discovery && secret(spec, spec.discovery) && secretCrust[spec.discovery])
    || (spec.food === 'bread' && breadCrust[spec.stage]) || palettes[spec.stage];
  const ps = pieces(spec);
  if (spec.spread) for (const q of ps) {
    q.x += (300 - q.x) * spec.spread * .32;
    q.rx *= 1 + .32 * spec.spread;
    q.ry *= 1 + .19 * spec.spread;
    q.depth *= 1 - .6 * spec.spread;
  }
  const craterCake = isDisaster(spec, 'cratercake') && spec.food === 'cake';
  const volcanoes = isDisaster(spec, 'cupcakevolcanoes') && spec.food === 'cupcakes';
  ctx.save();
  for (const q of ps) {
    const top = surface(q, 0, craterCake || volcanoes);
    shadow(ctx, q);
    if (spec.food === 'cupcakes' || spec.food === 'muffins') drawWrapper(ctx, q, spec);
    else drawBody(ctx, q, spec, c);
    drawTop(ctx, q, spec, c, craterCake || volcanoes);
    toastedSurface(ctx, q, top, spec, c);
    if (spec.food === 'bread') {
      if (secret(spec, 'cloud')) cloudPuffs(ctx, q, top);
      if (isDisaster(spec, 'balloonbread')) balloonFolds(ctx, q, top);
      if (spec.pan === 'sheet' && !isDisaster(spec, 'balloonbread') && !secret(spec, 'cloud')) dimples(ctx, q, spec, top, c);
      else if (!isDisaster(spec, 'balloonbread')) loafScores(ctx, q, spec, c, top);
      if (spec.magic && has(spec, 'moonFlour') && !secret(spec, 'cloud')) {
        ctx.save(); ctx.clip(top);
        spiral(ctx, q.x - q.rx * .62, q.y + q.ry * .32, q.rx * .23, q.ry * .40);
        ctx.restore();
      }
    }
    if (spec.food === 'cookies' && !isDisaster(spec, 'cookiepuddle') && !secret(spec, 'moonlight')) cookieBits(ctx, q, spec, top);
    if (spec.food === 'muffins') {
      if (spec.stage === 'rising' || spec.stage === 'perfect' || spec.stage === 'overbaked') muffinCrust(ctx, q, top, c);
    }
    if (spec.food === 'cake' || spec.food === 'cookies') dimples(ctx, q, spec, top, c);
    magicGlaze(ctx, q, spec, top);
    if (secret(spec, 'volcano')) rainbowVolcano(ctx, q, top);
    if (secret(spec, 'moonlight')) {
      ctx.save(); ctx.clip(top);
      for (const [u, v] of [[-.68, -.20], [-.46, .45], [.23, .72]]) {
        const x = q.x + u * q.rx, y = q.y + v * q.ry, star = starPath(x, y, q.rx * .105);
        ctx.fillStyle = '#ffd268'; ctx.fill(star); stroke(ctx, star, '#a96d39', 1.4);
        sparkle(ctx, x - 2, y - 3, 3, '#fff7d1');
      }
      ctx.restore();
    }
    if (secret(spec, 'galaxy')) galaxySwirl(ctx, q, top);
    if (secret(spec, 'treasure')) dragonScales(ctx, q, top);
    mixIns(ctx, q, spec, top);
    crackLines(ctx, q, top, c, spec.stage);
    if (spec.magic && has(spec, 'dragonEggs') && spec.food === 'muffins') dragonHorns(ctx, q);
    if (craterCake) {
      crater(ctx, q, c);
      disasterFace(ctx, q.x, q.y + q.ry + q.depth * .43, 42);
    }
    if (isDisaster(spec, 'balloonbread') && spec.food === 'bread') {
      disasterFace(ctx, q.x + q.rx * .29, q.y + q.ry * .36, q.rx * .22);
    }
    if (isDisaster(spec, 'cookiepuddle') && spec.food === 'cookies') {
      rainbowSpill(ctx, q, top);
      puddleDrips(ctx, q);
      disasterFace(ctx, q.x, q.y, q.rx * .20);
    }
    if (volcanoes) volcano(ctx, q);
    if (!spec.holdGlitter && isDisaster(spec, 'glittermuffin') && spec.food === 'muffins') glitterBurst(ctx, q, spec);
  }
  ctx.restore();
}
