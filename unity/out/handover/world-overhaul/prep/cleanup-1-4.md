# Clean-up of lands 1 to 4: Azure, Willowmere, Blackwind, Red Dust

**DONE 2026-12-22, commit `67836a68` (session 21): built, packed and checked. What is left is at the top of `../KNOWN-ISSUES.md`. Below is the plan as it was.**

Written 2026-12-21 from the known issues, the check files, the code and the newest pictures. Nothing was run.
"Seen" is a picture this session opened. "Check" is a line in a Unity check file. "Code" is read, not run.
Lands were last built: Azure 12-19 18:23, Willowmere 12-20 15:34, Blackwind 12-21 02:11, Red Dust 12-21 08:10.

**Update, 23:00: the owner said yes, right after Ember Wastes. Everything to apply, build and check is in `cleanup/README.md`.** Fixes A and B are
already in the working files through `small-fixes.patch`: do not write them again. Causes found since for Red Dust 3, Azure 5 (the lantern) and one of Azure 6:
`cleanup/people.patch`. Owner questions 2, 3 and 4 below: leave as it is.

## The short answer
**Rebuild all four in one run, with one join and one pack**, not one at a time. Building a land is about 8 minutes, a join 3, a pack 27.
Together about 1 h plus checks; one by one about 2 h 30 plus four sets of checks. Each land has its own report and checks, so a fault still shows whose it is.

