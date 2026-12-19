import { analyze, type Mix, type Pan } from "./engine";

export const bowlSpace = { x: 278, y: 197, rx: 218, ry: 87 };
export const landing = 0.8;
export interface Point {
  x: number;
  y: number;
}
export interface Flight {
  id: string;
  start: number;
  duration: number;
  origin: Point;
}
export interface Portion {
  id: string;
  slot: number;
  blend: number;
  target: number;
  flight?: Flight;
}

const tau = Math.PI * 2;
const magic = new Set([
  "rainbowMilk",
  "fairyButter",
  "dragonEggs",
  "unicornSugar",
  "moonFlour",
  "rainbowDust",
  "edibleStars",
  "pixieDust",
]);
const eggs = new Set(["eggs", "dragonEggs"]);
const liquids = new Set(["milk", "cream", "yogurt", "rainbowMilk"]);
const flours = new Set(["flour", "moonFlour"]);
const fats = new Set(["butter", "fairyButter"]);
const powders = new Set(["salt", "bakingPowder", "bakingSoda", "yeast"]);
const sugars = new Set(["sugar", "unicornSugar"]);
const sparkles = new Set(["rainbowDust", "pixieDust", "edibleStars"]);
const colors = ["#ff729f", "#ffcb50", "#83e4d6", "#b890ff", "#f591ca"];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

export function flightProgress(flight: Flight, now: number) {
  return clamp((now - flight.start) / flight.duration);
}
export function hasLanded(flight: Flight, now: number) {
  return flightProgress(flight, now) >= landing;
}

