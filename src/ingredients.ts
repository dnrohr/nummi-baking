import sprite from "./art/ingredients.png";
import { measures } from "./engine";
export const ids = Object.keys(measures);
export function title(id: string) {
  return id
    .replace(/[A-Z]/g, (c) => " " + c)
    .replace(/^./, (c) => c.toUpperCase());
}
export function ingredient(id: string) {
  const i = ids.indexOf(id);
  if (i < 0 && id !== "bowl") throw Error("Unknown ingredient " + id);
  const j = i < 0 ? 23 : i;
  // The artwork sits slightly above or below each 256px row boundary.
  const row = Math.floor(j / 6);
  const y = [8, 267, 511, 748][row];
  const x = [6, 250, 509, 773, 1024, 1280, 10, 272][j] ?? (j % 6) * 256;
  const span = document.createElement("span");
  span.setAttribute("aria-hidden", "true");
  span.style.cssText = `display:inline-block;aspect-ratio:1;width:100%;background:url("${sprite}") ${(x * 100) / 1280}% ${(y * 100) / 768}% /600% 400% no-repeat;border-radius:5%;`;
  if (row === 2) span.style.clipPath = "inset(0 0 6% 0)";
  return span;
}
