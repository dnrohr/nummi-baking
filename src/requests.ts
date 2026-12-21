import { button, el } from "./book-ui";
import {
  challenges,
  requestById,
  type RequestId,
  type RequestProgress,
  type RequestResult,
} from "./challenges";
import "./requests.css";

function sticker(id: RequestId) {
  const i = challenges.findIndex((c) => c.id === id);
  const art = el("span", "sticker");
  // Row heights differ slightly in the original sticker sheet.
  const row = Math.floor(i / 3);
  art.style.backgroundSize = "300% " + [300, 334, 276][row] + "%";
  art.style.backgroundPosition =
    (i % 3) * 50 + "% " + [0, 47.6, 99.5][row] + "%";
  art.setAttribute("aria-hidden", "true");
  return art;
}
export function requests(
  root: HTMLElement,
  progress: RequestProgress,
  choose: (id: RequestId | null) => void,
  back: () => void,
) {
  const board = el("section", "requests");
  const cols = el("div", "notes");
  const footer = el("div", "request-actions");
  const info = el("div");
  info.setAttribute("aria-live", "polite");
  const cards: HTMLButtonElement[] = [];
  const select = (id: RequestId) => {
    const c = requestById(id)!;
    cards.forEach((card, i) =>
      card.setAttribute("aria-pressed", String(challenges[i].id === id)),
    );
    info.replaceChildren(
      el("b", "", c.judge + " · " + c.goal),
      el("span", "", c.hint),
    );
    const cancel = button("Free play", "sweet", () => choose(null));
    const accept = button(
      progress.activeChallenge === id
        ? "Keep baking"
        : progress.completedChallenges.includes(id)
          ? "Play again"
          : "Take request",
      "sweet resume",
      () => choose(id),
    );
    footer.replaceChildren(info, cancel, accept);
  };
  for (const judge of ["Mom", "Annie", "Tucker"]) {
    const col = el("div", "notes-col " + judge);
    const heading = el("h3", "", judge);
    heading.prepend(el("span", "portrait"));
    col.append(heading);
    for (const c of challenges.filter((c) => c.judge === judge)) {
      const won = progress.completedChallenges.includes(c.id);
      const active = progress.activeChallenge === c.id;
      const card = button(
        "",
        "note" + (won ? " earned" : "") + (active ? " active" : ""),
        () => select(c.id),
      );
      const words = el("span");
      words.append(el("b", "", c.name), el("small", "", c.goal));
      card.append(sticker(c.id), words);
      card.setAttribute(
        "aria-label",
        c.name +
          (active ? ", active" : "") +
          (won ? ", earned " + c.sticker : ""),
      );
      cards.push(card);
      col.append(card);
    }
    cols.append(col);
  }
  board.append(
    button("Kitchen", "sweet back", back),
    el("h2", "book-banner", "Requests"),
    el(
      "span",
      "sticker-count",
      progress.completedChallenges.length + " / 9 stickers",
    ),
    cols,
    footer,
  );
  root.replaceChildren(board);
  select(
    progress.activeChallenge ??
      challenges.find((c) => !progress.completedChallenges.includes(c.id))
        ?.id ??
      "heart",
  );
}

export function reminder(
  root: HTMLElement,
  progress: RequestProgress,
  route: string,
) {
  const c = requestById(progress.activeChallenge);
  if (
    !c ||
    ![
      "kitchen",
      "counter",
      "pantry",
      "fridge",
      "transfer",
      "pans",
      "oven",
      "decorate",
      "equipment",
    ].includes(route)
  )
    return;
  const note = el("div", "request-reminder");
  note.append(sticker(c.id), el("span", "", c.judge + " · " + c.goal));
  root.append(note);
}

export function requestReward(result: RequestResult) {
  const { request: c, outcome } = result;
  const box = el("div", "request-reward " + outcome);
  box.append(
    sticker(c.id),
    el(
      "b",
      "",
      outcome === "new"
        ? "New sticker!"
        : outcome === "retry"
          ? "Try again"
          : "Request complete!",
    ),
    el("span", "", outcome === "retry" ? c.hint : c.sticker + " · " + c.judge),
  );
  return box;
}
