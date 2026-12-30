# Four faults of the second look: rows 1, 4, 6 and 7 (`8d6d0911`)
By `cleanup-1-4`, 2026-12-23. By reading against today's code. The author compiled all of them outside Unity; I compiled and ran nothing. All eight waiting drafts of `prep/faults` go on together, forwards and backwards, and `smoke-seen` and `steam-hints` go on after them.

| | Draft | Verdict |
| --- | --- | --- |
| 1 | `window-through-leaves` | **Cleared.** `-nowindow` run first |
| 4 | `ink-off-knolls` | **Cleared.** Two pictures to look at |
| 6 | `tiger-keeps-clear` | **Not cleared: it changes a script the open world does not use** |
| 7 | `seen-when-speaking` | **Cleared as code. The owner decides** whether the view may turn by itself |

## 6. The tiger: the wrong script
`Companion.cs` is only in the first street scene, `Scenes/Cloudrest.unity` (made by `SceneBuilder.cs:641`). The open world is made by `LandBuild.cs:213`, which calls `FoothillsBuilder.Cultivator(…, withMount: true)`. That puts a **`Mount`** there, "Mount (qiongqi, a stand-in)", and no `Companion`. No code adds one while the game runs. So the patch would change nothing a player sees, and its check would say "no beast went with them".

What really happens in the world:
- The tiger **does not follow**. `Rig.SetDown` stands it 2.4 m to the right (or left) of where the player is set down, and `Rig` does the same after a flight. `Mount.Leave` stands it 1.8 m to the right, with no look at what is there.
- `Rig.Stand` looks for room with a shape 28 cm in radius, made for a person. The tiger is far longer and broader, so it can stand in a wall, a door frame or somebody. It then stays, and people and the player walk into it: it has no shape of its own when nobody rides it.
- `Companion.Waits`, by which a story asks the beast to lie back, reaches nobody in the open world either.

**For the mend:** find its place in `Rig` (both spots) and in `Mount.Leave`, with the beast's own length and breadth; try more places round the player; move it off when a craft or a talk begins beside it. It must stay within 4 m, or the player cannot mount (`Rig.ToggleMount`). The searching in this draft (`Places`, `Free`) can be used again. The street scene needs no change.

## 1. Leaves cut open
- **The ink and the shade follow the cut.** I looked hardest here, since the plants' own depth passes are not cut. They are not used: the picture's depth is copied after the solid world is drawn, in both settings. The contact shade reads depth alone, and nothing asks for it earlier. **If anything later asks for normals, or for depth before the solid world is done, outlines of leaves that are not there would appear.**
- **The second picture should hold the trees.** `Seen` runs at 2000, after the woods have asked for their trees (1000), in the same frame and for the same camera. Only a run proves it, so the author's test stands: **first the hunts check with `-nowindow`; `fight` must FAIL. If it passes, the check is not to be trusted.**
- The white and black shader is in every build (`GraphicsSettings`). The figure's own materials and layers are put back even if the drawing fails.
- **While it waits, up to 3 s, the player stands still before a beast that strikes.** If a hunts run ends badly right after `fight`, look here first.
- The cut is worked out at the corners of each piece. A long trunk with few corners may stay whole or open unevenly.
- **Time the same wood with and without `-nowindow`**, in both settings.

## 4. Lines on grass crests
- On level ground the new measure is 1, so an ordinary cliff keeps its line. Nothing can be divided by nought: it counts only from 10 degrees down.
- **It can take the line from a real cliff whose top slopes down towards the edge.** By the sum, ground that falls 10 degrees, looked at 17 degrees down, keeps none; looked at 30 degrees down, about two thirds. The author tried cliffs with a level top. Look at `cliffPavilion`, `swords`, and one cliff with a sloping top.

## 7. The view goes round when somebody speaks
- It turns once for each talk, stops at a step or a hand on the mouse, and does nothing with the calm camera or with walls on both sides. It works with `checks-hold-camera`.
- **What the check proves:** named people are looked at from one side by the check itself, so only elders try the game's own turn. That is enough for the code, but `folk-peiRuolan` and the like show the check's view, not the game's.
- The menu calls the setting "Calm camera in flight". If this goes in, the words should no longer say "in flight".
- **If the owner says no:** only the part of `FolkTour.cs` that looks from one side is kept.

