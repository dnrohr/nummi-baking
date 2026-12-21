/** The recipe simulator uses scoop weights, so scaling a whole recipe preserves its result. */
export type Mix = Record<string, number>;
export type Pan = 'round' | 'heart' | 'loaf' | 'sheet' | 'tin';
export type Food = 'cake' | 'bread' | 'cookies' | 'cupcakes' | 'muffins';
export type Stage = 'raw' | 'underbaked' | 'rising' | 'perfect' | 'overbaked' | 'burnt';

export const measures: Record<string, string> = {
  eggs: 'egg', milk: 'splash', butter: 'pat', cream: 'splash', yogurt: 'spoon',
  rainbowMilk: 'splash', fairyButter: 'pat', dragonEggs: 'egg', flour: 'scoop',
  sugar: 'scoop', salt: 'pinch', bakingPowder: 'pinch', bakingSoda: 'pinch',
  yeast: 'pinch', gummyWorms: 'piece', marshmallows: 'piece', sprinkles: 'shake',
  candy: 'piece', rainbowDust: 'pinch', unicornSugar: 'scoop', moonFlour: 'scoop',
  edibleStars: 'piece', pixieDust: 'pinch',
};

// Flour, liquid, eggs, fat and sugar, respectively, per 100 parts flour.
type Profile = readonly [number, number, number, number, number];
const profiles: Record<Food, Profile> = {
  cake: [100, 0, 100, 100, 100],
  bread: [100, 60, 0, 0, 0],
  cookies: [100, 0, 0, 67, 33],
  cupcakes: [100, 0, 100, 100, 100],
  muffins: [100, 100, 50, 50, 25],
};
const kinds: Food[] = ['cake', 'bread', 'cookies', 'muffins'];
const magicIds = ['rainbowMilk', 'fairyButter', 'dragonEggs', 'unicornSugar', 'moonFlour', 'rainbowDust', 'edibleStars', 'pixieDust'];
const disasters: Record<Food, string> = {
  cake: 'Crater Cake', bread: 'Balloon Bread', cookies: 'Cookie Puddle',
  cupcakes: 'Cupcake Volcanoes', muffins: 'Glitter Muffin',
};
const magicNames: Record<Food, string> = {
  cake: 'Rainbow Cake', bread: 'Moon Bread', cookies: 'Star Cookies',
  cupcakes: 'Fairy Cupcakes', muffins: 'Dragon Muffins',
};
export const panNames: Record<Food, Record<Pan, string>> = {
  bread: { loaf: 'Bread', round: 'Breadwheel', heart: 'Love Loaf', tin: 'Cupbread', sheet: 'Flatbread' },
  cookies: {
    loaf: 'Cookie Loaf',
    round: 'Giant Cookie',
    heart: 'Sweetheart Cookie',
    tin: 'Cupkies',
    sheet: 'Cookies',
  },
  cake: { loaf: 'Loaf Cake', round: 'Cake', heart: 'Heart Cake', tin: 'Cupcakes', sheet: 'Sheet Cake' },
  cupcakes: { loaf: 'Loaf Cake', round: 'Cake', heart: 'Heart Cake', tin: 'Cupcakes', sheet: 'Sheet Cake' },
  muffins: {
    loaf: 'Muffin Loaf',
    round: 'Muffin Round',
    heart: 'Muffin Hearts',
    tin: 'Muffins',
    sheet: 'Muffin Tops',
  },
};
const pixieNames: Record<Food, string[]> = {
  bread: ['Lord of the Buns', 'Doughzilla', 'Roller Toaster', 'The Yeast Beast'],
  cookies: ['The Great Cookie Escape', 'Count Crumbula', 'Chip Chip Hooray', 'The Crumb Detective'],
  cake: ['Cake Me to the Moon', 'The Sponge Queen', 'Piece of Planet', 'The Great Cakequake'],
  cupcakes: ['The Cupcake Caper', 'Cups of Chaos', 'Cupcake Astronauts', 'The Frosting Fairies'],
  muffins: ['Sir Muffin von Fluff', 'Much Ado About Muffin', 'Muffin to See Here', 'Muffin Impossible'],
};
function pixieName(food: Food, pan: Pan, mix: Mix) {
  const list = pixieNames[food];
  const scale = Math.max(1, ...Object.keys(measures).map((k) => amount(mix, k)));
  // Stable under reordering and scaling a batch.
  const key = Object.keys(measures).reduce(
    (n, k, i) => n + (i + 1) * Math.round((101 * amount(mix, k)) / scale),
    Object.keys(panNames[food]).indexOf(pan),
  );
  return list[key % list.length];
}

