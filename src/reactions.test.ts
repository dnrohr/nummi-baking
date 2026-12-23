import { describe, expect, it } from "vitest";
import { hints, judge } from "./engine";
import { fresh, toPan, type Creation, type Recipe } from "./state";
import { savedExpressions, selectReactions } from "./reactions";
import { reactionArt, tuckerArt } from "./reactions-art";
import { examples } from "./experiments";

function bake(overrides: Partial<Creation> = {}): Creation {
  return {
    ...toPan({ ...fresh(), mix: hints.cake }),
    stage: "perfect",
    ...overrides,
  };
}
function reactions(creation: Creation, previous: Recipe[] = []) {
  const judged = judge(
    creation.mix,
    creation.pan,
    creation.stage,
    !!creation.marks.length,
  );
  return selectReactions(creation, judged, previous);
}
function saved(creation: Creation, comments: string[]): Recipe {
  return {
    ...creation,
    id: "saved",
    scores: [10, 10, 10],
    total: 30,
    comments,
  };
}

describe("judge reactions", () => {
  it("keeps the disaster verdict and Tucker's line exact", () => {
    const result = reactions(
      bake({ mix: { milk: 2 }, disaster: "Crater Cake" }),
    );
    expect(result.expressions).toEqual(["queasy", "queasy"]);
    expect(result.comments.slice(1)).toEqual([
      "Really gross!",
      "More, please!",
    ]);
  });

  it("gives both judges green cheeks for all five disasters, even when golden", () => {
    const disasters = examples(5, 0, []);
    expect(new Set(disasters.map(({ bake }) => bake.disaster)).size).toBe(5);
    for (const { bake: cake } of disasters) {
      const result = reactions(cake);
      expect(cake.stage).toBe("perfect");
      expect(result.expressions).toEqual(["queasy", "queasy"]);
      expect(result.comments.slice(1)).toEqual([
        "Really gross!",
        "More, please!",
      ]);
      expect(
        savedExpressions({
          ...saved(cake, result.comments),
          expressions: result.expressions,
        }),
      ).toEqual(result.expressions);
    }
  });

  it.each([
    [1, "queasy"],
    [3, "queasy"],
    [4, "concern"],
    [5, "concern"],
    [6, "encouragement"],
    [7, "encouragement"],
    [8, "delight"],
    [9, "delight"],
    [10, "amazement"],
  ] as const)(
    "shows Mom's honest reaction at Annie score %i",
    (taste, pose) => {
      const creation = bake();
      const judged = judge(creation.mix, creation.pan, creation.stage, false);
      judged.scores[1] = taste;
      const result = selectReactions(creation, judged);
      expect(result.expressions[0]).toBe(pose);
      expect(result.expressions[1] === "queasy").toBe(taste <= 3);
      if (taste <= 3) expect(result.comments[1]).toBe("Really gross!");
      expect(result.comments[0]).not.toMatch(/gross|terrible|disgusting/i);
    },
  );

  it.each(["raw", "underbaked", "rising", "overbaked", "burnt"] as const)(
    "offers relevant oven advice for %s",
    (stage) => {
      const result = reactions(bake({ stage }));
      expect(result.expressions[1]).toBe("concern");
      if (stage === "raw" || stage === "burnt")
        expect(result.expressions[0]).toBe("grimace");
      expect(result.comments[1]).toMatch(
        /raw|time|middle|center|bake|baking|brown|dark|crust|oven|sooner/i,
      );
    },
  );

  it("uses specific advice for missing yeast and excess sugar", () => {
    const bread = bake({ pan: "loaf", mix: { flour: 5, milk: 3, salt: 1 } });
    expect(reactions(bread).comments[1]).toMatch(/yeast/i);
    const sweet = bake({ mix: { ...hints.cake, sugar: 7 } });
    expect(reactions(sweet).comments[1]).toMatch(/sugar|sweet/i);
  });

  it("avoids the last three comments when eligible alternatives exist", () => {
    const creation = bake({ mix: { ...hints.cake, salt: 0 } });
    const previous: Recipe[] = [];
    for (let i = 0; i < 24; i++) {
      const result = reactions(creation, previous);
      for (const last of previous.slice(0, 3)) {
        expect(result.comments[0]).not.toBe(last.comments[0]);
        expect(result.comments[1]).not.toBe(last.comments[1]);
      }
      previous.unshift(saved(creation, result.comments));
    }
    expect(new Set(previous.map((r) => r.comments[0])).size).toBeGreaterThan(3);
  });

  it("selects expressions from score, stage and magic, without changing scoring", () => {
    const creation = bake({
      mix: { ...hints.cake, rainbowMilk: 0 },
      magic: true,
    });
    const judged = judge(creation.mix, creation.pan, creation.stage, false);
    const result = selectReactions(creation, judged);
    expect(result.expressions[1]).toBe("amazement");
    expect(judged).toEqual(
      judge(creation.mix, creation.pan, creation.stage, false),
    );
    expect(result.comments[2]).toBe("More, please!");
  });

  it("retains saved expressions and handles older recipes", () => {
    const legacy = saved(bake(), ["Mom", "Annie", "Tucker"]);
    expect(savedExpressions(legacy)).toEqual(["delight", "approval"]);
    expect(
      savedExpressions({ ...legacy, expressions: ["amusement", "curiosity"] }),
    ).toEqual(["amusement", "curiosity"]);
    expect(savedExpressions({ ...legacy, disaster: "Crater Cake" })[1]).toBe(
      "disgust",
    );
  });
});

describe("judge artwork", () => {
  it("renders distinct overlays for every non-default pose", () => {
    // Ignore generated paint IDs when comparing the actual shapes.
    const shapes = (art: string) => art.replace(/reaction-\d+/g, "reaction");
    const mom = ["encouragement", "amusement", "amazement"] as const;
    const annie = ["disgust", "concern", "curiosity", "amazement"] as const;
    expect(new Set(mom.map((pose) => shapes(reactionArt(0, pose)))).size).toBe(
      3,
    );
    expect(
      new Set(annie.map((pose) => shapes(reactionArt(1, pose)))).size,
    ).toBe(4);
    expect(reactionArt(0, "delight")).toBe("");
    expect(reactionArt(1, "approval")).toBe("");
    for (const pose of annie) {
      const art = reactionArt(1, pose);
      expect(art).not.toMatch(/reaction-gaze|clipPath|iris|brow/);
      expect(art).toContain("aria-hidden");
    }
  });

  it("keeps Annie’s original smile for amazement and anchors the other mouths to the same tilt", () => {
    const happy = reactionArt(1, "amazement");
    expect(happy).toContain("annie-sparkles");
    expect(happy).not.toContain("annie-mouth");
    for (const pose of ["disgust", "concern", "curiosity"] as const) {
      expect(reactionArt(1, pose)).toContain(
        'class="annie-mouth" transform="translate(375 355) rotate(11)"',
      );
    }
  });

  it("tilts Mom’s closed smile with her head only for encouragement", () => {
    const smile = reactionArt(0, "encouragement");
    expect(smile).toContain('class="mom-smile"');
    expect(smile).toContain("translate(415 328) rotate(7)");
    expect(reactionArt(0, "amusement")).not.toContain("mom-smile");
    expect(reactionArt(0, "amazement")).not.toContain("mom-smile");
    expect(reactionArt(0, "amazement")).toContain("mom-sparkles");
  });

  it("separates both of Tucker's paws for animation", () => {
    const art = tuckerArt();
    expect(art).toContain("tucker-paw-left");
    expect(art).toContain("tucker-paw-right");
    expect(art).toContain("<mask");
  });
});
