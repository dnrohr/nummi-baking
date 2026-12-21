import { ingredients, type Mix } from "./engine";

const textures = [
  "Dry crumbs",
  "Thick dough",
  "Soft dough",
  "Smooth batter",
  "Runny batter",
] as const;

// A visual heuristic only. Use the same weighted substitutes as the recipe engine.
export function batterAppearance(mix: Mix) {
  const { flour, liquid, eggs, fat, sugar, addIns, sparkle } = ingredients(mix);
  const wet = liquid + eggs * 0.72 + fat * 0.45;
  const hydration = flour ? wet / flour : wet ? 2 : 0;
  const level =
    hydration < 0.21
      ? 0
      : hydration < 0.48
        ? 1
        : hydration < 0.83
          ? 2
          : hydration < 1.64
            ? 3
            : 4;
  const total = flour + liquid + eggs + fat + sugar + addIns || 1;
  const gold = Math.min(1, (2.8 * eggs + 1.4 * fat) / total);
  return {
    level,
    label: textures[level],
    light: `rgb(255,${Math.round(245 - 26 * gold)},${Math.round(216 - 102 * gold)})`,
    dark: `rgb(221,${Math.round(189 - 41 * gold)},${Math.round(143 - 79 * gold)})`,
    gloss: Math.min(1, 0.16 + (2.2 * fat) / total + 0.07 * level),
    crystals: Math.round((75 * sugar) / total),
    pieces: Math.min(30, Math.ceil((95 * (addIns - sparkle)) / total)),
    magic: !!(
      sparkle ||
      mix.rainbowMilk ||
      mix.dragonEggs ||
      mix.unicornSugar ||
      mix.moonFlour ||
      mix.fairyButter
    ),
  };
}
export type BatterAppearance = ReturnType<typeof batterAppearance>;

// The same speckles, sugar and inclusions track the dough from bowl to pan.
export function batterDetails(
  ctx: CanvasRenderingContext2D,
  b: BatterAppearance,
  x: number,
  y: number,
  rx: number,
  ry: number,
  blend: number,
) {
  const dot = (u: number, v: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(u, v, r, r * 0.67, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  const grains = [72, 32, 14, 6, 2][b.level];
  const count = grains + b.pieces + Math.round(b.crystals * (1 - blend));
  const size = Math.min(1, rx / 130);
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4 + blend * 0.85;
    const radius = Math.sqrt(((i * 47 + 9) % 101) / 101) * 0.94;
    const u = x + Math.cos(angle) * radius * rx,
      v = y + Math.sin(angle) * radius * ry;
    const candy = i >= grains && i < grains + b.pieces;
    const r =
      (candy ? 6 : i >= grains ? 2 : (1 + (i % 5)) * (b.level === 0 ? 2 : 1)) *
      size;
    dot(u, v + r * 0.22, r * 1.1, "#9d582e64");
    dot(
      u,
      v,
      r,
      candy
        ? ["#e94d72", "#7147b9", "#36cba8", "#ffad34"][i % 4]
        : i >= grains
          ? "white"
          : b.light,
    );
    dot(u - r * 0.22, v - r * 0.24, r * 0.4, "#fff9dfab");
  }
}
