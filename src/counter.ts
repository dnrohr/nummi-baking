import counterImage from "../art/counter.png";
import { analyze, measures } from "./engine";
import { ingredient, title } from "./ingredients";
import type { Batch } from "./state";

const tools = ["Whisk", "Mixer", "Wooden Spoon", "Spatula", "Blender"];
const tapAmount: Record<string, number> = {
  Whisk: 25,
  Mixer: 50,
  "Wooden Spoon": 20,
  Spatula: 25,
  Blender: 100,
};
const enchanted = new Set([
  "rainbowMilk",
  "fairyButter",
  "dragonEggs",
  "unicornSugar",
  "moonFlour",
  "rainbowDust",
  "edibleStars",
  "pixieDust",
]);
const eggIds = new Set(["eggs", "dragonEggs"]);
const milkIds = new Set(["milk", "rainbowMilk", "cream", "yogurt"]);
const flourIds = new Set(["flour", "moonFlour"]);
const butterIds = new Set(["butter", "fairyButter"]);
const wormIds = new Set(["gummyWorms"]);

const styles = `
.mix-station { background-position:center; background-size:100% 100%; color:#60204e; }
.mix-station .ms-panel, .mix-station .ms-action, .mix-station .ms-tile {
  font-family:inherit; color:#60204e; box-sizing:border-box;
}
.mix-station .ms-panel {
  position:absolute; background:#fff4dafa; border:.23cqw solid #a64b63;
  border-radius:1.35cqw; box-shadow:0 .3cqw 0 #78314c66, inset 0 0 0 .18cqw #ffc56b;
  padding:.7cqw; display:flex; flex-direction:column; gap:.5cqw; min-height:0;
}
.mix-station .ms-heading { margin:0; color:#78234f; font-size:1.55cqw; line-height:1.15; font-weight:900; }
.mix-station .ms-small { font-size:1.03cqw; line-height:1.25; margin:0; }
.mix-station .ms-action, .mix-station .ms-tile {
  border:.15cqw solid #923b69; background:linear-gradient(#fff9e8,#ffe3b1);
  border-radius:.8cqw; font-weight:800; font-size:1.12cqw;
  box-shadow:0 .22cqw 0 #ad5574; padding:.35cqw .55cqw; cursor:pointer;
}
.mix-station .ms-action:hover:not(.ms-next), .mix-station .ms-tile:hover { background:#fff8cf; }
.mix-station .ms-action:focus-visible, .mix-station .ms-tile:focus-visible, .mix-station .ms-bowl:focus-visible {
  outline:.23cqw solid #7026b8; outline-offset:.12cqw;
}
.mix-station .ms-action:disabled { opacity:.65; cursor:default; }
.mix-station .ms-shelves { display:flex; gap:.45cqw; }
.mix-station .ms-shelves button { flex:1; }
.mix-station .ms-tiles {
  display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); align-content:start;
  gap:.45cqw; overflow:auto; min-height:0; padding:.15cqw .2cqw .45cqw;
}
.mix-station .ms-tile { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.15cqw; padding:.3cqw .12cqw; font-size:1.13cqw; line-height:1.12; min-height:4.5cqw; }
.mix-station .ms-tile > :first-child, .mix-station .ms-row-icon > * { width:4.7cqw !important; height:4.7cqw !important; }
.mix-station .ms-tile small { font-size:1.07cqw; color:#843a67; font-weight:700; }
.mix-station .ms-rows { overflow:auto; min-height:0; display:flex; flex-direction:column; gap:.25cqw; flex:1; }
.mix-station .ms-row { display:flex; gap:.35cqw; align-items:center; padding:.18cqw 0; border-bottom:.08cqw solid #e7af9d; font-size:1.03cqw; font-weight:700; }
.mix-station .ms-row-icon { display:flex; }
.mix-station .ms-row-icon > * { width:1.8cqw !important; height:1.8cqw !important; }
.mix-station .ms-row-name { flex:1; min-width:0; overflow-wrap:anywhere; }
.mix-station .ms-row button { flex:none; padding:.12cqw .4cqw; min-width:2.3cqw; min-height:2.3cqw; }
.mix-station .ms-tools { display:flex; gap:.4cqw; flex-wrap:wrap; justify-content:center; }
.mix-station .ms-tools button[aria-pressed=true] { background:#ffd1eb; border-color:#7b2790; }
.mix-station .ms-bowl { position:absolute; left:35.5%; top:29.5%; width:29%; height:24%; border:0; background:transparent; border-radius:50%; touch-action:none; cursor:grab; }
.mix-station .ms-bowl:active { cursor:grabbing; }
.mix-station .ms-canvas { position:absolute; left:32%; top:18%; width:35%; height:38%; pointer-events:none; }
.mix-station .ms-status { position:absolute; left:34%; top:71%; width:32%; text-align:center; align-items:center; }
.mix-station .ms-progress { background:#e4bddb; border:.12cqw solid #99476b; border-radius:2cqw; width:94%; height:.9cqw; overflow:hidden; }
.mix-station .ms-progress > i { display:block; width:0; height:100%; background:linear-gradient(90deg,#ff69a9,#ffd355,#4fe0b8); border-radius:inherit; }
.mix-station .ms-next { position:absolute; left:37%; top:91%; width:26%; font-size:1.45cqw; background:linear-gradient(#ff83bc,#e73880); color:white; padding:.7cqw; }
.mix-station .ms-tool { position:absolute; left:37%; top:83.5%; width:26%; }
.mix-station .ms-popover { position:absolute; left:35%; top:59%; width:30%; z-index:5; }
.mix-station .ms-back { position:absolute; left:1%; top:1%; width:7%; height:11%; opacity:0; }
.mix-station .ms-back:focus-visible { opacity:1; }
.mix-station .ms-live { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
`;

