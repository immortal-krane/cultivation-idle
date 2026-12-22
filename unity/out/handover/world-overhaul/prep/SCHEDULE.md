# Build schedule for lands 6 to 16

> **Real times, lands 6 to 8 (2026-12-22):** build 9.7 to 10, 6.6 and 6.6 to 6.7 min; join 4.0 to 4.2; checks in Unity 11; pack 31; kept places, walks and pictures 48; the other game checks 47. One round from build to all checks done: 2 h 35 as foretold. From the first build to the last check, 06:38 to 13:33: about 7 hours for two packs and a third build, inside the 6 to 7 foretold for two rounds. The third build was needed because two mends had been packed unproven.

Written 2026-12-21, 23:30. Times are **read** from `batch/log/` unless marked **guess**. Nothing was built for this.

## The short answer
- **Three groups, in the owner's order:** A = 6, 7, 8. B = 9, 10, 11, 12. C = 13, 14, 15, 16.
- **One pack per group per round**, not one per land. Four lands share one pack of about 28 minutes, one 3-minute join and one 22-minute round of folk, hunts and caves.
- **A group needs about 6 to 7 hours** for two rounds: build, look, fix, build again. The next group's Unity work can run beside its game checks, which saves about 1 hour a group.
- **By the 25th (guess):** 3 lands are close to certain, **7 are realistic** (groups A and B), 11 only if nearly everything is right on the second round. No finished land so far was: they took 3 to 6 packs each.
- **Do this first, or nothing starts:** the dry-run fix just below.

## First: `chain.py before` stops on every one of these lands
**Tried, 2026-12-21.** The builder now asks whether a land's house set is in the kit. The dry run works in a stand-in project that has no kit models, so it always says the set is
"not whole in the kit", even right after `install.py`. `chain.py before` and `spans.py work` both start with that dry run.

Append these two lines to `unity/out/handover/batch/harness/ready.py` (git-ignored, so not a commit):
```python
K=H+'batch/%s/art/models/steam/kit/'%sys.argv[1]; shutil.rmtree(K,ignore_errors=True); os.makedirs(K+'sets'); shutil.copy2(sys.argv[3],K) # the lands' own houses: the builder only asks whether these are there (FoothillsHomes.HomesSets)
for f in glob.glob(R+'art/models/steam/kit/hm*.glb')+glob.glob(R+'art/models/steam/kit/steamKit_homes*.png')+glob.glob(R+'art/models/steam/kit/sets/homes*.json'): open(K+f.replace('\\','/').split('/kit/')[-1],'w').close()
```
It only makes empty files with the right names. A set that is really missing still stops the run. The same change in a private copy got lands 6, 7 and 8 through.

## Real times
| Step | Time | Shared by the group? |
| --- | --- | --- |
| `before`: dry runs | 1 to 2 min a land (Frostpeak 2) | no |
| `before`: Blender | about 10 s a land set; today's kit (Frostpeak, Soul Valley) 4 to 8 min | today's kit: once |
| Unity: build a land | Frostpeak 11, Kunlun 5 to 7, Mirage 5 to 7, Leviathan 4 to 6, Soul Valley 6 to 7, Venom Jungle 9 to 17, Thousand Isles 5 to 7, Fens 5 to 7, Battlefield 6, Cloudpiercer 5 to 7, Southern Wilds 6 to 10 | no |
| Unity: join the world | 2.5 to 4 min | **yes** |
| Unity: border check | under 1 min | **yes** |
| Unity: checks of a land | 2 to 6 min | no |
| Unity: pack | 25 to 31 min; Ember, tonight, 29 | **yes** |
| Game: kept places | 1 to 2 min a land | no |
| Game: walks | 1.6 min each; 7 lands had 25, one land alone has 7 or 8 | partly: a border inside the group is walked once |
| Game: pictures | 2 to 3.5 min a land for the old lists; the new ones are longer, so 4 to 5 (guess) | no |
| Game: folk, hunts, den, caves | 22 min (12-21: 09:02 to 09:24) | **yes** |
| Game: stories | about 4 min for four lands | partly |

The new plans have more houses, halts and border plants, so expect the top of each range.

**What sharing saves:** a land alone costs about 30 min of join and pack and 22 min of shared game checks. For 11 lands and two rounds that is about 19 hours. In three groups it is about 5.

## One group, start to end
| | Group A (6, 7, 8) | Group B (9 to 12) | Group C (13 to 16) |
| --- | --- | --- | --- |
| `before` | 12 min | 15 min | 8 min |
| Build | 25 | 28 | 25 |
| Join, border check | 4 | 4 | 4 |
| Checks in Unity | 12 | 16 | 16 |
| Pack | 27 | 27 | 27 |
| **To a playable game** | **1 h 20** | **1 h 30** | **1 h 20** |
| Kept places, walks, pictures | 45 | 55 | 55 |
| Folk, hunts, den, caves, stories | 30 | 30 | 30 |
| **To all checks done** | **2 h 35** | **2 h 55** | **2 h 45** |

