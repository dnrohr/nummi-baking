import type { Recipe } from "./state";
import { paint } from "./decorate";
const paths = {
  back: "M19 5 L8 16 L19 27 M9 16 H28",
  next: "M13 5 L24 16 L13 27 M23 16 H4",
  home: "M3 15 L16 4 L29 15 M7 13 V28 H25 V13 M13 28 V19 H19 V28",
  star: "M16 3 L20 12 L30 13 L22 20 L24 29 L16 24 L8 29 L10 20 L2 13 L12 12Z",
  bake: "M5 11 Q5 6 10 6 H22 Q27 6 27 11 V27 H5Z M8 14 H24 V23 H8Z M10 10 H12 M16 10 H18 M22 10 H24",
} as const;
export function icon(name: keyof typeof paths): SVGSVGElement {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  node.setAttribute("viewBox", "0 0 32 32");
  node.setAttribute("aria-hidden", "true");
  node.innerHTML = `<path d="${paths[name]}" fill="${name === "star" ? "#ffc94e" : "none"}" stroke="currentColor" stroke-width="${name === "star" ? "2" : "3"}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return node;
}
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls = "",
  content?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (content !== undefined) node.textContent = content;
  return node;
}
export function button(
  label: string,
  cls: string,
  fn: () => void,
  glyph?: keyof typeof paths,
): HTMLButtonElement {
  const b = el("button", cls);
  b.type = "button";
  if (glyph) b.append(icon(glyph));
  if (label) b.append(el("span", "", label));
  b.addEventListener("click", fn);
  return b;
}
export const stages: Record<Recipe["stage"], string> = {
  raw: "Raw",
  underbaked: "Underbaked",
  rising: "Rising",
  perfect: "Golden",
  overbaked: "Overbaked",
  burnt: "Burnt",
};
export const pans: Record<Recipe["pan"], string> = {
  round: "Round pan",
  heart: "Heart pan",
  loaf: "Loaf pan",
  sheet: "Baking sheet",
  tin: "Cupcake tin",
};
export const judges = ["Mom", "Annie", "Tucker"];
export const units: Record<string, string> = {
  egg: "eggs",
  splash: "splashes",
  pat: "pats",
  spoon: "spoons",
  scoop: "scoops",
  pinch: "pinches",
  piece: "pieces",
  shake: "shakes",
};

export function picture(
  r: import("./state").Creation & { pic?: string },
): HTMLElement {
  const frame = el("div", "recipe-picture");
  const draw = () => {
    const canvas = el("canvas");
    canvas.width = 600;
    canvas.height = 400;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Illustration of the saved bake");
    frame.replaceChildren(canvas);
    const ctx = canvas.getContext("2d");
    if (ctx) paint(ctx, r);
  };
  // The original game saved pictures as data URLs. Restrict image sources to that format.
  if (r.pic && /^data:image\/(png|jpeg|webp|gif);base64,/i.test(r.pic)) {
    const img = el("img");
    img.alt = "Saved picture of the bake";
    img.addEventListener("error", draw, { once: true });
    img.src = r.pic;
    frame.append(img);
  } else draw();
  return frame;
}
