/** Canvas food illustrations. All coordinates are in a 600 by 400 drawing space. */
export interface FoodSpec {
  food: 'cake' | 'bread' | 'cookies' | 'cupcakes' | 'muffins';
  pan: 'round' | 'heart' | 'loaf' | 'sheet' | 'tin';
  stage: 'raw' | 'underbaked' | 'rising' | 'perfect' | 'overbaked' | 'burnt';
  disaster: string | null;
  magic: boolean;
  mix: Record<string, number>;
  /** Seconds elapsed and position on the oven timer, respectively. */
  time?: number;
  progress?: number;
}

type Shape = 'oval' | 'heart' | 'rect' | 'loaf' | 'dome' | 'puddle';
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
    const shape: Shape = isDisaster(s, 'cratercake') ? 'oval' : s.pan === 'heart' ? 'heart' : s.pan === 'sheet' || s.pan === 'loaf' ? 'rect' : 'oval';
    return [{ shape, x: 300, y: 225 - 65 * rise, rx: 222, ry: 88 + 28 * rise,
      depth: 12 + 78 * rise, seed: 173 }];
  }
  if (s.food === 'bread') {
    const balloon = isDisaster(s, 'balloonbread');
    const flat = s.pan === 'sheet' && !balloon;
    const shape: Shape = flat ? 'puddle' : s.pan === 'heart' ? 'heart' : 'loaf';
    return [{ shape: balloon ? 'loaf' : shape, x: 300, y: flat ? 203 - 25 * rise : 226 - (balloon ? 49 : 65) * rise,
      rx: flat ? 224 : balloon ? 211 : 205, ry: flat ? 97 + 13 * rise : 72 + (balloon ? 62 : 51) * rise,
      depth: flat ? 8 + 16 * rise : 12 + 54 * rise, seed: 284 }];
  }
  if (s.food === 'cookies') {
    if (isDisaster(s, 'cookiepuddle')) return [{ shape: 'puddle', x: 300, y: 212, rx: 233, ry: 126, depth: 9, seed: 519 }];
    if (s.pan === 'round' || s.pan === 'heart') {
      return [{ shape: s.pan === 'heart' ? 'heart' : 'oval', x: 300, y: 203 - 22 * rise,
        rx: 216 + (1 - rise) * 9, ry: 100 + 17 * rise, depth: 7 + 24 * rise, seed: 318 }];
    }
    return [
      { shape: 'oval', x: 167, y: 139, rx: 107, ry: 59 + 8 * rise, depth: 6 + 19 * rise, seed: 318 },
      { shape: 'oval', x: 419, y: 142, rx: 107, ry: 59 + 8 * rise, depth: 6 + 19 * rise, seed: 512 },
      { shape: 'oval', x: 300, y: 251, rx: 115, ry: 64 + 9 * rise, depth: 6 + 20 * rise, seed: 714 },
    ];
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

function drawBody(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec, c: Colors) {
  const vol = volumePath(q);
  const g = ctx.createLinearGradient(q.x, q.y - q.ry * .1, q.x, q.y + q.ry + q.depth);
  g.addColorStop(0, c.edge); g.addColorStop(.53, c.side);
  g.addColorStop(.77, c.side); g.addColorStop(1, c.dark);
  ctx.fillStyle = g; ctx.fill(vol);
  if (s.magic && has(s, 'rainbowMilk') && s.food === 'cake') rainbowBands(ctx, q, vol);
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
    p.moveTo(x - r, y + r * .12); p.lineTo(x - r * .6, y - r * .64);
    p.lineTo(x + r * .08, y - r * .83); p.lineTo(x + r * .83, y - r * .34);
    p.lineTo(x + r * .86, y + r * .39); p.lineTo(x - r * .13, y + r * .61); p.closePath();
    ctx.fillStyle = '#773421'; ctx.fill(p);
    const f = new Path2D(); f.moveTo(x - r * .80, y + r * .08); f.lineTo(x - r * .50, y - r * .52);
    f.lineTo(x + r * .08, y - r * .68); f.lineTo(x + r * .64, y - r * .26); f.closePath();
    ctx.fillStyle = '#ac5b32'; ctx.fill(f);
    stroke(ctx, f, 'rgba(255,186,99,.50)', .9);
  }
}