`steam-hints` was cleared earlier today (`REVIEW-STEAM-HINTS.md`, `b58a2532`).

# 2. The Mother Tree's lanterns: `mother-lanterns.patch` (`f2989bb2`)
By `cleanup-1-4`, 2026-12-23. By reading against the real kit code (`kit.py`, `parts.py`, `landmarks.py`), and the author's paper picture looked at. I ran nothing; the author's own check passes. **Verdict: cleared for B3a, before structures builds `motherTree`, `perchA` and `perchB`, closed and open.**

- **`_under` works on the real model as it does on paper.** Each part is put into the mesh at its place at once, so the heights it reads are the finished ones. A face is cut in triangles from its first corner, whatever its shape.
- **The eave cannot be missed by the other split of a bent face.** The hook ends 2 cm over the height it reads, and between there and the tiles lie the 6 cm of the roof. A face would have to be bent by more than 2 cm to leave a gap, and then by less than a finger's breadth.
- **It finds the eave and not something else:** at the moment it looks, the boughs and leaves of that tree are not drawn yet. For the boughs it asks for bark alone, so leaves and vines do not count.
- **No lamp hangs past its bough's end:** at the shortest each bough can be, it still reaches 0.4 m further than its outermost lamp. If that ever changes, the build stops with words that say so.
- **Nothing else in the model moves:** no chance is drawn anew, so boughs, leaves and vines lie as before. Only `wildwood.py` calls `_hall`, for these three models.
- **The open models follow by themselves:** they are made from the closed ones and then cut.
- **If no eave is over a corner lamp, the build stops with an unclear error** (`None` and a number). It cannot happen with today's three; whoever adds a hall there should know.
- `tree-rails` and `jungle-gate`, which touch the same file, are in already. No other waiting draft does.

**After the build:** near and middle models, a lamp at each hall's corner, and the walk under the lowest lamps: they end about 2 m over the deck, as before.

`lamps-hang.md` lists the same slip in many other models. **Not in this round:** each needs the kit and its land. The large gaps first, if the owner wants them.

# 6 again. The tiger, second draft: `tiger-keeps-clear.patch` (`3d43da81`)
By `cleanup-1-4`, 2026-12-23, by reading; its counting was also tried on paper. **Verdict: the right script now, and nearly there. Not cleared: two mends first, both small.** It fits today's files, together with the other nine waiting drafts.

**To mend**
1. **Its check can never fail.** `Stuck` counts at the twelfth look in a row with `nowhere` false. But from the second look on, each one either sends the beast off (`going`, and the count starts at 0 after) or finds no place (`nowhere` is true). Copied out and driven at random 4,000 times: `Stuck` stayed 0, while the beast stood in somebody for up to 737 looks. A beast that walks off, arrives in somebody and walks off again for ever also passes. Count the time it stands in somebody by itself, not set back by a walk, and show once that the line can fail.
2. **Getting off under an awning or an eave can put it on top.** `Mount.Leave` finds a clear floor, then the old ray from 3 m above replaces that height with the first thing it meets. `Fits` looks only 1.5 m up, so a cover 2 to 3 m high is not noticed. Keep the height `Find` gave, and use the old ray only for the old places.

**Better, while it is open**
- The notes say it steps aside when a craft or talk **begins**. The code asks four times a second for as long as it lasts, and "the middle of the picture" turns with the camera. Looking round during a craft can make the beast walk to and fro. Once for each craft or talk is enough.

**Asked: does anything else move or read it while nobody rides?** Nothing that does harm.
- `Breathing` only lifts it, and it takes its height from the floor as it walks. The boat and the map get the player off first and end in `Rig.SetDown`. `Bench.World` and `RoomTour` place it and mount within half a second.
- While somebody is getting on or off (`posing`), flies, or is held for the ground, it does nothing.
- Every place is within 3.4 m, so the mount key reaches it.

## The third draft (`640c898d`)
By `cleanup-1-4`, 2026-12-23, by reading, and the count copied out and tried on paper. **Verdict: cleared for B2's pack. Never seen in the game.** It fits together with the other nine waiting drafts.