function node<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text = "",
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}

function button(
  label: string,
  className: string,
  action: () => void,
): HTMLButtonElement {
  const el = node("button", className, label);
  el.type = "button";
  el.onclick = action;
  return el;
}

function place(
  el: HTMLElement,
  left: number,
  top: number,
  width: number,
  height?: number,
) {
  Object.assign(el.style, {
    position: "absolute",
    left: left + "%",
    top: top + "%",
    width: width + "%",
  });
  if (height !== undefined) el.style.height = height + "%";
}

/** Amount of travel between two points on a circular stir, with the wrap at ±π handled. */
export function stirDelta(from: number, to: number): number {
  let delta = to - from;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return Math.abs(delta);
}

interface Drop {
  id: string;
  start: number;
}
const tau = Math.PI * 2;
const cx = 278,
  cy = 197,
  rx = 218,
  ry = 87;
function ellipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  a: number,
  b: number,
  color: string,
  stroke?: string,
) {
  ctx.beginPath();
  ctx.ellipse(x, y, a, b, 0, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
function star(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4,
      r = i % 2 ? size * 0.32 : size;
    const a = x + Math.cos(t) * r,
      b = y + Math.sin(t) * r;
    if (!i) ctx.moveTo(a, b);
    else ctx.lineTo(a, b);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function worm(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  phase: number,
  color: string,
) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x - 25, y);
  ctx.bezierCurveTo(
    x - 12,
    y - 20 * Math.cos(phase),
    x + 5,
    y + 20 * Math.cos(phase),
    x + 25,
    y,
  );
  ctx.strokeStyle = "#7a3266";
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.strokeStyle = "#ffedb4";
  ctx.lineWidth = 2;
  for (let j = -1; j <= 1; j++) {
    ctx.beginPath();
    ctx.moveTo(x + j * 11 - 2, y - 5);
    ctx.lineTo(x + j * 11 + 2, y + 5);
    ctx.stroke();
  }
}
function butter(ctx: CanvasRenderingContext2D, x: number, y: number, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(-26, -7);
  ctx.lineTo(12, -16);
  ctx.lineTo(30, -5);
  ctx.lineTo(30, 10);
  ctx.lineTo(-8, 19);
  ctx.lineTo(-26, 7);
  ctx.closePath();
  ctx.fillStyle = "#ffce51";
  ctx.fill();
  ctx.strokeStyle = "#a36b24";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-26, -7);
  ctx.lineTo(-8, 5);
  ctx.lineTo(30, -5);
  ctx.lineTo(12, -16);
  ctx.closePath();
  ctx.fillStyle = "#fff093";
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
function shell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, 1);
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.bezierCurveTo(-18, -21, -27, 7, -17, 17);
  ctx.lineTo(-9, 9);
  ctx.lineTo(-3, 18);
  ctx.lineTo(3, 7);
  ctx.lineTo(10, 13);
  ctx.bezierCurveTo(14, 1, 10, -15, 0, -19);
  ctx.closePath();
  ctx.fillStyle = "#fff0da";
  ctx.fill();
  ctx.strokeStyle = "#a66b56";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}
