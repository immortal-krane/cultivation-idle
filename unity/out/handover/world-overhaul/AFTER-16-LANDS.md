# After the 16 lands: what the pictures of the packaged game show

One part per group of lands, each written by the session whose lands they are. Say who looked, and keep "seen" apart from "worked out from the code".

## Lands 9 to 12: Leviathan Coast, Soul Valley, Venom Jungle, Thousand Isles

`lands-9-12`, 2026-12-23. All pictures of these four lands from run `n16a` were looked at by this session: every one on the contact sheets (`unity/out/overhaul/n16a/sheets/`), and about eight at full size. Nothing below has been tried in the game; Unity, Blender and the game were in use.

| Land | Does it read as itself? | What a player would notice first as wrong |
| --- | --- | --- |
| **Leviathan Coast** | Yes: dark timber fishing villages, the great bones, the harbour, the drowned gate | Nothing broken. Small: the tent at the shipwright's slip looks like a blank sheet; "a hunter who made it back" lies on plain grass |
| **Soul Valley** | Yes: grey-violet grass, dead trees, plum blossom, stone needles, soul gates | Nothing broken |
| **Venom Jungle** | Yes: deep wood, giant trees, the coiled idol, thatched houses | The giants' roots end in flat grey plates over the ground. Then the dark camp. Small: by the sea on the battlefield road the road's edge ends in sharp slabs (`b-battle-back`) |
| **Thousand Isles** | Yes, the strongest of the four: Pearlhaven, the bell, the arches, the turtle island | Nothing broken in the pictures. Two places are wrong by the numbers: Netmend's halt and the lost diver (below). Small: the boards by the ring boat end in jagged sand (`arch-ring`) |

Checks of the same run, read, not run by this session: stories 0 wrong of 20 (Coast), 0 of 15 (Soul), 1 of 16 (Venom), 1 of 14 (Isles); borders 0 steps over 2 cm; no exceptions.

### The open points

**1. Netmend's resting place: cramped, yes. Drafted.** The picture `halt-net` does not show it at all: the camera stood 16 m away and looked the other way. By the build's own numbers the shrine is at 8807 E, -2026 N, and a house's middle is only 7.4 m off, so its tent, bench and vat have no room. 9 m to the west (8798 E, -2026 N) the nearest building's middle is 12 m off and the ground rises 1.3 m over 7 m. `isles-halt-and-diver.patch`. **Isles rebuilt.**

**2. The giants' roots. Cause found, drafted.** The game stands every tree on the lowest point of its model. The giant is made with a metre of trunk and roots meant to lie under the ground, so that metre shows, and with it the cut undersides of the roots. In the mend the roots come down in a curve, thin out and go under, and carry on deeper for a slope. `giant-roots.patch`. **Blender for one tree, then a pack; no land rebuilt.** It mends the Southern Wilds too, which has the same tree. The Blender part and the Unity part go in together: with the first alone, the next land built would lift the tree again.

**3. The dark camp. Cause found for the fire, drafted.** A camp fire does have a light, but the game hangs each light 25 cm under its paper, and a fire's embers lie on the ground: the light is **under the ground** and shows only on the stones. `fire-light.patch` puts it over the fire and lets it reach half as far again; only a light that lies under something is moved (narrowed after `cleanup-1-4`'s review). **Pack only, and it helps every camp fire in all 16 lands.** The camp also has no lamps: `jungle-lamps.patch` puts lamp posts among the things that stand about in Venom's four villages, about one thing in seven (some 17 in the camp, *est.*). **Venom rebuilt.** Judge the camp again after the first; the second may then be too much.

**4. Pearl Quay's bare boards: the check, by the code; not yet proven in the game.** The question is asked within 8 m of the quay's middle. The check starts on the shore, 3.6 m beside the boards, and walks straight at the middle, so it goes into the harbour. `story-check-quay.patch` sets it down on the boards first. **Pack only.** Without a pack: `unity/out/overhaul/n16/quay-views.txt` stands the player on the quay, where "Look at the bare boards" must be offered. If it is not, the fault is the game's.