- **The check can fail now.** On paper: from one person into the next, FAIL; clear after one walk, brushed for one look, PASS. Nowhere at first and then places that do not help: FAIL too. The checks set the player down through `Rig.Return`, so the tiger comes along and there is something to count.
- **Getting off** keeps the height that was found. The old ray is left for the old places only.
- **A craft or talk** makes it step aside once, looked at in the first 3 s.
- **"Nowhere else" does not fail the check, which is right:** in a narrow lane staying put is what we want. **But look at any number above 0, not only a high one:** it counts how often that began, not how long it lasted. A tiger stuck in somebody from start to end shows as 1. Look then at the pictures of that run, and find out where.
- **In a busy market** several people stopping in it within five seconds of each other can add up to a FAIL. Look before calling it a fault.

**After the pack:** the folk and craft checks, their last line; the four pictures the author names; by hand, get off beside a wall, in a lane and under an awning, land in a market, and mount again each time. Time the market with it standing close.

# 12. The old weather that travels along: `weather-at-once.patch` (`70429af5`)
By `cleanup-1-4`, 2026-12-23, by reading. **Verdict: cleared for B2's pack. Never run.** It goes on together with the other fourteen waiting drafts on today's files.

**It needs the clouds in.** `SkyClouds.cs` came with B1 and is not committed yet. If the clouds are taken out again, this patch does not go on as it is: leave out its `SkyClouds.cs` part.

**The four questions**
1. **Every way to another land goes through `Walker.Teleport`:** the array and the road (`MapScreen`), the ferry, a save come back to, being driven off by a beast, and the border's turning back all end in `Rig.Return`. The boat's own small moves do not cross a border. The streamer looks at the land under the player in every frame, before it waits for any loading, so it sees the new land in the same frame or the next. Three frames are enough. They are frames and not seconds, so a slow load does no harm.
2. **The weather with its land's name: right.** The land is read once for each answer, so name and weather cannot belong to two lands. The question asked at once runs an empty job, as the pages and places do already, and only when the land changes.
3. **People put at home: right.** They are the same ones who would have walked home, in the same state, and they come out again by the same rule. It also runs once for each crowd that wakes, so somebody walking into a land in the rain finds them in already. That happens far off, as the land comes in.
4. **The two new check lines: right, and last is the right place.** The first would fail if the soft change were lost, the second if the jump did nothing.

**From snow to dust at once:** the weather is moved on twice in one go, the first time to stop the old fall and the second to start the new. Read: that is enough.

**After the pack:** `-savecheck weather -shots`, its last two lines and `weather-jump.png`; an array out of rain, listening; a ferry; and a border on foot in bad weather, which must stay soft.

# 7, second look. The view goes round when somebody speaks: `seen-when-speaking.patch` (`8d6d0911`)
By `cleanup-1-4`, 2026-12-23, by reading, after the owner's yes. **Verdict: one small mend, then B2's pack.** The first review said that a hand on the mouse stops the turn. That is true only of a quick hand.

- **The mouse, to mend.** The turn stops when `look` is over 0.2 in one frame. `look` is 0.05 for each count of the mouse, times the sensitivity, so it takes more than 4 counts in a single frame. At 144 frames a second that is some 580 counts a second; with the sensitivity at its lowest (0.2) it is 20 counts a frame, five times as much. Below that the view pulls against the hand until the turn is done. It also depends on the frame rate. Better: add up how far the hand has moved since the turn began, before the sensitivity, and stop at a small sum. A knock on the desk then still does nothing.
- **A fight.** Nobody can be spoken to while a beast fights (`Folk.Tell` takes the line away, and `Use` needs it), so no turn begins in a fight, save when the beast starts in the instant the answer is on its way. A turn already begun does run on. Asked for with the same mend: no turn begins, and one under way stops, while `Hunts.Here.Threatened`.
- **The menu's words** "Calm camera in flight" lose "in flight" (`Menus.cs`), as that setting stops this turn too.

# 7, third look: `seen-when-speaking.patch` (`b0adfb50`)
By `cleanup-1-4`, 2026-12-23, by reading. **Verdict: cleared for B2's pack. Never run.** It goes on today's live files, which already hold B1's six fault drafts, and comes out alone. It must come off before `window-through-leaves`.

