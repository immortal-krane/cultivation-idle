# Review of the drafts for life in the world

## 1. People who run from rain and danger (`65df9c49`, `living-world/1-people-mind.patch`), 2026-12-22

By `cleanup-1-4`, by reading only: the patch, the code it touches or is read by, and the people of the built lands (`Built/*/Heart.unity`). `git apply --check` passes on `b3b5e097`. **Nothing was compiled or run.**

**Verdict: sound, and the plan stands. Mend 1 to 3 before it is applied; 4 to 6 are small.** I found nothing that should fail to compile.

### Mend first
1. **People come out of doors again into a fight that is still on.** `Scare` goes through `live` and takes only `Work` and `Back`, so nobody at home has their fright renewed. It ends 45 to 90 s after it was last renewed, while they were still out; `Due` is then true and they set out. `Scare` passes over `Out` as well, so they stroll through the fight to their place and only then take fright again. A terror can take minutes. Mend: while there is danger (`alarm`), nobody within its reach is `Due`: measure from their place and from their door, for `Stage.Home` as well. Those already `Out` could stop, or turn back.
2. **Some run right past the danger.** The rule "nobody runs towards it" is only in `Walk` for `working`. Whoever is on the way home (`Back`) is not held, nor is anybody who stood still and sets off. Measured on the built lands: for somebody standing 5 m from you, about 1 direction in 10 puts you within 1.5 m of their way home. So most cuts among a group may send somebody through your sword's reach. Mend it, for example by letting those whose way passes you stand and watch; or take the sentence out of the plan.
3. **`LifeTour` can fail by chance on jumps that are not the patch's.** A stride instead of a jump is given only to those in a hurry. Somebody who walks calmly keeps their step aside (`l.side`, up to 0.95 m) round a corner, and it swings over in one frame. That is today's fault, but the check allows only 0.35 m and a little, and you stand in the middle of them. The same happens where a runner drops to a walk 5 m from the door while still catching up. Mend: use the `MoveTowards` line for everybody. It mends the old fault too.

### Small
4. **Walkers whose round leads towards you stand still for as long as the danger lasts.** With a long fight, or a sword swung again and again, that is not a moment but minutes, facing you. After a few seconds let them go on, or go back along their round.
5. **Two keepers flee.** The hosts at the doors of a teahouse or an inn are `Act.Wait`, not `Keep` (`FoothillsPeople.cs:244`): one in Azure, one in Ember. The plan says that keepers stay. Add `host` and `teaMaster` to those who stay.
6. **A turning can be missed.** Between being startled and `heedFrom` (up to 0.8 s) `Turn` is held back but the walker walks on, up to 1 m; the turning for home is now only 0.4 m long. Whoever passes it then does a whole round more. Hold `Turn` back only while `Heeding`.

### The check: what it would not notice
- That people come out during a fight (1) or run past you (2). It makes one cut and never has a beast. Two more cuts at 40 and 80 s, and a look at who is `Out` meanwhile, would show 1.
- "Went" counts whoever has set off. That they reach their door is only seen later, by "out again".
- The rain part may count somebody still running from the cut: it goes on when 8 of 10 are out again. Wait until nobody is `Frightened`.
- **60% home or on the way after 25 s is safe enough:** I worked it out for the busiest spot of all 15 lands from the phases in the files, and it comes to 76 to 100%. The lowest is Mirage Sands. In 10 of the 15 spots no keeper or guard stands still within 9 m, so that line will say LOOK; Azure has 8.

