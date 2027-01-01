# Places for the new pieces (FR11, KU4, EM5, CO7, G24, VJ2)

Written 1 January for prep-6-8's list. **The C# is not compiled** (LandSoot.cs new; LandBackways.cs, FoothillsCity.cs and HouseKinds.cs a line or a few). All heights were measured on the lands as built last. Until a piece is in the kit its line is passed over and the report says so.

| Patch | Row | What it does | Needs |
| --- | --- | --- | --- |
| `e10-bath-basin` | FR11, and AZ12's bath | The bathhouse asks for `bathBasin` first, then `warmPool`. It is put in by the houses' own rule, so no place in a plan. Where the room has no space for 4.2 x 3.2 m it keeps the small pool | `bathBasin` |
| `e10-kunlun-pale-steps` | KU4 | A tall rock (`karstA`) 12 m behind the First Step; 49 steps go once and nearly twice round it, each 0.27 m higher, every sixth broad; `paleLedge` 13 m up, right over the First Step, so one sees it on looking up. The First Step is pinned where it stands now (8261 E, 1031 N) | `paleStep`, `paleStepBroad`, `paleLedge`; the showing, by prep-code |
| `e10-smugglers-and-herb-cave` | CO7, G24 | Smugglers: in from the beach under the north tide tower (10105 E, 48 N, 1.1 m), out behind the same rock over the sea (10129 E, 6 N, 5.5 m): 48 m apart, 4.4 m higher. Herb cave: Venom Jungle, in a green hollow 64 m off the old war road (4408 E, 5380 S) | `after-e9-second-mouth` first; both caverns |
| `e10-ember-soot` | EM5 | Four in ten of the houses within 125 m of Cinderforge's palace are scorched: round the door, a tall tongue on one side wall, low on the other | `sootWallA`, `B`, `C` |

**VJ2 needs no patch.** The report's "180 degrees round" is counted from the secret's own front; that is the north-west side, where the plan has the front of the garden (330), its bench and its lantern, and the level ground. South of it the hill rises at once. So the new way in at -y already meets those who come. A way up from High Loosetop cannot be: it stands 2.9 km away. The ways up the tiers are the model's own.

**For prep-code, the pale steps.** In the built land they are the children named `paleStep`, `paleStepBroad` and `paleLedge` of the objects called "Steps" round 8265 E, 1043 N, all standing and solid. Sorted by height they are in order from the First Step up. Hide them and their colliders at the start; stage 2 of `FirstStep` in `Wonders.cs` (looking up from the print) can begin them. One who leaves the game up there must find them standing.

**A mouth by name.** `"backways"` takes `"first": true`: the first mouth of a cavern that no mouth model leads to by itself. `caveMouth` is allowed there and nowhere else, so the other cave mouths of the lands stay as they are. The entries under `"climbs"` beside them have no steps: they only cut the hill out of the mouth.

Look at, after the build:
1. Walk up all 49 steps and stand on the ledge. Some roots come up to 0.4 m short of the rock on paper.
2. In and out of the smugglers' cave at both ends, and of the herb cave: no earth in the mouth, no gap behind it.
3. A scorched house from the street: the soot lies on the wall, not before or in it, also on shops with a deep front.
4. The report: "put in bathBasin" at Warmwater and Cloudrest; "soot on house walls".

Tried: all four go on after the whole of `set-10.txt`, `e10-ember-night-doors` and `after-e9-second-mouth`. Plan tests on that copy: 635 of 636 pass. The one that fails is `mapMarks` ("what ships is what shared/world says"), the known one that waits for `ship-map.mjs`.
