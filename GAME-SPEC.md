# Unicorn Baking
**Game design specification · Version 5 · Discover What You Bake**

A family baking game for touchscreens and computers. The player invents a recipe, watches what their choices do, and brings the result to three judges who know them well.

## What makes a round fun?

A child tries making cookies with three scoops of flour, two pats of butter and a scoop of sugar. She pulls them out while they're still pale. Annie notices the gooey middle, Mom finds something to praise, and Tucker leaves a single crumb. She names the recipe “Cookie Soup,” taps **Bake Again**, and changes just the oven time. Now she can see what made the difference.

A funny disaster is worth keeping. A perfect score is a treat. Neither is required to keep playing.

## Kawaii artwork

Use warm outlines, smooth color, small highlights and expressive faces for all 20 pan and mix combinations, five magical discoveries and five disasters. Give each serving in a trio its own expression. Draw faces over the mix-ins and under the player's decorations. Mom's encouraging smile follows the tilt of her head.

## Mixes and pans

**The mix gives the food its texture and the pan gives it its shape.** Use the four existing recipe profiles and five pans. The cupcake tin turns cake batter into cupcakes. Keep the five scoring families, existing time windows, requests, unlocks and personal recipe names.

| Mix | Loaf pan | Round pan | Heart pan | Cupcake tin | Baking sheet |
|---|---|---|---|---|---|
| Bread | Bread | Breadwheel | Love Loaf | Cupbread | Flatbread |
| Cookies | Cookie Loaf | Giant Cookie | Sweetheart Cookie | Cupkies | Cookies |
| Cake | Loaf Cake | Cake | Heart Cake | Cupcakes | Sheet Cake |
| Muffins | Muffin Loaf | Muffin Round | Muffin Hearts | Muffins | Muffin Tops |

### Back to Oven

At the decorating stand, let the player return an undecorated bake to the same pan as often as they like until it burns. Disable the button while any frosting or topper remains. Undo, remove or clear the last decoration to enable it again. Only time in the active oven counts. Resume the stage and any disaster in progress without repeating cues. Recheck the name and discovery on every takeout. Only serving the final result saves a recipe and awards progress.

### Visible experiments

Show bread scoring, cookie chips, smooth sponge and craggy muffin tops across pan shapes. Use proportion differences from a hint batch to vary height, spread, moisture, browning and cracks. Scaling the whole batch preserves the result. The sheet cookie has illustrated variants for extra flour, butter, sugar or egg and reduced flour, butter or sugar. Removing the added egg returns to Classic.

The oven shows the selected pan. A spoonful grows and browns on the same timer that decides the score. The six stages go from raw through burnt. Short animations keep each stage visible. Disasters retain faces and give a suggestion based on the ingredient imbalance. The five secret recipes reveal their special art on a successful golden takeout. A disaster takes precedence over a discovery. A discovery takes precedence over a Pixie Dust nickname. Ordinary magical ingredients retain their existing magical names. A saved custom name always wins.

The optional **Baking Experiments** shelves are available in an empty or filled book. They use the same recipes, timing, illustrations and discovery rules as live play. Tap a mystery for a clue. Tap a revealed example to open its exact ingredient guide. Opening a guide never creates a saved bake, completes a request or changes a score.

### Art and save compatibility

New creations carry `artVersion: 5`. Reconstruct the intact serving from the mix, pan, time, result, decorations and discovery. Use the same silhouette for illustration, icing and hit testing. Keep version 4 recipes on their original sprite sheets and unversioned recipes on the classic drawing path so their frosting stays where it was placed. Preserve imported pictures, notes, trophies, display slots and names. Bake Again uses the current renderer. No database migration is needed.

[Artwork and prompts](art/v4-prompts.md) · [Experiment shelf preview](art/v4-experiments.png)

Interactive slicing, zooming and oven temperature controls remain deferred.

## Version 3

### Living batter and oven antics

Players can see dry crumbs, thick dough, soft dough, smooth batter or runny batter. The game weighs milk, eggs and fat relative to flour using the same substitutions as the recipe simulator. Egg color, butter shine, dissolving crystals, candy and magic carry through mixing and pouring. The scoop counts, recipe families and scoring rules stay the same.

During the rise, Crater Cake caves in, Balloon Bread inflates, Cookie Puddle spreads, Cupcake Volcanoes erupt and Glitter Muffin showers stars. The oven clock controls the animation and cue, including pause and early removal. Short animations keep the final illustration and skip the extra motion and sound.