export const hints: Record<Food, Mix> = {
  cake: { flour: 4, eggs: 4, butter: 4, sugar: 4, bakingPowder: 1, salt: 1 },
  bread: { flour: 5, milk: 3, yeast: 1, salt: 1 },
  cookies: { flour: 3, butter: 2, sugar: 1, salt: 1 },
  cupcakes: { flour: 4, eggs: 4, butter: 4, sugar: 4, bakingPowder: 1, salt: 1 },
  muffins: { flour: 4, milk: 4, eggs: 2, butter: 2, sugar: 1, bakingPowder: 1, salt: 1 },
};

export const bakeSeconds: Record<Food, number> = {
  cake: 20, bread: 23, cookies: 16, cupcakes: 18, muffins: 20,
};

function amount(mix: Mix, ...ids: string[]): number {
  return ids.reduce((sum, id) => {
    const value = mix[id];
    return sum + (Number.isFinite(value) && value > 0 ? value : 0);
  }, 0);
}

export function ingredients(mix: Mix) {
  const cream = amount(mix, 'cream');
  const yogurt = amount(mix, 'yogurt');
  const flour = amount(mix, 'flour', 'moonFlour');
  const liquid = amount(mix, 'milk', 'rainbowMilk') + cream * 0.65 + yogurt * 0.8;
  const eggs = amount(mix, 'eggs', 'dragonEggs');
  const fat = amount(mix, 'butter', 'fairyButter') + cream * 0.35 + yogurt * 0.2;
  const sugar = amount(mix, 'sugar', 'unicornSugar');
  const leaven = amount(mix, 'bakingPowder', 'bakingSoda', 'yeast');
  const salt = amount(mix, 'salt');
  const addIns = amount(mix, 'gummyWorms', 'marshmallows', 'sprinkles', 'candy', 'rainbowDust', 'edibleStars', 'pixieDust');
  const sparkle = amount(mix, 'rainbowDust', 'edibleStars', 'pixieDust');
  const core: Profile = [flour, liquid, eggs, fat, sugar];
  return { core, flour, liquid, eggs, fat, sugar, leaven, salt, addIns, sparkle };
}

// Compare proportions, so a double batch has the same classification.
function distance(core: Profile, profile: Profile): number {
  const sum = core.reduce((a, b) => a + b, 0);
  const target = profile.reduce((a, b) => a + b, 0);
  if (!sum) return 2;
  return core.reduce((d, n, i) => d + Math.abs(n / sum - profile[i] / target), 0);
}

function classify(core: Profile, pan: Pan): Food {
  if (!core[0]) {
    if (pan === 'loaf' || pan === 'sheet') return 'bread';
    if (pan === 'tin') return core[1] > core[2] ? 'muffins' : 'cupcakes';
    return core[3] + core[4] > core[2] * 2 ? 'cookies' : 'cake';
  }
  const preferred: Record<Pan, Food[]> = {
    round: ['cake', 'cookies'], heart: ['cake'], loaf: ['bread'],
    sheet: ['bread', 'cookies'], tin: ['muffins', 'cake'],
  };
  let best: Food = 'cake';
  let bestDistance = Infinity;
  for (const kind of kinds) {
    const d = distance(core, profiles[kind]) - (preferred[pan].includes(kind) ? 0.035 : 0);
    if (d < bestDistance) {
      best = kind;
      bestDistance = d;
    }
  }
  return best === 'cake' && pan === 'tin' ? 'cupcakes' : best;
}

export function disasterTip(food: Food, parts: ReturnType<typeof ingredients>, mix?: Mix): string | null {
  const { flour, liquid, eggs, fat, sugar, leaven, addIns, sparkle } = parts;
  if (!flour) return 'No flour! Add flour to hold the mix together.';
  const f = (n: number) => n / flour;
  if (f(leaven) > (food === 'cupcakes' ? 0.48 : 0.65)) {
    const kinds = mix && ['yeast', 'bakingPowder', 'bakingSoda'].filter((k) => amount(mix, k) > 0);
    const label = kinds?.length === 1 ? kinds[0].replace(/([A-Z])/g, ' $1').toLowerCase() : 'leavening';
    return 'Too much ' + label + '! Use fewer pinches.';
  }
  if (f(liquid) > (food === 'bread' ? 1.5 : 2.1)) return 'Too much liquid! Try fewer splashes.';
  if (f(eggs) > 2.1) return 'Too many eggs! Try fewer eggs.';
  if (f(fat) > (food === 'cookies' ? 1.4 : 2.1)) {
    return mix && !mix.cream && !mix.yogurt
      ? 'Too much butter! Try fewer pats.'
      : 'Too much fat! Try less butter or cream.';
  }
  if (f(sugar) > (food === 'cookies' ? 1.2 : 2.1)) return 'Too much sugar! Try fewer scoops.';
  if (food === 'muffins' && f(sparkle) > 0.5) {
    return mix?.rainbowDust && !mix.pixieDust && !mix.edibleStars
      ? 'Too much Rainbow Dust! Try fewer pinches.'
      : 'Too much sparkle! Use fewer sparkly extras.';
  }
  if (food === 'muffins' && f(addIns) > 1.25) return 'Too many extras! Try fewer mix-ins.';
  return null;
}

