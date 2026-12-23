import { bakeSeconds } from "./engine";
import regular from "./art/pans-v4.webp";
import magical from "./art/special-v4.webp";
import cookies from "./art/cookies-v4.webp";
import { appearance, familyIndex, panOrder, type BakeSpec } from "./appearance";
import {
  loadTreats,
  paintFace,
  treatCanvas,
  treatFor,
  type TreatArt,
} from "./treats";

// The sheet artwork has hand-spaced gutters. Keep source rectangles independent
// of the positions and proportions of the finished servings.
type Frame = [number, number, number, number];
function row(y: number, bottom: number, edges: number[]): Frame[] {
  return edges.slice(1).map((x, i) => [edges[i], y, x - edges[i], bottom - y]);
}
const sheets = {
  regular: [
    regular,
    [
      ...row(0, 277, [0, 315, 609, 912, 1162, 1536]),
      ...row(277, 515, [0, 322, 607, 911, 1194, 1536]),
      ...row(515, 754, [0, 332, 627, 911, 1152, 1536]),
      ...row(754, 1024, [0, 343, 616, 902, 1170, 1536]),
    ],
  ],
  magical: [
    magical,
    [
      ...row(0, 432, [0, 382, 707, 1070, 1403, 1774]),
      ...row(448, 887, [0, 358, 699, 1080, 1366, 1774]),
    ],
  ],
  cookies: [
    cookies,
    [0, 350, 670].flatMap((y, i) =>
      row(y, [350, 670, 1024][i], [0, 384, 768, 1152, 1536]),
    ),
  ],
} as const;
type Sheet = keyof typeof sheets;
const atlas = new Map<Sheet, HTMLImageElement>();

async function loadPreviousArt() {
  await Promise.all(
    (Object.keys(sheets) as Sheet[]).map(async (k) => {
      const image = new Image();
      image.src = sheets[k][0];
      try {
        await image.decode();
        atlas.set(k, image);
      } catch {
        console.warn("Using classic illustrations for", k);
      }
    }),
  );
}

export async function loadBakeArt() {
  await Promise.all([
    loadPreviousArt(),
    loadTreats().catch(() =>
      console.warn("Using previous treat illustrations"),
    ),
  ]);
}

interface Sprite {
  image: HTMLCanvasElement;
  src: Frame;
  mask: Path2D;
  treat?: TreatArt;
}
const drawings = new Map<TreatArt, Sprite>();
const frames = new Map<string, Sprite>();
// Trim each cell once. Use its alpha runs to confine frosting to the food,
// including the notch in a heart and the opening in a crescent moon.
function sprite(sheet: Sheet, id: number) {
  const key = sheet + id;
  if (frames.has(key)) return frames.get(key);
  const image = atlas.get(sheet);
  if (!image) return;
  const source = sheets[sheet][1][id];
  if (!source) return;
  const [left, top, w, h] = source;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  // A few droplets extend past their cell above a short neighbor.
  ctx.drawImage(image, left, top, w, h, 0, 0, w, h);
  if (sheet === "magical") {
    if (id === 6) ctx.clearRect(w - 8, 230, 8, h);
    if (id === 7) {
      ctx.clearRect(0, 0, w, 146);
      ctx.clearRect(0, 0, 12, 211);
    }
    if (id === 9) ctx.clearRect(0, 0, 17, 132);
  }
  const frame = spriteFromCanvas(canvas);
  if (frame) frames.set(key, frame);
  return frame;
}

function spriteFromCanvas(canvas: HTMLCanvasElement): Sprite | undefined {
  const { width: w, height: h } = canvas;
  const pixels = canvas.getContext("2d")!.getImageData(0, 0, w, h).data;
  let l = w,
    t = h,
    r = 0,
    b = 0;
  const mask = new Path2D();
  for (let y = 0; y < h; y++) {
    let start = -1;
    for (let x = 0; x <= w; x++) {
      const solid = x < w && pixels[(x + y * w) * 4 + 3] > 128;
      if (solid && start < 0) start = x;
      if (!solid && start >= 0) {
        if (x - start > 2) {
          l = Math.min(l, start);
          r = Math.max(r, x);
          t = Math.min(t, y);
          b = y + 1;
          mask.rect(start, y, x - start, 1);
        }
        start = -1;
      }
    }
  }
  if (r <= l || b <= t) return;
  const shape = new Path2D();
  shape.addPath(mask, new DOMMatrix().translate(-l, -t));
  const frame: Sprite = {
    image: canvas,
    src: [l, t, r - l, b - t],
    mask: shape,
  };
  return frame;
}

