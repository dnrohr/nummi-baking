import { drawFood, type FoodSpec } from "./food";
import type { Food } from "./engine";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const beats: Record<Food, [number, string]> = {
  cake: [0.54, "plop"],
  bread: [0.27, "boing"],
  cookies: [0.62, "splat"],
  cupcakes: [0.37, "eruption"],
  muffins: [0.38, "sparkle"],
};

// All motion is a function of the oven clock. A pause freezes even the individual crumbs.
export function mishap(food: Food, ratio: number) {
  const t = clamp((ratio - 0.52) / 0.24);
  const [cue, sound] = beats[food];
  const burst = clamp((t - cue) / (1 - cue));
  const wobble = Math.sin(10 * Math.PI * t) * Math.sin(Math.PI * t);
  const swell = ease(t / 0.45) * (1 - ease((t - 0.49) / 0.28));
  let sx = 1,
    sy = 1;
  switch (food) {
    case "cake":
      sy +=
        0.22 * swell +
        0.055 * wobble -
        0.18 * Math.sin(burst * Math.PI * 2) * (1 - burst);
      break;
    case "bread":
      sx += 0.22 * Math.sin(Math.PI * t) + 0.035 * wobble;
      sy += 0.32 * Math.sin(Math.PI * t) - 0.04 * wobble;
      break;
    case "cupcakes":
      sy += 0.19 * swell + 0.03 * wobble;
      break;
    case "cookies":
      sx += 0.08 * Math.sin(Math.PI * t);
      sy -= 0.1 * Math.sin(Math.PI * t);
      break;
    case "muffins":
      sy += 0.1 * swell;
      break;
  }
  const reveal =
    food === "bread" || food === "muffins" ? 1 : ease((t - cue + 0.1) / 0.18);
  return { t, sx, sy, burst, reveal, sound: t >= cue && t < 1 ? sound : null };
}

export function ovenFood(
  ctx: CanvasRenderingContext2D,
  s: FoodSpec,
  reduced: boolean,
) {
  if (!s.disaster || reduced || s.progress === undefined || s.progress >= 0.76)
    return drawFood(ctx, s);
  const f = mishap(s.food, s.progress);
  ctx.save();
  ctx.translate(300, 320);
  ctx.scale(f.sx, f.sy);
  ctx.translate(-300, -320);
  if (f.reveal < 1) {
    ctx.globalAlpha = 1 - f.reveal;
    // The separate cookies spread together before the joined puddle appears.
    drawFood(ctx, {
      ...s,
      disaster: null,
      pan: s.artVersion != null ? s.pan : s.food === "cookies" ? "sheet" : s.pan,
      spread: s.food === "cookies" ? ease(f.t / 0.68) : 0,
    });
  }
  if (f.reveal > 0) {
    ctx.globalAlpha = f.reveal;
    drawFood(ctx, { ...s, holdGlitter: s.food === "muffins" && f.t < 0.38 });
  }
  ctx.restore();
  if (f.burst <= 0 || f.burst >= 1 || s.food === "bread") return;
  const jets =
    s.food === "cupcakes"
      ? [
          [158, 140],
          [441, 136],
          [300, 211],
        ]
      : [[300, s.food === "muffins" ? 130 : s.food === "cookies" ? 222 : 154]];
  const stars = s.food === "muffins";
  const colors =
    s.food === "cake"
      ? ["#ffdc86", "#fff3c3", "#bf7640"]
      : ["#ff578d", "#ffdc54", "#66ebeb", "#ac86ff", "#fff2b4"];
  ctx.save();
  for (const [x, y] of jets)
    for (let i = 0; i < (stars ? 47 : 20); i++) {
      const u = clamp((f.burst - (i % 4) * 0.04) / 0.86);
      if (!u || u === 1) continue;
      const dx = Math.sin(i * 8.2) * u * (jets.length > 1 ? 119 : 280);
      const h =
        (s.food === "cookies" ? 60 : Math.min(115, y - 20)) *
        (0.5 + (i % 6) / 10);
      const dy = -4 * h * u * (1 - u) + u * u * 80;
      const r = (5 + (i % 8)) * (1 - u * 0.32);
      ctx.globalAlpha = Math.min(1, (1 - u) * 5);
      ctx.fillStyle = colors[i % colors.length];
      ctx.strokeStyle = "#8d395892";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (stars) {
        for (let k = 0; k < 10; k++) {
          const a = (k * Math.PI) / 5 + u * 4,
            d = k % 2 ? r * 0.5 : r;
          ctx.lineTo(x + dx + Math.cos(a) * d, y + dy + Math.sin(a) * d);
        }
        ctx.closePath();
      } else
        ctx.ellipse(
          x + dx,
          y + dy,
          r * 0.75,
          r,
          Math.atan2(dx, dy),
          0,
          Math.PI * 2,
        );
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffffa8";
      ctx.beginPath();
      ctx.arc(x + dx - r * 0.22, y + dy - r * 0.26, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  ctx.restore();
}
