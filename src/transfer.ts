import { companion } from "./companion";
import { appearance } from "./appearance";
import { batterAppearance, batterDetails, type BatterAppearance } from "./batter";
import type { Creation } from './state';
import type { Pan } from './engine';
import './transfer.css';

const tau = 2 * Math.PI;
const limit = (n: number) => Math.max(0, Math.min(1.24, n));
const panNames: Record<Pan, string> = {
  round: 'Cake pan', heart: 'Heart pan', loaf: 'Loaf pan', sheet: 'Baking sheet', tin: 'Cupcake tin',
};

function oval(x: number, y: number, a: number, b: number): Path2D {
  const p = new Path2D(); p.ellipse(x, y, a, b, 0, 0, tau); return p;
}
export function contour(pan: Pan, scale = 1, dy = 0): Path2D {
  const p = new Path2D(), x = 333, y = 265 + dy;
  const a = (pan === 'loaf' ? 167 : 228) * scale;
  const b = (pan === 'loaf' ? 91 : 105) * scale;
  const m = (u: number, v: number) => p.moveTo(x + u * a, y + v * b);
  const c = (u: number, v: number, w: number, z: number, t: number, k: number) =>
    p.bezierCurveTo(x + u * a, y + v * b, x + w * a, y + z * b, x + t * a, y + k * b);
  if (pan === 'round') return oval(x, y, a, b);
  if (pan === 'heart') {
    m(0, -.52); c(-.43, -1.36, -1.05, -.96, -1, -.22);
    c(-.96, .25, -.46, .66, 0, 1); c(.46, .66, .96, .25, 1, -.22);
    c(1.05, -.96, .43, -1.36, 0, -.52);
  } else {
    const skew = pan === 'sheet' || pan === 'tin' ? .12 : 0;
    m(-.78 + skew, -1);
    c(-1.00 + skew, -1, -1.03 + skew, -.76, -.98 + skew, -.46);
    c(-.95 + skew, -.08, -1, .51, -.94, .75);
    c(-.91, .98, -.73, 1, -.55, 1);
    c(-.11, 1.01, .52, 1.01, .75, .96);
    c(.96, .91, 1, .67, .98, .46);
    c(.98 + skew, .05, 1 + skew, -.58, .94 + skew, -.79);
    c(.89 + skew, -.98, .77 + skew, -1, .57 + skew, -1);
    c(.08 + skew, -1.01, -.54 + skew, -1.02, -.78 + skew, -1);
  }
  p.closePath(); return p;
}
function fill(ctx: CanvasRenderingContext2D, p: Path2D, color: string | CanvasGradient) {
  ctx.fillStyle = color; ctx.fill(p);
}
function stroke(ctx: CanvasRenderingContext2D, p: Path2D, color: string | CanvasGradient, width: number) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(p);
}
function glow(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, b: number, color: string) {
  fill(ctx, oval(x, y, a, b), color);
}
function panMetal(ctx: CanvasRenderingContext2D, pan: Pan) {
  const shadow = ctx.createRadialGradient(332, 400, 8, 332, 400, 250);
  shadow.addColorStop(0, 'rgba(94,45,41,.38)'); shadow.addColorStop(1, 'rgba(94,45,41,0)');
  ctx.save(); ctx.translate(332, 398); ctx.scale(1, .13); ctx.translate(-332, -398);
  fill(ctx, oval(332, 398, 250, 250), shadow); ctx.restore();
  const depth = pan === 'loaf' ? 62 : pan === 'sheet' ? 24 : 47;
  const body = new Path2D();
  for (let i = 0; i <= depth; i += 2) body.addPath(contour(pan, 1.035, i));
  const side = ctx.createLinearGradient(0, 224, 0, 417);
  side.addColorStop(0, '#65d8ce'); side.addColorStop(.52, '#139b9d');
  side.addColorStop(.78, '#28b5ad'); side.addColorStop(1, '#08707f');
  fill(ctx, body, side);
  ctx.save(); ctx.clip(body);
  for (let i = 0; i < 20; i++) {
    const x = 101 + i * 25, p = new Path2D();
    p.moveTo(x, 251); p.lineTo(x + 7, 420);
    stroke(ctx, p, i % 2 ? 'rgba(0,82,101,.20)' : 'rgba(190,255,231,.35)', i % 2 ? 3 : 4);
  }
  ctx.restore();
  const rim = contour(pan, 1.055);
  const gold = ctx.createLinearGradient(0, 145, 0, 385);
  gold.addColorStop(0, '#fff0a8'); gold.addColorStop(.38, '#f3a839');
  gold.addColorStop(.64, '#ffe38c'); gold.addColorStop(1, '#ba6d27');
  fill(ctx, rim, gold); stroke(ctx, rim, '#9c592b', 2.5);
  const inside = contour(pan, .975);
  const metal = ctx.createLinearGradient(155, 154, 488, 365);
  metal.addColorStop(0, '#187d87'); metal.addColorStop(.19, '#59c8c0');
  metal.addColorStop(.36, '#268e93'); metal.addColorStop(.58, '#78d6c3');
  metal.addColorStop(.80, '#16878c'); metal.addColorStop(1, '#0b687a');
  fill(ctx, inside, metal); stroke(ctx, inside, '#128681', 2);
  ctx.save(); ctx.clip(inside);
  stroke(ctx, contour(pan, .89, 2), 'rgba(196,255,220,.36)', 2);
  ctx.restore();
  if (pan === 'tin') {
    for (const [x, y] of wells()) {
      const cavity = oval(x, y, 72, 37);
      const g = ctx.createLinearGradient(x, y - 27, x, y + 27);
      g.addColorStop(0, '#075e72'); g.addColorStop(.55, '#147e87'); g.addColorStop(1, '#50b8ac');
      fill(ctx, cavity, g); stroke(ctx, cavity, '#a4e9cf', 2);
      stroke(ctx, oval(x, y + 1, 65, 30), 'rgba(3,78,93,.32)', 2);
    }
  }
}
function wells(): [number, number][] {
  return [[207, 227], [459, 227], [333, 303]];
}
function batterColor(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, look: BatterAppearance) {
  const g = ctx.createLinearGradient(x - a, y - a * .3, x + a, y + a * .4);
  const colors = look.magic
    ? ['#ff8eba', '#ffbe83', '#ffe27b', '#86ddaa', '#65cde5', '#b58de9']
    : [look.dark,look.light,look.light,look.dark];
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}
function batterDetail(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, b: number, seed: number) {
  let s = seed >>> 0;
  const rand = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 23; i++) {
    const xx = x + (rand() * 2 - 1) * a, yy = y + (rand() * 2 - 1) * b;
    const r = .8 + rand() * 2.5;
    glow(ctx, xx, yy + .7, r, r * .38, 'rgba(166,99,41,.24)');
    glow(ctx, xx - .3, yy - .3, r * .61, r * .19, 'rgba(255,249,199,.66)');
  }
}
function poured(ctx: CanvasRenderingContext2D, pan: Pan, amount: number, look: BatterAppearance, portions:number) {
  if (amount <= 0) return;
  const a = Math.min(1, amount / .94);
  if (pan === 'tin' || (pan==='sheet' && portions>1)) {
    wells().forEach(([x, y], i) => {
      const fraction = Math.max(0, Math.min(1, a * 1.26 - i * .052));
      if (!fraction) return;
      const p = oval(x, y + 5 * (1 - fraction), 69 * Math.sqrt(fraction), 34 * Math.sqrt(fraction));
      fill(ctx, p, batterColor(ctx, x, y, 70, look));
      ctx.save(); ctx.clip(p); batterDetail(ctx, x, y, 65, 33, 912 + i); batterDetails(ctx,look,x,y,65,33,1); ctx.restore();
      stroke(ctx, p, 'rgba(255,231,157,.60)', 1.5);
    });
  } else {
    const spread = .15 + .81 * Math.sqrt(a);
    const p = contour(pan, spread, 18 * (1 - a));
    ctx.save(); ctx.clip(contour(pan, .955));
    fill(ctx, p, batterColor(ctx, 333, 265, 220, look));
    ctx.save(); ctx.clip(p);
    batterDetail(ctx, 333, 265, 219, 101, 651);
    batterDetails(ctx,look,333,265,219,101,1);
    const shine = new Path2D();
    shine.moveTo(167, 257); shine.bezierCurveTo(208, 201, 269, 195, 329, 201);
    stroke(ctx, shine, 'rgba(255,250,207,'+look.gloss+')', 5);
    ctx.restore(); stroke(ctx, p, 'rgba(255,226,145,.54)', 2); ctx.restore();
  }
}
function overflow(ctx: CanvasRenderingContext2D, pan: Pan, amount: number, look: BatterAppearance) {
  const a = Math.min(1, (amount - 1.02) / .22);
  if (a <= 0) return;
  const g = batterColor(ctx, 333, 355, 220, look);
  for (const [i, x] of [178, 292, 421, 485].entries()) {
    const y = pan === 'sheet' ? 361 : 366 - Math.abs(x - 333) * .13;
    const h = (12 + (i % 3) * 10) * a;
    const p = new Path2D(); p.moveTo(x - 9, y - 9);
    p.bezierCurveTo(x - 4, y + 4, x - 10, y + h, x - 2, y + h + 3);
    p.bezierCurveTo(x + 10, y + h + 6, x + 6, y + 2, x + 13, y - 7); p.closePath();
    fill(ctx, p, g); stroke(ctx, p, 'rgba(177,105,46,.40)', 1);
    if (a > .7 && i % 2 === 0) glow(ctx, x + 2, y + h + 11, 6 * a, 2.5 * a, '#edbc72');
  }
}
function bowl(ctx: CanvasRenderingContext2D, amount: number, look: BatterAppearance) {
  ctx.save(); ctx.translate(692, 100); ctx.rotate(-.39);
  const body = new Path2D();
  body.moveTo(-104, 0); body.bezierCurveTo(-94, 54, -68, 78, -18, 82);
  body.bezierCurveTo(36, 87, 85, 63, 104, 0); body.closePath();
  const g = ctx.createLinearGradient(-100, 0, 100, 75);
  g.addColorStop(0, '#11958c'); g.addColorStop(.20, '#72e5ce');
  g.addColorStop(.48, '#2bc1b2'); g.addColorStop(.77, '#169e9c'); g.addColorStop(1, '#08717d');
  fill(ctx, body, g); stroke(ctx, body, '#087d79', 3);
  const band = new Path2D(); band.moveTo(-86, 44); band.bezierCurveTo(-33, 67, 36, 66, 80, 43);
  stroke(ctx, band, '#ffcf64', 5);
  const shine = new Path2D(); shine.moveTo(-79, 18); shine.quadraticCurveTo(-68, 41, -49, 48);
  stroke(ctx, shine, 'rgba(196,255,225,.7)', 4);
  const rim = oval(0, 0, 106, 34);
  fill(ctx, rim, '#ffcd72'); stroke(ctx, rim, '#9f702f', 2.5);
  const inside = oval(0, 0, 97, 27);
  const inner = ctx.createLinearGradient(0, -27, 0, 27);
  inner.addColorStop(0, '#176d75'); inner.addColorStop(1, '#47b4a5');
  fill(ctx, inside, inner);
  ctx.save(); ctx.clip(inside);
  const remaining = Math.max(.07, 1 - amount * .72);
  fill(ctx, oval(0, 9 * (1 - remaining), 96 * Math.sqrt(remaining), 26 * Math.sqrt(remaining)), batterColor(ctx, 0, 0, 97, look));
  ctx.restore(); stroke(ctx, inside, '#ffe79c', 2);
  ctx.restore();
}
function stream(ctx: CanvasRenderingContext2D, phase: number, look: BatterAppearance) {
  if (look.level < 3) {
    const n=look.level===0?15:4;
    for(let i=0;i<n;i++){
      const t=(phase*.00185+i/n)%1;
      const x=594-261*t, y=137+118*t*t+Math.sin(i*9)*8;
      const r=look.level===0?5+i%4:17+Math.sin(i*14)*3;
      const drop=oval(x,y,r,r*.8);
      fill(ctx,drop,batterColor(ctx,x,y,r,look));
      stroke(ctx,drop,look.dark,1.6);
      glow(ctx,x-r*.26,y-r*.35,r*.4,r*.14,'#fff2c2');
    }
    return;
  }
  const p = new Path2D(); p.moveTo(594, 137);
  p.bezierCurveTo(535, 145, 490, 161, 438, 183);
  p.bezierCurveTo(390, 202, 362, 217, 333, 255);
  stroke(ctx, p, look.dark, look.level===4 ? 10 : 18);
  stroke(ctx, p, batterColor(ctx, 456, 180, 140, look), look.level===4 ? 7 : 15);
  stroke(ctx, p, 'rgba(255,246,189,.60)', 3.5);
  for (let i = 0; i < 3; i++) {
    const t = ((phase * .0017 + i / 3) % 1);
    const x = 594 - 261 * t, y = 137 + 118 * t * t;
    glow(ctx, x, y, 2.4, 1.3, '#fff0b1');
  }
}

