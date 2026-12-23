import "../game.css";
import "../book.css";
import "./preview.css";
import { loadBakeArt } from "../bake-art";
import { picture, button, el } from "../book-ui";
import { sample } from "../experiments";
import { decorate } from "../decorate";
import { record, tasting } from "../tasting";
import { reactionArt } from "../reactions-art";
import type { MomExpression, AnnieExpression } from "../reactions";

const root = document.querySelector<HTMLElement>(".scene")!;
const tools = document.querySelector("header")!;
const samples = [
  sample("bread", "loaf"),
  sample("bread", "tin"),
  sample("cookies", "sheet"),
  sample("cake", "heart"),
  sample("cupcakes", "tin", { butter: 0, fairyButter: 4, rainbowDust: 1 }),
  sample("bread", "loaf", { yeast: 4 }),
];
const labels = [
  "Bread",
  "Cupbread",
  "Chocolate chip cookies",
  "Heart cake",
  "Unicorn Galaxy Cupcakes",
  "Balloon Bread",
];
const clues = [
  "Golden loaf",
  "Bread in a cupcake tin",
  "Crisp edges, soft centers",
  "Heart pan",
  "Fairy butter + Rainbow Dust",
  "Too much yeast",
];
const moods: MomExpression[] = [
  "encouragement",
  "amusement",
  "delight",
  "amazement",
];

// Reconstruct the previous mouth only in the before view.
function originalSmile(parent: Element) {
  const mouth = parent.querySelector(".mom-smile");
  if (!mouth) return;
  mouth.innerHTML = `<path d="M377 322 Q414 345 459 323 Q440 352 414 354 Q394 350 377 322Z" fill="url(#${parent.querySelector('linearGradient[id$="-lip"]')?.id})"/>
        <path d="M378 323 Q414 343 458 324" fill="none" stroke="#88342d" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M404 347 Q417 353 429 348" fill="none" stroke="#ffc2a0" stroke-width="3" stroke-linecap="round"/>`;
}

function portrait(mood: MomExpression, revised: boolean) {
  const crop = el("div", "portrait reacted");
  const art = el("div", "guest-art");
  art.innerHTML = reactionArt(0, mood);
  if (!revised) originalSmile(art);
  crop.append(art);
  return crop;
}

function mom(revised: boolean) {
  const panel = el("section", "mom-grid");
  panel.append(el("h2", "", "Mom’s smile"));
  const row = el("div", "poses");
  moods.forEach((mood) => {
    const card = el("div", "pose");
    card.append(portrait(mood, revised), el("span", "", mood));
    row.append(card);
  });
  const pair = el("div", "closeups");
  for (const next of [false, true]) {
    const card = el("div", "pose");
    card.append(
      portrait("encouragement", next),
      el("span", "", next ? "After" : "Before"),
    );
    pair.append(card);
  }
  panel.append(row, el("h3", "", "Encouragement up close"), pair);
  root.replaceChildren(panel);
}

function faces() {
  const panel = el("section", "mom-grid");
  panel.append(el("h2", "", "Mom & Annie’s taste test"));
  const levels: [string, MomExpression, AnnieExpression][] = [
    ["Perfect", "amazement", "amazement"],
    ["Good", "delight", "approval"],
    ["Okay", "encouragement", "curiosity"],
    ["Poor", "concern", "disgust"],
    ["Raw or burnt", "grimace", "concern"],
    ["Disaster", "queasy", "queasy"],
  ];
  for (let start = 0; start < levels.length; start += 3) {
    const row = el("div", "poses");
    for (const [label, mom, annie] of levels.slice(start, start + 3)) {
      const card = el("div", "pose");
      const pair = el("div", "face-pair");
      for (const i of [0, 1] as const) {
        const crop = el("div", "portrait reacted guest-" + i);
        const art = el("div", "guest-art");
        art.innerHTML = reactionArt(i, i ? annie : mom);
        crop.append(art);
        pair.append(crop);
      }
      card.append(pair, el("span", "", label));
      row.append(card);
    }
    panel.append(row);
  }
  root.replaceChildren(panel);
}

const views = ["Shelf", "Decorate", "Serve", "Scores", "Mom", "Faces"] as const;
type View = (typeof views)[number];
async function start() {
  await loadBakeArt();
  let index = 0,
    revised = true,
    view: View = "Shelf";
  let cleanup: (() => void) | undefined;
  const choice = el("select");
  choice.setAttribute("aria-label", "Treat");
  labels.forEach((name) => choice.append(el("option", "", name)));
  choice.onchange = () => {
    index = choice.selectedIndex;
    show(view);
  };
  const toggle = el("div", "switch");
  const before = button("Before", "", () => {
    revised = false;
    show(view);
  });
  const after = button("After", "", () => {
    revised = true;
    show(view);
  });
  toggle.append(before, after);
  const tabs = views.map((name) => button(name, "", () => show(name)));
  tools.append(toggle, ...tabs, choice);
  const drawing = (n: number) => ({
    ...samples[n],
    artVersion: revised ? (5 as const) : (4 as const),
  });
  function shelf() {
    const panel = el("section", "experiment");
    panel.append(el("h2", "", "Meet the treats"));
    const rows = el("div", "experiment-rows");
    for (const start of [0, 3]) {
      const row = el("div", "experiment-row");
      for (let n = start; n < start + 3; n++) {
        const tile = button("", "experiment-card", () => {
          index = n;
          show("Decorate");
        });
        const dish = el("span", "experiment-dish");
        dish.append(picture(drawing(n)));
        const tag = el("span", "experiment-tag"),
          lines = el("span");
        lines.append(el("strong", "", labels[n]), el("small", "", clues[n]));
        tag.append(lines);
        tile.append(dish, tag);
        row.append(tile);
      }
      rows.append(row);
    }
    panel.append(rows, el("div", "pick-tip", "Tap a treat to decorate it"));
    root.replaceChildren(panel);
  }
  function show(next: View) {
    cleanup?.();
    cleanup = undefined;
    view = next;
    choice.selectedIndex = index;
    choice.disabled = view === "Shelf" || view === "Mom" || view === "Faces";
    toggle.hidden = view === "Faces";
    tabs.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(view === views[i])),
    );
    before.setAttribute("aria-pressed", String(!revised));
    after.setAttribute("aria-pressed", String(revised));
    if (view === "Shelf") return shelf();
    if (view === "Mom") return mom(revised);
    if (view === "Faces") return faces();
    if (view === "Decorate") {
      cleanup = decorate(
        root,
        drawing(index),
        () => show("Serve"),
        () => {},
      );
      return;
    }
    const recipe = record(samples[index]);
    if (recipe.disaster && !revised) {
      recipe.expressions![0] = "encouragement";
      recipe.expressions![1] = "disgust";
      recipe.comments[0] = "I love seeing you experiment!";
    }
    const served = {
      ...recipe,
      artVersion: revised ? (5 as const) : (4 as const),
    };
    cleanup = tasting(
      root,
      served,
      () => show("Shelf"),
      () => {},
      view === "Serve" ? "manual" : true,
      () => {},
    );
    if (!revised) originalSmile(root);
    const action = root.querySelector<HTMLButtonElement>(".show-results")!;
    if (view === "Serve") {
      action.textContent = "Show scores";
      action.onclick = () => show("Scores");
    } else action.textContent = recipe.total + "/30 · Back to shelf";
  }
  show("Shelf");
}
start().catch((error) => {
  root.textContent = "Couldn’t load the artwork. Please reopen the preview.";
  console.error(error);
});