Then look at 40 pictures a land and fix (45 to 90 min, guess), and do it once more. **Two rounds: 6 to 7 hours.**

## How large a group is safe
- **Four.** Seven lands did run in one go (12-18, 21:27 to 23:22, none failed), so the scripts can take more. The limit is looking: four lands are about 160 pictures a round, and every fault not seen costs a round.
- Three for the first group. It is the first with new house sets, border planting and halts all together, so a shared fault shows after 3 lands and not 7.
- Memory: Unity cleans up between lands. `before` warns when less than 6 GB is free.

## What is lost if one land fails
- **A land that will not build** is left out and the others go on. Its `Land.asset` is deleted, so **the packed game has a hole there** until it is built again. Cost: its build, a join and a pack, about 40 min. Do not hand that pack to the owner.
- **The join fails:** no pack. The built lands are kept; run the same file again. Cost: minutes. One 4-land run stuck at the join on 12-18 and was stopped after 45 silent minutes.
- **A check fails** (a cut path, a person in a wall): nothing is lost, but it waits for the next round.
- **Unity dies:** run the same `unity-<group>.cs` again. Lands built since that run's start are kept.
- **A shared code fault** hits every land in the group. That is the real risk of a large group, and the reason for the check round below.
- Before each group, copy `Builds/World` aside if the disk has room. Then there is always a whole game to show.

## How the scripts take several lands
From `unity/out/handover`, in Git Bash:
```bash
python batch/chain.py before frostpeak,kunlun,mirageSands
```
Commas, no spaces; in PowerShell put quotes round the list. It writes `batch/chain/unity-frostpeak-kunlun-mirageSands.cs`: run that text as ONE `execute_code` call (codedom, safety_checks false).
The call may answer "failed" and still run. Go by `batch/log/batch-frostpeak-kunlun-mirageSands.txt`.
```bash
python batch/chain.py after frostpeak,kunlun,mirageSands
```
Run that in the background straight after. `--now` skips the wait; `--only sites,walks,views,sheets` picks parts; `show` tells how far it is.

**A check round without the pack.** Make a copy of the `.cs` file and delete everything from the line `// the batch before may still be walking…` to the end, then add `return "CHECKED";`.
That builds, joins and checks in about 45 min. Then:
- Fix what the checks name. Rebuild each changed land with `chain.py before <that land>` and its own cut `.cs`. A changed land that is not rebuilt this way keeps its old build.
- Run the group's **uncut** file. Lands built since the group's `before` are kept, so it only joins, checks and packs. **Unproven as a way of working:** that part was made for crashes, and has not been used on purpose.
- This proves paths, people and borders only. **Looks need the packed game:** a cave judged from an editor picture once cost a second rebuild.

**Kit sets that `before` does not export.** It rebuilds a land's Blender set only if the land has bridges or stairs. **Mirage has none** (seen six times in the logs: "dunes no long pieces: nothing to build"),
so its redrawn red rocks must be exported by hand; the command is in `08-mirageSands.md`. All other lands from 6 to 16 have some.

## What can run beside what
| While this runs | You can | Not |
| --- | --- | --- |
| Unity builds, joins, checks | read pictures, write plans and views, one dry run if over 5 GB is free | a second Unity job, a script or plan edit under `Assets/`, hunts or folk checks |
| Unity packs | the same | the game: its files are being written |
| Kept places, walks, pictures | **the next group's build, join and checks.** Done on 12-18: Unity built two lands during 25 walks, none failed. Its pack waits by itself for the game to end | a second copy of the game |
| Folk, hunts, den, stories | reading and writing only | Unity work, dry runs, Blender: slow frames make these fail falsely |
| The owner plays | paper work, no more | everything else. `after` stops by itself if Fortnite is open |

So inside a group: kept places, walks and pictures first, with the next group's `before` done earlier and its Unity build beside them. Then folk, hunts, den, caves and stories with Unity idle.

## Group B: what must go in first
From the session that wrote sheets 9 to 12. Nothing stops the four from sharing a join and a pack.
- **Soul Valley** has no set of its own, so `before` rebuilds today's whole kit (4 to 8 min). That also brings in `secretStone`. The optional one-line code change for that stone (sheet 10) must go in before the build.
- **Thousand Isles:** if the owner wants the island that rises and falls, its code must be in before the build. Apply `stories-13-16.patch`, then `stories-models.patch`, before the pack that carries this land.
- **Venom Jungle** is the longest build (11.5 min last time). It shares the `wildwood` set with the Southern Wilds; building them in different groups only costs a second 10-second export.
- **Borders are whole only when both sides are built with their `border` entry:** Leviathan with Kunlun and Cloudpiercer; Soul Valley with Azure, Willowmere and Frostpeak; Venom with Mirage and the Fallen Battlefield. Thousand Isles has no land border. So judge Leviathan's Cloudpiercer side and Venom's Battlefield side only after group C.

