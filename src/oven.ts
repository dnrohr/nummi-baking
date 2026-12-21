import { contour } from "./transfer";
import { companion } from "./companion";
import { finishBake } from "./discoveries";
import "./oven.css";
import { bakeSeconds, stageAt, type Stage } from "./engine";
import { ovenFood, mishap } from "./mishap";
import type { Creation } from "./state";

const labels: Record<Stage, string> = {
  raw: "Warming up",
  underbaked: "Baking",
  rising: "Rising",
  perfect: "Golden and ready",
  overbaked: "Deep golden",
  burnt: "Getting burnt",
};

function line(
  ctx: CanvasRenderingContext2D,
  points: [number, number][],
  color: string,
  width: number,
) {
  ctx.beginPath();
  for (const [i, point] of points.entries()) {
    if (!i) ctx.moveTo(...point);
    else ctx.lineTo(...point);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

function oval(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  stroke: string,
  width: number,
) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** Draw the interior behind the glass in a 900 by 440 coordinate space. */
function drawInterior(ctx: CanvasRenderingContext2D) {
  const heat = ctx.createLinearGradient(0, 0, 0, 440);
  heat.addColorStop(0, "#632d16");
  heat.addColorStop(0.18, "#a64915");
  heat.addColorStop(0.6, "#673018");
  heat.addColorStop(1, "#482517");
  ctx.fillStyle = heat;
  ctx.fillRect(0, 0, 900, 440);
  const glow = ctx.createRadialGradient(450, 22, 8, 450, 22, 400);
  glow.addColorStop(0, "#ffd16d88");
  glow.addColorStop(1, "#f68c2100");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 900, 440);
  for (const side of [0, 1]) {
    ctx.save();
    if (side) {
      ctx.translate(900, 0);
      ctx.scale(-1, 1);
    }
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(119, 33);
    ctx.lineTo(119, 315);
    ctx.lineTo(0, 417);
    ctx.closePath();
    ctx.fillStyle = "#602d19";
    ctx.fill();
    line(
      ctx,
      [
        [118, 34],
        [118, 316],
        [0, 417],
      ],
      "#aa5927",
      5,
    );
    for (let i = 0; i < 3; i++) {
      const y = 109 + i * 72;
      line(
        ctx,
        [
          [7, y + 19],
          [87, y - 6],
          [112, y - 4],
        ],
        "#381f16",
        13,
      );
      line(
        ctx,
        [
          [7, y + 16],
          [87, y - 9],
          [112, y - 7],
        ],
        "#cc762e",
        7,
      );
      line(
        ctx,
        [
          [10, y + 14],
          [86, y - 11],
        ],
        "#f7a853",
        2,
      );
    }
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(119, 314);
  ctx.lineTo(781, 314);
  ctx.lineTo(899, 419);
  ctx.lineTo(1, 419);
  ctx.closePath();
  ctx.fillStyle = "#58311e";
  ctx.fill();
  for (let i = 0; i <= 12; i++) {
    const a = 120 + i * 55,
      b = 7 + i * 73.8;
    line(
      ctx,
      [
        [a, 315],
        [b, 412],
      ],
      "#351e16",
      8,
    );
    line(
      ctx,
      [
        [a, 313],
        [b, 409],
      ],
      "#b76b36",
      4,
    );
    line(
      ctx,
      [
        [a, 312],
        [b, 406],
      ],
      "#e59d55",
      1.5,
    );
  }
  line(
    ctx,
    [
      [3, 415],
      [897, 415],
    ],
    "#351e16",
    13,
  );
  line(
    ctx,
    [
      [3, 412],
      [897, 412],
    ],
    "#cb8549",
    6,
  );
  line(
    ctx,
    [
      [125, 30],
      [775, 30],
    ],
    "#b75b21",
    6,
  );
  oval(ctx, 450, 17, 65, 9, "#ffc251", "#c26a2d", 3);
  oval(ctx, 450, 16, 52, 5, "#fff2aa", "#ffdc72", 2);
}

function drawTray(
  ctx: CanvasRenderingContext2D,
  creation: Creation,
  front: boolean,
) {
  if (!front) {
    ctx.beginPath();
    ctx.moveTo(153, 301);
    ctx.lineTo(747, 301);
    ctx.lineTo(806, 359);
    ctx.quadraticCurveTo(809, 370, 793, 374);
    ctx.lineTo(107, 374);
    ctx.quadraticCurveTo(91, 370, 94, 359);
    ctx.closePath();
    const metal = ctx.createLinearGradient(0, 300, 0, 375);
    metal.addColorStop(0, "#8b6b59");
    metal.addColorStop(0.45, "#bc9980");
    metal.addColorStop(1, "#6a4433");
    ctx.fillStyle = metal;
    ctx.fill();
    ctx.strokeStyle = "#42291e";
    ctx.lineWidth = 5;
    ctx.stroke();
    if (creation.pan === "tin") {
      ctx.save();
      ctx.translate(450, 304);
      ctx.scale(1.33, 0.56);
      ctx.translate(-333, -265);
      const tin = contour("tin");
      ctx.fillStyle = "#309599";
      ctx.fill(tin);
      ctx.strokeStyle = "#ffd582";
      ctx.lineWidth = 7;
      ctx.stroke(tin);
      ctx.restore();
      for (const [x, y] of [
        [284, 287],
        [616, 287],
        [450, 338],
      ]) {
        oval(ctx, x, y, 125, 28, "#124758", "#ffe299", 5);
      }
    } else if (creation.pan !== "sheet") {
      ctx.save();
      ctx.translate(450, 300);
      ctx.scale(creation.pan === "loaf" ? 1.47 : 1.21, 0.58);
      ctx.translate(-333, -265);
      const rim = contour(creation.pan);
      ctx.fillStyle = "#19747f";
      ctx.fill(rim);
      ctx.lineWidth = 9;
      ctx.strokeStyle = "#ffdb9d";
      ctx.stroke(rim);
      ctx.restore();
    }
  } else {
    if (!["sheet", "tin"].includes(creation.pan)) {
      const heart = creation.pan === "heart";
      const left = creation.pan === "loaf" ? 201 : 177;
      const depth = heart ? 85 : 47;
      ctx.beginPath();
      ctx.moveTo(left, 298);
      ctx.quadraticCurveTo(
        heart ? 370 : 260,
        298 + depth * 0.68,
        450,
        heart ? 348 : 331,
      );
      ctx.quadraticCurveTo(
        heart ? 530 : 640,
        298 + depth * 0.68,
        900 - left,
        298,
      );
      ctx.lineTo(900 - left - 10, 334);
      ctx.quadraticCurveTo(450, 392, left + 10, 334);
      ctx.closePath();
      const rim = ctx.createLinearGradient(0, 300, 0, 365);
      rim.addColorStop(0, "#99e2c8");
      rim.addColorStop(0.6, "#32a9ab");
      rim.addColorStop(1, "#0d7380");
      ctx.fillStyle = rim;
      ctx.fill();
      ctx.strokeStyle = "#54353a";
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    line(
      ctx,
      [
        [105, 362],
        [123, 368],
        [777, 368],
        [797, 362],
      ],
      "#4e3022",
      7,
    );
    line(
      ctx,
      [
        [110, 358],
        [127, 363],
        [773, 363],
        [791, 358],
      ],
      "#e8b77b",
      3,
    );
  }
}

function drawSteam(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  strength: number,
) {
  if (strength <= 0) return;
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const phase = (elapsed * 0.22 + i * 0.147) % 1;
    const x = 246 + i * 66 + Math.sin(elapsed * 0.9 + i) * 9;
    const bottom = 245 - phase * 160,
      top = bottom - 32 - phase * 30;
    ctx.beginPath();
    ctx.moveTo(x, bottom);
    ctx.bezierCurveTo(x - 23, bottom - 18, x + 24, top + 15, x + 4, top);
    ctx.strokeStyle =
      "rgba(255,224,174," + Math.sin(phase * Math.PI) * strength * 0.38 + ")";
    ctx.lineWidth = 5 + phase * 4;
    ctx.lineCap = "round";
    ctx.stroke();
  }
  ctx.restore();
}

function drawWindow(
  ctx: CanvasRenderingContext2D,
  creation: Creation,
  elapsed: number,
  foodLayer: HTMLCanvasElement,
) {
  const ratio = elapsed / bakeSeconds[creation.food];
  drawInterior(ctx);
  drawTray(ctx, creation, false);
  const rise = Math.max(0, Math.min(1, (ratio - 0.12) / 0.7));
  ctx.save();
  // Keep the base on the tray while the surface grows.
  ctx.translate(450, 349);
  const scale = 0.95 + 0.05 * rise;
  ctx.scale(scale * 1.21, scale * 0.91);
  ctx.translate(-300, -350);
  ctx.drawImage(foodLayer, 0, 0, 600, 400);
  ctx.restore();
  drawTray(ctx, creation, true);
  drawSteam(
    ctx,
    elapsed,
    ratio >= 1.48 ? 2.8 : Math.max(0, Math.min(1, (ratio - 0.14) * 2.5)),
  );
  // Glass reflections stay subtle enough to see the food through them.
  ctx.save();
  const glass = ctx.createLinearGradient(0, 0, 900, 440);
  glass.addColorStop(0, "#fff0c226");
  glass.addColorStop(0.25, "#fff0c200");
  glass.addColorStop(0.8, "#ffe6b600");
  glass.addColorStop(1, "#ffe6b61f");
  ctx.fillStyle = glass;
  ctx.fillRect(0, 0, 900, 440);
  line(
    ctx,
    [
      [12, 70],
      [73, 13],
    ],
    "#ffe4ae55",
    10,
  );
  line(
    ctx,
    [
      [23, 83],
      [98, 13],
    ],
    "#ffe4ae33",
    4,
  );
  ctx.restore();
}

const mitt = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M22 53C16 47 13 42 11 35L8 23c-2-8 6-10 10-3l4 8 4-17c2-8 15-9 22-4 10 7 12 19 8 29l-6 16-18 8z" fill="#ed73b2" stroke="#842c69" stroke-width="3" stroke-linejoin="round"/>
  <path d="M25 17l24 25M20 28l26 25M34 8l22 23M49 13L23 44M55 25L32 53" fill="none" stroke="#ad478d" stroke-width="2"/>
  <path d="M20 47l30 8-3 8-31-9z" fill="#fff2d6" stroke="#842c69" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

/** Start baking. Time advances only while the window is visible and the game is unpaused. */
export function oven(
  root: HTMLElement,
  creation: Creation,
  done: () => void,
  sound: (kind: string) => void,
): {
  stop: () => void;
  pause: (paused: boolean) => void;
} {
  const scene = document.createElement("section");
  scene.className = "oven-scene";
  scene.setAttribute("aria-label", "Baking oven");
  const heat = document.createElement("div");
  heat.className = "oven-heat";
  heat.setAttribute("aria-hidden", "true");
  heat.innerHTML = "<i></i> Heat on";
  const windowPanel = document.createElement("div");
  windowPanel.className = "oven-window";
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 440;
  canvas.setAttribute("aria-hidden", "true");
  windowPanel.append(canvas);
  const status = document.createElement("div");
  status.className = "oven-stage";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  const takeout = document.createElement("button");
  takeout.type = "button";
  takeout.className = "oven-takeout";
  takeout.innerHTML = mitt + "<span>Take Out</span>";
  scene.append(windowPanel, heat, status, takeout);
  root.append(scene);
  const tucker = companion(scene, "oven");
  const ctx = canvas.getContext("2d");
  const foodLayer = document.createElement("canvas");
  foodLayer.width = 1200;
  foodLayer.height = 800;
  const foodCtx = foodLayer.getContext("2d");
  foodCtx?.scale(2, 2);
  let foodKey = "",
    played = false;
  const prefersShort = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let elapsed = 0,
    last: number | null = null,
    raf = 0,
    stopped = false;
  let paused = false,
    blurred = false;
  creation.stage = "raw";
  status.textContent = labels.raw;
  const active = () => !stopped && !paused && !blurred && !document.hidden;
  function tick(now: number) {
    raf = 0;
    if (!active()) {
      last = null;
      return;
    }
    if (last !== null) elapsed += Math.max(0, now - last) / 1000;
    last = now;
    const stage = stageAt(creation.food, elapsed);
    if (stage !== creation.stage) {
      creation.stage = stage;
      status.textContent = labels[stage];
      if (stage === "perfect") sound("ding");
      else if (stage === "rising") sound("pop");
    }
    if (ctx && foodCtx) {
      // Cache the detailed texture while drawing the steam and movement each frame.
      const ratio = elapsed / bakeSeconds[creation.food];
      tucker.oven(ratio, !!creation.disaster);
      const reduced = !!root.closest(".reduced") || !!prefersShort?.matches;
      const animated = creation.disaster && !reduced;
      if (animated && stage === "rising" && !played) {
        const cue = mishap(creation.food, ratio).sound;
        if (cue) {
          sound(cue);
          played = true;
        }
      }
      const key =
        creation.stage +
        String(reduced) +
        ":" +
        (!reduced && (ratio < 0.76 || (ratio > 1.22 && ratio < 1.48))
          ? Math.floor(elapsed * (animated ? 24 : 12))
          : 0);
      if (key !== foodKey) {
        foodKey = key;
        foodCtx.clearRect(0, 0, 600, 400);
        ovenFood(
          foodCtx,
          {
            artVersion: creation.artVersion,
            food: creation.food,
            pan: creation.pan,
            stage: creation.stage,
            disaster: creation.disaster,
            magic: creation.magic,
            mix: creation.mix,
            time: elapsed,
            progress: reduced ? undefined : ratio,
          },
          reduced,
        );
      }
      drawWindow(ctx, creation, elapsed, foodLayer);
    }
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    last = null;
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (active()) raf = requestAnimationFrame(tick);
  }
  const onBlur = () => {
    blurred = true;
    sync();
  };
  const onFocus = () => {
    blurred = false;
    sync();
  };
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("blur", onBlur);
  window.addEventListener("focus", onFocus);
  function stop() {
    if (stopped) return;
    stopped = true;
    if (raf) cancelAnimationFrame(raf);
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("blur", onBlur);
    window.removeEventListener("focus", onFocus);
    scene.remove();
  }
  takeout.onclick = () => {
    if (stopped) return;
    creation.stage = stageAt(creation.food, elapsed);
    finishBake(creation, elapsed);
    sound("tap");
    stop();
    done();
  };
  sound("pop");
  sync();
  return {
    stop,
    pause(value) {
      if (paused !== value) {
        paused = value;
        sync();
      }
    },
  };
}