function path(
  ctx: CanvasRenderingContext2D,
  draw: () => void,
  fill: string | CanvasGradient | null,
  stroke = "#854368",
  width = 2,
) {
  ctx.beginPath();
  draw();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
}
function oval(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  a: number,
  b: number,
  fill: string | CanvasGradient,
  stroke?: string,
) {
  ctx.beginPath();
  ctx.ellipse(x, y, a, b, 0, 0, tau);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.7;
    ctx.stroke();
  }
}
function shine(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color = "#fff3a0",
) {
  path(
    ctx,
    () => {
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r * 0.8, y);
      ctx.quadraticCurveTo(x + r * 0.15, y + r * 0.16, x, y + r);
      ctx.quadraticCurveTo(x - r * 0.15, y + r * 0.16, x - r * 0.8, y);
      ctx.quadraticCurveTo(x - r * 0.15, y - r * 0.16, x, y - r);
    },
    color,
    color,
    0.5,
  );
}
function gradient(
  ctx: CanvasRenderingContext2D,
  a: string,
  b: string,
  c: string,
) {
  const g = ctx.createLinearGradient(-27, 0, 27, 0);
  g.addColorStop(0, a);
  g.addColorStop(0.32, b);
  g.addColorStop(0.72, c);
  g.addColorStop(1, a);
  return g;
}
function face(ctx: CanvasRenderingContext2D, x: number, y: number) {
  for (const dx of [-9, 9])
    path(
      ctx,
      () => {
        ctx.moveTo(x + dx - 3, y);
        ctx.quadraticCurveTo(x + dx, y - 5, x + dx + 3, y);
      },
      null,
      "#633653",
      2,
    );
  path(
    ctx,
    () => {
      ctx.moveTo(x - 4, y + 3);
      ctx.quadraticCurveTo(x, y + 10, x + 4, y + 3);
    },
    null,
    "#8c3c65",
    1.8,
  );
  oval(ctx, x - 15, y + 4, 3, 1.8, "#f78aaa");
  oval(ctx, x + 15, y + 4, 3, 1.8, "#f78aaa");
}
function crystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  path(
    ctx,
    () => {
      ctx.moveTo(x - r, y - r * 0.3);
      ctx.lineTo(x - r * 0.35, y - r);
      ctx.lineTo(x + r * 0.75, y - r * 0.75);
      ctx.lineTo(x + r, y + r * 0.2);
      ctx.lineTo(x + r * 0.2, y + r);
      ctx.lineTo(x - r * 0.8, y + r * 0.55);
      ctx.closePath();
    },
    color,
    "#c8a5ae",
    Math.max(0.6, r * 0.16),
  );
  path(
    ctx,
    () => {
      ctx.moveTo(x - r * 0.35, y - r);
      ctx.lineTo(x + r * 0.1, y);
      ctx.lineTo(x + r, y + r * 0.2);
    },
    null,
    "#fff8e5",
    0.8,
  );
}
function pat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s = 1,
  enchanted = false,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  path(
    ctx,
    () => {
      ctx.moveTo(-24, -5);
      ctx.lineTo(9, -15);
      ctx.lineTo(27, -7);
      ctx.lineTo(27, 7);
      ctx.lineTo(-7, 17);
      ctx.lineTo(-24, 7);
      ctx.closePath();
    },
    enchanted ? "#f6a9e6" : "#ffc94c",
    "#a5682a",
    2,
  );
  path(
    ctx,
    () => {
      ctx.moveTo(-24, -5);
      ctx.lineTo(-7, 5);
      ctx.lineTo(27, -7);
      ctx.lineTo(9, -15);
      ctx.closePath();
    },
    enchanted ? "#ffe3fb" : "#fff099",
    "#bd8136",
    1.5,
  );
  if (enchanted) shine(ctx, 4, -5, 5, "#fff5d1");
  ctx.restore();
}
function worm(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  phase: number,
  s = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const curve = () => {
    ctx.moveTo(-24, 0);
    ctx.bezierCurveTo(
      -11,
      -15 * Math.cos(phase),
      6,
      15 * Math.cos(phase),
      24,
      0,
    );
  };
  path(ctx, curve, null, "#783457", 13);
  path(ctx, curve, null, "#ff749e", 9);
  for (let i = -1; i <= 1; i++)
    path(
      ctx,
      () => {
        ctx.moveTo(i * 11 - 2, -4);
        ctx.lineTo(i * 11 + 2, 4);
      },
      null,
      "#ffdf76",
      2,
    );
  ctx.restore();
}
function mound(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  enchanted = false,
) {
  path(
    ctx,
    () => {
      ctx.moveTo(x - 27, y + 5);
      ctx.bezierCurveTo(x - 17, y - 2, x - 12, y - 19, x, y - 15);
      ctx.bezierCurveTo(x + 10, y - 19, x + 18, y - 1, x + 27, y + 5);
      ctx.quadraticCurveTo(x, y + 17, x - 27, y + 5);
      ctx.closePath();
    },
    enchanted ? "#e3c4ff" : "#fff1d2",
    enchanted ? "#b18adb" : "#d8b67d",
    1.3,
  );
  oval(ctx, x - 5, y - 7, 10, 4, enchanted ? "#f7eaff" : "#fff9e6");
  for (let i = 0; i < 8; i++)
    oval(
      ctx,
      x - 22 + ((i * 19) % 44),
      y + 5 + Math.sin(i * 4) * 5,
      1.5,
      1,
      enchanted ? "#bd9ee7" : "#e7d2aa",
    );
}
function shell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: number,
  enchanted: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, 1);
  path(
    ctx,
    () => {
      ctx.moveTo(0, -22);
      ctx.bezierCurveTo(-19, -23, -28, 4, -18, 18);
      ctx.lineTo(-9, 9);
      ctx.lineTo(-4, 19);
      ctx.lineTo(3, 7);
      ctx.lineTo(10, 14);
      ctx.bezierCurveTo(14, 0, 10, -17, 0, -22);
      ctx.closePath();
    },
    enchanted ? "#c597f5" : "#fff0d6",
    "#a26461",
    2,
  );
  ctx.restore();
}