export function analyze(mix: Mix, pan: Pan): {
  food: Food; name: string; disaster: string | null; magic: boolean; texture: string;
} {
  const parts = ingredients(mix);
  const food = classify(parts.core, pan);
  const magic = amount(mix, ...magicIds) > 0;
  const disaster = disasterTip(food, parts) ? disasters[food] : null;
  const name = disaster || (amount(mix,'pixieDust') ? pixieName(food, pan, mix)
    : magic ? magicNames[food] : panNames[food][pan]);
  const texture = disaster ? 'Collapsed and uneven' : food === 'bread' ? 'Chewy and springy'
    : food === 'cookies' ? 'Crisp edges and a soft center'
    : food === 'muffins' ? 'Tender and fluffy' : 'Soft and fluffy';
  return { food, name, disaster, magic, texture };
}

/** The golden window spans roughly half the target time. */
export function stageAt(food: Food, seconds: number): Stage {
  const ratio = Math.max(0, seconds) / bakeSeconds[food];
  if (ratio < 0.18) return 'raw';
  if (ratio < 0.52) return 'underbaked';
  if (ratio < 0.76) return 'rising';
  if (ratio <= 1.22) return 'perfect';
  if (ratio < 1.48) return 'overbaked';
  return 'burnt';
}

function balanceError(parts: ReturnType<typeof ingredients>, food: Food): number {
  if (!parts.flour) return Infinity;
  const profile = profiles[food];
  const scale = parts.flour / profile[0];
  let error = 0;
  for (let i = 1; i < profile.length; i++) error += Math.abs(parts.core[i] - profile[i] * scale);
  return error / parts.flour;
}

/** Scores and comments are ordered Mom, Annie, Tucker for the judging screen. */
export function judge(mix: Mix, pan: Pan, stage: Stage, decorated: boolean): {
  scores: number[]; comments: string[]; total: number; tip: string | null;
} {
  const parts = ingredients(mix);
  const result = analyze(mix, pan);
  const error = balanceError(parts, result.food);
  let balance = error <= 0.18 ? 4 : error <= 0.40 ? 3 : error <= 0.70 ? 2 : error <= 1.15 ? 1 : 0;
  const needsLeaven = result.food === 'cake' || result.food === 'cupcakes' || result.food === 'muffins';
  const missingYeast = result.food === 'bread' && !amount(mix, 'yeast');
  if ((needsLeaven && !parts.leaven) || missingYeast) balance = Math.max(0, balance - 1);
  if (result.disaster) balance = Math.min(balance, 1);
  const bake = stage === 'perfect' ? 3 : stage === 'rising' || stage === 'overbaked' ? 2 : stage === 'underbaked' ? 1 : 0;
  const salty = parts.flour ? parts.salt / parts.flour : 0;
  const crowded = parts.flour ? parts.addIns / parts.flour > 0.8 : true;
  const flavor = salty > 0.5 || crowded || result.disaster ? 0 : salty > 0 ? 2 : 1;
  // Making a bake is worth the presentation point, even without decorations.
  const presentation = 1;
  const annie = balance + bake + flavor + presentation;
  const mom = result.disaster ? 7 : Math.max(7, Math.min(10, 7 + Math.floor((annie - 4) / 2)));
  const annieComment = result.disaster ? 'Really gross!'
    : stage === 'raw' ? 'Still raw in the middle!'
    : stage === 'rising' ? 'It needs more time to rise!'
    : stage === 'underbaked' ? 'A little gooey inside!'
    : stage === 'overbaked' ? 'A little too brown!'
    : stage === 'burnt' ? 'It stayed in the oven too long!'
    : missingYeast ? 'Bread needs yeast to rise!'
    : parts.flour && parts.sugar / parts.flour > profiles[result.food][4] / 100 + 0.45 ? 'A little too much sugar!'
    : balance < 4 ? (needsLeaven && !parts.leaven ? 'It could use some leavening!' : 'Try balancing the flour and wet ingredients!')
    : salty > 0.5 ? 'A little too salty!'
    : crowded ? 'The mix-ins are a bit much!'
    : !parts.salt ? 'A pinch of salt would bring out the flavor!'
    : 'Beautifully baked!';
  const momComment = result.disaster ? 'We can try another batch, sweetie!'
    : decorated ? 'I love your decorations!' : 'You made this yourself!';
  const tip = disasterTip(result.food, parts);
  return { scores: [mom, annie, 10], comments: [momComment, annieComment, 'More, please!'], total: mom + annie + 10, tip };
}
