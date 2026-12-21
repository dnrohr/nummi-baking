import { companion } from "./companion";
import counterImage from "../art/counter.png";
import { batterAppearance } from "./batter";
import { measures } from "./engine";
import { ingredient, title } from "./ingredients";
import {
  drawContents,
  drawFlight,
  flightProgress,
  hasLanded,
  type Flight,
  type Point,
  type Portion,
} from "./counter-ingredients";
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
const milkIds = new Set(["milk", "rainbowMilk", "cream", "yogurt"]);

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
.mix-station .ms-flight { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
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

// Keep the visual history with the batch when the player visits another room.
const undoHistory = new WeakMap<
  Batch,
  { id: string; value: number; progress: number; portions: Portion[] }[]
>();
const visualBatches = new WeakMap<Batch, Portion[]>();
function portionsFor(batch: Batch): Portion[] {
  let portions = visualBatches.get(batch);
  if (!portions) {
    portions = [];
    visualBatches.set(batch, portions);
  }
  const counts = new Map<string, number>();
  for (let i = portions.length - 1; i >= 0; i--) {
    const p = portions[i],
      count = (counts.get(p.id) || 0) + 1;
    counts.set(p.id, count);
    if (count > (batch.mix[p.id] || 0)) portions.splice(i, 1);
  }
  counts.clear();
  for (const p of portions) counts.set(p.id, (counts.get(p.id) || 0) + 1);
  let slot = portions.reduce((n, p) => Math.max(n, p.slot + 1), 0);
  for (const [id, quantity] of Object.entries(batch.mix)) {
    for (let i = counts.get(id) || 0; i < quantity; i++) {
      const blend = Math.max(0, Math.min(1, batch.progress / 100));
      portions.push({ id, slot: slot++, blend, target: blend });
    }
  }
  return portions;
}

function sourcePoint(root: HTMLElement, source?: HTMLElement): Point {
  const a = root.getBoundingClientRect(),
    b = source?.getBoundingClientRect();
  if (!a.width || !a.height || !b?.width || !b.height)
    return { x: 165, y: 220 };
  const x = b.left + b.width / 2,
    y = b.top + b.height / 2;
  if (x < a.left || x > a.right || y < a.top || y > a.bottom)
    return { x: 165, y: 220 };
  return {
    x: ((x - a.left) / a.width) * 1280,
    y: ((y - a.top) / a.height) * 720,
  };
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
  level: number,
) {
  const x = cx + Math.cos(angle) * rx * 0.56;
  const y = cy + Math.sin(angle) * ry * 0.56;
  ctx.save();
  ctx.globalAlpha = opacity;
  // The ripples stay on the batter while the utensil moves around the bowl.
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    if (level >= 3)
      ctx.ellipse(
        x,
        y + 5,
        18 + i * (level === 4 ? 20 : 12),
        7 + i * 4,
        0,
        0,
        tau,
      );
    else
      ctx.ellipse(
        cx,
        cy,
        rx * 0.56 + i * 7,
        ry * 0.56 + i * 4,
        0,
        angle - 1.4,
        angle,
      );
    ctx.lineCap = "round";
    ctx.strokeStyle = i ? "#fff1b680" : "#fff6d6c0";
    ctx.lineWidth = level < 3 ? 9 - level * 2 : 2;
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
  portions: readonly Portion[],
  now: number,
  tool: { angle: number; opacity: number } | null,
) {
  ctx.clearRect(0, 0, 540, 320);
  const look = drawContents(ctx, portions, batch.pan, now);
  if (tool)
    drawMixingTool(
      ctx,
      batch.tool,
      tool.angle,
      now,
      tool.opacity,
      look?.level ?? 3,
    );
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
  const tucker = companion(frame, "counter");
  let landedCount = 0;
  const canvas = node("canvas", "ms-canvas");
  canvas.width = 540;
  canvas.height = 320;
  canvas.setAttribute("aria-hidden", "true");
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
  const flightCanvas = node("canvas", "ms-flight");
  flightCanvas.width = 1280;
  flightCanvas.height = 720;
  flightCanvas.setAttribute("aria-hidden", "true");
  frame.append(flightCanvas);
  const flightCtx = flightCanvas.getContext("2d");
  const portions = portionsFor(batch);
  let lastRender = performance.now();
  let raf = 0,
    disposed = false;
  let motion: ToolMotion | null = null;
  const history = undoHistory.get(batch) ?? [];
  undoHistory.set(batch, history);
  const hasMix = () => Object.values(batch.mix).some((v) => v > 0);
  const announce = (message: string) => {
    live.textContent = message;
  };
  const renderCanvas = (now: number) => {
    raf = 0;
    if (disposed) return;
    const dt = Math.min(50, Math.max(0, now - lastRender));
    lastRender = now;
    const landed: Portion[] = [],
      flights: Flight[] = [];
    let blending = false;
    for (const p of portions) {
      if (!p.flight || hasLanded(p.flight, now)) {
        landed.push(p);
        if (Math.abs(p.target - p.blend) > 0.005) {
          p.blend += (p.target - p.blend) * (1 - Math.exp(-dt / 130));
          if (Math.abs(p.target - p.blend) < 0.005) p.blend = p.target;
          else blending = true;
        }
      }
      if (p.flight) {
        if (flightProgress(p.flight, now) < 1) flights.push(p.flight);
        else delete p.flight;
      }
    }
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
    if (landed.length > landedCount && landed.some((p) => p.flight))
      tucker.landed(now);
    landedCount = landed.length;
    canvas.dataset.landedCount = String(landed.length);
    flightCanvas.dataset.activeFlights = String(flights.length);
    if (ctx) drawBowl(ctx, batch, landed, now, tool);
    if (flightCtx) {
      flightCtx.clearRect(0, 0, 1280, 720);
      for (const flight of flights) drawFlight(flightCtx, flight, now);
    }
    const lively = landed.some(
      (p) => enchanted.has(p.id) || (p.blend < 0.95 && p.id === "gummyWorms"),
    );
    if (flights.length || blending || lively || motion)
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
      hasMix() && progress >= 100 ? batterAppearance(batch.mix).label : "";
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
    for (const p of portions)
      p.target = Math.max(p.target, batch.progress / 100);
    if (batch.progress >= 100) {
      sound("ding");
      announce("Mixing complete. Pick a pan when you are ready.");
    } else if (Math.floor(before / 20) !== Math.floor(batch.progress / 20))
      sound("mix");
    updateStatus();
    repaint();
  }
  function change(
    id: string,
    by: number,
    remember = true,
    source?: HTMLElement,
  ) {
    const old = batch.mix[id] || 0,
      value = Math.max(0, old + by);
    if (value === old) return;
    if (remember) {
      // Bound snapshots for long experiments, including earlier blend and flight states.
      if (history.length >= 60) history.shift();
      history.push({
        id,
        value: old,
        progress: batch.progress,
        portions: portions.map((p) => ({ ...p })),
      });
    }
    if (value) batch.mix[id] = value;
    else delete batch.mix[id];
    batch.progress = 0;
    motion = null;

    if (by > 0) {
      const origin = sourcePoint(
        root,
        source ??
          shelves.querySelector<HTMLElement>(
            `[data-ingredient="${id}"] > :first-child`,
          ) ??
          undefined,
      );
      const reduced =
        !!root.closest(".reduced") ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const slot = portions.reduce((n, p) => Math.max(n, p.slot + 1), 0);
      portions.push({
        id,
        slot,
        blend: 0,
        target: 0,
        flight: {
          id,
          origin,
          start: performance.now(),
          duration: reduced ? 280 : 620,
        },
      });
      sound(enchanted.has(id) ? "sparkle" : milkIds.has(id) ? "pour" : "pop");
    } else {
      for (let i = portions.length - 1; i >= 0; i--) {
        if (portions[i].id === id) {
          portions.splice(i, 1);
          break;
        }
      }
      sound("tap");
    }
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
      if (last.value) batch.mix[last.id] = last.value;
      else delete batch.mix[last.id];
      batch.progress = last.progress;
      portions.splice(0, portions.length, ...last.portions);
      motion = null;
      announce("Last measure undone.");
      renderLists();
      updateStatus();
      repaint();
      return;
    }
    const id = Object.keys(batch.mix)
      .filter((k) => batch.mix[k] > 0)
      .pop();
    if (id) change(id, -1, false);
  }
  function renderLists() {
    const tileScroll =
      shelves.querySelector<HTMLElement>(".ms-tiles")?.scrollTop ?? 0;
    const rowScroll =
      notebook.querySelector<HTMLElement>(".ms-rows")?.scrollTop ?? 0;
    const active = document.activeElement;
    const focusLabel =
      active instanceof HTMLElement &&
      (shelves.contains(active) || notebook.contains(active))
        ? active.getAttribute("aria-label") || active.textContent
        : null;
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
      const tile = button("", "ms-tile", () =>
        change(id, 1, true, tile.firstElementChild as HTMLElement),
      );
      tile.dataset.ingredient = id;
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
      const name = title(id);
      const single =
        measures[id] === "egg" ? name.replace(/Eggs$/, "Egg") : name;
      const label = node(
        "span",
        "ms-row-name",
        target
          ? `${count}/${target} ${target === 1 ? single : name}`
          : `${count} ${count === 1 ? single : name}`,
      );
      label.title = measures[id] || "scoop";
      const minus = button("−", "ms-action", () => change(id, -1));
      minus.disabled = !count;
      minus.setAttribute("aria-label", "Remove one " + single);
      const plus = button("+", "ms-action", () => change(id, 1, true, icon));
      plus.setAttribute("aria-label", "Add one " + single);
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
    tiles.scrollTop = tileScroll;
    rows.scrollTop = rowScroll;
    if (focusLabel) {
      const controls = [
        ...shelves.querySelectorAll<HTMLButtonElement>("button"),
        ...notebook.querySelectorAll<HTMLButtonElement>("button"),
      ];
      const replacement = controls.find(
        (b) =>
          !b.disabled &&
          (b.getAttribute("aria-label") || b.textContent) === focusLabel,
      );
      replacement?.focus({ preventScroll: true });
    }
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
    for (const p of portions) {
      delete p.flight;
      // The visible transition ends when the player leaves the counter.
      p.blend = p.target;
    }
    if (raf) cancelAnimationFrame(raf);
    frame.remove();
    style.remove();
    root.classList.remove("mix-station");
  };
}