/** Original illustrated containers, in local coordinates with the opening at (0,-33). */
function container(ctx: CanvasRenderingContext2D, id: string, open: number) {
  const enchanted = magic.has(id);
  if (eggs.has(id)) {
    const g = gradient(
      ctx,
      enchanted ? "#9558c6" : "#d79770",
      enchanted ? "#f5c4ff" : "#fff4d9",
      enchanted ? "#c18bea" : "#f4c899",
    );
    path(
      ctx,
      () => {
        ctx.moveTo(0, -25);
        ctx.bezierCurveTo(-14, -24, -25, 6, -15, 18);
        ctx.bezierCurveTo(-7, 29, 14, 25, 20, 10);
        ctx.bezierCurveTo(25, -1, 11, -25, 0, -25);
        ctx.closePath();
      },
      g,
      "#a36966",
      2,
    );
    oval(ctx, -7, -11, 4, 7, "#fff4db");
    if (enchanted) shine(ctx, 4, -8, 7);
    return;
  }
  if (fats.has(id)) {
    oval(ctx, 0, 13, 29, 8, "#ffe1bd", "#a65a78");
    pat(ctx, 0, 2, 0.8, enchanted);
    return;
  }
  if (liquids.has(id)) {
    const g = gradient(
      ctx,
      "#70bfc8",
      "#e7ffff",
      enchanted ? "#e9a5fb" : "#a9e5e5",
    );
    path(
      ctx,
      () => {
        ctx.ellipse(25, -1, 10, 17, 0, 0, tau);
      },
      null,
      "#71608d",
      5,
    );
    path(
      ctx,
      () => {
        ctx.moveTo(-23, -25);
        ctx.lineTo(-32, -31);
        ctx.quadraticCurveTo(-23, -32, -17, -27);
        ctx.quadraticCurveTo(2, -33, 18, -24);
        ctx.lineTo(20, 19);
        ctx.quadraticCurveTo(0, 29, -19, 18);
        ctx.closePath();
      },
      g,
      "#665685",
      2.5,
    );
    oval(ctx, 0, -24, 18, 5, enchanted ? "#eab2ff" : "#fff1cf", "#796389");
    face(ctx, 0, 0);
    return;
  }
  if (flours.has(id)) {
    const g = gradient(
      ctx,
      enchanted ? "#9267c6" : "#d99a65",
      enchanted ? "#ebd5ff" : "#fff0d3",
      enchanted ? "#bd91e9" : "#edc294",
    );
    path(
      ctx,
      () => {
        ctx.moveTo(-23, -25);
        ctx.quadraticCurveTo(-21, -7, -28, 21);
        ctx.quadraticCurveTo(-25, 29, 0, 29);
        ctx.quadraticCurveTo(25, 29, 28, 21);
        ctx.quadraticCurveTo(21, -7, 23, -25);
        ctx.closePath();
      },
      g,
      "#9b665e",
      2.4,
    );
    oval(ctx, 0, -25, 24, 6, enchanted ? "#e4c6ff" : "#fff3d5", "#a16b57");
    if (open < 0.65) mound(ctx, 0, -26, enchanted);
    path(
      ctx,
      () => {
        ctx.moveTo(-23, 12);
        ctx.quadraticCurveTo(0, 19, 23, 12);
      },
      null,
      "#ce6ca0",
      4,
    );
    face(ctx, 0, -1);
    if (enchanted) shine(ctx, 14, -13, 5);
    return;
  }
  const powder = powders.has(id),
    sugar = sugars.has(id);
  const g = gradient(
    ctx,
    "#9b82b9",
    "#f4eafa",
    enchanted ? "#dc9ff2" : "#dec2e9",
  );
  path(
    ctx,
    () => {
      ctx.moveTo(-19, -22);
      ctx.quadraticCurveTo(-23, -16, -23, -6);
      ctx.lineTo(-23, 19);
      ctx.quadraticCurveTo(-21, 28, 0, 28);
      ctx.quadraticCurveTo(21, 28, 23, 19);
      ctx.lineTo(23, -6);
      ctx.quadraticCurveTo(23, -16, 19, -22);
      ctx.closePath();
    },
    g,
    "#74527e",
    2.4,
  );
  // A small window shows what the jar contains.
  oval(
    ctx,
    0,
    6,
    17,
    13,
    sugar ? "#ffefd1" : powder ? "#ead3ad" : colors[2],
    "#aa76a0",
  );
  if (sugar || powder) {
    for (let i = 0; i < 8; i++)
      crystal(
        ctx,
        -12 + ((i * 13) % 24),
        0 + ((i * 7) % 14),
        2.7,
        enchanted ? colors[i % 5] : "#fff4d9",
      );
  } else {
    for (let i = 0; i < 8; i++)
      oval(
        ctx,
        -12 + ((i * 13) % 24),
        0 + ((i * 7) % 14),
        3.4,
        3,
        colors[i % 5],
      );
  }
  oval(ctx, 0, -22, 20, 5, "#fff1d1", "#74527e");
  ctx.save();
  ctx.translate(-open * 19, -open * 11);
  ctx.rotate(-open * 0.35);
  path(
    ctx,
    () => {
      ctx.moveTo(-20, -22);
      ctx.lineTo(-19, -29);
      ctx.quadraticCurveTo(0, -36, 19, -29);
      ctx.lineTo(20, -22);
      ctx.quadraticCurveTo(0, -16, -20, -22);
      ctx.closePath();
    },
    powder ? "#b29adf" : "#ffd16e",
    "#865679",
    2,
  );
  oval(ctx, 0, -29, 18, 4, powder ? "#d7c6ff" : "#ffe89e", "#98688b");
  ctx.restore();
  if (enchanted) shine(ctx, 15, -12, 6);
}