/** Draw the filling station on an 840 by 440 logical canvas. */
export function drawTransfer(ctx: CanvasRenderingContext2D, pan: Pan, amount: number, look: BatterAppearance, pouring: boolean, phase: number, portions=1) {
  ctx.save();
  panMetal(ctx, pan); poured(ctx, pan, amount, look, portions);
  overflow(ctx, pan, amount, look);
  bowl(ctx, amount, look);
  if (pouring) stream(ctx, phase, look);
  ctx.restore();
}

/** Let the player fill the selected pan, with overflow affecting the bake. */
export function transfer(root: HTMLElement, creation: Creation, done: () => void, back: () => void, sound: (kind: string) => void): () => void {
  const scene = document.createElement('section'); scene.className = 'transfer-scene';
  scene.innerHTML = `<header class="transfer-heading"><span>Pan station</span><h2>Fill the pan</h2></header>
    <div class="transfer-status"><div class="transfer-meter" role="progressbar" aria-label="Pan fill" aria-valuemin="0" aria-valuemax="124" aria-valuenow="0"><i></i></div><span aria-live="polite"></span></div>
    <canvas class="transfer-canvas" width="1680" height="880" tabindex="0" aria-label="Tap to pour batter into the pan"></canvas>
    <footer class="transfer-controls"><button type="button" class="transfer-back">Back</button>
    <button type="button" class="transfer-pour">Pour batter</button><button type="button" class="transfer-bake">Bake!</button></footer>`;
  root.replaceChildren(scene);
  const canvas = scene.querySelector('canvas')!, ctx = canvas.getContext('2d');
  const pour = scene.querySelector<HTMLButtonElement>('.transfer-pour')!;
  const bake = scene.querySelector<HTMLButtonElement>('.transfer-bake')!;
  const backButton = scene.querySelector<HTMLButtonElement>('.transfer-back')!;
  const meter = scene.querySelector<HTMLElement>('.transfer-meter')!;
  const status = scene.querySelector<HTMLElement>('.transfer-status span')!;
  let amount = 0, pouring = false, frame = 0;
  let last = 0, closed = false, previousStatus = '';
  const tucker = companion(scene, "transfer");
  const look = batterAppearance(creation.mix);
  const { portions } = appearance({...creation,disaster:null});
  const target = creation.disaster ? 1.17 : .92;
  const ready = () => amount >= target;
  const update = (now: number) => {
    tucker.follow(amount / target);
    const value = Math.round(amount * 100);
    meter.style.setProperty('--fill', value / 1.24 + '%');
    meter.setAttribute('aria-valuenow', String(value));
    const text = amount > 1.02 ? 'Overflowing' : ready() ? 'Ready to bake' : amount > 0 ? 'Filling' : panNames[creation.pan];
    if (text !== previousStatus) {
      if (previousStatus) sound('tap');
      status.textContent = text; previousStatus = text;
    }
    scene.classList.toggle('transfer-overflow', amount > 1.02);
    bake.disabled = !ready(); pour.disabled = pouring || ready();
    if (ctx) {
      ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, 840, 440);
      drawTransfer(ctx, creation.pan, amount, look, pouring, now, portions);
    }
  };
  const tick = (now: number) => {
    frame = 0; if (closed) return;
    if (pouring) amount = Math.min(target, limit(amount + Math.min(.05, Math.max(0, now - last) / 1000) * 1.12));
    last = now;
    if (ready()) pouring = false;
    update(now);
    if (pouring) frame = requestAnimationFrame(tick);
    else last = 0;
  };
  const start = () => {
    if (closed || pouring || ready()) return;
    pouring = true;
    const now = performance.now(); last = now;
    sound('pour'); update(now);
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const down = (event: Event) => {
    const e = event as PointerEvent;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault(); start();
  };
  const clickPour = (e: MouseEvent) => { if (e.detail === 0) start(); };
  const keyDown = (e: KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault(); if (!e.repeat) start();
  };
  const onBack = () => { if (!closed) { closed = true; back(); } };
  const onBake = () => {
    if (closed || !ready()) return;
    closed = true;
    sound('bake'); done();
  };
  for (const el of [canvas, pour]) {
    el.addEventListener('pointerdown', down);
  }
  pour.addEventListener('click', clickPour);
  canvas.addEventListener('keydown', keyDown);
  backButton.addEventListener('click', onBack); bake.addEventListener('click', onBake);
  update(0);
  return () => {
    closed = true; if (frame) cancelAnimationFrame(frame);
    for (const el of [canvas, pour]) {
      el.removeEventListener('pointerdown', down);
    }
    pour.removeEventListener('click', clickPour);
    canvas.removeEventListener('keydown', keyDown);
    backButton.removeEventListener('click', onBack); bake.removeEventListener('click', onBake);
    scene.remove();
  };
}
