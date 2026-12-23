# Unicorn Baking

**[Play Unicorn Baking in your browser](https://dnrohr.github.io/nummi-baking/)**

Choose ingredients, experiment with their proportions, and share the result with Mom, Annie and Tucker. Play on a computer or turn your phone or tablet sideways. No account is required. Your recipes and outfits stay in the browser you play in.

See the [approved design and illustrated screen references](GAME-SPEC.md).

## Music

Tap **♫ ▶** on the title screen to listen to **Rainbow on the Rise**. You can also jump straight into the game. Music starts after your first tap or click.

| Scene | Music |
|---|---|
| Dress Up | Ribbon Waltz, Sneaker Parade, Starlight Satin |
| Cooking | Whisk It!, Buttercup Café, Tucker’s Tiptoe |
| Judging | The Last Crumb builds to a drumroll. Three bells accompany the scorecards. |

The two playlists rotate automatically. Open **Pause** to see the current title, choose **Next song** and resume, or switch music and sound effects on or off independently. The same song continues across kitchen stations. Skipping the tasting goes straight to the musical finish.

## Kawaii treats

All 20 mix and pan combinations, five magical discoveries and five disasters have new illustrations. Watch the faces appear as the dough bakes. Mom also has a new closed smile when she cheers you on. Earlier recipes keep their original pictures and icing. **Bake Again** uses the new drawings.

## Baking Experiments

Open **Bake! → Recipe book → Baking Experiments** even with an empty book. Choose a shelf, then tap a treat to see how it was made. **Try this recipe** puts its amounts beside an empty bowl and highlights the suggested pan. You can still change anything. Browsing examples earns no scores, stickers or discoveries.

- **Pans** shows five shapes for each mix. Try bread in a cupcake tin to make Cupbread, or use cookie dough to make Cupkies.
- **Cupcake tin** compares different mixes in one pan. **More** and **Less** let you change one cookie ingredient at a time.
- **Oven** compares six stages. Pick **Bread vs Cake** to watch for the moments when only one is ready. Times are game seconds.
- **Disasters** explains how to make five spectacular messes and what to change next time.
- **Magic** gives clues until you earn each discovery. Adding Pixie Dust after your first 30/30 can give a bake an extra silly name.

New recipes include a short baking tip. **Compare → Why?** shows the results alongside ingredient proportions. Earlier bakes keep their original pictures, names and decorations. Replaying one uses the new artwork.

## Version 3

- Watch the dough change as you stir. Add milk to loosen it or flour to thicken it, then watch it fall into the pan. Tucker peeks up when ingredients land and sniffs the air by the oven.
- Open **Requests** in the kitchen. Tap a note for a hint and **Take request** to start. Each of the nine requests earns its own sticker once. An unfinished request stays open until you finish it, switch requests or choose **Free play** on the board. Choosing a request keeps your current bowl.
- For a spectacular disaster, try Tucker’s **BOOM!** request. Follow the cupcake hints with two pinches of baking powder instead of one. Watch the oven during the rising stage.
- Tap **Display in Window** in the recipe book, pick a stand and confirm the preview. Open **Shop window** to see the three favorites. Tap a treat to read or rename its recipe. Choose **Rearrange** to move, swap or remove a treat. Removing a treat keeps its recipe.

## Play locally

Use Node.js 24 and npm. From this folder in PowerShell, run the following commands.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [the development game](http://127.0.0.1:8743/). Use a mouse, keyboard or touch in landscape. The original home picture is fixed. **Dress Up** opens the wardrobe. Choose **Done**, then **Bake!** to see your saved baker in the kitchen.

1. Pick **Recipe hints** or explore the fridge and pantry. Selecting an ingredient brings it to the counter. Tap it there to add one measure. Undo or use the minus button to take it back.
2. Stir in circles or tap to stir. Change tools at any time. Choose a pan, pour and bake. Look for **Golden and ready**. Use **Take Out** to stop baking. The oven pauses when the window loses focus.
3. Need more time? **Back to Oven** resumes the same bake. You can return as often as you like until it burns. Undo or remove all decorations first. A golden magical discovery can disappear if you overbake it.
4. Add icing or toppers, or choose **Done** for a plain bake. The judges taste it. Mom always says something kind, even when her face gives her away. Watch for green cheeks on Mom and Annie after a disaster or a score of 1–3 from Annie. The first 30/30 unlocks Pixie Dust.
5. Every judged bake goes into the recipe book. Rename one and wait for **Saved!**. **Bake Again** fills the hints and brings the ingredients to an empty bowl. The earlier recipe stays unchanged.

Open **Magical Collection** in the recipe book for five secret bakes. Tap a silhouette for a clue. With two saved bakes, use **Compare** to spot differences and **Why?** to see the ingredient proportions. The kitchen’s **Trophy Shelf** shows progress toward ten badges and eight new accessories. Existing recipes count automatically.

For a first experiment, try three scoops of flour, two pats of butter, one scoop of sugar and one pinch of salt on a cookie sheet. Compare it with a double batch. All measures are for pretend baking.

Use the pause button for music, effects, shorter animations or restarting. Going between stations keeps the bowl. Reloading clears an unfinished batch.

## Offline play and saves

```powershell
npm.cmd run build
npm.cmd run preview
```

Open [the production preview](http://127.0.0.1:4193/) while connected to the local server. Let the first page finish loading and caching before going offline. Install from the browser menu if supported. For deployment serve the contents of `dist/` over HTTPS. The service worker is enabled only in the production build.

Requests, stickers and display choices share the same local save as the recipe book. Saves stay in IndexedDB in the current browser profile and site. A different host or port has a separate book. Original localStorage saves are imported on first launch at their original address. Keep using that address to find old recipes. Clearing site data removes local saves. There is no account or cloud backup.

## Publishing updates

GitHub Pages serves the root of the `gh-pages` branch. Changes to `main` do not publish automatically. To release an update, run the checks below, replace the contents of a separate `gh-pages` checkout with the files from `dist/`, keep the empty `.nojekyll` file, then commit and push that branch. Verify the play link in a fresh browser session.

## Local checks

```powershell
npm.cmd run verify
npx.cmd playwright install chromium --only-shell
npm.cmd run test:browser
```

The first command runs Vitest, TypeScript and a production build. Browser tests exercise the production preview, including offline reload, wardrobe persistence, measuring, pause, the first perfect score, saved names, replay a phone-sized disaster and an offline request and window round. They run locally. No GitHub Actions workflow is configured.

## Project guide

- `art/` contains the original designs. `src/art/` contains independently layered assets. The title, equipment and pan shelf use the approved illustrations directly. See the [Version 3 artwork and prompts](art/v3-prompts.md).
- `src/engine.ts` holds proportions, timing and judging. `src/state.ts` defines batches, creations and recipes. `src/storage.ts` handles saves.
- `src/appearance.ts` derives portions, texture and tips. `src/treats.ts` draws the treats and positions each face. `src/bake-art.ts` derives icing masks from the drawings and retains the [Version 4 artwork](art/v4-prompts.md) for saved recipes. `src/experiments.ts` uses the game engine to build the examples. Open `/preview.html` on the development server to compare six treats and Mom’s expressions.
- `src/main.ts` connects stations. `src/avatar.ts` composes the baker. `src/counter.ts`, `src/transfer.ts` and `src/oven.ts` animate the bake.
- `src/score.ts` contains original melodies, arrangements and judging cues. `src/music.ts` schedules them and `src/instruments.ts` synthesizes the instruments in the browser, including offline.
- `src/food.ts` and `src/decorate.ts` render the creation. `src/bites.ts` removes bites only from copies of the serving. `src/book.ts` keeps the original intact.
- `src/discoveries.ts` recognizes special combinations. `src/achievements.ts` derives progress from saved recipes, and `src/compare.ts` compares ingredients and baking outcomes.
- `src/batter.ts` provides the shared bowl and pan appearance. `src/mishap.ts` renders disasters from the oven clock. `src/companion.ts` controls Tucker before judging.
- `src/challenges.ts` checks only the active request at judging. `src/display.ts` previews three recipe IDs without changing the saved order.