## Lands 9 to 16: a first dry run of the plans in `prep/plans/`
Done 2026-12-21, 23:12 to 23:26, in a private copy with every house set in place. All eight run through. **No building stands on a road or, apart from piers, stilt houses and sea stacks, in water.** These need a look before their build; I changed nothing in those plans.

| Land | Found | What to try |
| --- | --- | --- |
| 9 Leviathan Coast | **Two rain shelters are lost** (`shelter_leviathanCoast_10`, `_11`): 64 kept places, was 66. The slip's path went from 12% to 28%. The seat `seatNorth` moves 238 m, the king 36 m. A pine by `ridgePagoda` hangs over a 3 m drop; `haltFerry`'s waystone is on the road's edge | see whether it is the arches or halts that take the shelters' room; hold `seatNorth` |
| 10 Soul Valley | `seatNeedles` moves 494 m; 26 of 71 kept places move | hold `seatNeedles` |
| 11 Venom Jungle | `haltWar`'s waystone stands 2.4 m into the war road and will be left out. 11 small moves | move the waystone |
| 12 Thousand Isles | **`seatBreath`, the new seat across from the island, finds no room**, so the last beat of its story could never show. The clearing by the road `_3` is lost and `_5` comes back. `haltRing`'s waystone is on the road; a palm at `pagodaNorth` is over a drop; `haltNetmend`'s jars are in a house | a wider `within` than 5 m, or another point on the shore |
| 13 Ghostlight Fens | four halts' waystones and one willow touch a road by 0.1 to 0.8 m. `seatSea` moves 662 m | move them half a metre; hold `seatSea` |
| 14 Fallen Battlefield | three waystones and a camp fire touch a road by 0.1 to 0.6 m. `hpBrokenBanner`, a hidden place, moves 713 m, `seatCreek` 718 m | hold `seatCreek` first, then look at the banner again |
| 15 Cloudpiercer | **Three rain shelters are lost** (`_5`, `_6`, `_7`): 58 kept places, was 61. One house overlaps the stair stele by 1.1 m (8459 E, 3031 N). The Long Stair's king moves 93 m. The east cloud pavilion's path is now 110 m at 3%, was 742 m at 28%: check that it starts from a sensible road | as Leviathan Coast |
| 16 Southern Wilds | the secret `wildsBones` moves 2.7 km; its hint may no longer fit. `seatReeds` 205 m, `seatElder` 120 m | hold both seats, then look at the bones again |

**How to hold a seat:** in the plan's `seats`, set `at` to where it stands today and `within` to 12. Tried in Kunlun and Mirage: it also kept a king, a secret and several herb and ore spots still.
A thing "on a road" is simply left out by the builder, without a word in the report.

## Order of the days
Ember must be packed, checked and committed first, then lands 1 to 4 (`cleanup/README.md`: one run, about 1 h and checks; with a second look about 4 h, guess).

| When (if the PC is free day and night) | What |
| --- | --- |
| 22nd, morning | Ember done; lands 1 to 4 built, checked, looked at |
| 22nd, afternoon to night | **Group A**, both rounds. Its first pictures decide what changes in every later plan |
| 23rd | **Group B**, both rounds. Its first build beside A's last game checks |
| 24th | **Group C**, first round, or a third round for A and B if their pictures ask for it |
| 25th | A whole game to show; no new builds after noon |

**My advice: a third round for A and B comes before starting C.** Three lands left as they are today look plain; four new lands half looked at look broken.

- After group A, spend 30 min carrying what it taught into B and C: roof colours, border thickness, halts, ground colours. These are the same choices in every plan.
- Every stop must leave a packed game with all 16 lands in it.
- If time is short inside a group, drop the last land from the list **before** building, not after.
- Borders between groups: a land's gate, halt and planting stand on its own side, so the later neighbour completes the border when it is built. The earlier land needs no rebuild, only the join.

## Why not faster
| Land | Packs it took |
| --- | --- |
| Willowmere | about 6 |
| Blackwind | 3 |
| Red Dust | 4 or 5; about 5 h for its two last sessions |
| Ember | 3 or more so far |

The new lands start better prepared: houses built and looked at, plans dry-run, faults listed from pictures. That is why I count on two rounds and not four. It is still a guess until group A is done.