type RenderSpec = BakeSpec & { progress?: number; spread?: number };

function illustratedTreat(s: RenderSpec) {
  const treat = treatFor(s);
  const cached = drawings.get(treat);
  if (cached) return cached;
  const canvas = treatCanvas(treat);
  if (!canvas) return;
  const art = spriteFromCanvas(canvas);
  if (art) {
    art.treat = treat;
    drawings.set(treat, art);
  }
  return art;
}
function selectSprite(s: RenderSpec, cookie: number) {
  if (s.disaster)
    return sprite(
      "magical",
      5 + ["cake", "bread", "cookies", "cupcakes", "muffins"].indexOf(s.food),
    );
  if (s.discovery)
    return sprite(
      "magical",
      ["cloud", "moonlight", "volcano", "galaxy", "treasure"].indexOf(
        s.discovery,
      ),
    );
  if (s.food === "cookies" && s.pan === "sheet") {
    return sprite(
      "cookies",
      {
        raw: 8,
        underbaked: 9,
        rising: cookie,
        perfect: cookie,
        overbaked: 10,
        burnt: 11,
      }[s.stage],
    );
  }
  return sprite("regular", familyIndex(s.food) * 5 + panOrder.indexOf(s.pan));
}
const clamp = (v: number) => Math.max(0, Math.min(1, v));
export function illustration(s: RenderSpec) {
  if (s.artVersion !== 4 && s.artVersion !== 5) return;
  const look = appearance(s);
  const art =
    (s.artVersion === 5 && illustratedTreat(s)) || selectSprite(s, look.cookie);
  if (!art) return;
  // Fit complete servings into the same space on the stand and each plate.
  const [, , sw, sh] = art.src;
  const many = look.portions > 1;
  const cloud = s.discovery === "cloud";
  const cookie =
    s.pan === "sheet" && s.food === "cookies" && !s.disaster && !s.discovery;
  const special = !!s.disaster || !!s.discovery;
  const time =
    s.progress ??
    (s.seconds == null ? undefined : s.seconds / bakeSeconds[s.food]) ??
    {
      raw: 0,
      underbaked: 0.34,
      rising: 0.64,
      perfect: 1,
      overbaked: 1.32,
      burnt: 1.6,
    }[s.stage];
  const rise = clamp((time - 0.1) / 0.66);
  const spread = clamp(time / 0.52);
  const maxWidth = many ? 258 : 474;
  const maxHeight = many ? 251 : cloud ? 275 : 312;
  const scale = Math.min(maxWidth / sw, maxHeight / sh);
  let width = sw * scale,
    height = sh * scale;
  if (!special) {
    width *= look.spread * (cookie ? 0.72 + 0.28 * spread : 0.87 + 0.13 * rise);
    height *= look.height * (cookie ? 1.1 - 0.1 * rise : 0.39 + 0.61 * rise);
    if (art.treat && cookie) {
      // Extra flour, butter, sugar, egg, then less flour, butter, sugar, classic.
      // Accent the differences on top of the continuous proportions.
      const silhouettes = [
        [0.93, 1.08],
        [1.04, 0.73],
        [1, 0.86],
        [0.94, 1.18],
        [1.04, 0.62],
        [0.9, 1],
        [0.92, 1.04],
        [1, 1],
      ];
      const [wide, tall] = silhouettes[look.cookie];
      width *= wide;
      height *= tall;
    }
    if (s.stage === "burnt") height *= 0.93;
  }
  const merge = s.spread || 0;
  width = Math.min(width * (1 + 0.26 * merge), many ? 266 : 528);
  height = Math.min(height * (1 - 0.57 * merge), many ? 264 : 335);
  const positions = many
    ? [
        [163, 293],
        [437, 293],
        [300, 366],
      ]
    : [[300, cloud ? 300 : 346]];
  const pieces = positions.map(([cx, bottom], i) => {
    const x = cx + (300 - cx) * merge * 0.4;
    const m = many && i < 2 ? 0.93 : 1;
    const w = width * m,
      h = height * m;
    const y = bottom - h;
    const top = new Path2D();
    top.addPath(
      art.mask,
      new DOMMatrix().translate(x - w / 2, y).scale(w / sw, h / sh),
    );
    return { x, y, w, h, top };
  });
  return { art, look, pieces, cloud, cookie, special, time };
}
export type Illustration = NonNullable<ReturnType<typeof illustration>>;

