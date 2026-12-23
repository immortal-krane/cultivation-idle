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

### Camera points
Thirteen corrected in both copies of the view files, from the last build's own numbers; **not yet tried**. Coast: `seat-bones`, `stoneshelf-slot`, `towerBeach`. Soul: `arrive`, `lantern-night`, `gorge-st2`. Venom: `cut-mirage-back`, `jungleBones`, `jungleHollow`. Isles: `halt-net`, `divers-turn`, `isleChest`, `isleBones`. Still poor and left: `pools` and `nest` (partly behind bushes), `coral-seat` (does not show the turtle island).

### The six drafts
All in `prep/faults/`. Each fits today's files. The four files of game and editor code were compiled together in a private copy outside Unity: 0 errors. Not run, not built, not seen.

| Draft | Needs | Proof |
| --- | --- | --- |
| `lan-story-save` | nothing | the run above |
| `fire-light` | a pack | `camp-night`, and a camp fire in another land, a stone lantern (as before), a teleport array, a shrine and a felled glowing log, all at 21:00: light on the ground, none floating |
| `story-check-quay` | a pack | stories, Isles: `unpaintedBoards/bare` PASS |
| `giant-roots` | Blender (`trees.py -- jungleGiant`), `node unity/tools/sync-models.mjs`, a pack | `cut-pens`: roots go into the ground; a giant on a slope; the crown as before; in Blender's picture, the foot of the trunk |
| `isles-halt-and-diver` | Isles rebuilt | dry run: both in the report (without room they are left out with only a line): the halt near 8798 E, -2026 N, the diver near 9180 E, -2948 N and 80 m or more from Grandfather Reef's terror, which wakes at 70 (else `within` 15); no other kept place moved but by the usual shuffle; then `halt-net`, `isleBones`, finds |
| `jungle-lamps` | Venom rebuilt | `camp-night`; the report's number of lanterns goes up |