- **The mouse: mended.** The hand's way is added up since the turn began, before the sensitivity, so neither the frame rate nor the setting matters. Up and down count too.
- **A fight: mended.** No turn begins and one under way stops. It is not made up for afterwards.
- **`SlowHand`, read hardest:** an elder can be spoken to again at once, for the engine always offers it. The mouse event is queued after `Update` and read by the camera in the next frame, and never more than 3 counts go in one frame. Left alone the turn takes about a second (worked out from its smoothing, not measured), so the limit of half a second tells the two apart. If the events never arrive, the line fails, as it should.
- **If that line fails in the pack,** look first whether the queued mouse reached the game: "0 degrees" or a full turn of about 36 points there, and not at the camera.
- **No check of its own:** the fight. Speak with somebody as a beast comes.

# Upper floors nobody can climb to: `tall-houses.patch` and `room-check-start.patch` (`c88e416a`)
By `cleanup-1-4`, 2026-12-23, by reading. **Verdict: both cleared; the kit only with the rule below, and without `wtDustTallHouse` for now (corrected the same day).** Both fit today's files. Neither was built, compiled or run.

**The four questions**
1. **`DOOR_RIGHT`: right.** All 32 two-storeyed models in today's `kit.json` were compared, door against stair. With the patch none is on the same side, and the 13 names are exactly those that needed it. So `kits.apart` stops nothing that is built today.
2. **The table's seats: nothing depends on them.** Only `Household` sits people there, and it reads the place and the way from the model, which move along. `Acts.Workplace` takes its seats and stoves by other uses (inns, the sect), and no kept place or story names a home's table.
3. **A shut house still fails.** The new start counts only if a body gets indoors from it, and from that same spot it must still get out into the open. The fine grid is used for places only, and the walking body must still go there and back. When all twelve tries fail, the figures printed are of the last try: a small thing, no wrong pass.
4. **`RoomCheck.cs`: I see nothing that would not compile,** by reading only.

**The sum:** altar to front stool 0.79 m, at 0.88 of the depth 0.69; with the patch 1.06 and 0.93, where a body needs 0.74. Behind the table 1.31 m are left.

**The rule for the kit.** A built land keeps its own copy of the walls and of the upper floor's opening (`KitStreet.Place` unpacks them), but takes the drawn house from the kit. So a model whose **stair changes sides** goes into the kit only when its lands are built next. Otherwise the new stair ends under the old floor. That is the thirteen `hm*`, each in its own land's set. The fourteenth, `wtDustTallHouse` (Red Dust 3, Ember 5), comes with the shared kit. **Corrected:** I first let it go in at B2. That was wrong, as `structures` found: `rooms.home` draws the stair one sees, so with the rooms made again it would stand on one side and the solid stair on the other. Its line in `watertown.py`, and `kits.py` with it, wait until Red Dust and Ember are built in the same go. The **table** lies in the room alone: it needs "Make the rooms again" and a pack, and no land. That alone helps wherever the stair is right already, Willowmere's and Blackwind's among them.

**Seven more of Red Dust's 30 WRONG** (`resCommonG` at 2297, 2354 and 2407 E, `resCommonI` at 2221 and 2232 E, `shopPoorB` at 2309 E, two): explained by `structures`. They are squeezed in width to 0.83 to 0.87, and the check's 0.1 m grid steps over the narrow gaps. The finer grid in `room-check-start` finds the way; the table does nothing for them.

# Kilnrow's dark mine hall (14): `mine-lamps.patch` (`dea57bbb`)
By `cleanup-1-4`, 2026-12-23, by reading. **Verdict: cleared.** It fits today's files. Not built in Blender by anybody, not seen in the game.

- **Four lamps instead of one: right.** By the lamps' places alone: the two stacks at the back go from 7.8 and 6.5 m to 3.2 and 3.0 m from the nearest lamp, the jars in the middle of the vault from 6 m to under 3, the way into the hall from 5 m to 1.9. All of these were at the edge of a lamp's 9 m or past the middle of it, where little is left. The formula itself I did not work out again.
- **The lantern set down at (1.45, 20.3)** stands on the floor: `P.lantern` hangs down from the point given, so its underside is 1 cm over the ground, as at the seams. It has no solid box, as there. It is low, beside the way, and out of the camera's sight line.
- **The camera.** The notes say the hanging ones end 2.5 m over the floor. **It is 2.0 to 2.1 m:** 0.68 m of lantern under the point given. A body passes (1.8 m). The eye hangs at about 3 m, 3.1 m behind, so a lamp over a way crosses the view of the head for a moment, 1 to 2.5 m after one has walked under it. The new one in the vault does that, like the two that hang there already. At the places where people stand neither new one is between the eye and the player. No fault.
- **More lights at once:** the game draws with Forward+, so no lamp is dropped for being the ninth. Read the frame time all the same (3.2 ms in B1).
- **The steps are right, with one thing to add:** `--set caves` writes `kit.json` too. Never at the same time as another kit build or a land's `install.py`.
- **On its own.** The author wanted it together with 13, which was to turn down the mirrored sky on bricks and jars too. As drafted, 13 changes only the water, so neither needs the other.

