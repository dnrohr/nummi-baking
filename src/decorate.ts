import { lesson } from "./appearance";
import { mitt } from './oven-mitt';
import { drawFood, topPath } from './food';
import type { Creation, Mark, Point } from './state';
import './decorate.css';

const frosting = [
  { name: 'Vanilla', dark: '#d49a83', mid: '#fff3dc', light: '#fffef4' },
  { name: 'Pink', dark: '#b82c72', mid: '#ff79b7', light: '#ffd5e8' },
  { name: 'Lilac', dark: '#703da7', mid: '#b775ec', light: '#ecd6ff' },
  { name: 'Blue', dark: '#2474ae', mid: '#55bffd', light: '#caf3ff' },
  { name: 'Mint', dark: '#24896e', mid: '#5fe0a5', light: '#ceffe0' },
  { name: 'Lemon', dark: '#c28a24', mid: '#ffda48', light: '#fff5b1' },
  { name: 'Chocolate', dark: '#693d38', mid: '#a8694c', light: '#edba86' },
  { name: 'Coral', dark: '#ba503e', mid: '#ff876b', light: '#ffd2ae' },
  { name: 'Turquoise', dark: '#178a91', mid: '#3bcfcd', light: '#b9fff0' },
] as const;
const rainbow = ['#ff679f', '#ff9651', '#ffe25b', '#66db89', '#52cce9', '#8474ef', '#d575e7'];
const names = [...frosting.map(c => c.name), 'Rainbow frosting', 'Glitter', 'Gem', 'Rainbow topper'];

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string | CanvasGradient, ry = r) {
  ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
}
function twinkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * .15, y - r * .13, x + r * .77, y);
  ctx.quadraticCurveTo(x + r * .15, y + r * .13, x, y + r);
  ctx.quadraticCurveTo(x - r * .15, y + r * .13, x - r * .77, y);
  ctx.quadraticCurveTo(x - r * .15, y - r * .13, x, y - r);
  ctx.fillStyle = color; ctx.fill();
}
function pathLine(points: Point[], dy = 0): Path2D {
  const p = new Path2D();
  p.moveTo(points[0][0], points[0][1] + dy);
  if (points.length === 1) { p.lineTo(points[0][0] + .01, points[0][1] + dy); return p; }
  for (let i = 1; i < points.length - 1; i++) {
    p.quadraticCurveTo(points[i][0], points[i][1] + dy,
      (points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2 + dy);
  }
  const last = points[points.length - 1]; p.lineTo(last[0], last[1] + dy);
  return p;
}
function line(ctx: CanvasRenderingContext2D, p: Path2D, color: string | CanvasGradient, width: number) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = width;
  ctx.strokeStyle = color; ctx.stroke(p);
}
function piping(ctx: CanvasRenderingContext2D, m: Mark) {
  const points = m.points;
  if (!points.length) return;
  const color = frosting[m.brush] || frosting[1];
  let mid: string | CanvasGradient = color.mid;
  if (m.brush === 9) {
    const xs = points.map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs);
    const g = ctx.createLinearGradient(lo - (hi - lo < 15 ? 15 : 0), 0, hi + (hi - lo < 15 ? 15 : 0), 0);
    rainbow.forEach((c, i) => g.addColorStop(i / (rainbow.length - 1), c)); mid = g;
  }
  if (points.length === 1) {
    const [x, y] = points[0];
    dot(ctx, x, y + 3, 12.5, 'rgba(100,43,48,.34)', 9);
    const g = ctx.createRadialGradient(x - 4, y - 5, 1, x + 2, y + 3, 14);
    g.addColorStop(0, m.brush === 9 ? '#fff3b2' : color.light);
    g.addColorStop(.48, m.brush === 9 ? '#ff8caa' : color.mid);
    g.addColorStop(1, m.brush === 9 ? '#a95ed5' : color.dark);
    dot(ctx, x, y, 12, g, 10);
    const curl = new Path2D();
    curl.moveTo(x - 8, y + 1); curl.bezierCurveTo(x - 4, y - 6, x + 6, y - 7, x + 7, y - 2);
    curl.bezierCurveTo(x + 7, y + 2, x, y + 4, x - 3, y + 2);
    line(ctx, curl, 'rgba(255,255,238,.58)', 1.8);
    return;
  }
  line(ctx, pathLine(points, 3), 'rgba(100,43,48,.31)', 24);
  line(ctx, pathLine(points, 1), m.brush === 9 ? '#b6589c' : color.dark, 22);
  line(ctx, pathLine(points), mid, 19);
  line(ctx, pathLine(points, -4), m.brush === 9 ? 'rgba(255,248,212,.36)' : color.light, 3.6);
  // Curved seams follow the direction of the piping nozzle.
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
    if (!len) continue;
    for (let d = 8 - carry; d < len; d += 9) {
      const x = ax + dx * d / len, y = ay + dy * d / len;
      const nx = -dy / len, ny = dx / len, tx = dx / len, ty = dy / len;
      const ridge = new Path2D();
      ridge.moveTo(x - nx * 7 - tx * 3, y - ny * 7 - ty * 3);
      ridge.quadraticCurveTo(x + tx * 3, y + ty * 3, x + nx * 7 + tx * 3, y + ny * 7 + ty * 3);
      line(ctx, ridge, 'rgba(110,47,68,.17)', 1.5);
    }
    carry = (carry + len) % 9;
  }
}
function glitter(ctx: CanvasRenderingContext2D, m: Mark) {
  for (const [x, y] of m.points) {
    let s = ((Math.round(x * 731) ^ Math.round(y * 311)) >>> 0) || 1;
    const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 9; i++) {
      const xx = x + (rand() - .5) * 24, yy = y + (rand() - .5) * 19;
      if (i < 2) twinkle(ctx, xx, yy, 2.5 + rand() * 3.5, i ? '#fff9c1' : '#fff8ed');
      else dot(ctx, xx, yy, .7 + rand() * 1.1, rainbow[Math.floor(rand() * rainbow.length)], .8);
    }
  }
}
function gem(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const p = new Path2D();
  p.moveTo(x, y - 17); p.lineTo(x + 13, y - 6); p.lineTo(x + 10, y + 6);
  p.lineTo(x, y + 17); p.lineTo(x - 13, y + 4); p.lineTo(x - 13, y - 6); p.closePath();
  ctx.save(); ctx.translate(1, 3); ctx.fillStyle = 'rgba(82,42,68,.32)'; ctx.fill(p); ctx.restore();
  const g = ctx.createLinearGradient(x - 13, y - 15, x + 13, y + 16);
  g.addColorStop(0, '#befaff'); g.addColorStop(.38, '#50d5e6'); g.addColorStop(1, '#6646b7');
  ctx.fillStyle = g; ctx.fill(p); line(ctx, p, '#ffc866', 2);
  const f = new Path2D();
  f.moveTo(x, y - 14); f.lineTo(x - 5, y - 5); f.lineTo(x - 11, y - 6); f.closePath();
  ctx.fillStyle = '#efffff'; ctx.fill(f);
  const h = new Path2D();
  h.moveTo(x - 5, y - 5); h.lineTo(x + 9, y - 5); h.lineTo(x, y + 13); h.closePath();
  ctx.fillStyle = 'rgba(207,255,255,.48)'; ctx.fill(h);
  twinkle(ctx, x - 6, y - 8, 4, '#fffce2');
}
function rainbowTop(ctx: CanvasRenderingContext2D, x: number, y: number) {
  for (let i = 0; i < rainbow.length; i++) {
    const p = new Path2D();
    const r = 26 - i * 3.1;
    p.ellipse(x, y + 8, r, r * .79, 0, Math.PI, 2 * Math.PI);
    line(ctx, p, rainbow[i], 3.8);
  }
  for (const xx of [x - 24, x + 24]) {
    dot(ctx, xx, y + 9, 9, '#d2c6e6', 5);
    dot(ctx, xx - 4, y + 6, 5, '#fff9eb', 4);
    dot(ctx, xx + 2, y + 5, 6, '#fffdf3', 5);
    dot(ctx, xx + 5, y + 8, 5, '#f8edec', 4);
  }
  twinkle(ctx, x - 5, y - 15, 4, '#fff6af');
}