Use [Tucker’s approved longer-legged design](art/tucker-poses.png) and [his six poses](src/art/tucker.png). He walks, rests and wags in the kitchen, peeks over the counter, follows the pour with his head, sniffs by the oven and reacts to a disaster or a ready bake. He never blocks a tap or affects judging.

### Optional family requests

Choose one note from the kitchen board. Read its hint and accept, switch or return to free play while keeping the bowl. The active note persists across reloads. Check it once at judging, after any discovery and decoration. Show the result alongside new badges and discoveries. A miss leaves the request active with its hint. Success closes the request, including on a replay. Give one [sticker](src/art/stickers.png) per distinct success.

| Judge | Request | Goal | Sticker |
|---|---|---|---|
| Mom | With love | Heart pan cake | Pink heart |
| Mom | Birthday party | Cupcakes with sprinkles mixed in | Birthday present |
| Mom | Pretty as a flower | Muffins with a decoration | Flower |
| Annie | Perfect crunch | Golden cookies on a sheet | Cookie |
| Annie | Rise and shine | Golden loaf pan bread with yeast | Golden loaf |
| Annie | Impress me! | Cake with 10 from Annie | Sparkling star |
| Tucker | Biggest cookie EVER | Ordinary cookies in a round cake pan | Giant cookie |
| Tucker | Up, up and away! | Balloon Bread | Balloon |
| Tucker | BOOM! | Cupcake Volcanoes | Volcano |

Only the last two requests accept disasters. Free baking and the existing trophies stay available independently.

### Shop window

Three stands in the [illuminated storefront](src/art/window.png) show intact saved creations and their current names. Every recipe is eligible. Select a recipe from its book page and preview the target stand. Confirm to place or replace, or cancel without changing the window. A move to an occupied stand swaps the two displayed treats. Removing a treat clears only that stand.

The saved player record adds `completedChallenges`, `activeChallenge` and `displaySlots`. Older saves start with no stickers or request and three empty stands. Keep all earlier recipe and wardrobe data. A stand holds a recipe ID, so a rename updates its card and a new recipe cannot displace it. Check a full restart, offline reload, failed save, rename, swap, cancel and removal on a landscape phone.

## Discoveries, comparisons and trophies

- **Magical Collection.** Open it from the recipe book, even before the first bake. Pick a silhouette to see a clue and two ingredients. Build the right recipe family and take it out while golden. A disaster takes priority. The judges’ scores do not affect discovery.
- **Compare.** Select any two saved bakes. The first column is the starting point. Highlight changes in measures, pan, oven stage, appearance and scores. **Why?** shows the five main ingredient shares, including the liquid and fat contributions of cream and yogurt. A double batch keeps the same proportions. Offer one tip and let players try either recipe again.
- **Trophy Shelf.** Show progress on ten goals in the kitchen. Use all eligible saved recipes for progress, including previous versions. Celebrate only newly earned badges and discoveries, together, after judging. Let players leave immediately with **Done**. Keep every original outfit available.
- **Tasting.** Mom stays supportive and scores generously. Use Annie’s score for Mom’s expression. Show amazement at 10, delight at 8–9, a hesitant smile at 6–7 and concern at 4–5. Raw or burnt food gets a grimace. Every named disaster or score of 1–3 from Annie takes priority. Both judges get green cheeks, wobbly mouths and a sweat drop as they finish tasting. Mom tries to smile and Annie says “Really gross!” Choose other comments that haven't been used in the last three rounds when possible. Show the interior at the bite edge. Tucker can sneak an early bite.

| Secret bake | Family | Use both |
|---|---|---|
| Rainbow Volcano Cake | Cake | Rainbow Dust and Unicorn Sugar |
| Floating Cloud Bread | Bread | Moon Flour and Marshmallows |
| Moonlight Cookies | Cookies | Moon Flour and Edible Stars |
| Unicorn Galaxy Cupcakes | Cupcakes | Fairy Butter and Rainbow Dust |
| Dragon’s Treasure Muffins | Muffins | Dragon Eggs and Candy |

| Badge | Goal | Reward |
|---|---|---|
| First Bake | Finish one bake | Wooden spoon badge |
| Beautiful Disaster | Make a disaster | Mischievous star bracelet |
| Annie Approved | Earn a 10 from Annie | Golden heart earrings |
| Tucker’s Favorite | Finish five bakes | Paw-print headband |
| Master Baker | Bake all five families | Chef’s hat |
| Golden Touch | Earn 30/30 | Pixie Dust |
| Magic Maker | Discover one secret | Sparkling moon necklace |
| Mad Scientist | Make all five disasters | Rainbow spiral glasses |
| Recipe Collector | Save 15 bakes | Cupcake headband |
| Unicorn Legend | Discover all five secrets | Golden unicorn crown |

