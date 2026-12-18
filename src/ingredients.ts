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
  const span = document.createElement("span");
  span.setAttribute("aria-hidden", "true");
  span.style.cssText = `display:inline-block;aspect-ratio:1;width:100%;background:url("${sprite}") ${(j % 6) * 20}% ${(Math.floor(j / 6) * 100) / 3}% /600% 400% no-repeat;border-radius:16%;`;
  return span;
}
