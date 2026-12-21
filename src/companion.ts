import "./companion.css";

type Place = "kitchen" | "counter" | "transfer" | "oven";
type Reaction = "walk" | "sniff" | "peek" | "happy" | "surprise";

// Each station owns its sprite. No timers, motion loops or listeners survive scene removal.
export function companion(parent: HTMLElement, place: Place) {
  const dog = document.createElement("div");
  dog.className = "companion dog-" + place;
  dog.setAttribute("aria-hidden", "true");
  const body = document.createElement("div");
  body.className = "dog-pose";
  body.innerHTML = '<i class="dog-body"></i><i class="dog-tail"></i>';
  dog.append(body);
  parent.append(dog);
  function pose(next: Reaction) {
    if (dog.dataset.pose !== next) dog.dataset.pose = next;
  }
  pose(place === "kitchen" ? "walk" : place === "oven" ? "sniff" : "peek");
  let lastPeek = -Infinity;
  return {
    landed(now: number) {
      if (now - lastPeek < 4200) return;
      lastPeek = now;
      dog.classList.remove("curious");
      void dog.offsetWidth;
      dog.classList.add("curious");
    },
    follow(fraction: number) {
      dog.style.setProperty("--tilt", fraction * 19 - 10 + "deg");
    },
    oven(ratio: number, disaster: boolean) {
      pose(
        disaster && ratio >= 0.61 && ratio < 0.71
          ? "surprise"
          : ratio >= (disaster ? 0.71 : 0.76)
            ? "happy"
            : "sniff",
      );
    },
  };
}