**5. Lan Ruoxi's line.** The game is right to refuse: nobody can search a land they have not journeyed to, and the check's save stands in the jungle. The chest itself passes in the Southern Wilds' own run (`tamerSouth/end`). What is missing is only Lan's line to one who has found it, so the check's save for the jungle now has the chest found. `lan-story-save.patch` changes only `story-check.py`. **No pack.** Proof: `python unity/out/handover/stories/story-check.py lan venomJungle -- -only tamerSouthLan` must say PASS `tamerSouthLan/lan`.

**6. New: the lost diver lies on a hill.** The tale says she "went out to the farthest reef alone" and "swam out past the last reef". The build put her 55 m up on a hill (9038 E, -1882 N), because her find is only told "far from a road". The mend sends her to the shore over against Grandfather Reef (9180 E, -2948 N, 1 m up, about 600 m on foot from a road by this session's own reckoning). In `isles-halt-and-diver.patch`. **Isles rebuilt.** Grandfather Reef's terror is some 100 m away: see that it does not come for somebody searching.

**7. Two purple smears by the Green Gate** (found by `lands-13-16`). The game paints rock wherever the ground is steep. These are three bits of steep bank of about 10, 21 and 60 m2, too small to look like rock, so they are dark smears on the sand. By this session's count on the last built ground the valley has some 6,000 spots under 80 m2, against about 600 larger ones; the small ones are 1.7% of its rock. `rock-specks.patch`: a land may say `"specks": 80` in its "look", and steep spots smaller than that keep the ground's own colour. Only Soul Valley says it; every other land stays as it is. **Soul Valley rebuilt.**

**8. The armoury's plain wall** (found by `lands-13-16`). All its walls were smooth boxes of plaster. In `armoury-walls.patch` they are stone in courses with the plaster still on in patches; one length of each side wall is down to its lowest courses, with the fallen stones at its foot, so the ranks of armour show from the side. No new colour; 4,184 triangles near by instead of 2,988. Posts and armour stand as before; from afar the ruin now keeps the same posts and wall lengths as near by. Built by structures in a private copy, not in the kit yet (`prep/structures/emptyArmoury.jpg`). **Blender for one building (structures), then Soul Valley rebuilt**, because the solid parts are set down with the land: with a pack alone an unseen wall would stand over the low lengths. They are low walls, not ways in: at 0.68 m the player does not step over them.

### Camera points
Thirteen corrected in both copies of the view files, from the last build's own numbers; **not yet tried**. Coast: `seat-bones`, `stoneshelf-slot`, `towerBeach`. Soul: `arrive`, `lantern-night`, `gorge-st2`. Venom: `cut-mirage-back`, `jungleBones`, `jungleHollow`. Isles: `halt-net`, `divers-turn`, `isleChest`, `isleBones`. Still poor and left: `pools` and `nest` (partly behind bushes), `coral-seat` (does not show the turtle island).

### The eight drafts
All in `prep/faults/`. Each fits today's files. The four files of game and editor code were compiled together in a private copy outside Unity: 0 errors. Not run, not built, not seen.

| Draft | Needs | Proof |
| --- | --- | --- |
| `lan-story-save` | nothing | the run above |
| `fire-light` | a pack | `camp-night`, and a camp fire in another land, a stone lantern (as before), a teleport array, a shrine and a felled glowing log, all at 21:00: light on the ground, none floating |
| `story-check-quay` | a pack | stories, Isles: `unpaintedBoards/bare` PASS |
| `giant-roots` | Blender (`trees.py -- jungleGiant`), `node unity/tools/sync-models.mjs`, a pack | `cut-pens`: roots go into the ground; a giant on a slope; the crown as before; in Blender's picture, the foot of the trunk |
| `isles-halt-and-diver` | Isles rebuilt | dry run: both in the report (without room they are left out with only a line): the halt near 8798 E, -2026 N, the diver near 9180 E, -2948 N and 80 m or more from Grandfather Reef's terror, which wakes at 70 (else `within` 15); no other kept place moved but by the usual shuffle; then `halt-net`, `isleBones`, finds |
| `jungle-lamps` | Venom rebuilt | `camp-night`; the report's number of lanterns goes up |
| `rock-specks` | Soul Valley rebuilt | the report has a line "steep spots smaller than 80 m2 are not painted as rock" (about 6,000, some 6 ha); `green-gate-back` without the two smears; the needles and gorge walls still rock. Compiled later than the others, also 0 errors |
| `armoury-walls` | Blender (`emptyArmoury`), `node unity/tools/sync-models.mjs`, Soul Valley rebuilt | Blender's picture is made and looks right (`prep/structures/emptyArmoury.jpg`); in the game `armoury`, and two things to judge there: do the walls jump from lilac to plain stone as one walks away (the far model has no plaster; a few flat patches in LOD 2 would hide it), and do the plaster's stepped edges look like blocks from close by (slanting breaks would mend it); over the low length of each side wall one sees and nothing unseen stands there; no flicker where a wall ends; the way in is the front, as before |

## Lands 6 to 8: Mirage Sands

`lands-6-8`, 2026-12-23. All 45 pictures of run `n16a` were looked at by this session: every one on the contact sheets, 13 at full size. Nothing below has been compiled or tried in the game; Unity, Blender and the game were in use.

| Land | Does it read as itself? | What a player would notice first as wrong |
| --- | --- | --- |
| **Mirage Sands** | Yes: mud-brick towns with domes round the lake, open dunes with trees only in clumps, red rock that is rock, bleached ruins, the great sundial, the lying Watcher, the buried court with its lions. All five borders change softly | In Ninewells' bazaar a lantern hangs in front of the player's head (`bazaar-st2`). Then the hard, pale heaps of sand at the buried caravan. Then the caravan yard's loud red walls |

Checks of the same run, read, not run by this session: stories 0 wrong of 17, no exceptions; sites 0 wrong of 66; every way to a lone place and every road walked to its end; nobody walks into anything. The camera is blocked in 0.5% of its looks, but that check does not see lanterns, which have nothing solid.

**Mended since the second look, seen:** the dunes are no longer thin woodland; no brick drums, tiled town houses, blossom, or palms before the court's door; the way to the pagoda is clean; two borders have arches instead of columns. The Half-Buried Gate, the court and the Watcher look right from the front.

### The open points

**1. Lanterns before the player's head. Cause found, drafted.** Strings hang 3 m up and sag, right on the line from the camera to the player. Hung higher they would still cross that line a step later, so the mend leaves a string undrawn while it hangs between the camera and the player. `lantern-strings.patch`, a small new file. **Pack only, all lands.** Look for: strings that flicker, or go too early.

**2. The heaps at the buried caravan. Cause found, drafted.** The heaps under the bell-staves are made in the game's code with flat sides and a paler yellow than the ground. The mend makes them round, in a colour nearer the ground's (measured on the picture), and leaning with the slope, 20 degrees at most. `caravan-mounds.patch`. **Pack only.** The colour is an estimate: judge it at noon and in the evening. The hard piece of sand at the left edge of the same picture is not explained and not mended.

**3. Ferns and flowers on bare sand** (`b-ember`; a few at `b-coast`, `b-field-back`). Cause worked out: the plan keeps them off ground with under a tenth of full grass, and the ash strip by the Ember Wastes has a quarter. The mend raises the limit to 0.27. That also clears ferns and flowers from the ground of Ninewells, Palm Gate, Potters' Shade and Saltferry; the oasis, Green Edge, the coast strip and the jungle's edge keep theirs. `mirage-ferns-and-yard.patch`. **Mirage rebuilt.** Green bushes stay.

**4. The caravan yards' red walls** (`yard`). The model is Red Dust's. The same patch gives Mirage its first line of "colours", as eleven other lands have: this one red becomes a sandy brown, on the two yards only. **Mirage rebuilt**, and the lands joined after it so the evening windows know the new sheets; Mirage gets its own copies of the shared pictures, which costs some memory and download size. The rooms inside are shared by all lands and keep Red Dust's colours. The raw red bank at the yard's corner is the land's own rock colour on a steep slope, and stays.

**5. Saltferry's street in a trough** (`salt-st1`; lands-13-16's second look found it too). Measured on the built ground: along some 50 m of the back street the houses on its west side stand 1.2 to 1.5 m higher than the street. **Cause:** the town is levelled to 14 m, and then the dunes, 2.4 m high and 34 m from crest to crest, are laid over it as well. The houses got a crest (8002 E), the street a trough (8013 E). The dunes worked out again on paper give the same crests and troughs as the built ground.
**The mend levels street and plots together:** a site may say `"swept": 1` and is then kept clear of dunes, and Saltferry does. A terrace wall is not needed. On paper the ground then differs by about 0.4 m at most between street and house fronts, as in the land's other towns. With the dunes gone the code would have put the street on the other side, on top of the coast road, so the plan now names its side (`"back"`). The street also takes its direction from the coast road's last steps, which would have slanted without the dunes, so that road gets one more point and comes in from due north (found in review). `saltferry-level.patch`. **Mirage rebuilt.** The town is laid out afresh, so houses, people and stalls there will stand elsewhere, and so will Green Edge's and the ten farmsteads; the street should run near 8005 E instead of 8013 E.
**The other towns, measured the same way:** Ninewells, Palm Gate, Potters' Shade, Glasswind and Green Edge have no such step in their own streets (0.5 m at most; only the outer ends of three of Ninewells' lanes, where the levelled ground stops, have 0.9 to 1.7 m). No other town of this land lies among the dunes. The country roads beside the towns have ordinary banks.
**Another land:** Caravan Rest in Red Dust also lies in a dune field (6 m high). The built ground there has a step of about 2 m beside its back street near 3268 E, -1779 N. The same word in its plan would clear it when Red Dust is built (B1), but its street's side must be checked first. Not drafted.