function stream(
  ctx: CanvasRenderingContext2D,
  id: string,
  from: Point,
  to: Point,
  p: number,
  now: number,
) {
  const magicId = magic.has(id);
  if (liquids.has(id)) {
    const end = {
      x: from.x + (to.x - from.x) * p,
      y: from.y + (to.y - from.y) * p,
    };
    path(
      ctx,
      () => {
        ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo(from.x + 12, end.y - 12, end.x, end.y);
      },
      null,
      magicId ? "#d89cff" : "#fff4d4",
      id === "yogurt" || id === "cream" ? 12 : 9,
    );
    path(
      ctx,
      () => {
        ctx.moveTo(from.x + 2, from.y);
        ctx.quadraticCurveTo(from.x + 12, end.y - 12, end.x + 2, end.y);
      },
      null,
      "#ffffffaa",
      2,
    );
  } else {
    const n = flours.has(id)
      ? 28
      : sugars.has(id)
        ? 22
        : powders.has(id)
          ? 16
          : 10;
    for (let i = 0; i < n; i++) {
      const t = clamp(p * 1.55 - (i / n) * 0.55),
        x = from.x + (to.x - from.x) * t + Math.sin(i * 7 + now / 90) * t * 12;
      const y = from.y + (to.y - from.y) * t;
      if (magicId && i % 2 === 0) shine(ctx, x, y, 3 + (i % 4), colors[i % 5]);
      else if (sugars.has(id) || powders.has(id))
        crystal(ctx, x, y, 2.3 + (i % 3), "#fff2d2");
      else if (flours.has(id))
        oval(ctx, x, y, 2 + (i % 4), 2 + (i % 3), "#fff4d8");
      else if (id === "gummyWorms") worm(ctx, x, y, now / 100, 0.45);
      else oval(ctx, x, y, 4, 4, colors[i % 5], "#a04f7f");
    }
  }
}

