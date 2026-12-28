# What main's next land builds must take from steam-lore

Found by the expansion while it built its lands (27 Dec 2026). Not for a pack on its own: each goes in when that land is next built in main.

- **Azure Foothills**: the balustrade of `bridge_avenueEW` stands across the mouth of the east gate's quay, so nobody reaches the guardroom door. Take the "quay" line in `bridges.py`, `bridge_avenueEW.glb` and its entry in `kit.json`. Walked end to end in the editor on steam-lore: 17 of 17 points.
- **Mirage Sands**: ridges a metre wide and up to about 6 m high at the lake's far shore (6484 E, -3441 N). **Do not take `EvenStart`: tried on main's own plan, it moves sixteen of today's houses, up to a kilometre.** Take `RidgesNow` (`LandGorge.cs`, called from `lanesDue` in `FoothillsLayout.cs`), which evens the ridges out after the houses stand. All 331 of 331 houses stayed in the layout tried. Count them after the build.
- River islands and marsh shores have sheer, saw-toothed edges in most lands. No mend yet.
- **Azure Foothills, forge**: the kit's brown brick is cut less deep and the forge's light stands 1.5 m before the coals, so the joints no longer seem to glow at night (`0fdc7650`).
- **Every land with hot pools or a works' chimney**: steam and smoke were looked for in three lands only. The mend in `0fdc7650` looks through nine. Compare with main's own code before taking it over.
- **The land with the Hanging Garden**: one meets it from the side, before a bare rock wall. Turn the way in, or plant the wall. The dark misty patch on the rock beside the waterfall is there without F1's water too: cause not known (F1's judgement).
- **Giant trees**: smooth brown without bark; new bark is being made in Blender (structures, 27 Dec).
- **Every d2 plan with shelves, hollows, dunes or valleys**: lay them after the houses (`"after": true`), or houses of today are dealt anew. In the Isles two shelves would have moved 94 houses in three villages. Main needs the code for `after` from steam-lore before it uses such a plan.

From F1's place pictures (prep-6-8, 27 Dec; `out/overhaul/f1/look/PLACES-REST.md`):

- **Leviathan Coast, Thousand Isles, Willowmere**: `Hunts()` in `FoothillsSites.cs` keeps every hunting ground and king's place 12 m or more from water and never asks for water nearby, so the reef shark (Thousand Isles, the Coral Shallows), the carp (Willowmere) and the leviathan (Leviathan Coast) stand on dry land. (27 December: the leviathan does find water in F3; the carp and the shark have mends below.) A ground whose beasts swim should score nearness to deep water, and its king's place should lie at the bank. Coral Shallows came out 270 m from where it was planned. The patch `swimmers-in-water` helps only where water is within reach.
- **Venom Jungle, the Frog Pools**: the ground's middle has no pool; the four venom pools are 24 to 80 m off. Move the ground among them, or one pool to it.
- **Venom Jungle, Red Dust, Ember Wastes, Frostpeak**: earth or snow comes up through the floors of road shelters (venomJungle_8, redDust_0 and _2, emberWastes_4 and _9, frostpeak_0 and _9; perhaps more). Level the ground under every shelter, or raise the floor.
- **Blackwind Marsh**: a tree grows through shelter_blackwindMarsh_1. Keep plants out of a shelter's footprint.
- **Frostpeak, Blackwind Marsh, Leviathan Coast, three finds**: frostUrn belongs in snow, marshBones in reeds, coastBones in sight of the shore. Their hints say so.
- **Red Dust**: the arrival at milestoneOfRoads puts the lens inside a stall.

## Three grounds the fresh reader found crude

All from paper and pictures; none tried in Unity. The expansion dresses bare places with `tools/dress.mjs` (a few things of the people who live there, at walls and doors) and softens the edge of tall grass with `Core/GrassEdge.cs`. Take the same two here, so both halves of the world look alike. Neither mends the three points below by itself.