/** Paint in the logical 600 × 400 coordinate system. The caller clears and scales the canvas. */
export function paint(ctx: CanvasRenderingContext2D, creation: Creation) {
  drawFood(ctx, creation);
  const top = topPath(creation);
  for (const m of creation.marks) {
    if (!m.points.length) continue;
    ctx.save();
    if (m.brush <= 10) ctx.clip(top);
    if (m.brush >= 0 && m.brush <= 9) piping(ctx, m);
    else if (m.brush === 10) glitter(ctx, m);
    else if (m.brush === 11) for (const [x, y] of m.points) gem(ctx, x, y);
    else if (m.brush === 12) for (const [x, y] of m.points) rainbowTop(ctx, x, y);
    ctx.restore();
  }
}

const copy = (marks: Mark[]): Mark[] => marks.map(m => ({ brush: m.brush, points: m.points.map(([x, y]) => [x, y]) }));
function replace(target: Mark[], source: Mark[]) { target.splice(0, target.length, ...copy(source)); }
function distance(p: Point, a: Point, b: Point) {
  const dx = b[0] - a[0], dy = b[1] - a[1], den = dx * dx + dy * dy;
  const t = den ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / den)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
function nearest(marks: Mark[], p: Point): number {
  let best = -1, limit = 22;
  marks.forEach((m, i) => {
    for (let j = 0; j < m.points.length; j++) {
      const d = distance(p, m.points[j], m.points[Math.max(0, j - 1)]);
      if (d <= limit) { best = i; limit = d; }
    }
  });
  return best;
}

