import { judge } from "./engine";
import type { Creation, Recipe } from "./state";
import { paint } from "./decorate";
import "./tasting.css";
export function record(bake: Creation): Recipe {
  return {
    ...structuredClone(bake),
    id:
      crypto.randomUUID?.() ??
      crypto.getRandomValues(new Uint32Array(4)).join("-"),
    ...judge(bake.mix, bake.pan, bake.stage, bake.marks.length > 0),
  };
}
export function eaten(score: number) {
  return score === 10
    ? 1
    : score === 9
      ? 0.9
      : score >= 7
        ? 0.75
        : score >= 5
          ? 0.5
          : score >= 3
            ? 0.3
            : 0.1;
}
export function plate(
  ctx: CanvasRenderingContext2D,
  original: HTMLCanvasElement,
  fraction: number,
  dog: boolean,
) {
  ctx.clearRect(0, 0, 600, 400);
  if (fraction < 1) {
    ctx.drawImage(original, 0, 0);
    if (!fraction) return;
    const edge = 523 - 446 * fraction;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillRect(edge, 0, 600, 400);
    for (let y = 0; y < 450; y += 43) {
      ctx.beginPath();
      ctx.arc(edge + 5 + 9 * Math.sin(y), y, 29, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  for (let j = 0; j < (dog ? 1 : 6); j++) {
    const x = dog
        ? 300
        : 465 - 165 * fraction + Math.sin(j * 8.1) * (36 + 77 * fraction),
      y = dog ? 292 : 272 + Math.cos(j * 2.31) * 36;
    ctx.beginPath();
    ctx.ellipse(x, y, dog ? 14 : 6 + (j % 3), dog ? 10 : 5, j, 0, Math.PI * 2);
    ctx.fillStyle = "#e8963c";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#954319";
    ctx.stroke();
    ctx.fillStyle = "#ffe8a2";
    ctx.fillRect(x - 4, y - 5, 6, 4);
  }
}
function thoughtCloud() {
  const outline = "M39 69 C17 69 14 52 28 42 C20 26 38 14 57 20 C68 5 91 4 106 15 C122 1 147 3 160 14 C183 0 208 6 219 18 C239 8 258 13 269 26 C290 22 309 34 306 49 C330 50 340 66 328 80 C318 96 298 97 283 90 C268 102 248 103 235 93 C218 105 190 103 177 94 C160 105 135 103 123 94 C102 104 81 101 72 90 C54 98 37 93 33 82 C22 81 22 72 39 69 Z";
  return `<svg viewBox="0 0 360 145" preserveAspectRatio="none" aria-hidden="true">
    <path class="thought-cloud-shadow" d="${outline}"/>
    <path class="thought-cloud-fill" d="${outline}"/>
    <circle class="thought-dot" cx="207" cy="108" r="8"/>
    <circle class="thought-dot" cx="198" cy="122" r="5.5"/>
    <circle class="thought-dot" cx="189" cy="134" r="3.5"/>
  </svg><span class="tucker-words"></span>`;
}
export function tasting(
  root: HTMLElement,
  r: Recipe,
  done: () => void,
  sound: (kind: string) => void,
  reduced: boolean,
) {
  const scene = document.createElement("section");
  scene.className = "tasting";
  const saved = document.createElement("canvas");
  saved.width = 600;
  saved.height = 400;
  paint(saved.getContext("2d")!, r);
  const labels = ["Mom", "Annie", "Tucker"];
  const tip = judge(r.mix, r.pan, r.stage, !!r.marks.length).tip;
  scene.innerHTML =
    labels
      .map(
        (label, i) =>
          `<div class="guest guest-${i}"><div class="guest-art">${i === 1 && r.scores[i] <= 5 ? '<svg class="frown" viewBox="0 0 350 350"><defs><radialGradient id="skin"><stop stop-color="#ffc68d"/><stop offset="1" stop-color="#ffae72"/></radialGradient></defs><ellipse cx="182" cy="175" rx="21" ry="14" fill="url(#skin)"/><path d="M165 177Q181 164 198 181 Q174 174 165 177" fill="#682227" stroke="#76242a" stroke-width="2"/><path d="M135 140 q-8 11 0 12 q7 0 0-12" fill="#77daff" stroke="#4786b5"/></svg>' : ""}<b>${label}</b></div><div class="dish"></div><canvas width="600" height="400" aria-label="${label}’s serving"></canvas><div class="bubble"></div><span class="paddle">${r.scores[i]}/10</span></div>`,
      )
      .join("") +
    '<div class="verdict"></div><button class="sweet show-results">Skip tasting</button>';
  root.replaceChildren(scene);
  const guests = Array.from(scene.querySelectorAll<HTMLElement>(".guest"));
  guests[2].querySelector(".bubble")!.innerHTML = thoughtCloud();
  const contexts = guests.map((g) =>
    g.querySelector("canvas")!.getContext("2d")!,
  );
  const action = scene.querySelector<HTMLButtonElement>("button")!;
  const verdict = scene.querySelector<HTMLElement>(".verdict")!;
  const timers: number[] = [];
  let complete = false;
  function bite(i: number, n: number) {
    plate(contexts[i], saved, eaten(r.scores[i]) * n, i === 2);
  }
  guests.forEach((g, i) => {
    g.querySelector(i === 2 ? ".tucker-words" : ".bubble")!.textContent = r.comments[i];
    bite(i, 0);
  });
  function stop() {
    timers.forEach((t) => clearTimeout(t));
  }
  function reveal() {
    if (complete) return;
    complete = true;
    stop();
    guests.forEach((_, i) => bite(i, 1));
    scene.classList.add("scored");
    verdict.textContent = tip || r.name;
    action.textContent =
      (r.total === 30 ? "★ " : "") + r.total + "/30 · Recipe book";
    sound("bark");
  }
  action.onclick = () => (complete ? done() : reveal());
  if (reduced) reveal();
  else {
    for (let i = 0; i < 3; i++) {
      for (let n = 1; n <= 3; n++)
        timers.push(
          window.setTimeout(
            () => {
              guests[i].classList.add("munch");
              bite(i, n / 3);
              sound("pop");
            },
            1100 + 180 * i + n * (i === 2 ? 155 : 380),
          ),
        );
    }
    timers.push(window.setTimeout(reveal, 3200));
  }
  return stop;
}