function mound(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.beginPath();
  ctx.moveTo(x - 27, y + 5);
  ctx.bezierCurveTo(x - 20, y - 1, x - 11, y - 18, x, y - 15);
  ctx.bezierCurveTo(x + 9, y - 18, x + 18, y - 2, x + 27, y + 5);
  ctx.quadraticCurveTo(x, y + 17, x - 27, y + 5);
  ctx.fillStyle = "#fff2d4";
  ctx.fill();
  ctx.strokeStyle = "#e1c694";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ellipse(ctx, x - 5, y - 6, 10, 4, "#fff9e8");
}
function jug(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  magic: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.75);
  ctx.beginPath();
  ctx.ellipse(24, -1, 12, 19, 0, 0, tau);
  ctx.strokeStyle = "#704878";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-23, -24);
  ctx.lineTo(17, -24);
  ctx.lineTo(20, 14);
  ctx.quadraticCurveTo(0, 29, -20, 15);
  ctx.lineTo(-24, -9);
  ctx.lineTo(-33, -20);
  ctx.closePath();
  ctx.fillStyle = magic ? "#d7baff" : "#e1f7fc";
  ctx.fill();
  ctx.strokeStyle = "#704878";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

function drawDrop(ctx: CanvasRenderingContext2D, id: string, age: number) {
  const t = Math.min(1, age / 1050);
  const fall = Math.min(1, Math.max(0, (t - 0.18) / 0.64));
  const y = 27 + fall * fall * 145;
  const magic = enchanted.has(id);
  if (eggIds.has(id)) {
    if (t < 0.25)
      ellipse(ctx, cx, 37, 17, 23, magic ? "#bca3ff" : "#f9d5a0", "#946145");
    else {
      shell(ctx, cx - 27, 30, 1);
      shell(ctx, cx + 27, 30, -1);
      if (fall < 1) {
        ellipse(ctx, cx, y + 12, 12, 18, "#fff5c9");
        ellipse(ctx, cx, y + 13, 8, 10, "#ffb329");
      }
    }
  } else if (milkIds.has(id)) {
    jug(ctx, cx + 10, 37, magic);
    ctx.beginPath();
    ctx.moveTo(cx - 16, 38);
    ctx.quadraticCurveTo(cx - 32, 65, cx - 15, 67 + fall * 110);
    ctx.strokeStyle = magic ? "#d2a5ff" : "#f8f5e6";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.stroke();
  } else if (butterIds.has(id)) {
    butter(ctx, cx, y, 1.15);
  } else if (wormIds.has(id)) {
    worm(ctx, cx, y, t * 13, "#fa638c");
  } else if (
    flourIds.has(id) ||
    ["sugar", "salt", "bakingPowder", "bakingSoda", "yeast"].includes(id)
  ) {
    for (let i = 0; i < 38; i++) {
      const x = cx + Math.sin(i * 12.7) * (16 + fall * 45);
      const py = y + Math.cos(i * 4.1) * 18 + (i % 5) * 4;
      ellipse(
        ctx,
        x,
        py,
        2 + (i % 4),
        2 + (i % 3),
        i % 3 ? "#fff4d5" : "#eacda0",
      );
    }
  } else {
    for (let i = 0; i < 9; i++) {
      const x = cx + Math.sin(i * 4.7) * (20 + fall * 35),
        py = y + Math.cos(i * 2.1) * 17;
      if (magic) star(ctx, x, py, 5 + (i % 4), i % 2 ? "#fff38a" : "#e1a9ff");
      else
        ellipse(
          ctx,
          x,
          py,
          5,
          5,
          ["#ef6ca8", "#81d9d5", "#ffc856"][i % 3],
          "#a25470",
        );
    }
  }
  if (magic)
    for (let i = 0; i < 8; i++) {
      star(
        ctx,
        cx + Math.sin(i * 5.1 + t * 3) * (34 + t * 48),
        55 + i * 15,
        4 + (i % 3) * 2,
        "#fff48d",
      );
    }
}

interface ToolMotion {
  angle: number;
  start: number;
  duration: number;
  dragging: boolean;
}

