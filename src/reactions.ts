import type { judge } from "./engine";
import type { Creation, Recipe } from "./state";

export type MomExpression =
  | "encouragement"
  | "amusement"
  | "delight"
  | "amazement"
  | "concern"
  | "grimace"
  | "queasy";
export type AnnieExpression =
  "disgust" | "concern" | "curiosity" | "approval" | "amazement" | "queasy";

// Older recipes can still show amusement. New batches get a taste-specific pose.
const momLines: Record<Exclude<MomExpression, "amusement">, string[]> = {
  encouragement: [
    "You made something all your own!",
    "I love seeing you experiment!",
    "There’s always another batch, sweetheart.",
    "You put a lot of care into this!",
    "We can try a little change next time.",
    "I’m glad you gave it a go!",
    "Every new bake teaches us something.",
    "I’m proud of your bakery adventures!",
  ],
  concern: [
    "I love how adventurous you are!",
    "You’ve got such creative ideas!",
    "Let’s try one little change together.",
    "I love baking with you!",
  ],
  grimace: [
    "We can try another batch together!",
    "We’ll get the timing next time!",
    "I love that you gave it a go!",
    "I’ll watch the oven with you next time!",
  ],
  queasy: [
    "I’m still so proud of you!",
    "You certainly tried something new!",
    "I love seeing you experiment!",
    "Let’s make the next one together!",
  ],
  delight: [
    "That’s lovely! I’d have another bite.",
    "This tastes like a cozy bakery!",
    "What a lovely little bake!",
    "You found a delicious balance!",
    "The flavors came together beautifully.",
    "This would be lovely at our table.",
    "I’m saving the recipe for later!",
    "That’s a bake worth celebrating!",
  ],
  amazement: [
    "Oh, wow! Look at that bake!",
    "You made something truly special!",
    "That belongs in our bakery window!",
    "I can hardly wait to bake this again!",
    "What a wonderful result!",
    "That’s a real showstopper!",
    "I’m going to need a second helping!",
    "A perfect bake! I’m so proud!",
  ],
};

const annieLines: Record<AnnieExpression, string[]> = {
  queasy: ["Really gross!"],
  disgust: [
    "Oh! That texture is a surprise.",
    "That’s a very strange bite!",
    "Hmm, I wasn’t ready for that.",
    "That one needs a fresh start.",
    "The texture is a little much.",
    "That bite didn’t work for me.",
    "I’d change this batch a bit.",
    "That’s quite a kitchen experiment!",
  ],
  concern: [
    "I think it needs a little more time.",
    "The texture needs some work.",
    "Let’s check the recipe balance.",
    "I’d adjust the mix next time.",
    "Something’s a little uneven here.",
    "This one needs another try.",
    "The oven stage made a difference.",
    "I’d change one thing and try again.",
  ],
  curiosity: [
    "I wonder how this mix would change.",
    "That’s an interesting texture!",
    "There’s a lot happening in this bite.",
    "What would a different mix do?",
    "I’m curious about the next batch.",
    "This has an unusual balance.",
    "Let’s see how the next one turns out.",
    "That’s a surprising flavor!",
  ],
  approval: [
    "That’s nicely baked!",
    "The texture works well here.",
    "That’s a tasty balance.",
    "I like how this turned out.",
    "The flavors fit together well.",
    "This is a lovely bake.",
    "That’s a good bite!",
    "I’d happily try this again.",
  ],
  amazement: [
    "Wow, that came out beautifully!",
    "That’s a fantastic bake!",
    "The texture is just right!",
    "I love the way this turned out!",
    "Can I have this for my birthday?",
    "I wouldn’t change a thing!",
    "Now that’s a delicious result!",
    "What a wonderful surprise!",
  ],
};

const advice: Record<string, string[]> = {
  raw: [
    "It’s still raw inside!",
    "This needs much more oven time.",
    "The middle hasn’t baked yet.",
    "Give it time to start baking.",
    "It came out before it baked.",
  ],
  under: [
    "The middle is still gooey.",
    "It could bake a little longer.",
    "This needs more time in the oven.",
    "The center hasn’t set yet.",
    "It’s a little underbaked.",
  ],
  rising: [
    "It needs more time to rise!",
    "The middle is still rising.",
    "A little longer would help it set.",
    "It’s rising, but it isn’t ready.",
    "Let the center finish baking.",
  ],
  over: [
    "It’s a little too brown.",
    "Try taking it out a bit earlier.",
    "The edges got too dark.",
    "This spent a little too long baking.",
    "A shorter bake might help.",
  ],
  burnt: [
    "It stayed in the oven too long!",
    "Try a shorter oven time.",
    "That’s quite a dark crust.",
    "The oven time was a little long.",
    "Take the next one out sooner.",
  ],
  yeast: [
    "Bread needs yeast to rise!",
    "Try a pinch of yeast in the bread.",
    "The bread could use some yeast.",
    "Add yeast to help the loaf rise.",
    "A little yeast would help the dough.",
  ],
  sugar: [
    "A little too much sugar!",
    "Try using less sugar next time.",
    "This bite is sweeter than I expected.",
    "A smaller scoop of sugar could help.",
    "The sweetness is a bit strong.",
  ],
  salty: [
    "A little too salty!",
    "Try a smaller pinch of salt.",
    "The salt is a bit strong.",
    "Less salt would balance this bite.",
    "That needs a lighter pinch of salt.",
  ],
  salt: [
    "A pinch of salt would bring out the flavor!",
    "Try a little salt for flavor.",
    "A pinch of salt could round this out.",
    "The flavor could use a touch of salt.",
    "A little salt would help the balance.",
  ],
  leaven: [
    "It could use some leavening!",
    "Try a pinch of baking powder.",
    "A little leavening could help it rise.",
    "The batter needs something to lift it.",
    "Try adding a rising agent.",
  ],
  extras: [
    "The mix-ins are a bit much!",
    "Try fewer mix-ins next time.",
    "The extras are taking over this bite.",
    "A smaller handful of mix-ins could help.",
    "The mix-ins could use some balance.",
  ],
  balance: [
    "Try balancing the flour and wet ingredients!",
    "The flour and liquids need a better balance.",
    "Try adjusting one wet ingredient.",
    "The mix could use a little rebalancing.",
    "Compare the flour with the other ingredients.",
  ],
};