function cookieBits(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec, path: Path2D) {
  const r = random(q.seed + 90);
  const colors = ['#f53f65', '#ffb32e', '#51cc6d', '#35aee9', '#af57e7'];
  ctx.save(); ctx.clip(path);
  const n = Math.max(8, Math.round(q.rx * q.ry / 1000));
  for (let i = 0; i < n; i++) {
    const t = i * 2.39996 + r() * .44;
    const d = Math.sqrt((i + .5) / n) * .90;
    const x = q.x + Math.cos(t) * q.rx * d, y = q.y + Math.sin(t) * q.ry * d;
    const size = Math.min(q.rx * .105, 8 + r() * 5);
    const candy = i % 3 === 0 && s.stage !== 'burnt';
    candyChip(ctx, x, y, size, colors[i % colors.length], candy);
  }
  ctx.restore();
}

function muffinBits(ctx: CanvasRenderingContext2D, q: Piece, s: FoodSpec, path: Path2D) {
  const r = random(q.seed + 155);
  ctx.save(); ctx.clip(path);
  for (let i = 0; i < 6; i++) {
    const t = i * 2.39996 + .2, d = Math.sqrt((i + .7) / 6) * .78;
    const x = q.x + Math.cos(t) * q.rx * d, y = q.y + Math.sin(t) * q.ry * d;
    const a = 5 + r() * 4;
    ellipse(ctx, x, y + 1.7, a * 1.30, a * .85, '#ab5c37', -.3);
    const g = ctx.createRadialGradient(x - a * .3, y - a * .3, .5, x, y, a);
    g.addColorStop(0, '#a969ae'); g.addColorStop(.4, '#79427f'); g.addColorStop(1, '#462653');
    ctx.beginPath(); ctx.ellipse(x, y, a, a * .70, -.3, 0, tau); ctx.fillStyle = g; ctx.fill();
    ellipse(ctx, x - a * .25, y - a * .27, a * .24, a * .09, '#e1adcf', -.3);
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
    stroke(ctx, p, rainbow[i], 4.5); stroke(ctx, p, 'rgba(255,246,202,.75)', 1.3);
  }
  for (let i = 0; i < 40; i++) {
    const xx = x + (r() * 2 - 1) * q.rx * 1.06, yy = y - r() * q.ry * 1.3;
    sparkle(ctx, xx, yy, 1.4 + r() * 5, i % 3 ? '#ffe47c' : '#fff6d4');
  }
  if (s.magic) jewel(ctx, x, q.y - q.ry * .18, 15, '#55d8ee');
  disasterFace(ctx, x, q.y + q.ry * .37, q.rx * .30);
}

/** Draw one food on a transparent canvas, in a 600 by 400 logical coordinate space. */
export function drawFood(ctx: CanvasRenderingContext2D, spec: FoodSpec): void {
  const c = (spec.food === 'bread' && breadCrust[spec.stage]) || palettes[spec.stage];
  const ps = pieces(spec);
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
      if (spec.pan === 'sheet' && !isDisaster(spec, 'balloonbread')) dimples(ctx, q, spec, top, c);
      else loafScores(ctx, q, spec, c, top);
      if (spec.magic && has(spec, 'moonFlour')) {
        ctx.save(); ctx.clip(top);
        spiral(ctx, q.x - q.rx * .62, q.y + q.ry * .32, q.rx * .23, q.ry * .40);
        ctx.restore();
      }
    }
    if (spec.food === 'cookies' && !isDisaster(spec, 'cookiepuddle')) cookieBits(ctx, q, spec, top);
    if (spec.food === 'muffins') {
      if (spec.stage === 'rising' || spec.stage === 'perfect' || spec.stage === 'overbaked') muffinCrust(ctx, q, top, c);
      muffinBits(ctx, q, spec, top);
    }
    if (spec.food === 'cake' || spec.food === 'cookies') dimples(ctx, q, spec, top, c);
    magicGlaze(ctx, q, spec, top);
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
      disasterFace(ctx, q.x, q.y, q.rx * .20);
    }
    if (volcanoes) volcano(ctx, q);
    if (isDisaster(spec, 'glittermuffin') && spec.food === 'muffins') glitterBurst(ctx, q, spec);
  }
  ctx.restore();
}