### Looked at and sound
- **Rounds:** walkers get round to the turning before the fright is over in 95 to 99 of 100 cases.
- **Clips:** every figure has `Run`, `Walk` and `Stand`, the children too.
- **Ways home** begin where the person stands, in every land. A few are very long, up to 889 m (1 to 5% of a land's people have more than 150 m): those are away for five to ten minutes and more, as they are in rain today.
- **"About a minute" is nearer two:** by the numbers the middle person is back at their place after about 100 s.
- **Household:** `Called` and `kept` follow `Due`, so whoever is kept in by a fright sits down inside and goes out after it. **Doorway.AnyoneAt** is unchanged, in `insides-great.patch` as well.
- **Folk and Stories:** `Beside` and `Free` still find those who stay. After a cut in a street there may be only keepers to talk to for a minute or two. `StoryTour` calls `SettleAll`, which clears a fright.
- **The weather check** counts who is abroad after 90 s; running only makes that surer.
- **Chopping and mining** use the clip `Heavy`, but with the sword put away: they frighten nobody.

### Other drafts
No other draft touches `Crowd.cs` or `SaveCheck.cs`, so this one may go in at any point. `insides-great.patch` changes `Doorway.cs` and `Household.cs`, which only read the crowd: run the folk check once with both in.

### The plan
- Nothing in it goes against `OWNER-DECISIONS.md`. Question 1 (small birds made by code) must be asked: by point 6 there, creatures are the owner's to make or to order.
- **Not judged from paper:** whether feet slide, how it looks when a whole street runs, and the frame time.

## 2. Patch 1 read again, mended (`c2cfc31f`), 2026-12-22

**Cleared, by reading.** All six points are mended. Never compiled or run.

- **`Back(Live)`:** the sums are right. Leg `L` on the way out is leg `n - 2 - L` on the way home, and what is left of it is the new `along`: they turn on the very spot. The side they had stepped to is turned over too.
- **`Held`:** right up to the end of the way home; past the last point it looks at nothing. Somebody already beside you who is going away is let go. Nobody can flicker between held and running while you stand still.
- **The alarm between two cuts:** a cut is seen four times a second and lasts 3 s; the check waits 0.4 s after each. It lapses only if one motion stays `Busy` for some 2.5 s without being a cut. If the check ever says that somebody went out, look there first.
- **Turning for home at the start of a round** (`along < 0.4`): a runner covers 0.34 m at most in a frame, so it cannot be stepped over.

**Still only the game can say:** feet, how a running street looks, the frame time.

## Fireflies and butterflies (`2-fireflies-butterflies.patch`, `8c0e7df6`)
Read by `cleanup-1-4`, 2026-12-23. By reading only: not compiled, not run. **Not cleared yet: mend 1 to 3 first.** No fault found that would stop it compiling; every name it uses exists in the game with the right shape. It applies to today's files.

**To mend**
1. **They sink into slopes.** `Meadow` lets a place lie on ground up to 32 degrees steep, and the shader then moves them level: up to 1.7 m each way (2.4 m on the diagonal) for butterflies, 1.4 m for fireflies. The lowest butterfly flies 0.4 m up, the lowest firefly 0.25 m. So they can go under the grass from about 13 and 10 degrees. Mend: give the shader the ground's lean at each place and let the height follow it, or take only nearly level ground.
2. **The place is clear, the way round it is not.** One ray looks at one point. A place 0.3 m from a wall, trunk, road or bank passes, and the butterfly then flies through the wall and out over the road. Mend: ask the same of four points 1.7 m round it. Trees need it most: `Wilds.cs` gives only the nearest 48 trunks something solid, so in a dense wood a place further off can lie in a trunk.
3. **The check passes while nothing is drawn.** `Butterflies` and `Fireflies` count places taken, on the processor. With a broken shader every line still says PASS. Mend: FAIL if the material's shader is not `isSupported`, and take one more picture from the same spot with `none` on, to compare.
4. **"Over dry open grass" asks the same function that chose the places,** so a wrong rule passes. Mend: test points round each place, and compare with something else, such as `Land`'s roads or the names of what is near.
5. **"None on Frostpeak" proves little:** it is snow there, so `Meadow` refuses with or without the list of barren lands. Use a green barren place, or ask `Lives` for all six by name as well.

**Small**
- `Grounds` starts its ray 16 m over the place, `Seek` 16 m over the player. Under a branch, bridge or roof edge the two can disagree: a FAIL by chance. So can a beast standing there. Allow one or two, or keep the first ray's height.
- By the website's rule Red Dust has them too, over its red ground, as the paint's first two layers are "grass" in every land whatever their colour. Look at a picture; leave Red Dust out if it looks wrong.
- The Fens have fireflies over the grass and `fen-lights` over the water on the same night. Look at both together: the lights that answer must stay the special ones.

**Asked, and in order**
- **Roads, roofs, snow, water, rice fields:** the point itself is right. Roads and paved lanes are painted as earth (0.8 and more), and rice fields as soil (0.8), so both are refused. In a town the trodden ground is a mix, so about half of it may pass.
- **Cost:** no worry. One small array and one ray, 20 times a second at most, also in a paved town. Four more rays change nothing. If wanted: wait half a second after 40 misses.
- **By chance:** seven butterflies within 15 s at one of six seats is a low bar, about 300 tries for 7 places. On Lighter it needs all seven, still likely.
- **Without asking the owner:** right to draft it. Fireflies are lights. Butterflies are the website's own, drawn by code in the owner's game already. But the question about small birds is open and close to this, so **tell the owner before it goes in**, with a picture, and do not take it as a yes for birds.

## Small birds (`3-small-birds.patch`, `73e8390e`)
Read by `cleanup-1-4`, 2026-12-23. By reading only: not compiled, not run. **Not cleared yet: mend 1 to 4 first.** Nothing found that would stop the C# or the shader compiling. It applies to today's files. The owner's yes is in `OWNER-DECISIONS.md`.

**To mend**
1. **After a fast flight they never come back, until the game is started again.** `Update` returns early when no bird is awake, before `pace` is worked out. Fly at 30 m/s until the last bird is gone, and `pace` stays over 12 for good; `Settle` asks for less than 12. Mend: work out `pace` and `was` before that return. The check never flies, so it would not notice.
2. **In paved streets they stand inside the stones.** The city's paving (`FoothillsKits.cs`, `Ribbon`) is a sheet laid 3.5 to 4.5 cm over the ground, up to 10 cm more beside a bank, and it has nothing solid. The ray goes through it to the ground below. So birds do come down there, but a sparrow's legs are 3 cm long: it is sunk to the belly, or deeper. Market squares, earth roads, village lanes and yards are the ground itself and are right. Mend: keep off paving, or find its height. The builder does the second for people (`OnGround` in `FoothillsPeople.cs`, with a lift). The check calls these birds right, as it asks the same `Ground`.
3. **They fly through walls and eaves.** `Sky` tries one line from the flock's middle. Each bird starts up to 2.4 m beside it and ends up to 5 m beside it. Coming down, the curve also runs up to about 0.9 m **under** that line; going off, it runs over it, which is well. Mend: a line for each bird, in two pieces by way of its own `mid`; who has none stays out of the flock, or goes straight up. That is 16 lines, once a flock. Flutters of 1.6 to 3 m can cross a wall or fence: one line at 0.2 m from place to place is enough. Hops can do with the same.
4. **They come down in rice water and in deep grass.** `Waters` does not know the rice terraces, so birds would stand under the water among the rice. And most open ground is grass, where a sparrow of 15 cm is hardly seen. Mend both at once: ask the ground's paint, as the fireflies do, but the other way round. Prefer earth (the fourth layer), refuse it where rice stands. Paint alone cannot tell rice from a road, as both are earth: look for the paddy's name or its height beside the lane.

**The check**
5. **It passes with nothing drawn,** as the fireflies' does: the counts are the processor's. FAIL if the shader is not `isSupported`; compare a picture with `none` on.
6. **It asks the birds' own `Ground`** whether the ground is right. Test against something else: the paving's sheets by name, and a line from each bird's place to its next.
7. **Add:** fly fast for 200 m, land, and wait for a flock (fault 1).
8. `-only emberWastes` fails by design, as no bird lives there: say so by name.
   Otherwise little fails by chance: 90 s give about 225 tries for one flock.

**Small**
- Coming down, a bird hangs still with shut wings for up to half a second, 38 m off in the sky, until `begins`. Do not draw it before.
- Going off, it vanishes at full size after 3 to 4 s, 38 m from where it rose. A dove may be seen to go out. Let it shrink over the last fifth.
- `Bursts` also goes up when they leave for dusk, rain or a cave. A sound hung on it must ask how far `BurstAt` is.

**Asked, and in order**
- **States:** no bird can hang for ever: every `lasts` ends, and one that goes off is put out. A flock does come back after a burst, but for fault 1.
- **Shader:** the turning, the bend and the wing's hinge are right, and the beak just meets the ground at the deepest dip. The shape's faces and the 2,496 points are right. It has no depth pass, which does no harm with today's settings (`m_DepthPrimingMode: 0`).
- **No shadow:** agreed, they may seem to float. The pictures decide; a soft dark spot under each would do.

## Fireflies and butterflies, mended (`a203a0c9`), 2026-12-23
**Cleared by reading.** All five findings are mended; only what changed was read. Not compiled, not run, not seen. It goes in only after the owner has been told, with a picture.
- The height follows the ground's lean, also when they give way. The corners are asked, and the lines to them. The check now fails without a working shader, looks at the round with its own eyes, and wants none in a barren land that has grass.
- **One small thing, not needed first:** a post or trunk 1.6 m straight along x or z is missed, as only the diagonals are tested, while the check does look there and allows two. With 60 fireflies near a wood it may say FAIL by chance. Four more lines, from corner to corner, close that.

## Small birds, mended (`b5262012`), 2026-12-23
Only what changed was read. Not compiled, not run. **Seven of the eight findings are mended. Not cleared yet: one fault is left, in how paving is known.**

1. **To mend: in the packaged game the paving cannot be read point by point.** Static batching is on (`CURRENT-STATE.md`; the list in `ProjectSettings` is empty, so the default holds), and the paving and the rice water are marked static. So their `MeshFilter`s hold a "Combined Mesh", and `Cover` takes each piece's box. A street that slants through a tile of 256 m then shuts out a whole quarter. It works in the editor and fails in the pack.
   **A way out that needs no mesh and no land rebuilt: box and paint together.** Inside a box of "Paving" or of rice water, refuse only where the earth paint is over about 0.6; elsewhere in the box, allow. Worked out from the builder's numbers, not seen: paved lanes are painted 0.82, streets 0.97 and still about 0.7 at the paving's edge, rice 0.78, a city's trodden ground 0.3 to 0.7. It costs the part of a market square that an avenue's box covers. Country roads are in no box and stay allowed.
2. **"Garden paths" is a third root** with the same kind of sheet, 3 cm up (`FoothillsPlants.cs`). They are short: their boxes alone will do.
3. **The check's `OnSheets` has the same trouble:** a mesh it cannot read counts as its whole box, so with mend 1 it would say FAIL for birds that stand well. Compare the rule with the real meshes once in the editor, where they can be read, and let the pictures judge the pack.
4. **The flight can FAIL by chance.** It sets off level from the ground beside a town, straight ahead, and may stop at a wall. Set the player 40 m up first, as `StoryTour` does.

**Asked**
- **Hitch in the big city:** no. The largest tile's paving is under about 8,000 points by the size of its files. `Scene` as a key is fine. But one tile each 0.4 s means 10 to 20 s before the first bird where 25 to 50 tiles are loaded: go on to the next tile at once when one has nothing to keep.
- **0.4 of earth paint:** enough. A city's trodden ground is 0.3 to 0.7, so about three quarters or more of it passes, and yards and squares too.
- The rest is right: `pace` before the early return, each bird's own bend, straight up when that is shut, not drawn before it sets out, shrinking at the end.

**Fireflies and butterflies, `d9b09ff6`:** cleared by reading as it now stands. `Clear` also tests the four sides, and the corners are paired rightly. Not compiled, not run.

## Small birds, third version (`b9b584d6`), 2026-12-23
**Cleared by reading.** All four points are mended. Read: `Known`, `Earth`, `Covered`, the check's flight and all of `BirdsPaving.cs`. Not compiled, not run, not seen.
- **Coordinates agree.** The builder writes the sheets' points in the world's metres with their roots at zero, and lays "Ground a_b" at a x 256, b x 256 with one paint sample a metre, east first. That is how `BirdsPaving` reads them.
- **The paint agrees.** A street's edge comes to 0.72, level rice to 0.85, and a street's paint pushes rock out. So 0.6, asked of the nine points round a place, holds on paper. No old sheets can mislead it: a land's folder is emptied before it is built.
- **To run once in the editor, before the pack is judged:** `BirdsPaving.Run`; read `unity/out/birds-paving.txt`. If a land says FAIL, look at its worst piece first; do not just lower 0.6.
- **Not needed first:** a tile is only boxes now, so `Known` may do all tiles in one call. In a big city, where nearly every tile has paving, one tile each 0.4 s still means 10 to 20 s before the first bird.

## Wings, `3b-bird-wings` (`29b3ae35`), 2026-12-23
One line, read against `sound-2-actions`. It goes on after that and `3-small-birds` (tried on copies of the working files). Not compiled, not heard. **Safe to go in; one small mend is worth making first.**
- **To mend: the first flock to go up is silent.** `SoundBook` fetches a recording when it is first asked for and plays nothing that time. `SoundBook.Ready("birds.up")` where a flock settles puts that right.
- **Heard to 22 m, not 30.** The list says 22 for `birds.up`, measured from the ear. Harmless; the 30 in the code only saves a call. To hear them farther off, change the list.
- The three recordings are there (`flapL-0` to `-2`). How they sound is for the owner's ear.

**Mended (`399402ad`):** the recording is fetched when a flock settles. Cleared by reading; it still waits for `sound-2-actions`.

## Seen better, `2b-seen-better` (`4ae869cb`), 2026-12-23
**Cleared by reading for A5.** It goes on the live files, and in one go with `sound-2-actions`, `3b-bird-wings`, the ink, the caravan's mounds and the story lines (tried on a throwaway index). Not compiled, not run. I looked at two of the first pack's pictures: at noon no butterfly can be made out, and the doves are pale on the sand, as the author says.

**The three questions**
- **The camera is always given back.** Between switching the follow camera off and on there is no way out of either `Near`: every wait is by the clock, and nothing there stops the clock. Once on, it puts itself behind the player in the next frame. Only the checks do this, never play.
- **On a slope it is safe, not always pretty.** Butterflies keep to ground no steeper than about 32 degrees. Uphill the eye would be in the ground there; the line from the butterfly then meets the ground, and the next of the eight sides is tried. The eye may end up low, with grass before it. If all three near pictures are only grass, take them again before the butterflies are blamed.
- **It may share the pack with the ink.** The ink is judged by two runs of the SAME pack, with and without `-groundink`, and these creatures are in both. Butterflies write no depth, so the ink draws no line round them. But they never stand alike twice: in `grass-*` and `city-market-*`, small things in other places are not the ink. In the flicker test against the pack before, leave meadows and markets out.

**To know**
- **A butterfly is now wider than a sparrow is long:** 18 to 26 cm across against 19 cm. Needed to be seen at all, but it is the owner's eye that decides. Show them `1-noon` first, not only the near ones.
- **They take their places nearer,** so more of them grow out of nothing within 10 m as one walks. Look at that once by hand, walking through a meadow.
- **The pale specks round the player in the pictures are qi,** not butterflies. Do not count them.
- The bird check still measures its time once with and once without. Only the small life is measured with, without and with again.

**Worth doing, not needed:** the birds' near view does not heed awnings (`FollowCamera.Solid` leaves them out), and birds come down in markets. A picture full of cloth means that. `~(1 << 2)` as the mask in `BirdTour.Near` avoids it. **Done in `78e91ca7`:** that one line changed and nothing else; still cleared.

# Smoke that can be seen: `living-world/smoke-seen.patch` (`3e330550`)
By `cleanup-1-4`, 2026-12-23. By reading; not compiled by anybody, not run. **Verdict: cleared. Compile it before the pack.**

- **The chimneys are right, in Frostpeak too.** I held the draft against the Blender code and the exported houses in `kit.json`. All eighteen homes of the two lands (nine each) have a chimney and no `within` box of their own, so adding 0.2 and 0.3 m back gives exactly the model's width and depth. The usual chimney (0.55, 0.35) comes to -0.275 and -0.175 in Unity, and only Frostpeak's `HouseF` has another (-0.5, 0.3), which comes to 0.25 and -0.15. The Coast's `HouseF` has the usual one, as the draft has it.
- **Mirrored houses** are mirrored by their scale, and the place goes through the same transform: right.
- **The array:** 48 in the shader and in `Most`; no other place names the number. The mesh has 4,608 points, far under the limit. On Lighter the cap is 24, and the extra ones die down when the setting is changed.
- **Hard lines at the roof:** little to fear. A puff is nearly clear while it is still in the roof, and by the time it is solid (half a second) it has climbed about 1.3 m. Look all the same where the wind drives it along a ridge.
- **The outlines** are drawn before the smoke, so no ink line shows on top of it.
- **To look at first: noon.** The white is now 1.10 times the light, so in full sun it may glow. If so, lower 1.10 before 0.8.
- **Frame time:** up to 1,152 larger puffs, each with more work. The worst place is not the street but flying low through a town's smoke at 18:00. Take that view with and without `-nosmoke`.

**Advised, not needed for the pack:** `views/smoke.txt` has no view of the Coast and none of a kiln, though both are changed. One of each, and one from low in the air among the roofs at dusk.