Order inside the run, so that if time runs out the most visible is done:
1. **Red Dust** (green roads, shop keepers)
2. **Blackwind** (bare borders, Reedmoor's lawn)
3. **Azure** (every new player starts here; two ways cut short; its side of the Red Dust border)
4. **Willowmere** (least wrong)

Put in first, once, for all of them: `border-country.patch` and its plan keys, `shared-homes.patch` if it is ready, code fixes A and B below, and the
uncommitted shop-keeper code from Ember Wastes.

## Two code fixes shared by the lands
**A. The missing fisherman (new find; proven from the code, the commit and the reports).**
`FoothillsPlaces.cs:526`: commit `54fe673e` put a `//` remark in the middle of the line, so the `AddPerson("fisherman", ...)` after it has been a comment since.
Nobody waits at the end of the planks, and the next line gives the fisherman's way home to whoever was added before.
Azure's report (built before) says 5 people at the landing; Willowmere's (built after) says 4. Azure would lose its fisherman at its next rebuild.
Session 15's "0 off the ground" there was the fisherman being gone, not standing right. Change the line into two:
```csharp
                var tip = q.shore + q.into * (q.reach - 1.5f); // near the end of its planks, however long
                AddPerson("fisherman", Crowd.Act.Wait, rnd, YawOfDir(q.into), Rand(rnd, 5f, 6.5f), Rand(rnd, 18f, 20f), false, new Vector3(tip.x, q.y + 0.18f, tip.y));
```
Needs a rebuild. Moves no kept place; village people made after that person are dealt afresh. Afterwards **see** the fisherman on the planks: a count is not enough.

**B. Bamboo on a road (proven from the code and the place).** See Azure 1. In `FoothillsGarden.cs`, straight after `PlanWilds();`:
```csharp
            foreach (var r in roads) if (!Footpath(r) && Trodden(r.name)) { var line = r.pts.ToArray(); plants.RemoveAll(t => t.model.StartsWith("trees/") && OnLine(line, new Vector2(t.at.x, t.at.z), TrunkRoom)); }
```
After `PlanWilds()`, not inside `FellWays()`: taking a plant out before it would deal that land's wild woods afresh.

## 1 Azure Foothills
| # | What the player sees | Cause | Change | Needs | Risk to kept places | Before the 25th |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Bamboo stands in the path to Jade Mirror Lake at 793 E 937 N; one is stopped there both ways (check) | Proven from code: a hermit's hut 9 m away plants bamboo behind itself without looking for a road, and `FellWays` fells only on ways to places, not on this path, which is a road in the plan | Fix B | rebuild | none | **Yes** |
| 2 | Stepping onto the landing by the east gate is blocked at 241 E -93 N; coming off works (check) | Likely a lip at the start of the planks. Willowmere's landing, built by newer code, has no such line | None yet: rebuild, then read the place check. If it is still there, look at it in the editor | rebuild | none | Yes |
| 3 | Green ends in plain lawn toward Red Dust (seen) | Proven: nothing dresses a border | `border` key in `foothills.json` | rebuild | none | **Yes** |
| 4 | The landing's fisherman would vanish | Fix A | Fix A | rebuild | none | **Yes** |
| 5 | Five sect people brush one lantern at 560 E 655 N; a washerwoman and a porter one thing each (check) | Likely: walks laid too near a post. People are dealt afresh by a rebuild | Look at the way check after the rebuild; move the lantern only if it is still named | rebuild | none | Rides along |
| 6 | In Cloudrest 2 people walk into something and 3 stand up to 1 m off the ground (check) | Not known. Code since then fixed the same faults elsewhere | Read the village check after the rebuild | rebuild | none | Rides along |
| 7 | Three people by the lake path have no way home (check) | Likely the wayside bench rule: later code takes such sitters out (known issues) | None | rebuild | none | Rides along |
| 8 | Lane by 198 E 10 N runs beside a bare bank | A planning gap | Leave. It has lamps now | rebuild | could move houses | No |
| 9 | A stone needle stands on the Cliff Stair path (762 E 660 N); one walks round it | Not known | Leave, or test in the editor. A change to the needles' rule deals out the spires and all the wild woods | rebuild | the woods change, places do not | No |
| 10 | Greymane once held up walking home (1 run in 4) | Not known | Leave; the reruns pass | - | - | No |
| 11 | West fall seen only small, Hermit's cave picture has a bamboo crown at its edge | View points, not the world | New view points | pack only | none | No |
| 12 | Sect gate 0.8 ms slower | Likely the fall-thread shader | Leave, it is within budget | - | - | No |

Azure has not been rebuilt since 12-19, so **all shared code since then arrives at once** (people, wayside, street walkers). Do its dry run against the saved base and
read the moved places before building. This is the land with the most risk of a surprise.
Closed since: the lookout trail, the spike at the falls, the bench and waystone pictures, the Hermit's cave mouth.

## 2 Willowmere
| # | What the player sees | Cause | Change | Needs | Risk | Before the 25th |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Nobody fishes at the town landing | Fix A | Fix A | rebuild | none | **Yes** |
| 2 | Fenced yards on the town's rim are plain bright grass inside (seen, `r2/edge.jpg`) | Likely: a merchant's yard gets no beds (`FoothillsVillages.cs` `DressYard`), and nothing wears the grass | Easiest: a `look` patch with an earthier colour and fewer blades over the rim. Better: worn earth inside yards. `DressYard` is in the file `shared-homes.patch` changes, so do it after that patch | rebuild for blades | beds would deal other yard things afresh; no kept place | Only if time is left |
| 3 | Bare border toward Blackwind and Azure | Proven | `border` key | rebuild | none | Yes |
| 4 | One porter walks into a boarding house (1742 W 1345 S), one townswoman into a house at Reed Landing (check) | Not known | Read the check after the rebuild | rebuild | none | Rides along |
| 5 | Mill wheel side, moved seats, town frame time | Owner's answers | See below | - | - | No |

Willowmere has no `look` at all: without `grass` in it, patches are ignored (code). A patch therefore needs a full `look` first, which would recolour the land. That is why item 2 is not cheap.

## 3 Blackwind Marsh
All Unity checks are clean: nobody walks into anything, no way is cut short.
| # | What the player sees | Cause | Change | Needs | Risk | Before the 25th |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Borders: wide plain lawn, a path and one rest shelter (seen, `border-red`, `border-field`) | Proven: nothing dresses a border | `border` key | rebuild | none | **Yes** |
| 2 | Reedmoor's own lawn is bright green (seen, reed-st1, reed-st2) | Proven: Rushlight and Cinnabar Ford have `mud` and a ground patch, Reedmoor has neither | In `layout.towns` add `"mud": 0.5` to `reedmoor`; in `look.patches` add `{ "at": [-1436,-3392], "half": [150,140], "grass": "66683a", "earth": "4a4031", "blades": 0.55, "why": "Reedmoor's own mud and rush" }` | rebuild | none expected; check in the dry run | **Yes** |
| 3 | Pink trees and green pines at the borders (seen) | Likely the neighbours' own; Blackwind plants no blossom | Leave until those lands are done | - | - | No |
| 4 | Wide bare mud before the marsh pavilion | The levelled ground of the place | Leave, or a few reeds by hand in `about` | rebuild | none | No |
| 5 | No rooms in the Blood Moon halls, no bog-iron mine | Left on purpose (owner, 2026-12-19) | None | - | - | No |

## 4 Red Dust Crossroads
| # | What the player sees | Cause | Change | Needs | Risk | Before the 25th |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | The roads to the Foothills and Frostpeak are lush bright green (seen, b-azure, b-frost) | Proven: two of the land's own patches paint and plant them green | The two patch changes and the `border` key in `border-country.md` | colour: join and pack; grass and trees: rebuild | none; the wild woods in the two patches change | **Yes** |
| 2 | Nobody behind the village shops' counters | Likely, near proven: until Ember's change only shops in a town's kit district got a keeper | The uncommitted code in `FoothillsVillagePeople.cs` | rebuild | none, own dice | **Yes** |
| 3 | A porter brushes their own barrels at 2325 E -1055 N (check) | Not known. Not fix A: this land has no landing | Read the check after the rebuild | rebuild | none | Rides along |
| 4 | Grey board roofs on barns and sheds, blue-grey shrine roofs (one grey shed seen, farm2) | Proven: the land has no `colours` key, so shared models keep their colours | A `colours` key would also recolour the city, which is right as it is. Let `shared-homes` give the land its own barn and shed instead | rebuild | none | No |
| 5 | The tall dust shop stands nowhere | Likely: no plot is deep enough | Leave | - | - | No |
| 6 | Some people walk up to 706 m home | Few doors near them | Leave; they do get home | - | - | No |
| 7 | Strongroom box on the floor, not under it; the well's coin not heard; far trees as flat squares on the Ember road | Box: placing. Coin: nobody has listened. Squares: old picture, not seen in the newest ones | Listen and look during the next game check | pack only | none | No |
| 8 | Hard colour lines at borders | Not seen in the newest pictures | `fade` softens them anyway | join and pack | none | Rides along |

## Before and after the run
- Before: a dry run of each land against its base. Hold: no kept place moves. The border rule cannot show in the dry run (it has no plants).
- After the land builds, before the pack: read STUCK lines in the place and road checks, then the way and village checks.
- After the pack: `sites` for all four, the stories of lands 1 to 5, folk, hunts and den for Azure.
- Pictures first: both sides of each border road, Reedmoor's streets, the two landings, a village shop's counter.

## For the owner
1. Do the four go before the new lands? **Recommend: yes, as the one run above**, right after Ember Wastes. It is about one land's work, and Azure is where everybody starts.
2. The mill's wheel side. **Recommend: leave it as it is.**
3. The moved Willowmere seats and gather spots. **Recommend: accept them.** Moving them back means another rebuild and moves others.
4. The town's extra 0.3 to 1.2 ms a frame. **Recommend: accept it**; it is within budget.
