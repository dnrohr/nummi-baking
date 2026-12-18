import "./game.css";
import { loadGame } from "./storage";
import { fresh, type Creation } from "./state";
import { createAudio } from "./audio";
import { wardrobe } from "./avatar";
import { bookView } from "./book";
import { cover, kitchen, shelf, cupboard, guide, button } from "./stations";
import { counter } from "./counter";
import { analyze } from "./engine";
import { transfer } from "./transfer";
import { oven } from "./oven";
import { decorate } from "./decorate";
import { record, tasting } from "./tasting";

async function play() {
  const game = document.querySelector("main")!;
  const menu = document.querySelector("dialog")!;
  const warn = document.querySelector("output")!;
  const { profile, save } = await loadGame(() => {
    warn.textContent =
      "Can’t save here. You can still play until you close this page.";
  });
  const audio = createAudio();
  const sound = audio.sound;
  const sync = () => {
    audio.settings(profile.music, profile.effects);
    game.classList.toggle("reduced", profile.reduced);
  };
  sync();
  document.addEventListener(
    "click",
    () => {
      audio.unlock();
      sound("tap");
    },
    true,
  );
  document.addEventListener("visibilitychange", () =>
    audio.pause(document.hidden || menu.open),
  );
  let batch = fresh(),
    creation: Creation,
    route = "",
    returnTo = "home";
  let cleanup: (() => void) | undefined,
    pause: ((p: boolean) => void) | undefined;
  const unlocked = () => profile.recipes.some((r) => r.total === 30);
  function go(next: string) {
    const previous = route;
    cleanup?.();
    cleanup = undefined;
    pause = undefined;
    route = next;
    const root = document.createElement("div");
    root.className = "scene";
    root.dataset.screen = route;
    game.replaceChildren(root);
    if (!["home", "tasting", "prize"].includes(route))
      game.append(button("Ⅱ", openMenu, "sweet pause"));
    game.querySelector(".pause")?.setAttribute("aria-label", "Pause");
    switch (route) {
      case "home":
        cover(root, go);
        break;
      case "wardrobe":
        returnTo = previous === "kitchen" ? "kitchen" : "home";
        wardrobe(
          root,
          profile.look,
          (look) => {
            profile.look = look;
            save();
            go(returnTo);
          },
          () => go(returnTo),
        );
        break;
      case "kitchen":
        kitchen(root, batch, profile.look, go);
        break;
      case "book":
        bookView(
          root,
          profile.recipes,
          0,
          () => go("home"),
          (r) => {
            if (
              batch.selected.length &&
              !confirm("Start a new bowl with these recipe hints?")
            )
              return;
            batch = fresh({ ...r.mix });
            batch.pan = r.pan;
            go("counter");
          },
          (r, name, committed) => {
            r.name = name;
            save(committed);
          },
        );
        break;
      case "fridge":
      case "pantry":
        cupboard(root, batch, go, route === "fridge", unlocked(), sound);
        break;
      case "hints":
        guide(root, batch, go);
        break;
      case "equipment":
      case "pans":
        shelf(root, batch, go, route === "pans");
        break;
      case "counter":
        cleanup = counter(root, batch, go, sound);
        break;
      case "transfer": {
        const { food, name, magic, disaster } = analyze(batch.mix, batch.pan);
        creation = {
          food,
          name,
          magic,
          disaster,
          stage: "raw",
          pan: batch.pan,
          mix: { ...batch.mix },
          marks: [],
        };
        cleanup = transfer(
          root,
          creation,
          () => go("oven"),
          () => go("pans"),
          sound,
        );
        break;
      }
      case "oven": {
        const timer = oven(root, creation, () => go("decorate"), sound);
        cleanup = timer.stop;
        pause = timer.pause;
        break;
      }
      case "decorate":
        cleanup = decorate(root, creation, () => go("tasting"), sound);
        break;
      case "tasting": {
        const recipe = record(creation),
          first = !unlocked() && recipe.total === 30;
        profile.recipes.unshift(recipe);
        save();
        batch = fresh();
        cleanup = tasting(
          root,
          recipe,
          () => go(first ? "prize" : "book"),
          sound,
          profile.reduced,
        );
        break;
      }
      case "prize":
        cover(root, go, true);
        sound("chime");
        break;
      default:
        throw Error("Unknown room " + next);
    }
  }
  function resume() {
    menu.close();
    pause?.(false);
    audio.pause(false);
  }
  function openMenu() {
    if (menu.open || route === "tasting" || route === "prize") return;
    pause?.(true);
    audio.pause(true);
    menu.innerHTML = "<h2>Bakery break</h2>";
    for (const [key, name] of [
      ["music", "Music"],
      ["effects", "Sound effects"],
      ["reduced", "Short animations"],
    ] as const) {
      const toggle = button("", () => {
        profile[key] = !profile[key];
        sync();
        save();
        update();
      });
      function update() {
        toggle.textContent = name + (profile[key] ? " · On" : " · Off");
        toggle.setAttribute("aria-pressed", String(profile[key]));
      }
      update();
      menu.append(toggle);
    }
    menu.append(button("Resume", resume, "sweet resume"));
    if (route !== "home")
      menu.append(
        button(
          "Start over",
          () => {
            if (confirm("Clear this batch and return home?")) {
              resume();
              batch = fresh();
              go("home");
            }
          },
          "restart",
        ),
      );
    menu.showModal();
  }
  menu.oncancel = (e) => {
    e.preventDefault();
    resume();
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.open) {
      e.preventDefault();
      openMenu();
    }
  });
  go("home");
}
void play();
if (import.meta.env.PROD && "serviceWorker" in navigator)
  void navigator.serviceWorker.register("./sw.js").catch(() => {
    document.querySelector("output")!.textContent =
      "Offline play is unavailable in this browser.";
  });
