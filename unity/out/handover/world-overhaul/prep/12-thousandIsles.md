# 12 The Thousand Isles: prepared on paper, 2026-12-21

Plan to use: `prep/plans/thousandIsles.json`. Views: `prep/views/thousandIsles.txt`, 26.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

Do first: apply `shared-homes.patch`, then `python art/blender/landhomes/install.py thousandIsles` (the set `homesIsles` is whole, 41 models). The plan names that set; without it the build stops.

## Faults
Pictures: `batch-thousandIsles-…-frostpeak-views-thousandIsles/`, 2026-12-18 08:12, and `overhaul/verify1/thousandIsles-hpTurtleIsle.png`. The land was rebuilt later (report 12-18 23:33), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| town, street, arrive | Pearlhaven is a hundred mainland houses in rows on bright lawn | `homesIsles` for the whole town, shell-sand ground |
| goldsteps, netmend, lotusRing | brown Azure farmhouses, neon grass | `homesIsles`, sand patches |
| ring, harbour, pearlPalace, lighthouseStele | pink cherries on tropical islands | no blossom; more sea palms |
| lotusRing, hpTurtleIsle, netmend | clumps of bamboo | planted bamboo becomes fan palm |
| pirateHulk | a boat-shaped box alone on sand | camp, flag, weapon rack, stores. The model is unchanged |
| pagodaEast, pavilions, stele | nothing round them | lamps, seats, palms |
| lighthouses | European red and white stripes | **repainted 2026-12-21**: bare coral-stone foot, limewash, thin sea-green bands, green cap; comes with `--set isles` |
| coral, harbour, lotusPavilion | thick white foam lines | **not cured**: water shader, all lands |

Good, leave alone: the harbour shape, palace and stair, limestone stacks, divers' houses, boats.

## What the plan changes
- **Ground:** duller grass; patches for all four towns; the ring island sandier.
- **Houses:** `homesIsles` in every town and the farms. Pearlhaven has **no** `keep: "market"`: with it, its merchant houses would all stay as they are. If shops look too few, add it back.
- **No road leaves this land, so no border arches and no `border` entry.** Instead, a pale stone arch where the west and east roads leave Pearlhaven and one off the ring boat. Halts at Netmend, on the north shore, and at the ring boat, added last in `places`.
- **Divers' walk**, stuck at 8705 E, -2512 N: one walk with a rounded corner becomes two straight ones that meet at the corner. I read the cause as the corner; **unproven**.
- **Pagoda path:** `grade` 0.24 (was 28%).
- **One new seat**, "the seat across from the island" near 9672 E, -3212 N. It is last in `seats`, but kept places found after the seats share its dice, so herbs, ore and trees may move. Compare the dry runs.

## House set: made, 2026-12-21
Whole: 41 models in `art/blender/out/homes-thousandIsles/`, looked at from front and back (`sheet-front.jpg`, `sheet-back.jpg`). **Not installed, not seen in Unity.** White and shell-pink walls, pale thatch, turquoise glaze and doors. Roof edges are sun-bleached timber.

## Job 11: the island that rises and falls
**Read in the code**
- The island (`turtleIsle`, 42 x 48 m, at 9774 E, -3294 N) is a `posts` model, placed with the static buildings, so it cannot move.
- Half the job exists: `BreathingIsle` in `Wonders.cs` (line 303) has one breath every 14 s, rings on the sea and a breathing sound. It has a `Phase` made for a `Breathing.cs` that does not exist.
- The mill wheel shows how to do it: `WheelTile` in `LandPlaces.cs` (line 185) puts a kit piece down as its own moving object.

**What it takes**
1. A small `Breathing.cs`: height = start + 0.4 m up and down, timed by `BreathingIsle.Phase`. That class is private inside `Wonders`, so the timing must be made reachable.
2. In the builder: leave this one model out of the static pieces and place it the way the mill wheel is.
3. One Thousand Isles rebuild, then pack. It can share the rebuild for this sheet.

**Must be checked**
- A player standing on it rides up and down and is not dropped or pushed through.
- The far view does not also hold a still copy, which would show as two islands.
- The spot where the player finds it still counts. It is reached from the shore, 62 m off.
- It costs no frame time from the harbour.

**Size:** I would **not** make it bigger. In the 12-18 picture from Lotus Ring it reads clearly as a turtle. The complaint of a "tiny green dot" is from further off.
**My recommendation: do it, in this land's rebuild.** It is small, and it is the whole point of the place.

## Other recorded faults
- No rain shelters: harmless. A roof is 30 m away on average, 155 m at most.
- Ferry landings: never tried in the game. Needs a play check, no plan change.
- A melon cart may block a Spirit Jade spot (9628 E, -3159 N): look after the build.
- No jade cutting. **My recommendation: drop the name.**

## Side stories
- `islandBreathes`: words ready, but **one beat is in the wrong place.** It uses "the seat by the coral", which stands at 9377 E, -2331 N, about 1,040 m from the island. Use the new "the seat across from the island" instead. Also its line says "a long breath"; the sea's rings already keep 14 s.
- `unpaintedBoards`: **ready.** The quay now has 38 deck boards in old paint with four left bare (`build.py -- --set isles`), and the story is typed in `stories-13-16.patch`.
- `touchNose`: **ready to try.** The owner said yes; the wreck (`pearlWreck`) has a dragon figurehead with a bright nose just under the water, and a divers' stage beside it (`build.py -- --set isles`). Typed in `stories-models.patch`. The stage stands in 5 m of water, 21 m from shore: one flies there, unless a boardwalk is laid. Its middle is at about (9521, -3011); see `stories-models.md`.

## Shared code, not in the plan
The `woods.grove` key from sheet 9. Here it should be `seaPalm`; until then, groves are willow.