const stand = `<svg class="decorate-stand" viewBox="0 0 600 465" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="dec-stand-g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#81f0d6"/><stop offset=".43" stop-color="#19bcb3"/><stop offset="1" stop-color="#087d88"/></linearGradient>
    <linearGradient id="dec-plate-g" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#b9ffec"/><stop offset=".35" stop-color="#60e5d7"/><stop offset=".78" stop-color="#20bdb6"/><stop offset="1" stop-color="#07878d"/></linearGradient>
    <linearGradient id="dec-gold-g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff1ab"/><stop offset=".45" stop-color="#ffc458"/><stop offset="1" stop-color="#bd7726"/></linearGradient>
  </defs>
  <ellipse cx="300" cy="444" rx="150" ry="15" fill="#833b2c" opacity=".23"/>
  <path d="M223 417 Q235 398 257 389 L268 361 L332 361 L343 389 Q365 398 377 417 Q383 435 300 439 Q217 435 223 417Z" fill="url(#dec-stand-g)" stroke="#087e79" stroke-width="4"/>
  <path d="M229 418 Q300 438 371 418" fill="none" stroke="#ffda82" stroke-width="5"/>
  <path d="M254 395 Q300 410 346 395" fill="none" stroke="#a9ffe3" stroke-width="4" opacity=".7"/>
  <path d="M25 330 Q25 373 77 383 Q94 397 120 390 Q150 405 180 394 Q210 408 240 398 Q270 410 300 400 Q330 410 360 398 Q390 408 420 394 Q450 405 480 390 Q506 397 523 383 Q575 373 575 330Z" fill="url(#dec-gold-g)" stroke="#a65b2b" stroke-width="3"/>
  <ellipse cx="300" cy="326" rx="276" ry="61" fill="url(#dec-plate-g)" stroke="#087f7c" stroke-width="4"/>
  <ellipse cx="300" cy="323" rx="256" ry="49" fill="none" stroke="#b5ffec" stroke-width="3"/>
  <ellipse cx="300" cy="323" rx="237" ry="41" fill="none" stroke="#068d8a" stroke-width="2" opacity=".45"/>
  <path d="M56 344 Q300 422 544 344" fill="none" stroke="#fff2b0" stroke-width="3" opacity=".8"/>
</svg>`;

