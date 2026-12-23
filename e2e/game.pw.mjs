import { test, expect } from "@playwright/test";
const btn = (p, name) => p.getByRole("button", { name, exact: true });
const tap = (p, name) => btn(p, name).tap();
test.beforeEach(async ({ page: p }) => {
  await p.goto("/");
  await expect(btn(p, "Bake!")).toBeVisible();
});
test("the title and room playlists respond to touch, pause and station changes", async ({ page: p }) => {
  await tap(p, "Play music");
  await tap(p, "Mute music");
  await tap(p, "Play music");
  await tap(p, "Dress Up");
  await tap(p, "Pause");
  const song = p.getByRole("button", { name: /Next song/ });
  await expect(song).toContainText("Ribbon Waltz");
  await song.tap();
  await expect(song).toContainText("Sneaker Parade");
  await song.tap();
  await expect(song).toContainText("Starlight Satin");
  await tap(p, "Resume");
  await tap(p, "Done");
  await expect(btn(p, "Mute music")).toBeVisible();
  await tap(p, "Bake!");
  await tap(p, "Pause");
  await expect(song).toContainText("Whisk It!");
  await song.tap();
  await expect(song).toContainText("Buttercup Café");
  await tap(p, "Resume");
  await tap(p, "Fridge");
  await tap(p, "Pause");
  await expect(song).toContainText("Buttercup Café");
  await song.tap();
  await expect(song).toContainText("Tucker’s Tiptoe");
  await tap(p, "Music · On");
  await expect(song).toBeHidden();
  await expect(btn(p, "Sound effects · On")).toBeVisible();
});
test("wardrobe and sound settings survive an offline restart", async ({
  page: p,
  context,
}) => {
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await tap(p, "Dress Up");
  for (const outfit of ["Cupcake", "Cloud", "Star", "Strawberry"]) {
    await tap(p, "Dresses: " + outfit);
    await expect(p.locator(".baker-avatar")).toHaveAttribute(
      "aria-label",
      new RegExp(outfit),
    );
  }
  await tap(p, "Hairstyle: Braids");
  await tap(p, "Eye color: Blue");
  await expect(btn(p, "Glasses: Gold")).toHaveAttribute("aria-pressed", "true");
  for (const style of ["Star", "Heart"]) {
    await tap(p, "Glasses: " + style);
    const clear = await p.locator(".wardrobe-preview .baker-avatar").evaluate((svg) => {
      const eyes = svg.querySelectorAll('clipPath[id$="-irises"] ellipse');
      const lenses = svg.querySelectorAll(".baker-lens");
      if (eyes.length !== 2 || lenses.length !== 2) return false;
      return [...eyes].every((eye, index) => {
        const lens = lenses[index];
        const inverse = lens.parentElement.transform.baseVal.getItem(0).matrix.inverse();
        const local = lens.parentElement.transform.baseVal.getItem(1).matrix.inverse().multiply(inverse);
        // Sample a ring outside the iris, including room for the frame stroke.
        for (let i = 0; i < 64; i++) {
          const angle = Math.PI * i / 32;
          const point = new DOMPoint(
            eye.cx.baseVal.value + (eye.rx.baseVal.value + 3) * Math.cos(angle),
            eye.cy.baseVal.value + (eye.ry.baseVal.value + 3) * Math.sin(angle),
          ).matrixTransform(local);
          if (!lens.isPointInFill(point) || lens.isPointInStroke(point)) return false;
        }
        return true;
      });
    });
    expect(clear).toBe(true);
  }
  await tap(p, "Headwear: Flowers");
  await tap(p, "Hair color: Teal");
  await tap(p, "Bracelet: Pink");
  await tap(p, "Shoes: Gold");
  await tap(p, "Done");
  await btn(p, "Bake!").waitFor();
  await p.reload();
  await tap(p, "Bake!");
  await expect(p.locator(".chef .baker-avatar")).toHaveAttribute("aria-label", /blue eyes/);
  await tap(p, "Pause");
  await tap(p, "Music · On");
  await tap(p, "Sound effects · On");
  await tap(p, "Resume");
  await context.setOffline(true);
  await p.reload();
  await tap(p, "Bake!");
  await expect(p.locator(".chef svg").first()).toHaveAttribute(
    "aria-label",
    /Strawberry.*teal braids.*blue eyes/,
  );
  await expect(p.locator(".chef .baker-headband")).toBeVisible();
  await expect(p.locator(".chef .baker-bracelet")).toBeVisible();
  await expect(p.locator(".chef .baker-lens")).toHaveCount(2);
  await tap(p, "Dress Up");
  await expect(btn(p, "Eye color: Blue")).toHaveAttribute("aria-pressed", "true");
  await tap(p, "Eye color: Pink");
  await tap(p, "Back to bakery");
  await expect(p.locator(".chef .baker-avatar")).toHaveAttribute("aria-label", /blue eyes/);
  await tap(p, "Pause");
  await expect(btn(p, "Music · Off")).toBeVisible();
  await expect(btn(p, "Sound effects · Off")).toBeVisible();
});
test("a touch-only round awards Pixie Dust once and keeps a replayable recipe", async ({
  page: p,
}) => {
  await tap(p, "Bake!");
  await tap(p, "Recipe hints");
  await p.locator(".guide").filter({ hasText: "Cookies" }).tap();
  for (const [name, count] of [
    ["Flour", 3],
    ["Sugar", 1],
    ["Butter", 2],
    ["Salt", 1],
  ]) {
    for (let i = 0; i < count; i++) await tap(p, "Add " + name);
  }
  await tap(p, "Undo");
  await tap(p, "Add Salt");
  for (let i = 0; i < 4; i++) await tap(p, "Tap to stir");
  await tap(p, "Pick a pan");
  await tap(p, "Cookie Sheet");
  await tap(p, "Pour batter");
  await tap(p, "Bake!");
  await tap(p, "Pause");
  await tap(p, "Resume");
  await expect(p.getByText("Golden and ready")).toBeVisible({ timeout: 22000 });
  await tap(p, "Take Out");
  await tap(p, "Done");
  const servings = await p
    .locator(".guest canvas")
    .evaluateAll((cs) => cs.map((c) => c.toDataURL()));
  expect(servings.length).toEqual(3);
  expect(new Set(servings).size).toBe(1);
  await tap(p, "Skip tasting");
  await expect(p.locator(".show-results")).toContainText("30/30");
  await p.locator(".show-results").tap();
  await p.locator(".prize button").tap();
  await p.getByLabel("Recipe name").fill("Galaxy cookies");
  await tap(p, "Save name");
  await expect(btn(p, "Saved!")).toBeVisible();
  await p.reload();
  await tap(p, "Bake!");
  await tap(p, "Pantry");
  await expect(btn(p, "Pixie Dust")).toBeVisible();
  await tap(p, "Kitchen");
  await tap(p, "Recipe book");
  await expect(p.getByLabel("Recipe name")).toHaveValue("Galaxy cookies");
  await tap(p, "Bake Again");
  await expect(btn(p, "Tap to stir")).toBeDisabled();
  await expect(btn(p, "Add Flour")).toContainText("0 / 3");
});
test("empty counter, one measure and a disaster on a landscape phone", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 844, height: 390 });
  await tap(p, "Bake!");
  await tap(p, "Mixing bowl");
  await expect(p.locator(".ms-tile")).toHaveCount(0);
  await tap(p, "Fridge");
  await tap(p, "Milk");
  await tap(p, "To counter · 1");
  await expect(btn(p, "Tap to stir")).toBeDisabled();
  await tap(p, "Add Milk");
  await p.locator(".ms-tool").tap();
  await tap(p, "Blender");
  await tap(p, "Tap to stir");
  await tap(p, "Pick a pan");
  await tap(p, "Loaf Pan");
  await tap(p, "Pour batter");
  await tap(p, "Bake!");
  await tap(p, "Take Out");
  await tap(p, "Done");
  await tap(p, "Skip tasting");
  await expect(p.getByText("Really gross!")).toBeVisible();
  await expect(p.locator(".reacted .queasy-cheeks")).toHaveCount(2);
  await expect(p.locator(".guest-2 .queasy-cheeks")).toHaveCount(0);
  await expect(p.getByText("More, please!")).toBeVisible();
  await expect(p.locator(".guest-2 .thought-dot")).toHaveCount(3);
  await expect(p.locator(".guest-2 .score-stand text")).toHaveText("10/10");
  await expect(p.locator(".score-stand")).toHaveCount(3);
  await expect(p.locator(".tasting")).toHaveClass(/instant/);
  for (let i = 0; i < 3; i++) {
    const dish = await p.locator(`.guest-${i} .dish`).boundingBox();
    const stand = await p.locator(`.guest-${i} .score-stand`).boundingBox();
    expect(stand.x).toBeGreaterThanOrEqual(dish.x + dish.width);
  }
  await p.locator(".show-results").tap();
  await expect(p.locator(".prize")).toContainText("Beautiful Disaster");
  await tap(p, "Done");
  await expect(p.getByLabel("Recipe name")).toHaveValue("Balloon Bread");
});