## Approved design decisions

The family approved all ten recommendations for the first release. The final column records alternatives for future consideration.

| Decision | Approved choice | Alternative and trade-off |
|---|---|---|
| 1. How much help? | **Free play with optional picture recipes.** Reveal quantities on request. Keep the result a surprise until the oven. | A guided first bake teaches every button but delays the first experiment. |
| 2. How realistic? | **Count simple game measures.** Proportions determine the family of food. A double batch has the same identity. | Grams and conversions teach kitchen math but require a scale and more reading. Game recipes are for pretend play. |
| 3. What does the pan change? | **Shape and portioning.** Cake batter in a tin makes cupcakes. Bread dough stays bread. Allow silly combinations. | Restrict pans to compatible recipes. Fewer drawings, fewer discoveries. |
| 4. How hard is the oven? | **Watch the bake.** A broad golden stage, visual cues and a chime. Pause when interrupted. No countdown. | Automatic removal is friendlier to younger players but removes the timing experiment. |
| 5. What earns a 10? | **Balance, flavor and bake stage.** Decorations and outfits are personal choices. A plain loaf can get 30/30. | Score decoration effort separately if decorating should be a challenge. |
| 6. How blunt is Annie? | **Keep “Really gross!” for disasters.** Pair it with a useful tip about the recipe. Mom always encourages. | A gentle mode could replace blunt lines. That needs a second set of comments. |
| 7. What unlocks? | **All ordinary ingredients, equipment and looks from the start.** The first 30/30 unlocks Pixie Dust. Every perfect recipe gets a gold star. | Unlock entire shelves gradually. That needs a progression map and starter recipes. |
| 8. What does the home screen show? | **Keep the original title artwork intact.** Show the chosen outfit on the playable baker in the kitchen and studio. | Redraw the title in layers so the cover baker also changes. This risks altering the favorite picture. |
| 9. Where do creations live? | **One local recipe book on this device and browser.** Autosave after judging. No sign-in, sharing or purchases. | Multiple local profiles keep siblings’ books separate. Cross-device sync needs accounts and a privacy plan. |
| 10. Which devices come first? | **Landscape tablet and desktop**, playable on landscape phones. Installable for offline play after the first load. | A dedicated portrait layout needs a second arrangement for each station and all three plates. |

The highest-impact choices are **1–3** for the recipe system and **8** for the artwork. Those affect almost every screen. Oven timing, score thresholds and the exact number of sparkles can change after playtesting.

## Creative direction already chosen

![Original Unicorn Baking cover](art/home.png)

- **Art.** Bright, warm kawaii bakery. Rich berry pink, teal, periwinkle, honey gold and cream. Smooth shading, tidy outlines, glossy highlights and small sparkles. Avoid neon, washed-out pastels, sketchy textures and oversized heads.
- **The baker.** Green eyes, round glasses, wavy hair and a unicorn headband. Purple star dress by default. Dress Up offers green, blue, brown, hazel, violet and pink eyes independently of glasses. Older outfits keep green eyes. The cloud dress is a wardrobe choice only. Preserve the original home screen. Headbands follow the shape of each hairstyle, and beaded bracelets sit on the wrist in every dress. Hair color covers all locks. Sneaker colors leave socks, laces and trim untouched.
- **Mom.** A grown-up version of the same style, happy to be here. Finds a kind thing to say even when the bake flops.
- **Annie.** Green eyes, periwinkle-striped shirt, no overalls, name tag reading “Annie.” Honest reactions, including the unimpressed face for the worst bakes.
- **Tucker.** Smaller than both human judges. White scruffy coat, black floppy ears and eye patches, white blaze, dark collar and “Tucker” tag. He barks and thinks **“More, please!”** in a cloud with three little bubbles. His score is always **10/10**. Older recipes keep their original comments.
- **The table.** Every judge starts with their own identical copy of the actual creation. The food changes as they eat. Tucker always finishes down to a single crumb. Each judge sets a cream scorecard in a gold stand beside their plate, one at a time. A soft tap accompanies each landing. Skipping or choosing short animations shows all three scores immediately.

## One trip through the bakery

Each station gets its own view. **Back** means “keep my work.” **Start over** asks before clearing a batch. Dress Up and the recipe book are optional side trips.