### Seen, not drafted
- The grey paving at the arrival ends in a straight edge on the sand (`arrive`).
- Potters' Shade shows clay jars but no kiln (`pot-st1`). The kit has only a chimney, so a kiln would be a new model.
- A bright green box-shaped patch in the water under the pagoda's walk (`pagoda`). Cause unknown.
- A thin dark ink line runs over bare sand where one dune ends before the next (`halfGate`, right; `yard`, left). This session first passed over it; a blind second look at other pictures found the like. Here it may be only the drawn outline of a dune's crest: *not worked out*.
- Small: grey-blue waystones, dark blue tiles on the wells, round green trees among the palms of Palm Gate, Potters' Shade and Saltferry.
- Not in these pictures, so still open from before: the stepped shore at `sandChest`; anything at night.

### The drafts

| Patch, in `prep/faults/` | Needs | Proof |
| --- | --- | --- |
| `lantern-strings` | pack | `bazaar-st2` and `bazaar-st1` again; then walk the bazaar and turn the camera |
| `caravan-mounds` | pack | `caravan` again, and at 18; story beat `facesOasis/caravan` still passes |
| `mirage-ferns-and-yard` | Mirage rebuilt (B3) | `b-ember`, `yard`, `well1`; the report's count of plants kept off bare ground rises above 62815 |
| `saltferry-level` | Mirage rebuilt (B3) | dry run: the report says "a back street on the side its plan names" and 18 of 18 houses; then `village` on Mirage: Saltferry 0 with a blocked front, 0 with no way home, 0 off the ground. **All towns share one row of dice**, so Green Edge and the ten farmsteads are laid out afresh too: Green Edge 18 of 18, and "The lone places" and "The kept places" compared with today's `mirageSands-report.txt`, above all the plot at Green Edge. Move `green-st1` and `green-st2` too if their street has moved. `salt-st1`, `salt-st2`, `saltferry-air`: move the first two onto the new street first, from `mirageSands-roads.txt` |

Each goes on and comes off a copy of today's files cleanly and fits the working tree; `saltferry-level` and `mirage-ferns-and-yard` share the land's plan and go on in either order; `caravan-mounds` goes on after `fen-lights` and `sound-2-actions`, which share `Wonders.cs`.