function toolIcon(i: number) {
  if (i < 10) {
    const c = frosting[i];
    const colors = c ? [c.dark, c.mid, c.light] : rainbow.slice(0, 3);
    return `<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M7 28 Q13 13 26 19 T52 17" fill="none" stroke="${colors[0]}" stroke-width="15" stroke-linecap="round"/><path d="M7 25 Q13 10 26 16 T52 14" fill="none" stroke="${colors[1]}" stroke-width="13" stroke-linecap="round"/><path d="M9 21 Q15 10 26 13 T51 11" fill="none" stroke="${colors[2]}" stroke-width="3" stroke-linecap="round"/></svg>`;
  }
  if (i === 10) return '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M29 2 Q31 16 43 20 Q31 23 29 38 Q26 24 15 20 Q26 16 29 2Z" fill="#ffdb67" stroke="#be7833" stroke-width="2"/><path d="M48 4 L50 10 L56 12 L50 14 L48 20 L46 14 L40 12 L46 10Z" fill="#fff8ce"/></svg>';
  if (i === 11) return '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M30 2 L46 14 L43 24 L30 38 L15 23 L14 14Z" fill="#55cfe7" stroke="#dc9b38" stroke-width="2"/><path d="M30 3 L23 15 L15 14Z" fill="#edffff"/><path d="M23 15 L42 15 L30 36Z" fill="#9ceaf3"/></svg>';
  return '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M9 30 A21 23 0 0 1 51 30" fill="none" stroke="#f366a8" stroke-width="6"/><path d="M14 30 A16 18 0 0 1 46 30" fill="none" stroke="#ffbf49" stroke-width="5"/><path d="M18 30 A12 13 0 0 1 42 30" fill="none" stroke="#68d79d" stroke-width="4"/><path d="M22 30 A8 8 0 0 1 38 30" fill="none" stroke="#51bdf0" stroke-width="4"/><g fill="#fff7e8" stroke="#d3a8c2"><ellipse cx="11" cy="32" rx="9" ry="4"/><ellipse cx="49" cy="32" rx="9" ry="4"/></g></svg>';
}