function toolPath(
  ctx: CanvasRenderingContext2D,
  path: () => void,
  fill: string | CanvasGradient | null,
  stroke: string,
  width: number,
) {
  ctx.beginPath();
  path();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

function toolHandle(
  ctx: CanvasRenderingContext2D,
  bottom: number,
  top: number,
  color: string,
) {
  toolPath(
    ctx,
    () => {
      ctx.moveTo(-8, bottom);
      ctx.lineTo(-10, top + 8);
      ctx.quadraticCurveTo(-10, top, -2, top);
      ctx.lineTo(3, top);
      ctx.quadraticCurveTo(10, top, 10, top + 8);
      ctx.lineTo(8, bottom);
      ctx.closePath();
    },
    color,
    "#71345d",
    2.5,
  );
  toolPath(
    ctx,
    () => {
      ctx.moveTo(-5, top + 9);
      ctx.lineTo(-4, bottom - 6);
    },
    null,
    "#fff3d7aa",
    2.5,
  );
}

/** Paint the selected utensil over the batter at the current stir position. */
function drawMixingTool(
  ctx: CanvasRenderingContext2D,
  tool: string,
  angle: number,
  time: number,
  opacity: number,
) {
  const x = cx + Math.cos(angle) * rx * 0.56;
  const y = cy + Math.sin(angle) * ry * 0.56;
  ctx.save();
  ctx.globalAlpha = opacity;
  // The ripples stay on the batter while the utensil moves around the bowl.
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y + 5, 18 + i * 12, 7 + i * 4, 0, 0, tau);
    ctx.strokeStyle = i ? "#fff1b680" : "#fff6d6c0";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.translate(x, y);
  ctx.rotate(0.39 + Math.sin(time / 120) * 0.045);
  const steel = ctx.createLinearGradient(-18, 0, 18, 0);
  steel.addColorStop(0, "#7978a5");
  steel.addColorStop(0.27, "#e2f4ff");
  steel.addColorStop(0.47, "#fff9e5");
  steel.addColorStop(0.7, "#9bd9e6");
  steel.addColorStop(1, "#7978a5");
  if (tool === "Wooden Spoon") {
    const wood = ctx.createLinearGradient(-15, 0, 15, 0);
    wood.addColorStop(0, "#ad642d");
    wood.addColorStop(0.32, "#ffcf79");
    wood.addColorStop(0.72, "#dc9349");
    wood.addColorStop(1, "#aa5929");
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-6, -12);
        ctx.lineTo(-8, -119);
        ctx.quadraticCurveTo(0, -132, 8, -119);
        ctx.lineTo(6, -12);
        ctx.closePath();
      },
      wood,
      "#8e502b",
      2.5,
    );
    toolPath(
      ctx,
      () => {
        ctx.ellipse(0, 0, 15, 22, 0, 0, tau);
      },
      wood,
      "#8e502b",
      2.5,
    );
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-6, -13);
        ctx.quadraticCurveTo(-14, 1, -4, 12);
        ctx.moveTo(1, -108);
        ctx.quadraticCurveTo(5, -68, 1, -33);
      },
      null,
      "#a85d3280",
      1.5,
    );
  } else if (tool === "Spatula") {
    toolHandle(ctx, -70, -128, "#ae70df");
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-5, -73);
        ctx.lineTo(-5, -31);
        ctx.lineTo(5, -31);
        ctx.lineTo(5, -73);
        ctx.closePath();
      },
      steel,
      "#725c88",
      2,
    );
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-10, -36);
        ctx.quadraticCurveTo(0, -40, 10, -36);
        ctx.lineTo(19, 8);
        ctx.quadraticCurveTo(0, 20, -19, 8);
        ctx.closePath();
      },
      "#ff76a9",
      "#9f3a70",
      2.5,
    );
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-9, -28);
        ctx.lineTo(-13, 5);
      },
      null,
      "#ffc4d6",
      3,
    );
  } else if (tool === "Mixer") {
    for (const bx of [-15, 15]) {
      toolPath(
        ctx,
        () => {
          ctx.moveTo(bx, -67);
          ctx.lineTo(bx, -29);
        },
        null,
        "#73739a",
        5,
      );
      toolPath(
        ctx,
        () => {
          ctx.moveTo(bx, -32);
          ctx.bezierCurveTo(bx - 14, -22, bx - 12, 10, bx, 12);
          ctx.bezierCurveTo(bx + 12, 10, bx + 14, -22, bx, -32);
          const spin = Math.sin(time / 45) * 7;
          ctx.moveTo(bx, -32);
          ctx.bezierCurveTo(bx + spin, -15, bx + spin, 5, bx, 12);
        },
        null,
        "#cde9f1",
        3,
      );
    }
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-36, -61);
        ctx.lineTo(-40, -96);
        ctx.quadraticCurveTo(-36, -115, -20, -117);
        ctx.lineTo(21, -117);
        ctx.quadraticCurveTo(39, -113, 41, -94);
        ctx.lineTo(38, -64);
        ctx.quadraticCurveTo(0, -54, -36, -61);
        ctx.closePath();
      },
      "#f26da5",
      "#8a3268",
      3,
    );
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-24, -94);
        ctx.quadraticCurveTo(0, -109, 23, -95);
        ctx.lineTo(19, -85);
        ctx.quadraticCurveTo(0, -94, -20, -83);
        ctx.closePath();
      },
      "#ffd2e1",
      "#a54075",
      2,
    );
    for (let i = 0; i < 3; i++)
      toolPath(
        ctx,
        () => {
          ctx.moveTo(23 + i * 4, -79);
          ctx.lineTo(23 + i * 4, -70);
        },
        null,
        "#a03e72",
        1.5,
      );
  } else if (tool === "Blender") {
    // An immersion blender has a motor housing and a spinning blade bell.
    toolHandle(ctx, -64, -130, "#8b6fe1");
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-5, -67);
        ctx.lineTo(-6, -22);
        ctx.lineTo(6, -22);
        ctx.lineTo(5, -67);
        ctx.closePath();
      },
      steel,
      "#696486",
      2,
    );
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-6, -29);
        ctx.quadraticCurveTo(-10, -15, -20, -5);
        ctx.quadraticCurveTo(0, 7, 20, -5);
        ctx.quadraticCurveTo(10, -15, 6, -29);
        ctx.closePath();
      },
      steel,
      "#696486",
      2.5,
    );
    const spin = Math.cos(time / 45) * 13;
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-spin, -4);
        ctx.lineTo(spin, 0);
      },
      null,
      "#5d5988",
      2,
    );
    ellipse(ctx, 0, -106, 4, 5, "#ffda69", "#705298");
  } else {
    // Whisk wires fan out from the ferrule and cross at the tip.
    toolHandle(ctx, -69, -129, "#f265a0");
    toolPath(
      ctx,
      () => {
        ctx.moveTo(-6, -72);
        ctx.lineTo(-6, -47);
        ctx.lineTo(6, -47);
        ctx.lineTo(6, -72);
        ctx.closePath();
      },
      steel,
      "#696486",
      2,
    );
    for (const spread of [-16, -8, 8, 16]) {
      toolPath(
        ctx,
        () => {
          ctx.moveTo(0, -50);
          ctx.bezierCurveTo(spread, -35, spread * 1.3, 4, 0, 15);
          ctx.bezierCurveTo(-spread * 0.45, 3, -spread * 0.5, -34, 0, -50);
        },
        null,
        "#70668b",
        3,
      );
      toolPath(
        ctx,
        () => {
          ctx.moveTo(0, -50);
          ctx.bezierCurveTo(spread, -35, spread * 1.3, 4, 0, 15);
        },
        null,
        "#e3f3f9",
        1.4,
      );
    }
  }
  ctx.restore();
}

