# Six answers about the shared engine: what was found, and the plan

29 December 2026, by ex-shared. Read and written while the lands were building: **nothing here is compiled, tested or seen yet, except the beasts, which are measured.**

## 1. c71: the common beasts of Cloudpiercer and the Southern Wilds

**Why they are soft.** All eight copy the figures of creatures from the Sundered Monastery (`LAND_KIN` in `src/data/combat.ts`), which have six times a Nascent Soul cultivator's own health. On the Coast and the Battlefield the common beasts have twelve to nineteen times the health of a cultivator of their own realm.

From the balance report in `docs/` (older than today's code, one build, one seed; seconds are 60 divided by the kills a minute):

| Lands | Common beasts fall in | Middle |
|---|---|---|
| Thousand Isles | 26 to 120 s | 53 s |
| Ghostlight Fens | 22 to 86 s | 76 s |
| Leviathan Coast | 67 and 120 s | 93 s |
| Fallen Battlefield | 86 and 120 s | 103 s |
| **Cloudpiercer** | 24 to 33 s | **25 s** |
| **Southern Wilds** | 21 to 35 s | **29 s** |

So all eight are out of line, not one or two. Against the two lands just before, vitality of about twice would close the gap; it is to be tried in steps of a quarter, from 1.25 to 2.5.

**Measured on 30 December: see `LAST-LANDS-PROPOSAL.md`.** By `scripts/last-lands-report.test.ts`, in short parts of one worker each:

    npx vitest run scripts/last-lands-report.test.ts --mode lastlands --maxWorkers=1 -t "part before"

then "part monastery", "part x1.00" to "part x2.50", "part proposed" and "the tables", which writes `LAST-LANDS.md`. Three builds, two seeds.

- **Arriving:** the first stage of the land's realm, still in the gear and arts of the realm before. **Leaving:** its last stage, in its own gear. The same two for the lands before, one realm lower.
- **For each beast:** the time to fall, by hand too, health lost, heals used, falls; stones, path experience and goods an hour.
- **For the website:** the other places where a Nascent Soul cultivator can hunt (the Monastery and the Battlefield), to see whether anybody would still choose these two lands.
- **What comes to the coordinator:** each beast now, proposed, why, both cultivators, and the website.

**What the choice of figure touches**
- *Pay.* In this list "bulk" raises vitality, experience and stones together. The stones of a land's common beasts also set what its requests, orders, caches and finds pay (`landKillWorth`), so raising bulk would raise all of those for no more work. The script therefore raises vitality alone. The other side of that: stones, experience and drops an hour fall as the fights grow longer. The table shows by how much, and that is the real choice.
- *Both choices are measured* (the coordinator, 29 December): vitality alone, and vitality with the pay raised only so far that an hour brings what it does today, with what that does to a grudge, a hero's request, an order and a cache. The lean is the smallest step that is level with the two lands before, without paying more for the same work elsewhere. The table goes to the coordinator before anything goes in.
- *The website.* Same beasts, same fights. Whoever leaves the idle fight running there earns less an hour, and may walk over to the Monastery, whose creatures stay as they are.
- *One vault.* The Failed Ascendant also stands in the Sealed Reliquary (`src/data/roads.ts`), so that run grows longer too.
- Kings and terrors have figures of their own and do not move.

## 2. c79: the five things that stay

| Thing | Does it take a key? | Found by reading |
|---|---|---|
| Slower low flight over towns | no | Only the speed changes (`Walker.TownBelow`), by two fifths at most |
| The use key calls the mount | **yes** | It is last in the row (`Rig.cs`), after everything else that can be used. **One fault:** beside a person whose line has not come yet, it called the mount. Mended in `patches/shared-use-key-waits.patch` |
| Shelter in a storm | no | Walkers only; no key is read |
| Shy animals run | no | The use key draws the sword within 9 m of an animal, and the line on the screen says so first |
| Far sword riders | no | Shapes with no body to touch and no key |

**To be proven in the pack:** a press beside a person, a counter, a find, a seat, a task's mark, a ferry, a lift and a door, each with the mount 3 m away and again far off: the thing answers and `mount.Coming` stays false. Then the same in rain and beside a grazing herd.

## 3. c76: flying learnt at Foundation

**Places reached only through the air** (`src/steam/mapShipped.ts`): nine, and none in a land that opens before Foundation.

| Place | Land opens at | Another way |
|---|---|---|
| Door of the Frozen Sky, Roc's Sill, Thunder Terrace (Frostpeak) | Foundation | none |
| Sealed Abode, West Door (Kunlun) | Foundation | none |
| Rope Basket Library (Kunlun) | Foundation | its lift |
| The Woman Who Fishes Without a Line (Coast) | Core Formation | by boat |
| The Man on the Last Step, Star Needle (Cloudpiercer) | Nascent Soul | none |

The wreck in the Thousand Isles is also reached by flying only, by the owner's choice; that land opens at Core Formation.

**Tasks with rings to fly through:** only one has rings high in the air, "Once round the peak, standing" at Sword Peak, and it already asks for Foundation. All other rings lie on the ground, for riders, boats, the kite and the gaps.

**The early ways by the newest walking checks in `unity/out`** (28 and 29 December):

| Land | Lone places, ways cut short | Roads, ways cut short | Nobody without a way home |
|---|---|---|---|
| Azure Foothills | 0 of 164 | 0 of 164 | yes |
| Willowmere | 2 of 174: the way to the Crimson Bloodvine, there and back (a fence) | 0 of 200 | yes |
| Blackwind Marsh | 2 of 322: the walk to the Drowned Shrine, there and back (a street thing) | 1 of 208: back from the Ferrymen's Rope Shrine | yes |
| Red Dust | 0 of 156 | 0 of 212 | yes |

**Still to be walked before the gate, on World-e4 or later, without flying**
1. The start in the Foothills to the sect, the town and the first hunting ground.
2. All three stops above: can one go round? A person can turn where the check cannot.
3. Foothills to Willowmere, Red Dust and Blackwind over the borders, on foot and in the saddle.
4. Every task of the four early lands that asks for less than Foundation: its marks are reached on foot. The walking checks look at places and roads, not at each mark, find or herb.
5. The Azure and Blackwind figures again after tonight's build.

**Other ways to travel:** the mount, ferries, one's own boat, lifts, the road and the array by the map.

**Old saves.** The save keeps the last spot they stood on, so a cultivator below Foundation may wake on a peak they flew to. The map takes them, free and at once, to the town of the land their cultivation counts in, wherever they stand. Not while on the road, which ends by itself. To be tried: a save at Qi Refining on Roc's Sill, on an islet, and on a roof.

**The gate** is ready but off: `patches/shared-flight-learnt.patch`, with one new line to be read.

## 4. c84: grain, flour, one dish

Next batch of goods. Every name here is a draft for the coordinator.

| Step | In | Out | Worth, in and out (selling price) |
|---|---|---|---|
| The miller grinds, three hours | 6 Spirit Rice | 4 Flour, 2 each | 12 to 8 |
| One dish at the kitchen | 2 Flour, 1 Pale Honey | 1 Millrace Cake, 6, heals 75 | 7 to 6 |

- From grain to cake a loss at every step, so there is no loop, even with rice sold at the price it is bought for. It must hold against the cheapest market price too: `src/data/steamCrafts.test.ts` has that rule, and flour and cake join it.
- 75 is above steamed rice (50) and well under braised meat (220).
- Flour is one more line in the miller's list (`house.miller`), in every mill of the world.
- **The dish** goes among the kitchen's own recipes, since "Cook with what it has ground" opens that kitchen. The website shares the list and has no flour, so there the recipe must stay hidden, and it must not count as missing or be sold in a restaurant. That filter is new and is tested first. Two new goods need no change of the save.

## 5. c83: the mirror hall by hand

Waits until the friendly bouts are judged well in World-e4. The pieces that exist: a bout by hand (`FriendlyBout.cs`), a rival with one's own figure (`patches/rival-with-your-own-look.patch`, held), and eight rungs with a tell and a right way each (`soulValley:lampMirror.floor`).

1. **Looks:** a rung may ask for the look "self"; the eight rungs get it, behind an approval that is empty.
2. **Tells:** the page before the bout keeps its line. In the bout the rival has to *show* it: in a hurry it strikes early, polite it waits, by guard it holds. Today a chosen way only changes how many blows each can take. This is the real work, and is tried on the first two rungs before the other six.
3. **Resets:** lost, walked off or closed in the middle: the rung stands as before, nobody is hurt, and one stands where one stood. Closing the game in the middle does not count today; that stays.
4. **Pay:** once for each rung (`takeStep`), and only so many bouts a day, as now. To be tested: won again, won on the page and then by hand, and two presses for one bout.
5. **The page stays** the way in, and the way to fight, until all eight are proven. Then the coordinator decides.

## 6. c82: one cave seat, after this version

Plan only. The save stays at 172 now.

- **One line in the save:** the id of the chosen cavern and the day it was chosen, or nothing. The next number of the save, with a step that gives every old save "nothing".
- An id nobody knows is read as nothing, never as a fault, so a cavern that is renamed or taken out loses no save.
- It gives what sitting there gives today. No store, no rooms, no income, no second home.
- Choosing another gives up the first, free. The cave abode and its layout are not touched.
- **To test:** a save of 172 opened, saved and opened again; the abode's layout the same before and after; the same save in the website and in the Steam game, in both directions; and what an older game does with the newer save, which has to be looked up first.
- The goods list for the box in the Iron Abacus (E058.2c) wants a place in the save too. Both go in one step.