/** Create a decoration workspace. The creation's marks array remains the same object. */
export function decorate(root: HTMLElement, creation: Creation, done: () => void, sound: (kind: string) => void, bakeLonger?: () => void): () => void {
  const scene = document.createElement('section'); scene.className = 'decorate-scene';
  scene.innerHTML = `<header class="decorate-heading"><span>Finishing station</span><h2>Decorate</h2></header>
    <div class="decorate-stage">${stand}<canvas class="decorate-canvas" width="1200" height="800" tabindex="0" aria-label="Decorate your bake. Choose a tool, then draw or place it on the food."></canvas></div>
    <aside class="decorate-palette"><h3>Frosting</h3><div class="decorate-colors"></div></aside>
    <aside class="decorate-toppers"><h3>Toppers</h3><div class="decorate-topper-tools"></div></aside>
    <div class="decorate-controls"><div class="decorate-edit-tools"></div><div class="decorate-history"></div><button class="decorate-done" type="button">Done</button></div>
    <p class="decorate-caption"></p>`;
  root.replaceChildren(scene);
  const canvas = scene.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => scene.remove();
  const caption = scene.querySelector<HTMLElement>('.decorate-caption')!;
  caption.textContent = creation.name;
  if (creation.artVersion != null) {
    const note=document.createElement("span");
    note.className="decorate-lesson";
    note.textContent=lesson(creation);
    scene.append(note);
  }
  const colorBox = scene.querySelector('.decorate-colors')!, topperBox = scene.querySelector('.decorate-topper-tools')!;
  const editBox = scene.querySelector('.decorate-edit-tools')!, historyBox = scene.querySelector('.decorate-history')!;
  let tool: number | 'move' | 'remove' = 1, selected = -1;
  const past: Mark[][] = [], future: Mark[][] = [];
  const back = document.createElement('button');
  const reason = document.createElement('span');
  if (bakeLonger) {
    const box = document.createElement('div');
    box.className = 'decorate-oven';
    back.className = 'sweet';
    back.type = 'button';
    back.innerHTML = mitt + '<span>Back to Oven</span>';
    reason.id = 'oven-hint';
    reason.setAttribute('role', 'status');
    back.setAttribute('aria-describedby', reason.id);
    back.onclick = () => {
      if (creation.stage !== 'burnt' && !creation.marks.length) bakeLonger();
    };
    box.append(back, reason);
    scene.append(box);
  }
  const choices: HTMLButtonElement[] = [];
  const makeButton = (parent: Element, label: string, icon: string, action: () => void) => {
    const b = document.createElement('button'); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label);
    b.innerHTML = icon; b.addEventListener('click', action); parent.append(b); return b;
  };
  const update = () => {
    choices.forEach((b, i) => {
      const active = tool === i || (i === 13 && tool === 'move') || (i === 14 && tool === 'remove');
      b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active));
    });
    undo.disabled = !past.length; redo.disabled = !future.length; clear.disabled = !creation.marks.length;
    const message = creation.stage === 'burnt' ? 'Already burnt!'
      : creation.marks.length ? 'Remove decorations to bake longer.' : '';
    back.disabled = !!message;
    if (reason.textContent !== message) reason.textContent = message;
  };
  const redraw = () => {
    ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, 600, 400); paint(ctx, creation);
    if (tool === 'move' && selected >= 0 && creation.marks[selected]) {
      const ps = creation.marks[selected].points;
      if (ps.length) {
        const xs = ps.map(p => p[0]), ys = ps.map(p => p[1]);
        ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#7b3e88'; ctx.lineWidth = 1.5;
        const x = Math.min(...xs) - 16, y = Math.min(...ys) - 16;
        ctx.strokeRect(x, y, Math.max(...xs) - x + 16, Math.max(...ys) - y + 16); ctx.restore();
      }
    }
  };
  const commit = (before: Mark[]) => {
    past.push(before); if (past.length > 80) past.shift();
    future.length = 0; update();
  };
  const choose = (v: number | 'move' | 'remove') => {
    tool = v; selected = -1; update(); redraw(); sound('tap');
  };
  for (let i = 0; i < 13; i++) {
    const b = makeButton(i < 10 ? colorBox : topperBox, names[i], toolIcon(i), () => choose(i));
    b.className = 'decorate-swatch';
    const label = document.createElement('span'); label.textContent = names[i]; b.append(label);
    choices.push(b);
  }
  const editTools = [
    ['Move', 'move', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L8 6 H11 V11 H6 V8 L2 12 L6 16 V13 H11 V18 H8 L12 22 L16 18 H13 V13 H18 V16 L22 12 L18 8 V11 H13 V6 H16Z" fill="currentColor"/></svg>'],
    ['Remove', 'remove', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7 H18 L17 21 H7Z M4 5 H20 M9 4 V2 H15 V4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'],
  ] as const;
  for (const [label, value, icon] of editTools) {
    const b = makeButton(editBox, label, icon + '<span>' + label + '</span>', () => choose(value));
    choices.push(b);
  }
  const undo = makeButton(historyBox, 'Undo', 'Undo', () => {
    if (!past.length) return;
    future.push(copy(creation.marks)); replace(creation.marks, past.pop()!);
    selected = -1; update(); redraw(); sound('tap');
  });
  const redo = makeButton(historyBox, 'Redo', 'Redo', () => {
    if (!future.length) return;
    past.push(copy(creation.marks)); replace(creation.marks, future.pop()!);
    selected = -1; update(); redraw(); sound('tap');
  });
  const clear = makeButton(historyBox, 'Clear all decorations', 'Clear', () => {
    if (!creation.marks.length) return;
    const before = copy(creation.marks); creation.marks.splice(0);
    selected = -1; commit(before); redraw(); sound('tap');
  });
  const doneButton = scene.querySelector<HTMLButtonElement>('.decorate-done')!;
  const finish = () => { sound('tap'); done(); };
  doneButton.addEventListener('click', finish);
  const coords = (e: PointerEvent): Point => {
    const rect = canvas.getBoundingClientRect();
    return [Math.max(0, Math.min(600, (e.clientX - rect.left) * 600 / (rect.width || 1))),
      Math.max(0, Math.min(400, (e.clientY - rect.top) * 400 / (rect.height || 1)))];
  };
  const surface = topPath(creation);
  const onFood = (p: Point) => {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const inside = ctx.isPointInPath(surface, p[0], p[1]); ctx.restore(); return inside;
  };
  let drag: { id: number; before: Mark[]; last: Point; index: number; moving: boolean; changed: boolean } | null = null;
  const down = (e: PointerEvent) => {
    if (drag || (e.button !== 0 && e.pointerType === 'mouse')) return;
    const p = coords(e);
    if (tool === 'move' || tool === 'remove') {
      const index = nearest(creation.marks, p);
      if (index < 0) return;
      if (tool === 'remove') {
        const before = copy(creation.marks); creation.marks.splice(index, 1);
        selected = -1; commit(before); redraw(); sound('tap'); return;
      }
      selected = index;
      drag = { id: e.pointerId, before: copy(creation.marks), last: p, index, moving: true, changed: false };
    } else {
      if (!onFood(p)) return;
      const before = copy(creation.marks);
      creation.marks.push({ brush: tool, points: [p] });
      update();
      drag = { id: e.pointerId, before, last: p, index: creation.marks.length - 1, moving: false, changed: true };
    }
    canvas.setPointerCapture?.(e.pointerId); e.preventDefault(); redraw(); sound('tap');
  };
  const move = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    const p = coords(e), dx = p[0] - drag.last[0], dy = p[1] - drag.last[1];
    if (Math.hypot(dx, dy) < 3) return;
    const m = creation.marks[drag.index];
    if (drag.moving) {
      if (!onFood(p)) return;
      const next = m.points.map(([x, y]) => [x + dx, y + dy] as Point);
      if (next.some(point => !onFood(point))) return;
      m.points = next; drag.changed = true;
    } else if (m.brush < 11 && onFood(p)) {
      if (m.points.length < 1200) m.points.push(p);
    } else if (m.brush >= 11 && onFood(p)) {
      // A topper follows the pointer until it is placed.
      m.points[0] = p;
    }
    drag.last = p; e.preventDefault(); redraw();
  };
  const end = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    if (e.type === 'pointercancel') replace(creation.marks, drag.before);
    else if (drag.changed) commit(drag.before);
    drag = null; update(); redraw();
  };
  const key = (e: KeyboardEvent) => {
    if (tool !== 'move' || selected < 0 || !creation.marks[selected]) return;
    const shifts: Record<string, Point> = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] };
    const d = shifts[e.key]; if (!d) return;
    const m = creation.marks[selected], next = m.points.map(([x, y]) => [x + d[0], y + d[1]] as Point);
    if (next.some(p => !onFood(p))) return;
    const before = copy(creation.marks); m.points = next; commit(before); redraw(); e.preventDefault();
  };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('keydown', key);
  update(); redraw();
  return () => {
    back.onclick = null;
    canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', end); canvas.removeEventListener('pointercancel', end);
    canvas.removeEventListener('keydown', key); doneButton.removeEventListener('click', finish); scene.remove();
  };
}