function drawBowl(
  ctx: CanvasRenderingContext2D,
  batch: Batch,
  now: number,
  drops: Drop[],
  tool: { angle: number; opacity: number } | null,
) {
  ctx.clearRect(0, 0, 540, 320);
  const entries = Object.entries(batch.mix).filter(([, v]) => v > 0);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);
  if (total) {
    const result = analyze(batch.mix, batch.pan);
    const p = Math.max(0, Math.min(1, batch.progress / 100));
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, tau);
    ctx.clip();
    // The batter spreads out and smooths as the spoon moves.
    const colors: Record<string, [string, string]> = {
      bread: ["#f0d79b", "#c89457"],
      cookies: ["#f8d695", "#cf9255"],
      cake: ["#ffec9c", "#e7a856"],
      cupcakes: ["#ffec9c", "#e7a856"],
      muffins: ["#efd29b", "#d29d65"],
    };
    const [light, dark] = colors[result.food];
    const spread = 0.57 + 0.43 * p;
    const gradient = ctx.createRadialGradient(cx - 45, cy - 35, 8, cx, cy, rx);
    gradient.addColorStop(0, light);
    gradient.addColorStop(1, dark);
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8 * (1 - p), rx * spread, ry * spread, 0, 0, tau);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.save();
    ctx.clip();
    if (p < 0.88) {
      let index = 0;
      for (const [id, quantity] of entries) {
        const count = Math.min(8, Math.ceil(quantity));
        for (let i = 0; i < count; i++, index++) {
          const a = index * 2.39996 + p * 2.5,
            r = 0.28 + (index % 5) * 0.115;
          const x = cx + Math.cos(a) * rx * r,
            y = cy + Math.sin(a) * ry * r;
          ctx.globalAlpha = Math.max(0.12, 1 - p * 0.95);
          if (eggIds.has(id)) {
            ellipse(ctx, x, y, 21, 11, "#fff1bf");
            ellipse(ctx, x, y, 10, 8, "#ffb329", "#df8d1b");
          } else if (flourIds.has(id)) mound(ctx, x, y);
          else if (butterIds.has(id)) butter(ctx, x, y, 0.58);
          else if (milkIds.has(id))
            ellipse(
              ctx,
              x,
              y,
              25,
              9,
              id === "rainbowMilk" ? "#d8b5fa" : "#fff6d9",
            );
          else if (wormIds.has(id)) worm(ctx, x, y, now / 170 + i, "#f55e8b");
          else if (enchanted.has(id)) star(ctx, x, y, 10, "#fff287");
          else
            ellipse(
              ctx,
              x,
              y,
              4,
              3,
              ["#e96f94", "#996043", "#f7f0cc"][index % 3],
            );
        }
      }
    }
    ctx.globalAlpha = 1;
    if (p > 0) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.lineCap = "round";
      ctx.strokeStyle = "#fff6cf99";
      ctx.lineWidth = 6 + 3 * p;
      ctx.beginPath();
      for (let j = 0; j <= 85; j++) {
        const a = (j / 85) * tau * 1.7 + p * 4,
          r = (1 - j / 100) * rx * 0.86;
        const x = Math.cos(a) * r,
          y = Math.sin(a) * r;
        if (!j) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
    if (p > 0.45 && !result.disaster) {
      if (result.food === "cookies" || result.food === "muffins") {
        for (let i = 0; i < 33; i++) {
          const x = cx + Math.sin(i * 9.4) * rx * 0.83;
          const y = cy + Math.cos(i * 5.3) * ry * 0.73;
          ellipse(
            ctx,
            x,
            y,
            2 + (i % 3),
            1.5 + (i % 2),
            result.food === "cookies" ? "#ae7745" : "#ba8957",
          );
        }
      } else if (result.food === "bread") {
        ctx.strokeStyle = "#f8e7bd99";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(cx - 47 + i * 54, cy + 13);
          ctx.quadraticCurveTo(
            cx - 25 + i * 54,
            cy - 15,
            cx + 18 + i * 54,
            cy - 19,
          );
          ctx.stroke();
        }
      }
    }
    if (result.magic)
      for (let i = 0; i < 16; i++) {
        const x = cx + Math.sin(i * 8.1) * rx * 0.85,
          y = cy + Math.cos(i * 4.4) * ry * 0.78;
        star(
          ctx,
          x,
          y,
          4 + 3 * Math.sin(now / 240 + i),
          i % 2 ? "#fff294" : "#edbdff",
        );
      }
    ctx.restore();
    ctx.restore();
  }
  for (const drop of drops) drawDrop(ctx, drop.id, now - drop.start);
  if (tool) drawMixingTool(ctx, batch.tool, tool.angle, now, tool.opacity);
}

