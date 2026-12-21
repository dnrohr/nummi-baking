// @vitest-environment jsdom
import { it, expect } from "vitest";
import { companion } from "./companion";
it("keeps Tucker decorative and reacts to the actual bake stage", () => {
  const root = document.createElement("div");
  const t = companion(root, "oven");
  const dog = root.querySelector<HTMLElement>(".dog-oven")!;
  expect(dog.getAttribute("aria-hidden")).toBe("true");
  expect(dog.dataset.pose).toBe("sniff");
  t.oven(0.66, true);
  expect(dog.dataset.pose).toBe("surprise");
  t.oven(0.74, true);
  expect(dog.dataset.pose).toBe("happy");
  t.oven(0.74, false);
  expect(dog.dataset.pose).toBe("sniff");
  t.oven(0.76, false);
  expect(dog.dataset.pose).toBe("happy");
});
it("waits for a landing and follows pan fill", () => {
  const root = document.createElement("div");
  const c = companion(root, "counter");
  expect(root.querySelector(".curious")).toBeNull();
  c.landed(1000);
  expect(root.querySelector(".curious")).toBeTruthy();
  const t = companion(root, "transfer");
  t.follow(1);
  expect(
    root
      .querySelector<HTMLElement>(".dog-transfer")
      ?.style.getPropertyValue("--tilt"),
  ).toBe("9deg");
});