function hash(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++)
    h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return h >>> 0;
}
function choose(
  lines: readonly string[],
  previous: readonly Recipe[],
  column: number,
  seed: number,
) {
  const recent = new Set(previous.slice(0, 3).map((r) => r.comments[column]));
  const fresh = lines.filter((line) => !recent.has(line));
  const choices = fresh.length ? fresh : lines;
  return choices[seed % choices.length];
}
function issue(comment: string, bake: Creation): string | null {
  if (bake.stage === "raw") return "raw";
  if (bake.stage === "underbaked") return "under";
  if (bake.stage === "rising") return "rising";
  if (bake.stage === "overbaked") return "over";
  if (bake.stage === "burnt") return "burnt";
  if (/yeast/i.test(comment)) return "yeast";
  if (/sugar|sweet/i.test(comment)) return "sugar";
  if (/salty|too much salt/i.test(comment)) return "salty";
  if (/pinch of salt/i.test(comment)) return "salt";
  if (/leaven/i.test(comment)) return "leaven";
  if (/mix-ins/i.test(comment)) return "extras";
  if (/balanc/i.test(comment)) return "balance";
  return null;
}

/** Choose lines after scoring, preserving the score and the disaster verdict. */
export function selectReactions(
  bake: Creation,
  judged: ReturnType<typeof judge>,
  previous: readonly Recipe[] = [],
): { comments: string[]; expressions: [MomExpression, AnnieExpression] } {
  const disaster = !!bake.disaster || judged.comments[1] === "Really gross!";
  const seed = hash(
    JSON.stringify([
      bake.mix,
      bake.pan,
      bake.stage,
      bake.marks.length,
      previous.length,
    ]),
  );
  const taste = judged.scores[1];
  const queasy = disaster || taste <= 3;
  const mom: MomExpression = queasy
    ? "queasy"
    : bake.stage === "raw" || bake.stage === "burnt"
      ? "grimace"
      : taste <= 5
        ? "concern"
        : taste <= 7
          ? "encouragement"
          : taste <= 9
            ? "delight"
            : "amazement";
  const annie: AnnieExpression = queasy
    ? "queasy"
    : taste <= 4
      ? "disgust"
      : bake.stage !== "perfect"
        ? "concern"
        : judged.scores[1] >= 9 && (bake.magic || judged.total === 30)
          ? "amazement"
          : judged.scores[1] >= 8
            ? "approval"
            : "curiosity";
  // Mom praises the effort even when her face gives the taste away.
  let momPool = momLines[mom];
  if (
    !disaster &&
    bake.marks.length &&
    (mom === "delight" || mom === "amazement")
  ) {
    momPool = [
      ...momPool,
      "Your decorations make this feel special!",
      "I love the finishing touches you chose!",
    ];
  }
  if (!disaster && bake.magic && (mom === "delight" || mom === "amazement")) {
    momPool = [
      ...momPool,
      "The magic makes this bake sparkle!",
      "What a wonderfully magical surprise!",
    ];
  }
  let annieLine: string;
  if (annie === "queasy") annieLine = annieLines.queasy[0];
  else {
    const key = issue(judged.comments[1], bake);
    let pool = key ? advice[key] : annieLines[annie];
    if (!key && (annie === "approval" || annie === "amazement")) {
      if (bake.magic)
        pool = [
          ...pool,
          "The magical flavor is delightful!",
          "That magic really worked!",
        ];
      if (bake.marks.length)
        pool = [
          ...pool,
          "The decorations look lovely!",
          "Those finishing touches work well!",
        ];
    }
    annieLine = choose(pool, previous, 1, seed >>> 3);
  }
  return {
    comments: [choose(momPool, previous, 0, seed), annieLine, "More, please!"],
    expressions: [mom, annie],
  };
}

/** Old saved comments remain untouched while their artwork gets a sensible expression. */
export function savedExpressions(r: Recipe): [MomExpression, AnnieExpression] {
  const mom = r.expressions?.[0],
    annie = r.expressions?.[1];
  const moms: readonly string[] = [
    "encouragement",
    "amusement",
    "concern",
    "grimace",
    "queasy",
    "delight",
    "amazement",
  ];
  const annies: readonly string[] = [
    "queasy",
    "disgust",
    "concern",
    "curiosity",
    "approval",
    "amazement",
  ];
  return [
    moms.includes(mom || "")
      ? (mom as MomExpression)
      : r.scores[0] <= 8
        ? "encouragement"
        : "delight",
    annies.includes(annie || "")
      ? (annie as AnnieExpression)
      : r.disaster
        ? "disgust"
        : r.scores[1] >= 9
          ? "approval"
          : r.stage !== "perfect"
            ? "concern"
            : "curiosity",
  ];
}