# The shining water in the caves (13): `dark-cave-water.patch` (`960ffb30`)
By `cleanup-1-4`, 2026-12-23, by reading. **Verdict: cleared.** It fits today's files. Not seen in the game, no frame timed.

- **Not my `reflectionIntensity`: the author is right.** URP multiplies that number in only for materials with reflections off; for the rest nobody can read whether it counts. And it would have taken the sheen off carts, rails and tools as well.
- **Only the water changes.** The new material is put on the cavern's own copy as it comes in. The ponds' material is read, never written. If the shader is missing, the old water stays and the log says so.
- **How bright, on paper:** where no lamp reaches about 15 to 18, 27 to 29, 25 to 27 of 255, where unlit rock is 2 to 5 and the picture's blue is 84, 103, 127. Near a lamp 35 to 75, a little warm, like the rock beside it (35 to 68 in the same picture). So dark green water, neither a hole nor a light. Halving or nearly doubling the `0.12` moves the darkest part by about 10 steps: safe to turn by eye.
- **What to look for:** the lamps' glints are small and strong and ride on a slow ripple. Watch for a moment whether they flicker or bloom.
- **The check** proves that the material was changed, no more, and says so itself. First with `-skywater`: it must FAIL in Soul Valley's mine, the shared mine, the Spring Cave and the Hermit's Cave. Then the pictures by eye.
- **Shader:** the author compiled it outside Unity. Read Unity's console after the import.

**On the way: `seen-when-speaking.patch`, made anew in the same commit.** Compared line by line with `b0adfb50`: every changed line is the same, only what stands beside them moved. **Still cleared,** now as of `960ffb30`.

# The town gates (16): `city-gates.patch` (`6e88419b`)
By `cleanup-1-4`, 2026-12-23, by reading and from B1's pictures. **Verdict: cleared for B3a, with one change to the steps** and one small mend asked for. Not built in Blender, not seen in the game.

- **Change to the steps: Mirage Sands wears the red set too** (`tollFort`, `redArch`, `redArches`, `caravanserai`, `awningRow` in its plan). It is built second in B3a, before Ember and Red Dust. So **`--set redland` comes before Mirage is built**, and if Mirage, Ember or Red Dust drops out of B3a, the author's rule for a dropped land holds for it as well. No other land's plan names a model of that set.
- **Cloudrest needs no land build: holds.** Two of Azure's built tiles (`T0_-1`, `T0_0`) point to `cityGateGrand` by its id. Only small dressing is melted into meshes of its own (`FoothillsDress`), not gates. The near model has twelve colour slots, the two others one each; every colour the patch uses is one the gate has had before.
- **The four parapet pieces are in nobody's way.** They reach 12 cm past the solid boxes (x 7.0 to 7.12), but only at y 4.48 to 5.06, in the corner between two parapets that are solid already. The player's middle stays 39 cm off those.
- **The board** fits between the arch's band (ends at 8.0 m) and the pale course (begins at 9.5 m): it takes 8.09 to 9.41. Its field is the dark red of the roof's underside, not black, so on Red Dust's red brick the gilt frame has to carry it. No words is right: one model, several cities.
- **Asked for, small:** the new stones' inner side lies exactly in the plane of the way's wall (x 5.0) for 7 cm behind each mouth, two colours in one plane, which can flicker as one walks through. Start them 1 to 2 cm further in.
- **To look at in the picture:** the stones stand out 21 cm from the wall and the pale foot only 10, so they overhang it by 11 cm. The band above does the same today.

**Mended in `017c35fb` and compared: still cleared.** The stones now begin 2 cm further in, towards the way; nothing else in the patch changed. The steps in `faults.md` name Mirage.