- **Cloud Pine** (Frostpeak 1820 E 2392 N, Soul Valley 1341 W 2270 N, and every other one to gather from). The model is `trees/huangshanPine`, whose leaves are great flat plates; the woods use it too, high up. *Change:* build its needle pads anew by code in Blender, in many small layered tufts like those of `greenPine` beside it, same height, trunk and name, so nothing in the builder changes. Until then `greenPineTall` could stand in at the gathering spots (one word in `FoothillsSites.cs:187`), but then a Cloud Pine looks like any pine.
- **Bare shores** (Leviathan Coast, Thousand Isles, Ghostlight Fens). The fine cracked pebble picture lies at full strength beside painted grass. *Change:* on sand and gravel paint the picture larger and weaker, so the land's own sand colour carries it (`PaintSands` in `LandCoast.cs` sets the colour already); end the grass on it with `GrassEdge`; and lay tide lines, driftwood and sedge along it, as the plan for the Isles does on five beaches (L1386) and as `dress.mjs` does with its rules "shore" and "sedge". Look from standing height, by day.
- **Mirage Sands' green trees** (seen at 8145 E, 3760 S). Two patches of the land's plan bring them: "the jungle's rain reaches this far" along the south edge (broad `roundLeaf`, `willow`), and "sea air" along the east coast (`willow`); the buttressed trunk most likely comes over from the Wilds' own wood at the border. *Change:* in both patches take out `willow` and `roundLeaf` for `datePalm`, `fanPalm` and `deadTree`; let broad leaves stand only at Green Edge and in the last 60 m before the Wilds, where grass grows too. Bushes keep off ground whose `blades` are under 0.1.

## The rain shelters lost since 18 December

Nine went and one came (Willowmere has 7 now, 6 before): 8 fewer. Measured on the layouts of 24 December, whose roof distances agree with today's reports; the new spots are on paper only and not tried in Unity.

**Why they went.** The rule wants 150 m to the nearest roof, and it takes for a roof everything of the kind "shrine": rocks, vent cones, coral, mangroves, sea stacks, arches. When more of those were set, no place was lonely enough and the rule stopped. So the count fell where the walk in the rain is long. Counted against true roofs only, the share of road over 150 m from one is:

| Land | Shelters | Rule believes | True | Worst walk |
| --- | --- | --- | --- | --- |
| Southern Wilds | 12 | 23% | 34% | 527 m |
| Fallen Battlefield | 12 | 15% | 29% | 560 m |
| Venom Jungle | 12 | 19% | 23% | 363 m |
| Frostpeak | 12 | 7% | 14% | 378 m |
| Ghostlight Fens | 12 | 4% | 14% | over 600 m |
| Ember Wastes | 10 | 7% | 13% | 486 m |
| Mirage Sands | 10 | 0% | 12% | 433 m |
| Blackwind Marsh | 12 | 5% | 11% | 280 m |
| the other eight | 0 to 12 | 0 to 7% | 0 to 7% | up to 377 m |

**The mend:** `prep/d2/shelters-true-roofs.patch` (builder only; compiles, not run). The rule runs as before up to its twelve or to where it stopped, so today's shelters should keep place and name (the Soul Valley's lights and the road's crowd look for them by name). Then rocks and trees no longer count, and up to four more are set. A land that never reached twelve gets at most four too.

**Land by land** (E, N; metres):