export function paintExpression(
  ctx: CanvasRenderingContext2D,
  s: RenderSpec,
  frame: Illustration,
  index: number,
) {
  const { art, time, special } = frame;
  if (!art.treat) return;
  const [left, top, width, height] = art.src;
  const part = frame.pieces[index];
  ctx.save();
  if (!special) ctx.globalAlpha *= clamp((time - 0.27) / 0.35);
  ctx.translate(part.x - part.w / 2, part.y);
  ctx.scale(part.w / width, part.h / height);
  ctx.translate(-left, -top);
  ctx.scale(
    art.image.width / art.treat.width,
    art.image.height / art.treat.height,
  );
  paintFace(ctx, art.treat, index, s.stage === "burnt" && !s.disaster);
  ctx.restore();
}

export function paintSprite(
  ctx: CanvasRenderingContext2D,
  s: RenderSpec,
  frame: Illustration,
  part: Illustration["pieces"][number],
) {
  const { look, cloud, special, time, art } = frame;
  const cookie = frame.cookie && !art.treat;
  const { x, y, w, h, top } = part;
  ctx.save();
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shadow.addColorStop(0, cloud ? "#78401452" : "#73340d80");
  shadow.addColorStop(1, "#73340d00");
  ctx.translate(x, cloud ? 339 : y + h - 0.05 * h);
  ctx.scale(0.55 * w, 0.084 * w);
  ctx.fillStyle = shadow;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
  ctx.drawImage(art.image, ...art.src, x - w / 2, y, w, h);
  ctx.save();
  ctx.clip(top);
  const glaze = (color: string, alpha: number) => {
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);
    ctx.fillStyle = color;
    ctx.fillRect(x - w / 2, y, w, h);
    ctx.restore();
  };
  if (!special) {
    if (!cookie && time < 0.76) {
      ctx.save();
      // Keep the ink and the chips visible through the uncooked dough.
      ctx.globalAlpha *= clamp((0.88 - time) / 0.53) * (art.treat ? 0.64 : 1);
      const batter = ctx.createLinearGradient(0, y, 0, y + h);
      batter.addColorStop(0, "#fff8da");
      batter.addColorStop(0.55, "#ffe5a2");
      batter.addColorStop(1, "#e59454");
      ctx.fillStyle = batter;
      ctx.fillRect(x - w / 2, y, w, h);
      ctx.lineCap = "round";
      ctx.strokeStyle = "#fff9e5";
      ctx.lineWidth = w * 0.024;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.32, y + h * 0.43);
      ctx.quadraticCurveTo(
        x - w * 0.28,
        y + h * 0.22,
        x - w * 0.11,
        y + h * 0.24,
      );
      ctx.stroke();
      ctx.restore();
    } else if (cookie && s.stage === "rising")
      glaze("#fff0c0", 0.55 * clamp((0.76 - time) / 0.24));
    glaze(
      look.browning > 0 ? "#972900" : "#fff0c5",
      0.32 * Math.abs(look.browning),
    );
    if (look.moisture > 0) {
      const sheen = ctx.createLinearGradient(x, y, x, y + h * 0.6);
      sheen.addColorStop(0, "#ffffff00");
      sheen.addColorStop(0.45, "#ffffff66");
      sheen.addColorStop(1, "#ffffff00");
      ctx.save();
      ctx.fillStyle = sheen;
      ctx.globalAlpha *= look.moisture;
      ctx.fillRect(x - w / 2, y, w, h);
      ctx.restore();
    }
    if (time > 0.52 && look.cracking > 0.1) {
      ctx.lineWidth = w * 0.007;
      ctx.strokeStyle = "rgba(124,51,20," + look.cracking * 0.68 + ")";
      for (let i = 0; i < look.cracking * 9; i++) {
        const a = x + w * 0.31 * Math.sin(i * 2.4),
          b =
            y +
            h *
              (art.treat
                ? 0.15 + (0.13 * ((i * 7) % 9)) / 9
                : 0.24 + (0.28 * ((i * 7) % 9)) / 9);
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.lineTo(a + w * 0.04, b + h * 0.05);
        ctx.lineTo(a + w * 0.03, b + h * 0.08);
        ctx.lineTo(a + w * 0.082, b + h * 0.12);
        ctx.stroke();
      }
    }
  }
  if (!cookie && time > 1.22) {
    glaze("#732008", 0.54 * clamp((time - 1.22) / 0.18));
    if (s.stage === "burnt") glaze("#160d19", 0.66);
  }
  ctx.restore();
}