| View | What the player does | What the game remembers or shows |
|---|---|---|
| [Home](art/home.png) | Choose Bake! or Dress Up. | Original title and artwork. No forced makeover. |
| [Dress Up](art/dress-up.png) and [accessories](art/hair-and-accessories.png) | Try clothes, hair, glasses, jewelry, shoes and headwear. | Every tap updates the full-size baker immediately. Done saves the whole look. Back cancels the preview. |
| [Kitchen](art/kitchen.png) | Visit a station, check the recipe book or start mixing. | Show the saved look. A new batch starts with an empty bowl and bare worktop. |
| [Fridge](art/fridge.png) and [pantry](art/pantry.png) | Tap ingredients to bring them to the counter. Tap again to put unused items back. | A checkmark shows selection. Selecting an ingredient adds zero measures to the bowl. |
| [Counter](art/counter.png) and [mixing](art/mixing.png) | Tap each item once per measure. Undo a mistake. Stir in circles or use a tap control. | Crack eggs and tip containers over the bowl. Count every tap immediately, including rapid taps. Undo removes the corresponding measure even during a pour. Keep ingredients visible until stirring blends them into the batter. Adding more requires mixing again. |
| [Appliances](art/appliances.png) | Choose whisk, mixer, wooden spoon, spatula or blender. | Change the visible tool and motion. Never penalize the player for choosing a favorite. |
| [Pans](art/baking-pans.png) | Pick round, heart, loaf, sheet or muffin tin. Pour and bake. | Show empty, partly filled and filled pan. A wild mixture can overflow. |
| [Oven](art/oven.png) | Watch through the glass. Tap Take Out when ready. | Show the actual shape rising and browning. Freeze the result at removal. |
| [Decorate](art/decorate-heart.png) | Draw frosting, add glitter, gems or a rainbow topper. Undo, redo or skip. | Keep marks on the treat. Preserve the shape, doneness and pattern when moving to judging. |
| [Tasting](art/judges-before.png) → [scores](art/judges-after.png) | Watch the judges take bites, react and set down their scores, or skip ahead. | Two speech bubbles, Tucker’s thought cloud, three individual scores and a total out of 30. Save exactly once, even if skipped. |
| [Recipe book](art/recipe-book.png) | Name the bake, page through old attempts or Bake Again. | Store the untouched creation, quantities, pan, stage, comments, scores and star. A replay offers the same measures as hints and starts a fresh bowl. |

## How the recipe works

**Game rules.** These examples define reproducible outcomes, not real cooking instructions. One tap is a scoop, egg, pat, splash or pinch as shown on the item.

| Result | Flour | Milk | Eggs | Butter | Sugar | Extra pinches | Suggested pan |
|---|---:|---:|---:|---:|---:|---|---|
| Bread | 5 | 3 | 0 | 0 | 0 | 1 yeast, 1 salt | Loaf |
| Cookies | 3 | 0 | 0 | 2 | 1 | 1 salt | Sheet |
| Cake | 4 | 0 | 4 | 4 | 4 | 1 baking powder, 1 salt | Round or heart |
| Cupcakes | 4 | 0 | 4 | 4 | 4 | 1 baking powder, 1 salt | Tin |
| Muffins | 4 | 4 | 2 | 2 | 1 | 1 baking powder, 1 salt | Tin |

Compare the relative amounts of flour, liquid, eggs, fat and sugar with these families. Choose the closest, using the pan to break near ties. Cream and yogurt contribute both liquid and fat. Salt, rising agents and excess extras affect the result. A missing ingredient can be interesting. Only an empty bowl prevents baking.

- **Fridge** carries eggs, milk, butter, cream, yogurt, rainbow milk, fairy butter and dragon eggs.
- **Pantry** carries flour, sugar, salt, baking powder, baking soda, yeast, gummy worms, marshmallows, sprinkles, candy, rainbow dust, unicorn sugar, moon flour and edible stars. Add Pixie Dust after the first perfect round.
- **Magic** swaps like for like. Moon flour counts as flour. A magical ingredient adds a visible effect and can produce Rainbow Cake, Moon Bread, Star Cookies, Fairy Cupcakes or Dragon Muffins. Magic alone never guarantees a perfect score.
- **Disasters** take priority over magical names. Missing flour or extreme ratios can cause Crater Cake, Balloon Bread, Cookie Puddle, Cupcake Volcanoes or Glitter Muffin. Keep them playable, decoratable and collectible.
- **Oven** moves from raw through underbaked, rising, golden, overbaked and burnt. Start with a 16–23 second target depending on the food and a golden window from 76% to 122% of that time. Signal readiness with shape, color, words and sound.