/** Draw on a full-scene canvas, travelling from the tapped tile to the bowl. */
export function drawFlight(
  ctx: CanvasRenderingContext2D,
  flight: Flight,
  now: number,
) {
  const t = flightProgress(flight, now);
  const travel = ease(t / 0.42),
    tip = ease((t - 0.28) / 0.32);
  const fade = 1 - ease((t - 0.8) / 0.2);
  const x = flight.origin.x + (594 - flight.origin.x) * travel;
  const y =
    flight.origin.y +
    (202 - flight.origin.y) * travel -
    Math.sin(travel * Math.PI) * 55;
  const scale = 0.85 + travel * 0.55;
  const angle = tip * 1.85;
  const target = { x: 635, y: 320 };
  ctx.save();
  ctx.globalAlpha = fade;
  if (eggs.has(flight.id) && t > 0.47) {
    const crack = ease((t - 0.47) / 0.22),
      fall = clamp((t - 0.52) / 0.28);
    shell(ctx, x - 13 - crack * 12, y - 2, 1, magic.has(flight.id));
    shell(ctx, x + 13 + crack * 12, y - 2, -1, magic.has(flight.id));
    if (fall < 1) {
      const yy = y + 12 + (target.y - y - 12) * fall * fall;
      oval(ctx, x + (target.x - x) * fall, yy, 10, 14, "#fff2c5");
      oval(
        ctx,
        x + (target.x - x) * fall,
        yy + 3,
        7,
        8,
        magic.has(flight.id) ? "#b68aff" : "#ffb523",
        "#db9228",
      );
    }
  } else if (fats.has(flight.id) && t > 0.48) {
    const p = clamp((t - 0.48) / 0.32);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(angle);
    container(ctx, flight.id, tip);
    ctx.restore();
    const px = x + (target.x - x) * p,
      py = y + 28 + (target.y - y - 28) * p * p - Math.sin(p * Math.PI) * 12;
    pat(ctx, px, py, 1, magic.has(flight.id));
  } else {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(eggs.has(flight.id) ? tip * 0.35 : angle);
    container(ctx, flight.id, tip);
    ctx.restore();
    if (!eggs.has(flight.id) && t > 0.48 && t < 0.84) {
      const p = clamp((t - 0.48) / 0.25);
      const mouth = {
        x: x + Math.sin(angle) * 33 * scale,
        y: y - Math.cos(angle) * 33 * scale,
      };
      stream(ctx, flight.id, mouth, target, p, now);
    }
  }
  if (magic.has(flight.id))
    for (let i = 0; i < 7; i++) {
      shine(
        ctx,
        x + Math.sin(i * 4 + t * 8) * 35,
        y - 28 + i * 12,
        3 + (i % 3),
        colors[i % 5],
      );
      if (flours.has(flight.id) && t >= landing) {
        const puff = clamp((t - landing) / (1 - landing));
        for (let i = 0; i < 12; i++) {
          const xx = target.x + Math.sin(i * 4.7) * (12 + puff * 48);
          const yy = target.y - Math.cos(i * 2.3) * (5 + puff * 15) - puff * 8;
          oval(ctx, xx, yy, 3 + puff * 4, 2 + puff * 2, "#fff0d2aa");
        }
      }
    }
  ctx.restore();
}

function splash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  enchanted: boolean,
) {
  path(
    ctx,
    () => {
      ctx.moveTo(x - 28, y + 1);
      ctx.bezierCurveTo(x - 27, y - 8, x - 10, y - 10, x - 3, y - 7);
      ctx.bezierCurveTo(x + 10, y - 13, x + 29, y - 6, x + 28, y + 2);
      ctx.bezierCurveTo(x + 24, y + 10, x + 9, y + 10, x + 1, y + 8);
      ctx.bezierCurveTo(x - 10, y + 12, x - 27, y + 8, x - 28, y + 1);
      ctx.closePath();
    },
    color,
    enchanted ? "#bb83df" : "#e2cfae",
    1.4,
  );
  path(
    ctx,
    () => {
      ctx.moveTo(x - 17, y - 2);
      ctx.quadraticCurveTo(x - 6, y - 7, x + 5, y - 5);
    },
    null,
    "#fffaf0aa",
    2,
  );
}