test("rapid measures and undo leave exactly the right portions in the bowl", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 1024, height: 768 });
  await tap(p, "Bake!");
  await tap(p, "Recipe hints");
  await p.locator(".guide").filter({ hasText: "Cookies" }).tap();
  // Dispatch the burst in one task so no frame or timer can finish a pour.
  await p.evaluate(() => {
    const add = (id) =>
      document.querySelector('.ms-tile[data-ingredient="' + id + '"]').click();
    add("flour");
    add("butter");
    add("flour");
    add("sugar");
    [...document.querySelectorAll("button")]
      .find((b) => b.textContent === "Undo")
      .click();
  });
  await expect(btn(p, "Add Sugar")).toContainText("0 / 1");
  await expect(btn(p, "Add Flour")).toContainText("2 / 3");
  await expect(btn(p, "Add Butter")).toContainText("1 / 2");
  await expect(p.locator(".ms-flight")).toHaveAttribute(
    "data-active-flights",
    "0",
  );
  const bowl = p.locator("canvas[data-landed-count]");
  await expect(bowl).toHaveAttribute("data-landed-count", "3");
  await tap(p, "Tap to stir");
  await tap(p, "Add one Sugar");
  await expect(p.locator('[aria-valuenow="0"]')).toBeVisible();
  await expect(bowl).toHaveAttribute("data-landed-count", "4");
  await tap(p, "Remove one Flour");
  await expect(bowl).toHaveAttribute("data-landed-count", "3");
});