/** Render the mixing station. The returned cleanup cancels animation and removes its UI. */
export function counter(
  root: HTMLElement,
  batch: Batch,
  go: (route: string) => void,
  sound: (kind: string) => void,
): () => void {
  const style = node("style");
  style.textContent = styles.replace(
    ".mix-station {",
    `.mix-station { background-image:url("${counterImage}");`,
  );
  const frame = node("div");
  frame.style.cssText = "position:absolute;inset:0;pointer-events:none";
  root.classList.add("mix-station");
  root.append(style, frame);
  // Interactive panels are siblings of the canvas and take pointer events themselves.
  const live = node("div", "ms-live");
  live.setAttribute("aria-live", "polite");
  frame.append(live);
  const back = button("Back to kitchen", "ms-action ms-back", () => {
    sound("tap");
    go("kitchen");
  });
  back.style.pointerEvents = "auto";
  frame.append(back);
  const canvas = node("canvas", "ms-canvas");
  canvas.width = 540;
  canvas.height = 320;
  frame.append(canvas);
  const ctx = canvas.getContext("2d");
  const shelves = node("section", "ms-panel");
  place(shelves, 1.5, 22, 29.5, 70);
  shelves.style.pointerEvents = "auto";
  const notebook = node("section", "ms-panel");
  place(notebook, 70.5, 38, 26.5, 47);
  notebook.style.pointerEvents = "auto";
  frame.append(shelves, notebook);
  const status = node("section", "ms-panel ms-status");
  status.style.pointerEvents = "auto";
  frame.append(status);
  const statusTitle = node("strong", "ms-heading", "Mixing bowl");
  const statusText = node("p", "ms-small");
  const track = node("div", "ms-progress");
  track.setAttribute("role", "progressbar");
  track.setAttribute("aria-label", "Mixing progress");
  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", "100");
  const fill = node("i");
  track.append(fill);
  status.append(statusTitle, statusText, track);
  const bowl = button("", "ms-bowl", () => {});
  bowl.setAttribute("aria-label", "Stir the bowl");
  bowl.style.pointerEvents = "auto";
  frame.append(bowl);
  const toolButton = button("", "ms-action ms-tool", () => {
    sound("tap");
    go("equipment");
  });
  toolButton.style.pointerEvents = "auto";
  frame.append(toolButton);
  const next = button("", "ms-action ms-next", () => {
    if (!hasMix()) return;
    if (batch.progress >= 100) {
      sound("tap");
      go("pans");
    } else stir(tapAmount[batch.tool] || 25);
  });
  next.style.pointerEvents = "auto";
  frame.append(next);
  let raf = 0,
    disposed = false,
    drops: Drop[] = [];
  let motion: ToolMotion | null = null;
  const history: string[] = [];
  const hasMix = () => Object.values(batch.mix).some((v) => v > 0);
  const announce = (message: string) => {
    live.textContent = message;
  };
  const renderCanvas = (now: number) => {
    raf = 0;
    if (disposed || !ctx) return;
    drops = drops.filter((d) => now - d.start < 1050);
    let tool: { angle: number; opacity: number } | null = null;
    if (motion) {
      const age = Math.max(0, now - motion.start);
      if (!motion.dragging && age >= motion.duration) motion = null;
      else {
        const phase = motion.dragging ? 0 : age * 0.014;
        const opacity = motion.dragging
          ? 1
          : Math.min(1, (motion.duration - age) / 170);
        tool = { angle: motion.angle + phase, opacity };
      }
    }
    if (tool) canvas.dataset.stirringTool = batch.tool;
    else delete canvas.dataset.stirringTool;
    drawBowl(ctx, batch, now, drops, tool);
    const lively =
      (batch.mix.gummyWorms > 0 && batch.progress < 80) ||
      Object.keys(batch.mix).some(
        (id) => enchanted.has(id) && batch.mix[id] > 0,
      );
    if (drops.length || lively || motion)
      raf = requestAnimationFrame(renderCanvas);
  };
  const repaint = () => {
    if (!raf && !disposed) raf = requestAnimationFrame(renderCanvas);
  };
  function updateStatus() {
    const progress = Math.max(0, Math.min(100, batch.progress));
    fill.style.width = progress + "%";
    track.setAttribute("aria-valuenow", String(Math.round(progress)));
    const texture =
      hasMix() && progress >= 100 ? analyze(batch.mix, batch.pan).texture : "";
    statusText.textContent = !hasMix()
      ? "Choose ingredients to start."
      : progress >= 100
        ? texture
        : "Drag in circles or tap the bowl · " + Math.floor(progress) + "%";
    toolButton.textContent = "Tool: " + batch.tool + " · Change";
    next.textContent =
      progress >= 100 && hasMix() ? "Pick a pan" : "Tap to stir";
    next.disabled = !hasMix();
    bowl.disabled = !hasMix();
  }
  function stir(by: number, followingPointer = false) {
    if (!hasMix() || batch.progress >= 100) return;
    if (!followingPointer) {
      motion = {
        angle: motion?.angle ?? 0,
        start: performance.now(),
        duration: 760,
        dragging: false,
      };
    }
    const before = batch.progress;
    batch.progress = Math.min(100, batch.progress + by);
    if (batch.progress >= 100) {
      sound("ding");
      announce("Mixing complete. Pick a pan when you are ready.");
    } else if (Math.floor(before / 20) !== Math.floor(batch.progress / 20))
      sound("mix");
    updateStatus();
    repaint();
  }
  function change(id: string, by: number, remember = true) {
    const old = batch.mix[id] || 0,
      value = Math.max(0, old + by);
    if (value === old) return;
    if (value) batch.mix[id] = value;
    else delete batch.mix[id];
    batch.progress = 0;
    motion = null;
    if (remember) history.push((by > 0 ? "+" : "-") + id);
    if (by > 0) {
      drops.push({ id, start: performance.now() });
      drops = drops.slice(-8);
      sound(enchanted.has(id) ? "sparkle" : milkIds.has(id) ? "pour" : "pop");
    } else sound("tap");
    announce(
      title(id) + (by > 0 ? " added. " : " removed. ") + "Stirring reset.",
    );
    renderLists();
    updateStatus();
    repaint();
  }
  function undo() {
    const last = history.pop();
    if (last) {
      change(last.slice(1), last[0] === "+" ? -1 : 1, false);
      return;
    }
    const id = Object.keys(batch.mix)
      .filter((k) => batch.mix[k] > 0)
      .pop();
    if (id) change(id, -1, false);
  }
  function renderLists() {
    shelves.replaceChildren();
    shelves.append(node("h2", "ms-heading", "Ingredients"));
    const nav = node("div", "ms-shelves");
    nav.append(
      button("Fridge", "ms-action", () => {
        sound("tap");
        go("fridge");
      }),
      button("Pantry", "ms-action", () => {
        sound("tap");
        go("pantry");
      }),
    );
    shelves.append(nav);
    const ids = [...new Set([...batch.selected, ...Object.keys(batch.mix)])];
    if (!ids.length)
      shelves.append(
        node(
          "p",
          "ms-small",
          "Visit the fridge or pantry to choose ingredients.",
        ),
      );
    const tiles = node("div", "ms-tiles");
    for (const id of ids) {
      const tile = button("", "ms-tile", () => change(id, 1));
      tile.setAttribute("aria-label", "Add " + title(id));
      tile.append(ingredient(id), node("span", "", title(id)));
      if (batch.guide?.[id])
        tile.append(
          node("small", "", (batch.mix[id] || 0) + " / " + batch.guide[id]),
        );
      tiles.append(tile);
    }
    shelves.append(tiles);
    notebook.replaceChildren(node("h2", "ms-heading", "Your mix"));
    const rows = node("div", "ms-rows");
    const rowIds = [
      ...new Set([
        ...Object.keys(batch.mix),
        ...Object.keys(batch.guide || {}),
      ]),
    ];
    if (!rowIds.length)
      rows.append(
        node("p", "ms-small", "Tap an ingredient to add it to your bowl."),
      );
    for (const id of rowIds) {
      const count = batch.mix[id] || 0,
        target = batch.guide?.[id];
      if (!count && !target) continue;
      const row = node("div", "ms-row"),
        icon = node("span", "ms-row-icon");
      icon.append(ingredient(id));
      const label = node(
        "span",
        "ms-row-name",
        (target ? count + "/" + target : String(count)) + " " + title(id),
      );
      label.title = measures[id] || "scoop";
      const minus = button("−", "ms-action", () => change(id, -1));
      minus.disabled = !count;
      minus.setAttribute("aria-label", "Remove one " + title(id));
      const plus = button("+", "ms-action", () => change(id, 1));
      plus.setAttribute("aria-label", "Add one " + title(id));
      row.append(icon, label, minus, plus);
      rows.append(row);
    }
    notebook.append(rows);
    const controls = node("div", "ms-shelves");
    const undoButton = button("Undo", "ms-action", undo);
    undoButton.disabled = !hasMix() && !history.length;
    controls.append(
      undoButton,
      button("Hints", "ms-action", () => {
        sound("tap");
        go("hints");
      }),
    );
    notebook.append(controls);
  }
  let pointer: number | null = null,
    lastAngle = 0,
    moved = false;
  function angle(e: PointerEvent) {
    const r = bowl.getBoundingClientRect();
    return Math.atan2(
      (e.clientY - r.top - r.height / 2) / (r.height || 1),
      (e.clientX - r.left - r.width / 2) / (r.width || 1),
    );
  }
  bowl.onpointerdown = (e) => {
    if (pointer !== null) return;
    pointer = e.pointerId;
    lastAngle = angle(e);
    moved = false;
    if (hasMix() && batch.progress < 100) {
      motion = {
        angle: lastAngle,
        start: performance.now(),
        duration: 0,
        dragging: true,
      };
      repaint();
    }
    bowl.setPointerCapture?.(e.pointerId);
  };
  bowl.onpointermove = (e) => {
    if (pointer !== e.pointerId) return;
    const a = angle(e),
      d = stirDelta(lastAngle, a);
    lastAngle = a;
    if (motion?.dragging) motion.angle = a;
    if (d > 0.015) {
      moved = true;
      stir(d * 5, true);
    }
  };
  bowl.onpointerup = (e) => {
    if (pointer !== e.pointerId) return;
    if (!moved) stir(tapAmount[batch.tool] || 25);
    else if (motion?.dragging) {
      motion = {
        angle: lastAngle,
        start: performance.now(),
        duration: 220,
        dragging: false,
      };
      repaint();
    }
    pointer = null;
  };
  bowl.onpointercancel = () => {
    pointer = null;
    if (motion?.dragging) {
      motion = null;
      repaint();
    }
  };
  // Native keyboard and assistive-technology activation does not emit pointer events.
  bowl.onclick = (e) => {
    if (e.detail === 0) stir(tapAmount[batch.tool] || 25);
  };
  renderLists();
  updateStatus();
  repaint();
  return () => {
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    frame.remove();
    style.remove();
    root.classList.remove("mix-station");
  };
}