function portionArt(
  ctx: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  time: number,
) {
  const enchanted = magic.has(id);
  if (eggs.has(id)) {
    splash(ctx, x, y, enchanted ? "#e5c8ff" : "#fff0c3", enchanted);
    oval(
      ctx,
      x + 1,
      y,
      11,
      7,
      enchanted ? "#a57be9" : "#ffb52d",
      enchanted ? "#8552bd" : "#d48a22",
    );
    oval(ctx, x - 2, y - 3, 4, 2, "#fff0b1");
  } else if (flours.has(id)) {
    mound(ctx, x, y, enchanted);
    for (let i = 0; i < 6; i++)
      oval(
        ctx,
        x - 23 + ((i * 17) % 46),
        y + 6 + (i % 3) * 2,
        1.8,
        1,
        enchanted ? "#d1aff3" : "#fff4dd",
      );
  } else if (fats.has(id)) {
    pat(ctx, x, y, 0.72, enchanted);
  } else if (liquids.has(id)) {
    splash(
      ctx,
      x,
      y,
      enchanted ? "#d5aafa" : id === "yogurt" ? "#fff4df" : "#fff5d7",
      enchanted,
    );
    if (enchanted)
      for (let i = 0; i < 3; i++)
        shine(ctx, x - 13 + i * 12, y - 1, 3, colors[i]);
  } else if (sugars.has(id) || powders.has(id)) {
    const n = powders.has(id) ? 7 : 11;
    for (let i = 0; i < n; i++) {
      const xx = x + Math.sin(i * 8.2) * 17,
        yy = y + Math.cos(i * 4.1) * 6;
      crystal(
        ctx,
        xx,
        yy,
        powders.has(id) ? 2 : 3.5,
        enchanted ? colors[i % 5] : "#fff5dd",
      );
    }
  } else if (id === "gummyWorms") worm(ctx, x, y, time / 170, 0.72);
  else if (sparkles.has(id)) {
    for (let i = 0; i < 6; i++)
      shine(
        ctx,
        x + Math.sin(i * 3) * 16,
        y + Math.cos(i * 5) * 7,
        3 + (i % 3),
        colors[i % 5],
      );
  } else if (id === "sprinkles") {
    for (let i = 0; i < 8; i++)
      path(
        ctx,
        () => {
          const xx = x + Math.sin(i * 7) * 16,
            yy = y + Math.cos(i * 3) * 6;
          ctx.moveTo(xx - 3, yy - 2);
          ctx.lineTo(xx + 3, yy + 2);
        },
        null,
        colors[i % 5],
        3,
      );
  } else if (id === "marshmallows") {
    for (let i = 0; i < 3; i++) {
      const xx = x - 12 + i * 12,
        yy = y + (i % 2) * 3;
      oval(ctx, xx, yy + 2, 7, 5, "#f6b9cf", "#c879a2");
      oval(ctx, xx, yy - 2, 7, 5, "#fff1dc", "#dca4b3");
    }
  } else {
    for (let i = 0; i < 5; i++)
      oval(
        ctx,
        x + Math.sin(i * 6) * 14,
        y + Math.cos(i * 3) * 5,
        4,
        3,
        colors[i % 5],
        "#9d5180",
      );
  }
}

