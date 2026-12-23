import { loadBakeArt } from "./bake-art";
import { shopWindow } from "./window";
import { requests, reminder } from "./requests";
import { checkRequest, requestById } from "./challenges";
import "./game.css";
import { earnedIds, newPrizes, type Prizes } from "./achievements";
import { trophyShelf, celebration } from "./trophies";
import { loadGame } from "./storage";
import {
  fresh,
  type Creation,
  type Recipe,
  replay,
  toPan,
  addRecipe,
  hasPixieDust,
} from "./state";
import { createAudio } from "./audio";
import { wardrobe } from "./avatar";
import { bookView } from "./book";
import { cover, kitchen, shelf, cupboard, guide, button } from "./stations";
import { counter } from "./counter";

import { transfer } from "./transfer";
import { oven } from "./oven";
import { decorate } from "./decorate";
import { record, tasting } from "./tasting";

async function play() {
  const artReady=loadBakeArt();
  const game = document.querySelector("main")!;
  const menu = document.querySelector("dialog")!;
  const warn = document.querySelector("output")!;
  const { profile, save } = await loadGame(() => {
    warn.textContent =
      "Can’t save here. You can still play until you close this page.";
  });
  const audio = createAudio();
  const sound = audio.sound;
  let interacted = false;
  const theme = button("", () => {
    profile.music = !interacted || !profile.music;
    interacted = true;
    sync();
    audio.unlock();
    save();
  }, "sweet theme");
  function updateTheme() {
    const playing = interacted && profile.music;
    theme.textContent = playing ? "♫ Ⅱ" : "♫ ▶";
    theme.title = playing ? "Mute music" : "Play music";
    theme.setAttribute("aria-label", theme.title);
  }
  const sync = () => {
    audio.settings(profile.music, profile.effects);
    updateTheme();
    game.classList.toggle("reduced", profile.reduced);
  };
  sync();
  document.addEventListener(
    "click",
    (e) => {
      if (e.target === theme) return;
      if (!interacted) {
        interacted = true;
        updateTheme();
      }
      audio.unlock();
      sound("tap");
    },
    true,
  );
  document.addEventListener("visibilitychange", () =>
    audio.pause(document.hidden || menu.open),
  );
  let prizes: Prizes = { badges: [] };
  let chosen: Recipe | undefined;
  let batch = fresh(),
    creation: Creation,
    route = "",
    returnTo = "home";
  let cleanup: (() => void) | undefined,
    pause: ((p: boolean) => void) | undefined;
  const unlocked = () => hasPixieDust(profile.recipes);
  function go(next: string) {
    const previous = route;
    cleanup?.();
    cleanup = undefined;
    pause = undefined;
    route = next;
    if (route !== "tasting" && route !== "prize")
      audio.scene(route === "home" || route === "wardrobe" ? route : "kitchen");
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
        root.append(theme);
        break;
      case "wardrobe":
        returnTo =
          previous === "kitchen" || previous === "trophies" ? previous : "home";
        wardrobe(
          root,
          profile.look,
          async (look) => {
            root.inert = true;
            profile.look = look;
            await save();
            if (root.isConnected) go(returnTo);
          },
          () => go(returnTo),
          earnedIds(profile.recipes),
        );
        break;
      case "kitchen":
        kitchen(root, batch, profile.look, go);
        break;
      case "requests":
        requests(
          root,
          profile,
          async (id) => {
            profile.activeChallenge = id;
            root.inert = true;
            await save();
            if (root.isConnected) go("kitchen");
          },
          () => go("kitchen"),
        );
        break;
      case "trophies":
        trophyShelf(root, profile.recipes, go);
        break;
      case "window":
        shopWindow(
          root,
          profile.recipes,
          profile.displaySlots,
          previous === "book" ? chosen : undefined,
          async (slots) => {
            profile.displaySlots = slots;
            await save();
          },
          (r) => {
            chosen = r;
            go("book");
          },
          () => go("kitchen"),
        );
        break;
      case "book": {
        let renamePending: Promise<boolean> | undefined;
        bookView(
          root,
          profile.recipes,
          previous === "window" && chosen ? profile.recipes.indexOf(chosen) : 0,
          () => go("home"),
          (r) => {
            if (
              batch.selected.length &&
              !confirm("Start a new bowl with these recipe hints?")
            )
              return;
            batch = replay(r);
            go("counter");
          },
          (r, name, committed) => {
            r.name = name;
            renamePending = save(committed);
          },
          async (r) => {
            root.inert = true;
            await renamePending;
            if (!root.isConnected) return;
            chosen = r;
            go("window");
          },
        );
        break;
      }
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
        creation = toPan(batch);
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
        cleanup = decorate(root, creation, () => go("tasting"), sound, () => go("oven"));
        break;
      case "tasting": {
        const recipe = record(creation, profile.recipes);
        prizes = newPrizes(profile.recipes, recipe);
        prizes.request = checkRequest(profile, recipe);
        addRecipe(profile.recipes, recipe);
        save();
        batch = fresh();
        cleanup = tasting(
          root,
          recipe,
          () =>
            go(
              prizes.request || prizes.badges.length || prizes.secret
                ? "prize"
                : "book",
            ),
          sound,
          profile.reduced,
          audio.scene,
        );
        break;
      }
      case "prize":
        celebration(root, prizes, profile.recipes[0], () => go("book"));
        sound("chime");
        break;
      default:
        throw Error("Unknown room " + next);
    }
    reminder(root, profile, route);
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
    const nextSong = button("", () => {
      audio.nextSong();
      updateSong();
    }, "sweet next-song");
    function updateSong() {
      nextSong.hidden = !profile.music || route === "home";
      nextSong.textContent = "♫ " + audio.songName() + " · Next song ›";
    }
    updateSong();
    menu.append(nextSong);
    for (const [key, name] of [
      ["music", "Music"],
      ["effects", "Sound effects"],
      ["reduced", "Short animations"],
    ] as const) {
      const toggle = button("", () => {
        profile[key] = !profile[key];
        sync();
        updateSong();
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
    const active = requestById(profile.activeChallenge);
    if (active)
      menu.append(
        button("Cancel request · " + active.name, () => {
          profile.activeChallenge = null;
          save();
          game.querySelector(".request-reminder")?.remove();
          resume();
        }),
      );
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
  await artReady;
  go("home");
}
void play();
if (import.meta.env.PROD && "serviceWorker" in navigator)
  void navigator.serviceWorker.register("./sw.js").catch(() => {
    document.querySelector("output")!.textContent =
      "Offline play is unavailable in this browser.";
  });