## Judging and rewards

![Reference for the three judges and individual servings](art/judges-rainbow-wishes.png)

**Scoring.** Annie gives one point for completing the bake, up to four for balance, three for timing and two for flavor. Mom gives 7–10 and reaches 10 on a perfect bake. Tucker gives 10. Add their three scores. Give a specific reason the player can act on, such as “It needed a little longer” or “Try less salt.” Comments describe the food, never the child.

| Judge’s score | Approximate amount eaten |
|---|---|
| 1–2 | One small bite |
| 3–4 | About a third |
| 5–6 | Half |
| 7–8 | Three quarters |
| 9 | Almost all |
| 10 | Crumbs only. Exactly one for Tucker. |

On the first **30/30**, reveal [Pixie Dust](art/pixie-dust.png) with a short sparkle celebration. It stays in the pantry. Keep the star on every perfect recipe. No losing screen, lives or locked retries.

## Art and interaction requirements

The linked pictures establish the intended look. Treat each changing part as a separate piece of artwork. A single saved description of the bake supplies the oven, decorator, three plates and book. Only the tasting scene removes bites.

| Reported problem | Requirement | Visible acceptance check |
|---|---|---|
| An old cupcake shows through Annie | Judge artwork contains no food, plates, scores or dialogue. Draw those separately. | With all servings hidden, Annie has empty hands and a clean shirt. Serve bread immediately after cupcakes. No cupcake, wrapper or old icing remains anywhere. |
| Ingredients look out of place | Give every ingredient a complete, recognizable illustration, a readable name, a consistent outline and a matching pour or crack action. | Compare every shelf item with its counter version. No cut-off edges, neighboring labels, white boxes, emoji or duplicated scenery. |
| Plate results look unconvincing | Ground the actual food on a plate with a contact shadow. Preserve proportions. Remove bite-shaped areas from the food and frosting together. | Put a diagonal rainbow stripe on a heart cake. The same stripe appears on all three servings and the intact book picture. Plate size stays fixed. No floating or miniature cake. |
| Some clothes do nothing | Drive the preview and playable baker from the same saved selections. Separate hair, headwear, dress, glasses, jewelry and shoes. | Try all four dresses with each hairstyle. Check all accessory choices, removal, cancel, save, leaving the room and reloading. No stale garment, hidden eyes or displaced accessories. |

**Controls and comfort.** Use labeled buttons, visible focus, large touch targets and a tap alternative to gestures. Give selection and oven cues beyond color or sound. Allow independent music and effects settings, pause and a shorter animation option. Preserve the batch across rooms. Keep recipe names and saved looks on the device. If saving fails, say so and keep the round available in memory.

**Music.** Let the player start the title theme with a music button or enter the game directly. Rotate three songs in Dress Up and three more throughout the kitchen, including the recipe book. Preserve the position between cooking stations and across a pause. Show the current song and offer **Next song** in the pause menu. Build suspense during the 3.2-second tasting, then play a brief musical finish with three bells timed to the cards. Skip tasting and short animations go directly to the finish. Keep Tucker’s bark and the table taps on the separate effects setting.

## How we will know it works

1. Start from the original home screen. Open a fresh counter. No food appears until selected. Fetch eggs, add two, undo one and come back from the pantry. One egg remains.
2. Bake each table recipe twice, once doubled. The family stays the same. Switch only the cake pan to a tin and get cupcakes. Swap flour for moon flour and see magic.
3. Take one batch out early, one golden and one burnt. Check the three distinct pictures, Annie’s advice and the saved book entries. Pause halfway through and verify no baking time passes.
4. Make a flourless disaster. Annie says “Really gross!” Mom encourages, Tucker thinks “More, please!” and one crumb remains. The player can name it and retry.
5. Complete a golden recipe without decoration. Verify 30/30, first-time unlock, subsequent stars and no duplicate rewards or recipes after skipping. Reload and check names, looks and scores.
6. Run the four visual checks above at tablet and desktop sizes, then complete a touch-only round with sound off. Test offline after the first full load. Verify previous prototype recipes remain readable.

**First release boundary.** One local baker, five food families, magical variants, five disasters, dress-up, decorating, judging and a personal book. Multiplayer, online galleries, paid items, daily streaks and real-world cooking lessons are outside this release.