| Land | Lost, old spot | There today | New spot nearby, with room | Nearest true roof from it |
| --- | --- | --- | --- | --- |
| Ember Wastes | 7121, -1996 | a small vent cone 25 m off | 7131, -2012, the island road | 244 (or 7375, -2040: 488) |
| Ember Wastes | 6196, 229 | a small vent cone 69 m off | none needed near by: the First Furnace is 155 m off. Better 6859, -936, the climb to the rim | 440 |
| Mirage Sands | 6986, -3880 | shelter 8 stands 86 m off | not needed; better 7368, -2054, the coast road | 291 |
| Mirage Sands | 7766, -2458 | a farmhouse 95 m off | not needed; better 5574, -2353, the path to the window in the rock | 427 |
| Mirage Sands | 5886, -4004 | a farmhouse 62 m off | moved: shelters 2 and 6 stand further along that road | |
| Mirage Sands | 7610, -3836 | a farmhouse 44 m off | moved: shelter 1 stands 155 m off | |
| Leviathan Coast | 9777, 1524 | a wayside shrine 25 m off | not needed | |
| Leviathan Coast | 9964, 1146 | a cottage 39 m off | not needed | |
| Leviathan Coast | 9749, 714 | shelter 1 stands 88 m off | moved | |
| Leviathan Coast | 9907, 1342 | a barn 22 m off | not needed | |
| Leviathan Coast | 8158, -420 | a wayside shrine 53 m off | moved | |
| Cloudpiercer | 9708, 1638 | a wayside shrine 52 m off | 9673, 1743, the road down to the sea | 153 |
| Cloudpiercer | 9187, 2420 | no road within 115 m any more | 8973, 2990, the path to the Upstruck Stone | 195 |
| Cloudpiercer | 8816, 2607 | nothing; a pavilion 130 m off | the old spot is free and level, but under the rule's 150 m | 130 |
| Cloudpiercer | 6028, 2756 | a wayside shrine 55 m off | moved: shelter 3 stands 112 m off | |
| Cloudpiercer | 8259, 1698 | a wayside shrine 103 m off | moved: shelters 0 and 1 stand on that road | |

