# Review: animals, shelters, far water, land mends

24 December, by lands-9-12. Commits read: `819ba8a9`, `e2cd79dd`, `8e564762`, `22e822bf`, `5ef245c7`, `8cca8b08`, `969a2904`, `bbad323f`, `9ff26280`, `4110d577`.
**Only read.** No Unity, no game, no picture. Everything below comes from the code, the plans and the build reports.

**Result: one real fault, small. Nothing here needs to hold back the push.** No lost animal, no kill by a stalk, no double kill, nobody stuck in a shelter, no story person called away, no save trouble found.

## 1. A ground can lose its drinking places when it wakes before its land is in

- **Where:** `Herd.Life.cs`, `LookForWater` (the `looked++` in its first line), called from `Herd.cs:344`.
- **Steps:** save within 170 m of a hunting ground that has water, then load that save. Or arrive by an array that near to one.
- **What goes wrong:** the ground looks once in each of 16 directions, five a second, so it is done in 3.2 s. `Hunts.Choose` does not wait for the arrival to end (it never asks `rig.Holding`). Where the ground is not loaded yet the ray meets nothing, and that direction is spent all the same. The animals then have fewer places to drink, or none, until the player goes 215 m off and comes back. They still come, roam, fight and pay as they should: `Come` tries again until the land is there, `LookForWater` does not.
- **The check can miss it too:** `HerdLifeTour.By` jumps to each ground and waits for `Looked`, which is true even when every look met nothing. If that happens at all of a land's grounds, the drinking part is left out with a LOOK line, not a FAIL.
- **How sure:** sure that the code allows it. Not known how often: it depends on how fast the tiles load. Likeliest when the ground is 120 to 170 m off, as the arrival waits only for the land within 120 m.
- **Mend (not tried):** first line of `LookForWater`: `var world = TileStreamer.World; if (world != null && !world.ReadyRound(ground.at, rules.radius)) return;` before `looked++`.

## Small things, only looks: no need to mend

- **Late sleepers.** An animal asleep at 5:00 sleeps out its spell, up to 130 s, so to about 7:10 by the game's clock (`Herd.Life.cs`, `Doing.Sleeps`). It still wakes for the player as ever.
- **Three at a shelter.** The first and the third walk the same line of the road (`Crowd.Road.cs`, `Ready`: `lane = j == 1 ? 1 : 0`). After a storm they set out about 2.4 s apart, so they walk one behind the other from then on.
- **Water below sea level, far off.** `FarLand.shader:107` paints all far ground under 0 m as water, dry or not. That rule is older than these commits. I did not look for dry ground that low.

## Tried to break, and could not

**Animals**
- Seeing the player comes before drinking, creeping or sleeping, so none of them hides or delays a fight.
- A stalk has no blow in it. The hunter stops 2.4 m short, and the other one runs. A kill is counted in one place, as before.
- The four stay four: nothing new adds or removes an animal, and the count does not ask what they are at.
- Water and walls: every new walk goes through the same step as before, which refuses deep water, walls and steep ground. A walk to water is given up after a while.
- Midnight: night is "from 21 or before 5", which holds across it.

**Shelters**
- When a storm ends as the player leaves the land, those under the roof go on being reckoned unseen, and leave 2 to 14 s after it has passed. If the land is let go, its crowd is made afresh.
- Nightfall in a storm: nobody goes home from under the roof. They go back to the road first, then home once out of sight.
- Story and quest people: only the added walkers have a shelter. They stand last in the list, so nobody's number changes. `Folk.cs` offers named people, finds and landmarks before anybody of the crowd.
- A road that no longer fits leaves its shelter empty; it does not send people through things. `shelter-roads.mjs --check` says PASS on today's builds.

**Far water**
- The open sea's evening colours go on its own copy of the material, and other lands' colours coming and going do not touch it.
- The mist's new end at the water's face changes nothing nearer than 35 m, so not a cave or a cellar.

**Land mends**
- Kept places: the author's dry runs say none moved (75, 69, 64). I did not run them again, nor compare them with the built lands. The new bare soil on rice banks is read only by the ground's paint and the grass; for wild plants those spots were shut already.
- Both shrine walks now end 4.6 m from the middle of the blood tower at 2404 W, 3466 S, one on each side.
- The builds did take the plans: 34 of 167 houses in Azure, 31 of 109 on the Coast, and the quay at the east gate.

**Saves:** none of the ten commits keeps anything new. In the rebuilt lands an old save's spot is set down on the ground as it is now, looked for up to 40 m round.

**Work a frame:** the walkers' reckoning skips everybody without a shelter. Trying a road is spread over many looks, one shelter at a time. Nothing new is made each frame over a whole crowd. Not measured.

## Not proven by this review
How sleeping, creeping and sitting look; the far water's colours; the banks at the houses; the frame time. These need the game.