test("a new discovery earns badges, survives reload and can be compared and replayed", async ({
  page: p,
}) => {
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize({ width: 1024, height: 768 });
  await tap(p, "Bake!");
  await tap(p, "Trophy Shelf");
  await expect(p.locator(".award.earned")).toHaveCount(0);
  await tap(p, "Kitchen");
  await tap(p, "Recipe book");
  await tap(p, "Magical Collection");
  await p.locator(".magic-card").nth(2).tap();
  await expect(p.locator(".magic-note")).toContainText("Moon Flour");
  await tap(p, "Recipe book");
  await tap(p, "Home");
  await tap(p, "Bake!");
  await tap(p, "Fridge");
  await tap(p, "Butter");
  await tap(p, "Pantry");
  for (const n of ["Moon Flour", "Edible Stars", "Sugar", "Salt"])
    await tap(p, n);
  await p.locator(".to-counter").tap();
  for (const n of [
    "Moon Flour",
    "Moon Flour",
    "Moon Flour",
    "Butter",
    "Butter",
    "Edible Stars",
    "Sugar",
    "Salt",
  ])
    await tap(p, "Add " + n);
  await p.locator(".ms-tool").tap();
  await tap(p, "Blender");
  await tap(p, "Tap to stir");
  await tap(p, "Pick a pan");
  await tap(p, "Cookie Sheet");
  await tap(p, "Pour batter");
  await tap(p, "Bake!");
  await expect(p.getByText("Golden and ready")).toBeVisible({ timeout: 22000 });
  await tap(p, "Take Out");
  await expect(p.locator(".decorate-caption")).toHaveText("Moonlight Cookies");
  await tap(p, "Back to Oven");
  await expect(p.locator(".oven-stage")).toHaveText("Golden and ready");
  await tap(p, "Take Out");
  await expect(p.locator(".decorate-caption")).toHaveText("Moonlight Cookies");
  await tap(p, "Done");
  await expect(p.locator(".show-results")).toContainText("30/30");
  await expect(p.locator(".guest-0 .mom-sparkles")).toHaveCount(1);
  await p.locator(".show-results").tap();
  await expect(p.locator(".prize")).toContainText("Moonlight Cookies");
  await expect(p.locator(".new-badge")).toHaveCount(4);
  await tap(p, "Done");
  await p.getByLabel("Recipe name").fill("Starshine");
  await tap(p, "Save name");
  await expect(btn(p, "Saved!")).toBeVisible();
  await p.reload();
  await tap(p, "Bake!");
  await tap(p, "Trophy Shelf");
  await expect(p.locator(".award.earned")).toHaveCount(4);
  await p.locator(".award").filter({ hasText: "Magic Maker" }).tap();
  await tap(p, "Dress Up");
  await tap(p, "Necklace: Moon");
  await tap(p, "Done");
  await tap(p, "Kitchen");
  await tap(p, "Recipe book");
  await tap(p, "Magical Collection");
  await expect(p.locator(".magic-note")).toContainText("Starshine");
  await tap(p, "Bake Again");
  await expect(btn(p, "Add Moon Flour")).toContainText("0 / 3");
  await tap(p, "Add Moon Flour");
  await p.locator(".ms-tool").tap();
  await tap(p, "Blender");
  await tap(p, "Tap to stir");
  await tap(p, "Pick a pan");
  await tap(p, "Cookie Sheet");
  await tap(p, "Pour batter");
  await tap(p, "Bake!");
  await tap(p, "Take Out");
  await tap(p, "Done");
  await p.locator(".show-results").tap();
  await expect(p.locator(".prize")).toHaveCount(0);
  await tap(p, "Compare");
  await expect(p.locator(".changed")).toHaveCount(5);
  await tap(p, "Why?");
  await expect(p.locator(".ratio-bar")).toHaveCount(10);
  await tap(p, "Bake first recipe again");
  await expect(btn(p, "Add Edible Stars")).toContainText("0 / 1");
});

