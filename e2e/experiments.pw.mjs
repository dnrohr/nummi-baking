import { test, expect } from "@playwright/test";
const btn = (p, name) => p.getByRole("button", { name, exact: true });
const tap = (p, name) => btn(p, name).tap();
test("the shelves use different artwork for all pans, stages and cookie recipes", async ({
  page: p,
}) => {
  await p.goto("/");
  await tap(p, "Bake!");
  await tap(p, "Recipe book");
  await tap(p, "Baking Experiments");
  const cards = p.locator(".experiment-card");
  const images = () =>
    cards.locator("canvas").evaluateAll((cs) => cs.map((c) => c.toDataURL()));
  const shapes = new Set();
  for (const label of ["Bread", "Cake", "Cookies", "Muffins"]) {
    await p.locator(".experiment select").selectOption({ label });
    for (const image of await images()) shapes.add(image);
  }
  expect(shapes.size).toBe(20);
  await tap(p, "Oven");
  for (let i = 0; i < 5; i++) {
    await p.locator(".experiment select").selectOption({ index: i });
    expect(new Set(await images()).size).toBe(6);
  }
  await p.locator(".experiment select").selectOption({ index: 5 });
  await expect(cards).toHaveCount(8);
  await expect(p.locator(".race-ready")).toHaveCount(4);
  await tap(p, "More");
  const more = await images();
  await tap(p, "Less");
  expect(new Set([...more, ...(await images())]).size).toBe(8);
  await tap(p, "Disasters");
  await expect(cards).toHaveCount(5);
  await tap(p, "Magic");
  await expect(p.locator(".undiscovered")).toHaveCount(5);
  await cards.first().tap();
  await expect(p.locator(".experiment-words")).toContainText("marshmallows");
  await expect(btn(p, "Try this recipe")).toHaveCount(0);
  await tap(p, "Back to shelf");
  await tap(p, "Recipe book");
  await expect(p.locator(".recipe-book-empty")).toBeVisible();
});

test("a child can try Cupbread, decorate it, serve it, and replay offline on a phone", async ({
  page: p,
  context,
}) => {
  await p.setViewportSize({ width: 844, height: 390 });
  await p.goto("/");
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await tap(p, "Bake!");
  await tap(p, "Recipe book");
  await tap(p, "Baking Experiments");
  await p.locator(".experiment-card").filter({ hasText: "Cupbread" }).tap();
  await tap(p, "Try this recipe");
  for (const [id, count] of [
    ["Flour", 5],
    ["Milk", 3],
    ["Yeast", 1],
    ["Salt", 1],
  ])
    for (let i = 0; i < count; i++) await tap(p, "Add " + id);
  await p.locator(".ms-tool").tap();
  await tap(p, "Blender");
  await tap(p, "Tap to stir");
  await tap(p, "Pick a pan");
  await expect(btn(p, "Cupcake & Muffin Tin")).toHaveAttribute(
    "aria-description",
    /Suggested/,
  );
  await tap(p, "Cupcake & Muffin Tin");
  await tap(p, "Pour batter");
  await tap(p, "Bake!");
  await expect(p.locator(".oven-stage")).toHaveText("Baking", { timeout: 7000 });
  await tap(p, "Take Out");
  const early = await p.locator(".decorate-canvas").boundingBox();
  await p.touchscreen.tap(early.x + early.width * .5, early.y + early.height * .81);
  await expect(btn(p, "Back to Oven")).toBeDisabled();
  await expect(p.getByText("Remove decorations to bake longer.")).toBeVisible();
  await tap(p, "Undo");
  await tap(p, "Back to Oven");
  await expect(p.locator(".oven-stage")).toHaveText("Baking");
  await expect(p.getByText("Golden and ready")).toBeVisible({ timeout: 26000 });
  await tap(p, "Take Out");
  await expect(p.locator(".decorate-caption")).toHaveText("Cupbread");
  const canvas = p.locator(".decorate-canvas"),
    box = await canvas.boundingBox();
  await p.touchscreen.tap(box.x + box.width * 0.5, box.y + box.height * 0.59);
  await expect(btn(p, "Undo")).toBeEnabled();
  await tap(p, "Done");
  await tap(p, "Skip tasting");
  await expect(p.locator(".show-results")).toContainText("30/30");
  await p.locator(".show-results").tap();
  await tap(p, "Done");
  await expect(p.locator(".book-lesson")).toContainText("little rolls");
  const saved = () =>
    p.locator(".recipe-picture canvas").evaluate((c) => c.toDataURL());
  const image = await saved();
  await context.setOffline(true);
  await p.reload();
  await tap(p, "Bake!");
  await tap(p, "Recipe book");
  await expect(p.getByLabel("Recipe name")).toHaveValue("Cupbread");
  expect(await saved()).toEqual(image);
  await tap(p, "Bake Again");
  await expect(btn(p, "Add Yeast")).toContainText("0 / 1");
});
