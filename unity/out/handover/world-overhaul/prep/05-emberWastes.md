# 05 Ember Wastes: what is done and what is left

> **Finished 2026-12-22** (session 20): the four patches are in, the land was rebuilt a third time, packed, checked, looked at and committed. What is left is in `KNOWN-ISSUES.md`. The rest of this sheet is the plan as it stood before that; do not run it again.

Written 2026-12-21 from logs, the plan's diff, the scripts in `unity/out/overhaul/w1/` and the pictures of rebuild 1. No game or Unity was run.

## Where it stands
- Run name `w1`. Plan and code are changed and **not committed**.
- Rebuild 1: land, join, pack finished 19:13. Pictures taken, kept places 0 errors, the long walks were stopped part way.
- Rebuild 2 (colours only): land 19:32, join 19:36, Unity checks done 19:40. **The pack was cancelled at 19:53** (Unity ended by force).
  So `unity/Builds/World` cannot be trusted, and **nobody has seen rebuild 2**.

## Done (plan and code)
- Four villages (Slagfoot, Cooling Ford, Emberhook, Saltash) use the flat earth houses; farmsteads too. 55 yards, 8 farmsteads, no thatch.
- Dry wayside things; no blossom; green pines, bamboo and banyan swapped for dead trees, red maples and Huangshan pines.
- Four more border arches (Kunlun, Mirage, Isles, Rainy), five warm-stone halts, 11 lone places dressed.
- Pale ash ground at the Glass Crater and Glass Field; Cooling Ford's own soil colour.
- `FoothillsVillagePeople.cs`: somebody keeps each village shop's counter (own dice).

## Unity's checks on rebuild 2
Borders 0 over 2 cm. Roads and lone places 0 cut short. No way home: 0. Left over:
- Cinderforge: person 403 walks into `resCommonFOpen` at 5958 E -553 N.
- Slagfoot: person 807 crouches into the cinder gate at 5105 E -852 N.
- 3 people brush one thing each (two porters' own barrels, a washerwoman's lantern).
One meeting moved (6091 E -1990 N to 7043 E -1470 N). Rain shelters went from 12 to 10; several moved.

## What the first pictures showed wrong
| Seen in rebuild 1 | Was rebuild 2 meant to fix it? |
| --- | --- |
| About half the village houses ochre like Red Dust's | Yes. Colours `b39268`, `c4b899` turned to ash |
| Red tile roofs | Yes. `a08748` turned to dark brown |
| Cooling Ford still a green lawn, from the air and on its road | No |
| Road under the Kunlun cliffs bright green, a red maple in front of the rainy arch | No |
| Green round the Glass Crater from the air, green trees on the ash | No |
| Bare sand round the Mirage and Isles arches; bare ground round the Widow's crater | No |
| Emberhook still has many green Huangshan pines | No (they are the swap's own choice) |
| `w-hook-street2` has a tree in the lens; `w-smelterWest` half hidden by black needles | No: move the two view points |

The plan's own diff between the two rebuilds is colours only, so "No" is certain for the build. Whether a "Yes" worked is unproven.

**Look for a side effect:** `a08748` is also the gold trim of the halls (`sect.py`), so gold may now be dark brown in this land.
Cinderforge's city walls should stay ochre (read from code: a changed colour is not changed twice).

## Steps left, in order
Only when the owner is not playing. One game at a time.
1. Open the editor (`-executeMethod AscendantDao.EditorTools.ConnectClaude.Run`), check its console for damage from the forced end
   (Unity was ended at about 19:54, part way through packing), then **pack again**. The land, the join and the Unity checks were finished
   at 19:40; if the console shows either scene damaged, build it again first.
2. The one choice before pressing pack, for the coordinator: the green ground above is not fixed by this pack. Applying `border-country.patch`, the
   `border` key and the three patch colours from `border-country.md` first means a third land rebuild (about 8 min) and join (3 min), but saves
   a second 27-minute pack later. Without a yes to that, pack as it is.
3. If the land was rebuilt, checks before the pack: borders, places, roads, ways, villages. Read every STUCK line. 0 cut short is the mark to hold.
4. For either pack, wait for `[Build] world Succeeded` and `DONE in Unity` in `unity/out/handover/batch/log/batch-emberWastes.txt`.
5. `bash unity/out/overhaul/w1/after.sh <this run's "UNITY started" time>`. The old time 19:24:20 will not work: that run is logged as STOPPED.
   It takes the pictures, the kept places, the 8 walks, folk, hunts, den, caves, the Azure views, and the stories of lands 1 to 5.
   Hold: kept places 0 wrong, 0 errors in the log, stories no new FAIL. It overwrites `w1/land`; rebuild 1 is kept in `w1/first/`.
6. Pictures, against `w1/first/`: `a-villA`, `a-villB`, `a-loreB` first (walls and roofs ash, gold trim), then `a-bordA`, `a-bordB` (green gone, arches dressed),
   then `a-loreA`. Take new ones of a shop counter with its keeper close up (nobody has seen one), and the two bad view points moved.
7. Commit, by name:
   - `unity/AscendantDaoSteam/Assets/Editor/FoothillsVillagePeople.cs`
   - `unity/AscendantDaoSteam/Assets/World/Regions/emberWastes.json`
   - if the border patch went in: `LandBorder.cs`, its `.meta`, `FoothillsWilds.cs`, `LandTint.cs`
   - the records (region 05, KNOWN-ISSUES, TEST-RESULTS, SESSION-HANDOVER)

   Do **not** stage: the kit's png and glb files, `bridges.json`, `FoothillsCity.cs` and `FoothillsLayout.cs` (line endings only),
   the changed and new `.mat` files (the build makes them again; the last land's commit left them out too), `_Recovery/`.
   `Assets/World/Built` is ignored by git.

## Left for later in this land
- **Its hidden finds, made 2026-12-22:** `emberBones`, `emberCairn`, `emberChest`; see `finds.md`. They come with the next rebuild.
- **Rooms for the Hundred Pills' two halls, made 2026-12-22, for the next rebuild:** in the plan add `"use": "pillHall"` to `hpHall` and `"use": "herbHall"` to `hpHerbs`. The kit must hold the new rooms first: today's shared kit rebuilt since 2026-12-22 (`grep -c "pillHall" art/models/steam/kit/kit.json` is not 0). Without it the hall opens on its old room and the report says `insides: no room for`. Pictures: first two rows of `structures/halls-new.jpg`.
- **Marks in the Glass Field, made 2026-12-22, for this land's next rebuild:** build the set (`build.py -- --set ember`, 15 seconds) and apply `finds.patch`, whose `Wonders.cs` part lights the two fires over the marks. One without the other puts the fires beside the marks.
The two people who walk into something, the two rain shelters lost, sound, and playing it by hand (nobody has).