test("version one recipes earn credit without renaming old bakes or rewriting notes", async ({
  page: p,
}) => {
  await p.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open("unicorn-baking", 1);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const tx = db.transaction("bakery", "readwrite");
    tx.objectStore("bakery").put(
      {
        recipes: [
          {
            id: "old-1",
            food: "cookies",
            magic: true,
            name: "Luna biscuits",
            stage: "perfect",
            pan: "sheet",
            mix: { moonFlour: 3, butter: 2, sugar: 1, edibleStars: 1, salt: 1 },
            marks: [
              {
                brush: 0,
                points: [
                  [100, 100],
                  [200, 140],
                ],
              },
            ],
            disaster: null,
            scores: [10, 10, 10],
            comments: ["Yummy!", "So good!", "WOOF!"],
            total: 30,
          },
        ],
        look: { d: 1, hair: "Buns", color: "Teal" },
        music: false,
        effects: false,
        reduced: true,
      },
      "player",
    );
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = reject;
    });
    db.close();
  });
  await p.reload();
  await tap(p, "Bake!");
  await expect(p.locator(".chef .baker-avatar")).toHaveAttribute(
    "aria-label",
    /Cupcake.*teal buns/,
  );
  await tap(p, "Trophy Shelf");
  await expect(p.locator(".award.earned")).toHaveCount(4);
  await tap(p, "Kitchen");
  await tap(p, "Recipe book");
  await expect(p.getByLabel("Recipe name")).toHaveValue("Luna biscuits");
  await expect(p.getByText("WOOF!", { exact: true })).toBeVisible();
  await tap(p, "Magical Collection");
  await expect(p.locator(".found-count")).toHaveText("1 of 5 discovered");
  await p.locator(".magic-card").nth(2).tap();
  await expect(p.locator(".magic-note")).toContainText("Luna biscuits");
  await tap(p, "Bake Again");
  await expect(btn(p, "Add Edible Stars")).toContainText("0 / 1");
});