Read plainly: Leviathan Coast needs none back, Cloudpiercer two at most, Ember and Mirage two each. The worst dry walks are in lands that lost nothing: Ghostlight Fens (-1656, -5672, the Brides' Causeway), Fallen Battlefield (2956, -4328, the jungle road), Southern Wilds (9811, -5033, the harbour road).

After the build: the report's line "rain shelters", and that no shelter of today moved.

## Seven finds nobody can see where they are searched
Measured on 27 December in the built lands (each find's model against the spot where one stands), and four of them looked at in `overhaul/f1/sites/`: the words "Open the urn" or "Reach into the hollow" stand on the screen with nothing there to open.

| Find | Land | Its model lies | What the picture shows |
|---|---|---|---|
| marshUrn, the shrine's offering jar | Blackwind | 28.0 m off, in the shrine out in the water | open water |
| wildsHollow, the hunters' hoard | Southern Wilds | 20.5 m off, by the Elder's trunk | the tree, too far to reach into |
| sandUrn, the watcher's offering | Mirage | 15.5 m off, inside the statue's base | bare sand |
| fieldSword, the sword that did not rust | Battlefield | 9.0 m off, up the mound | other swords, all as bright |
| kunlunHollow, the loose stone | Kunlun | 5.5 m off; it is a length of wall, so it can be seen | right enough |
| customsChest, the customs strongroom | Red Dust | 5.0 m off, on the paving behind | the gate, no trap door |
| coastUrn, what the jaw guarded | Leviathan | 4.5 m off, under the great tooth | right enough |

The other 38 lie 1.4 to 1.5 m from the feet, six of them moved there by the builder (Azure's three were not measured: they are not in its tiles).

**Why (read, not run):** `FoothillsSites.FindsAtTheEdge` moves such a find to the searcher's feet, but it runs before the tiles and asks then whether there is room at the find. For these it still finds room, so it leaves them. Only when the places are written at the end (`PutSites`) is the ground found shut and the searcher sent farther off; the reports have the line "is come to from" for them, and no line "its model stands at the edge". marshUrn is left out by the rule for water.

**What should change:** at the end of the build, any find whose searcher stands more than 2.5 m off has its model stood by the feet (the tiles must be written after that, or the model moved in its tile). For marshUrn the searcher belongs on the shrine's own floor, as at the Sunken Shrine. fieldSword needs its rust seen: the grave's own swords duller, or this one apart from them.

After the build: `unity/out/<land>-report.txt` has "its model stands at the edge" for each of them, and the seven pictures of the `sites` check show the thing.

**Cause, read from the code on 27 December (lands-13-16), not yet built:** `FindsAtTheEdge` is right, but every land after the first of a batch asks the squares left by the land before it. One line, `out/overhaul/f3/finds-squares.patch`. steam-lore has the same code and needs the same line.

## Fallen Battlefield: a brazier for the camp (27 December, not in the F3 build)

**Where (the expansion, on paper, not seen):** by the General's tents, behind his line: 3570 E, -3278 N. It takes the place of the camp fire there, so it needs no new room. The other camp fire, by the long tent of the hurt (2145.6, -4052.5), stays a camp fire. Those tents and that fire are in `prep/d2/fallenBattlefield-plan.patch`, which is in neither main nor steam-lore yet. After it is applied, change one word in the set "the General's tents":

    {"what":"campBrazier","at":[3570,-3278],"face":0}

If the land is built without that patch, leave the brazier out until the tents are there.

**What main needs for it:**
1. The piece. Main has its script already (`art/blender/steamkit/goods.py`, the set is named in `build.py`); run `build.py -- --set goods` in Blender. It writes twelve pieces, among them `campBrazier.glb` and `postCresset.glb`, with `steamKit_goods.png`, `sets/goods.json` and their entries in `kit.json`. Build it, do not copy steam-lore's `kit.json`: that one holds hundreds of the expansion's pieces.
2. Its light after dark: `prep/d2/fire-bowls.patch` (`FoothillsLight.cs`; `git apply --check` passes on main; in steam-lore since `bd85bf83`, compiled there, not run in Unity). The light is made when the land is built.
3. Its crackle comes later: the sounds of fires are in `SoundWorks.cs`, which is the expansion's and not in main. Until then it burns without a sound.

**After the build:** at night the ground round the bowl is lit, and nobody stands in it.

## Two mends found on F3 (27 December, prep-code; written, not built)

Both change only the builder and one plan each. Both fit main and steam-lore (`f277e00e`) as they are, in either order. Both work after every house stands and throw no dice before that, so no house, door or other kept place can move.

**1. `prep/faults/shrine-jar.patch`, Blackwind Marsh (first).** A boardwalk ends ten metres before the Drowned Shrine, but the builder does not count boards as ground, so it sent the searcher to the nearest dry shore, 28 m off. The plan now names the walk (`"finds": { "marshUrn": { "walk": … } }`). The jar stands on the walk's last boards, about 2294 W, 3629 S, and one searches it from the boards before it. This moves the jar itself 12 m; the shrine stays.
- Reviewed (cleanup-1-4) and compiled on both branches. The report will also say that the jar "is stood on itself"; that is right.
- After the build, in the report: "The shrine's offering jar: its model stands at the end of the walk to the Drowned Shrine". Never "NO WALK", "NO BOARDS" or "NO MODEL".
- Then the `sites` picture of `marshUrn`: the jar a stride and a half before the feet, upright on the boards, the shrine behind it. Walk there from the land once, and search it.
- Not part of it: the shrine as a landmark is still come to from the south-east shore, 29 m off.

**2. `prep/faults/east-gate.patch`, Azure Foothills.** Two faults, each with its own cause:
- *The step.* It is no tile edge and no lane. It lies square to the river and ends where the river's bank ends. Read in `FoothillsGround.cs`, not proven by a run: on the inside of a bend the bank has a beach at least 3 m wide, and where the bend ends the beach stops at once, so the whole bank jumps sideways there. The plan's `evened` wears it down on 34 by 20 m. Tried on the built heights: the steepest metre there goes from 2.1 m to 0.74 m, which is the hill's own slope.
- *The road.* The Red Dust road does start at this gate, but turns north under the gate's own tower and runs along the wall's foot. The plan's `gateWays` lays a trodden way from the arch round the tower to that road: 20 m long, 3.6 m wide, an even 12 degrees. It is no broad road, because today's first house stands 6 m from the tower.
- Reviewed (cleanup-1-4) and compiled on both branches. Plants set out before now go up or down with their ground (about 18 of them by 8 cm or more; the first draft left flowers 0.8 m in the air).
- After the build, in the report: "a step in the ground evened out at 297 E, 2 N" and "the way from the east gate round its tower". Then the pictures of `f3/look-a.txt` and `look-b.txt` again, and a walk from the arch to the road and back, on foot and mounted. Look too that no earth touches the south-west wall of the first house, and that the flowers on the hill stand on the ground. The report says how many plants went with it: about 18 or more, by up to about 0.8 m. If it says 0, or more than 1.6 m, look before going on.
- The cause itself is left alone: mending it would change every river's banks before the houses are placed, and houses would move. Other river bends may have such a step where the bank is steep; nobody has looked for them.

## Old Whiskers hangs over grass (27 December, prep-code; written, not built)

**`prep/faults/carp-by-the-river.patch`, Willowmere.** One file, `FoothillsSites.cs`. Fits main and steam-lore (`8ecfab94`, and with the expansion's open edits of that evening). A king that lives in water (the Golden Carp, the leviathan) and has none within the 60 m that `swimmers-in-water` looks round his place goes to a dry spot on the bank of the same ground, with water deep enough to swim in within 30 m. It is chosen after every other place and throws no dice, so houses, doors, hunting grounds and other kept places stay. Trees, bamboo, undergrowth and reeds may fall differently all over Willowmere, not only there: the whole land's plants share one row of dice, and a spot that is kept free throws fewer. Villagers' walks go round the trunks, so they may shift a little too. Read and cleared by cleanup-1-4.
- Tried on the built ground of 23 December, without houses: today's place has no water within 60 m, just as F3's log says. 178 spots would do; the best lies about 1556 W, 817 S, some 74 m from the old one, with 1.2 to 1.3 m of water 12 m off (he swims in 1.2 m). The build knows the houses too and may take a neighbour of it.
- The leviathan stays: the same try finds his water 60 m off and 1.1 m deep, which is what F3 played. That is the last ring the game looks at, so read his line in the Coast's next report: it should say "stays". If a later build leaves him dry, he gets a bank as well.
- The reef shark is not touched and no worse off. It lives in the Coral Shallows of the Thousand Isles, not on the Coast, and is no king: it looks only 20 m round its ground's middle, and the try finds no water there. Its own mend is the next section.
- After the build, in the report: "the king's clearing on The Willow Weir went from -1610 E, -765 N to the bank at ...", never "NO BANK" or "NO BODY". Then `-only swimmers`: Old Whiskers has water under him. Begin one fight from the bank, and look at the bones and the way there.
- What moves with it: his bones, the clearing and the way there. The old clearing stays as an empty glade. A save knows the place by its name (`willowWeirKing`), which stays; no mark on the map and no text gives its spot.

## The reef shark's ground lies in a meadow (27 December, prep-code; written, not built)

**`prep/faults/shark-by-the-lagoon.patch`, the Thousand Isles.** Goes on AFTER `carp-by-the-river.patch` and uses its search. Same file, `FoothillsSites.cs`; compiled on main and steam-lore (`8ecfab94`). The fault is likely, not proven: F3 has not tried the shark, because its save had not made the journey. On the built ground of 24 December the search the game uses finds no water within the 20 m a hunting ground reaches; the lagoon begins 40 m off.
- The Coral Shallows move the least that brings water to swim in within those 20 m: about 22 m, from 9330 E, 2151 S to about 9318 E, 2169 S, with 0.58 m of water 18 m off (the shark swims in 0.48 m). Tried without houses, so the build may take a spot close by. The ground's middle stays dry, for the coral crabs.
- What moves: this one hunting ground and the way to it. No house, door, other ground or other kept place, because it is chosen after them and without dice. Plants may fall differently all over the Isles, and villagers' walks shift a little, for the same reason as in Willowmere. A save knows the ground by its name, which stays.
- After the build, in the report: "The Coral Shallows moved .. m", or "has water .. and stays"; never "NO GROUND" or "NO BODY". Then `-only swimmers` on a save that has made the journey: that is the first real look at the shark. Look also from the bell walk, which passes some 25 m from its water: walkers should be left alone.
- Read and cleared by cleanup-1-4, together with the carp's. Its two pieces of advice are a small patch of their own, `prep/faults/swimmers-way-round.patch`, which goes on after both (compiled on both branches, not read by anybody else): the new way to the shark or the carp goes round other kept places where it can, and the shark's spots are tried 7 m apart. No fault of today needs it: by the reports nothing lies in either way. If the report says "its way crosses ..", look at what stands there.
- **Needs a fourth patch, `prep/faults/shark-by-the-boardwalk.patch`, after those three.** Without it the build says "NO GROUND ... 0 spots would do" (the expansion's trial, 27 December; main would say the same). The builder marks boardwalks both as road and as built, and the bell walk runs through that lagoon, 33 m from the good spot, where the first patch asked for 45 and 48 m. Now 30 m from planks will do; true roads and houses keep 45 and 48 m. Compiled on main and on the expansion's files of that evening.
- **And a fifth, `prep/faults/shark-further.patch`, after those four, for the Isles of steam-lore.** With all four in, the expansion's trial 57 still said "0 spots would do": 389 spots by the lagoon lay too near its new lanes, houses and planks, 270 within 6 m of the shore. Where nothing fits as before, it now tries, in this order: the middle 3 to 6 m from the shore; 150 to 320 m away; and, last of all, planks 22 to 30 m off (there its beasts can come at whoever walks the boards: **if the report says "NEARER THE PLANKS", tell the owner**). Roads (45 m), houses (48 m) and other places keep their distance. A spot to swim by, even further off, goes before one where it would lie on the bed. Compiled on steam-lore's present files; **whether a spot is found only the next trial can say**. The report says how many each way gave, and which was taken. Read by cleanup-1-4 and clear with this order (27 December). A trial that finds nothing may stand still a while there: some 650 ways are tried.
- **The fifth finds nothing either (the expansion's trial 59, 27 December): "0 spots would do" in all four ways.** Of 657 spots with water within 150 m, 286 fell for a road within 45 m, 152 for something built within 48 m, 111 for the shore within 3 m, 102 for a boardwalk within 22 m, 6 for the rest. The Isles are being built with the patch in, and the ground stays at 9330 E, 2151 S. So in the Isles the shark still has no water in reach and stays on dry land, as today. **Next, for a later build, and measured on the newly built Isles before anything is written:** (1) how many spots there are with roads and houses 30 m off or more: the ground's beasts reach 20 + 10 m, the same reason that lets planks be 30 m off; (2) if none, let the game look further than 20 m for this one shark's water, as it does for the kings (60 m), which needs a look at when it wakes and how far it follows. No sixth guess without that count.
- **Counted on the built Isles (28 December, read only): 25 spots with water to swim in keep every distance asked for** (45 m from roads, 48 m from what stands, 30 m from planks, 3 m from the shore). The nearest: 9324 E, 2172 S, 22 m from today's place; with depth to spare 9321 E, 2175 S, 26 m from it, 0.60 m of water 15 m off. So no distance needs loosening. The builder's `used` also marks ground that is only cleared, dug or kept free, and the search took each such mark for a house. Proof in the code (found by cleanup-1-4): `Keep` marks the middle of every kept place as built, this ground's own too, and the search then refuses all within 48 m of it; the best spots lie 22 and 26 m away. Whether other marks refuse some of the 25 as well is not known. **`prep/faults/shark-by-what-stands.patch`, after the other five:** it measures from footprints, walls, fences, fields with their rails and the city, and planks by themselves. If it still finds nothing, the report names the spot that failed by the least, with its four distances. Compiled on steam-lore's present file; reviewed by cleanup-1-4 and mended (crop fields and rails were missing); no trial yet. Expect "moved 22 to 45 m" without "further away" or "NEARER THE PLANKS".
- It also takes a second choice, as the game does: where no spot has water to swim in, the nearest whose water covers the belly. The report then says "LIES ON THE BED". Every spot it can swim by is tried first, on the steeper way too (found in the review by cleanup-1-4, mended the same evening). If the build takes another spot than the one below, see how far its water is from the bell walk: the shark roams some 6 m and notices at 10. And it always says how many spots there were and what the others fell at.
- Expected: the same spot as before, about 22 m off, near 9318 E, 2169 S. Of the spots with water in reach on the built ground, 34 fall at none of shore, road and planks, and 68 more were ruled out by planks 30 to 48 m off.

## A house stands in the stele's foot at the Long Stair (27 December, prep-6-8; a plan line, not tried)

**Cloudpiercer.** They really touch. Measured in the built land of 24 December (tile T-34_-12), the same one F1 to F3 have; seen in `f1/sites/site-stairFoot.png`.
- The rich house (`resRichC`, 16 by 8 m, its middle at 8459 E, 3031 N) reaches into the south-west corner of the pavilion's stone foot: its own foot by about 1.2 m, its wall by about 0.9 m. The house's end stands across the west half of the stele's front, where the pilgrims' step and the incense bowl are. That is why the builder sends the reader to the pavilion's side, "90 degrees round: there is no room nearer".
- Cause, read from the code: the stele is an `exact` place. `LandPlaces.Exactly` puts it down without asking what stands there, and only the market stalls of Red Dust's wheel city keep clear of such places. The town's houses are laid before and know nothing of it.
- **The smallest mend, one line of `cloudpiercer.json`:** `stairFoot` from `"near": [8466, 3040]` to `[8470, 3045]`. No house moves. The front then has about 4 to 5 m of free ground to the house's corner. In the tile only a lantern and the monks' jar stand within 12 m of the new spot, and the jar stays about 4 m from the pavilion's edge or finds its place anew. Plants near it may fall differently. Not tried: the height of the ground there, and whether the way from the road still comes to its front.
- After the build, in the report: "The Foot of the Long Stair is come to from ..." without "90 degrees round". Then the `sites` picture of `stairFoot` from the front, with the stair behind it. Play the story `cupAtStair` once: it reads this stele, and the jar is searched beside it.
- The new spot, tried with the script below against the built land: nothing touched.

## Every exact place measured (27 December, prep-6-8; on the built lands, nothing built)

`node unity/tools/exact-overlaps.mjs` reads the built tiles, no Unity needed, a second or two for all lands. 79 exact places in ten lands (Azure, Blackwind, Frostpeak, Kunlun, Soul Valley and Willowmere have none), against houses, walls, fences, shelters, trunks, wells, finds, each other and the roads' middle lines. **Only one is a fault: the stele above.** The rest that touch are meant to:
- the court of the Hundred Pills (Ember): its last slab lies under the hall's own steps, 1.2 m;
- the Great Jaw (Coast): the jar stands half in the bone, as its model says ("half under a tooth"); it is in plain sight and can be opened;
- the Lighthouse Stele (Isles): the jar's offering slab lies against the lowest step;
- two walls of the Wilds' stockade meet by 0.1 m; the road runs through the Seaward Gate (Fens).

The four venom pools have no solid boxes; only the ground round them was measured, and nothing larger stands on it. The script does not see plants, water, ramps, a few boulders, a road's edges, or the ground's height.

**Two small ones among the places that are not exact** (`--all`; the finds left out):
- Frostpeak: a haystack at 4130 E, 2955 N stands 1.9 m in the stone foot of the bell temple. Look again after the rebuild with `frostpeak-plan.patch`, which touches the temple.
- Mirage Sands, two of the Nine Wells: a fence cuts the well's stone by 0.4 m at `well2` (6607 E, 3754 S) and by 1.3 m at `well6` (6305 E, 3622 S). Mend, tried with the script: `well2` to 6607.5 E, 3754.8 S and `well6` to 6304 E, 3621 S touch nothing. With the next Mirage build; the fences may then fall differently, so run the script again after it. The story touches the wells by name.

**For prep-code, one line:** `LandPlaces.Exactly` should write into the report when the place it puts down stands in a house, wall or place already there ("stairFoot stands 1.2 m in resRichC"); it should move nothing by itself.

Before a plan is changed: `node unity/tools/exact-overlaps.mjs <land> --move <place>=<E>,<N>` tries another spot.

## Ground and banks that paint cannot mend (27 December, lands-6-8; from group 1 of NOBODY-HAS; written, nothing built or tried)

- **Every land, after its build:** `node unity/tools/road-lines.mjs` (comes with `road-ruts.patch`), or the wheel ruts lie beside a road that moved.
- **L1332, L4448 banks in saw teeth** (rice banks first, Willowmere's lake step): smooth the bank's edge in `FoothillsGround.cs`. The falls' banks have such a mend already ("bank cells mended" in the reports); the same for still water.
- **L1377 Leviathan Coast:** the foam ends in a straight line. Look for the cut in the shore's depths, `Depths` in `FoothillsGround.cs`. `thin-foam` makes it paler, it does not mend it.
- **L1384 falls over 8 m:** a slow cloud at the foot, `Spray` in `FoothillsGround.cs`.
- **L1858 Ember, the Glass Field:** a crust of black glass at the spikes' feet; now they stand in plain sand.
- **L1965 Frostpeak:** the ice's edge against the snow is a saw from the air.
- **L2128 Mirage Sands:** a line of way stones along the caravan's road, in the plan. The ruts are in `road-ruts`.
- **L2065 Kunlun:** standing in the First Step and looking up should start L2067.
- **L2706 Cloudpiercer:** a green sliver of ground beside a pillar's foot in the north; a tree hides the terrace's foot.
- **L1340:** seven mine mouths alike, `country.py`: a kit build, then the lands. No new mines.
- **L3908:** a better Cloud Pine and desert trees for Mirage: kit build, then the lands. The bare shores' ground is described above.

## One of Willowmere's mill wheels stands in sand (28 December, prep-6-8)

`prep/faults/mill-race.patch`, for steam-lore (`LandPlaces.cs`, `FoothillsGround.cs`). It compiles with the whole land builder, and cleanup-1-4 has read it: good. No land is built with it yet. It does not fit main as it is.

- **Seen:** F3's `willow-wheel-mill-a-1` and `-2`. Mill at -2005 E, -1000 N, the same in main's land and in the expansion's of tonight. The ground under the wheel lies 1.3 m over the wheel's lowest point.
- **Cause:** the river's sheet of water goes on 3 m under the beach. `Waterside()` asks only whether there is a sheet, so it took a dry spot for the river's edge.
- **Mend:** a race of about 31 m2 is dug under the wheel, down to 1.25 m under the water. It lies inside the mill's own footprint, where the sheet of water lies already, but for one grid point on its slope that stays above the water. It comes last of all and without dice: no house, door, way or kept place moves.
- **The other mill** (-2041 E, -1083 N) has open water under its middle; the patch leaves it alone. At its inner edge the bank, as the builder keeps it, reaches up to 0.9 m into the rim; the pictures show the quay there and nothing wrong. The silent one has its own mend already.
- **Tried on the built heights:** the wheel dips 1.0 m into the water, with 0.1 m between it and the ground.
- **After the build:** the report must say `mill wheel at -2005 E, -1000 N: dips 1.0 m into the water, 31 m2 dug under it, clears the ground by 0.10 m` (or near it; under 0 is wrong), and for the one at -2041 E `left as it is`. The comparison with today's houses, doors, ways and kept places must be as before, and so must the number of people and where they stand: they are placed by dice after the digging. A change there is very unlikely but not ruled out. "Shores that drop sheer" may name one more stretch, about 10 steps, most of them under the mill's floor. Then the pictures willow-wheel-mill-a-1 and -2 again.

**Azure's rice terraces: no fault, leave them.** The first look at F3 said they slope and hold little water; that was wrong. The built heights show level steps of 1.25 m, each with a raised lip, and 925 m2 of paddy. From below one sees only the banks, which are bare earth on purpose (`"riceBanks": "mud"`); the water lies behind the lip.