/** Draw only landed portions. The continuous dough surface develops as each portion is stirred. */
export function drawContents(
  ctx: CanvasRenderingContext2D,
  portions: readonly Portion[],
  pan: Pan,
  now: number,
) {
  if (!portions.length) return;
  const { x, y, rx, ry } = bowlSpace;
  const mix: Mix = {};
  for (const p of portions) mix[p.id] = (mix[p.id] || 0) + 1;
  const result = analyze(mix, pan);
  const progress = portions.reduce((n, p) => n + p.blend, 0) / portions.length;
  const tones: Record<string, [string, string]> = {
    bread: ["#f0d79b", "#c89457"],
    cookies: ["#f8d695", "#cf9255"],
    cake: ["#ffec9c", "#e7a856"],
    cupcakes: ["#ffec9c", "#e7a856"],
    muffins: ["#efd29b", "#d29d65"],
  };
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, tau);
  ctx.clip();
  if (progress > 0.005) {
    const [light, dark] = tones[result.food],
      spread = 0.4 + 0.6 * progress;
    const g = ctx.createRadialGradient(x - 45, y - 35, 8, x, y, rx);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    ctx.save();
    ctx.globalAlpha = Math.min(1, progress * 1.1);
    ctx.beginPath();
    ctx.ellipse(
      x,
      y + 24 * (1 - progress),
      rx * spread,
      ry * spread,
      0,
      0,
      tau,
    );
    ctx.fillStyle = g;
    ctx.fill();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.strokeStyle = "#fff5c999";
    ctx.lineWidth = 5 + 4 * progress;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * tau * 1.7 + progress * 4,
        r = (1 - i / 95) * rx * spread * 0.83;
      if (!i) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.stroke();
    ctx.restore();
  }
  // Set the pieces on the inside bottom of the bowl, with a soft contact
  // shadow under each one. The rows follow the bowl's elliptical perspective.
  const positions = [
    [0, 0],
    [-73, -13],
    [73, -13],
    [-43, 20],
    [43, 20],
    [-120, 5],
    [120, 5],
    [0, -27],
    [-84, 25],
    [84, 25],
    [-39, -24],
    [39, -24],
  ];
  // Prefer the newest unblended measures when a large batch repeats an item.
  const visible = new Set<Portion>(),
    counts = new Map<string, number>();
  for (let i = portions.length - 1; i >= 0; i--) {
    const p = portions[i];
    if (p.blend >= 0.97) continue;
    const count = counts.get(p.id) || 0;
    if (count < 6) {
      visible.add(p);
      counts.set(p.id, count + 1);
    }
  }
  for (const p of portions) {
    if (!visible.has(p)) continue;
    const [dx, dy] = positions[p.slot % positions.length];
    const turn = p.blend * 1.8;
    const xx = x + dx * Math.cos(turn) - dy * Math.sin(turn) * 2;
    const yy = y + 26 + (dy * Math.cos(turn) + dx * Math.sin(turn) * 0.22);
    ctx.save();
    ctx.globalAlpha = 1 - ease((p.blend - 0.14) / 0.83);
    const scale = (portions.length > 10 ? 1.25 : 1.55) * (1 - p.blend * 0.23);
    oval(ctx, xx + 2, yy + 9 * scale, 25 * scale, 6 * scale, "#734c2e42");
    ctx.translate(xx, yy);
    ctx.scale(scale, scale);
    portionArt(ctx, p.id, 0, 0, now + p.slot * 130);
    ctx.restore();
  }
  if (
    progress > 0.45 &&
    !result.disaster &&
    (result.food === "cookies" || result.food === "muffins")
  ) {
    ctx.save();
    ctx.globalAlpha = ease((progress - 0.45) / 0.55);
    for (let i = 0; i < 26; i++)
      oval(
        ctx,
        x + Math.sin(i * 9.4) * rx * 0.82,
        y + Math.cos(i * 5.3) * ry * 0.73,
        2 + (i % 3),
        1.5 + (i % 2),
        result.food === "cookies" ? "#ae7745" : "#ba8957",
      );
    ctx.restore();
  }
  if (result.magic && progress > 0.2) {
    ctx.save();
    ctx.globalAlpha = ease((progress - 0.2) / 0.65);
    for (let i = 0; i < 12; i++) {
      const xx = x + Math.sin(i * 8.1) * rx * 0.79;
      const yy = y + Math.cos(i * 4.4) * ry * 0.67;
      shine(ctx, xx, yy, 3 + 2 * (1 + Math.sin(now / 240 + i)), colors[i % 5]);
    }
    ctx.restore();
  }
  ctx.restore();
}