test("a family request survives a restart and the window keeps a named bake offline", async ({
  page: p,
  context,
}) => {
  await p.setViewportSize({ width: 844, height: 390 });
  await tap(p, "Bake!");
  await tap(p, "Requests");
  await tap(p, "Biggest cookie EVER");
  await tap(p, "Take request");
  await expect(p.locator(".request-reminder")).toContainText("giant cookie");
  await p.reload();
  await tap(p, "Bake!");
  await expect(p.locator(".request-reminder")).toContainText("giant cookie");
  await tap(p, "Recipe hints");
  await p.locator(".guide").filter({ hasText: "Cookies" }).tap();
  for (const name of [
    "Flour",
    "Flour",
    "Flour",
    "Butter",
    "Butter",
    "Sugar",
    "Salt",
  ])
    await tap(p, "Add " + name);
  await expect(p.locator(".dog-counter")).toHaveClass(/curious/);
  await p.locator(".ms-tool").tap();
  await tap(p, "Blender");
  await tap(p, "Tap to stir");
  await expect(p.getByText("Thick dough")).toBeVisible();
  await tap(p, "Pick a pan");
  await tap(p, "Cake Pan");
  await tap(p, "Pour batter");
  await tap(p, "Bake!");
  await expect(p.locator(".request-reminder")).toContainText("giant cookie");
  await expect(p.locator(".dog-oven")).toHaveAttribute("data-pose", "sniff");
  await expect(p.getByText("Golden and ready")).toBeVisible({ timeout: 22000 });
  await tap(p, "Take Out");
  await tap(p, "Done");
  await p.locator(".tasting.scored").waitFor();
  await p.locator(".show-results").tap();
  await expect(p.locator(".request-reward.new")).toContainText("Giant cookie");
  await tap(p, "Done");
  await p.getByLabel("Recipe name").fill("Tucker’s snack");
  await tap(p, "Display in Window");
  await tap(p, "Left stand · Empty");
  await tap(p, "Display");
  await tap(p, "Rearrange");
  await tap(p, "Left stand · Tucker’s snack");
  await tap(p, "Right stand · Empty");
  await tap(p, "Move");
  await tap(p, "Right stand · Tucker’s snack");
  await p.getByLabel("Recipe name").fill("Extra large");
  await tap(p, "Shop window");
  await expect(btn(p, "Right stand · Extra large")).toBeVisible();
  await context.setOffline(true);
  await p.reload();
  await tap(p, "Bake!");
  await tap(p, "Requests");
  await expect(p.locator(".sticker-count")).toHaveText("1 / 9 stickers");
  await tap(p, "Kitchen");
  await tap(p, "Shop window");
  await tap(p, "Rearrange");
  await tap(p, "Right stand · Extra large");
  await tap(p, "Remove");
  await tap(p, "Cancel");
  await tap(p, "Rearrange");
  await tap(p, "Right stand · Extra large");
  await tap(p, "Remove");
  await tap(p, "Remove");
  await expect(btn(p, "Right stand · Empty")).toBeVisible();
  await tap(p, "Recipe book");
  await expect(p.getByLabel("Recipe name")).toHaveValue("Extra large");
});
