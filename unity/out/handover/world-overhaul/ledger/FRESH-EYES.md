# Fresh eyes: what an outside look at 40 pictures found

26 December 2026. The owner showed 40 pictures of D1 and E1 to ChatGPT and passed its answer on. It played nothing and knew nothing of our lists. It is an opinion to check, not an order. The coordinator checked the main points against the pictures, the checklist and the code; "seen" means seen by the coordinator at full size.

Its verdict: a big world and a clear fantasy; it would wishlist it, and hesitate to buy, because many pictures look like a development build. Worst first: light and materials, menus, repeated houses, stiff poses and weak blows, camera, test names.
Best five: Cloudpiercer at dawn, the harbour by night, Ember Wastes at dusk, flying over Frostpeak, the market in rain. Keep what makes these good.

## A. Code only, for round F (prep-code), best first

1. **Rain wets only the earth.** Seen: paving, stalls, awnings and crates stay bone dry. `_Wet` (Weather.cs) is read by `GroundTerrain.shader` alone. Paving, roofs and wood should darken and shine a little, dry under a roof. Cost measured with and without.
2. **Rain, dust and sand are thick straight streaks,** the same width everywhere. Seen in rain; also Red Dust and the Battlefield. Thinner, shorter, more of them, fainter near the lens, a haze behind.
3. **The map runs out in a hard rectangle** with empty parchment round it when zoomed out, not centred. Seen. Ragged ink edge, and the furthest zoom fits and centres the world. Names over dark ink need a paler rim; the help lines at the bottom need a ground of their own.
4. **Menus: two red buttons at once.** What is chosen and what is the first or main thing look the same (shop, missions, arts, home). One red only, for where the hand is. Small print under a button belongs inside it, larger. A furnace row that ends half empty. It asks for no new pictures and no more colours (DESIGN.md: one palette).
5. **A blow has no weight, and the ring reads like a test mark.** Seen: a thin white circle on the grass, a "-7" under the feet, the name of the beast twice (top and prompt). The ring itself is the owner's wish (warning before a blow): give it ink, not take it away. Bigger number at the beast. No new clips, no change of damage or timing.
6. **A notice stays up while one fights** ("Not with a beast at your heels", in three fight pictures). Was it the check pressing the key, or does it linger?
7. **The great tiger stands inside the teahouse.** The rule says a mount keeps out of houses (Mount.cs): why not here?
8. **White motes round the player by day and night** read as stray pixels. Fewer, softer, or only while sitting.
9. **All chimney smoke leans at one angle** (Cloudpiercer): a little of its own for each.
10. **Meeting Hua Lian** speaks of a cliff and a rope in a flat wood. The words are the website's too, so only the place on Steam may change: near rock, if there is any.

**What prep-code found (26 December; from the code and the pictures, nothing run).** Patches: `prep/faults/F-ORDER.md`.
- 1 holds in part: stone and tile materials do darken (`Weather.cs`, `Wetten`); wood, cloth and the shared kit sheet do not. `wet-coat`.
- 2 `rain-thin`, without the haze behind. 3 `map-edge`; names and help lines already have paper behind them. 5 `blow-ink`; the name twice stays open.
- 4 `one-red`: one red was under the mouse, the other in hand. The small print and the half-empty furnace row stay open: they need pictures at hand.
- 6 **the game.** The sounds asked "is a beast on them?" every frame through the call that also says the words. `heels-quiet`.
- 7 **the game,** when somebody is set down indoors and there is no room at the door. `mount-keeps-out`.
- 8 `few-motes`. 9 `smoke-own`.
- 10 **the game.** Their spot is fixed in `Folk.cs`. It needs one measured by a rock in the built land; no patch.

## B. Kit and lands, with the next builds (structures, the expansion)

1. **The artifact forge** (`sect.py`, `forge`). Seen, the worst of all: the mouth is a flat orange board that stands out of the bricks, the anvil a black block, the blanks grey bars, the bricks far too large. `mouthFire` (`wayside.py`, KIT-D2 line 229) is built to cover this board from Azure's next build on; look at it there first. Then still wanted: a deep mouth with coals and flame, an anvil with a horn, blades that look like blades.
2. **The auction house:** goods are plain coloured balls and boxes. **The teahouse:** jars all of one shape.
3. **A person's own things by house walls:** the eye meets one bare wall on arrival (Blackwind). Turn the arrival or dress the wall.
4. **The hard edge between tall grass and bare green ground** (the sect's lesson; also Willowmere), and roads as clean strips (L1302, L1298).
5. **Repeated houses** (L1299, L1300): nothing new, but it named them in seven lands of sixteen. Red Dust, the Battlefield, Venom and the Isles first.
6. **Kunlun's empty square, Venom too open for a jungle.** For their land plans.

## C. The owner's own, or decided

- Poses in the saddle, with sword in hand, on the sword in flight, and lifeless townspeople: motion clips, which the owner chooses (QUESTIONS.md 7 and the lists of motions). Only what code can do goes on without them.
- Haze over far land is wanted; the size of the world shows by it.
- "Check" and "(test)" are our own test names, and players never see them. Store pictures need a named cultivator and a placed camera.
