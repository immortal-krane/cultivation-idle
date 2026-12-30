# The five posts in the war tunnels (c74), for the pack after World-e5

By prep-code. Written, not compiled, no test run. Needs structures' new `cavern_fallenBattlefield` (its `posts` mark). No land built again, nothing saved. Without the mark nothing shows, in this mine or any other.

- One looks at the posts and reads the arena's two lines that fit here: the brick and the coat. Not the sparrows.
- The button is "Sit down and cultivate", which the game has. One really sits and cultivates, and reads the arena's own words of "The straw". **No new words.**
- **Other than planned:** no practice of its own with one step. The game's check wants two to seven steps in each, and I will not loosen it; the arena's second step asks for iron sleeves from a rack that is not here. A step that gives nothing would also have used up the day's one insight.

**To prove:** `npm test -- src/steam/rooms/caves.test.ts src/steam/rooms/houses.test.ts src/steam/checks/laid.test.ts --maxWorkers=2`, after `node scripts/ship-spots.mjs`. In the game: stand before the posts, press, sit, get up; and that no other mine has posts.

**Tests:** `houses.test.ts`, and `learning.test.ts` in the same way, asked every kind of cave for every thing and so wanted the posts in all of them. It now asks each kind for what stands in it in the Azure Foothills; the posts are asked for in the Battlefield by the case before it.

Compiled on 29 December with World-e5 and all of the pack after it, 0 errors. `houses`, `learning`, `caves`, `wording` and `waiting` tests pass with it. Not seen in the game.

**Tests mended on 30 December:** `src/steam/doorRoom.test.ts` asked for the posts in every land. Now they are asked for in the Fallen Battlefield, two cases more hold that they have no page elsewhere and that every thing of every house is opened somewhere. 146 of 146 with `living.test.ts` and `learning.test.ts`.
