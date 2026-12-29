# Patches for the land builds of Tuesday night (lands-6-8)

Made on the tip of `steam-lore`, 28 December 2026. One file for one land, in any order, `git apply` from the root of the project. They also go on together with `over-01` to `over-14`.
**Proven:** every file applies and every plan is still good JSON; each new spot was measured against the solid boxes, roads and heights of the lands as built on 28 December.
The editor code compiles with Ember's two small C# changes in it (0 errors).
**Laid out** outside Unity on a copy, for the seven lands worth a build, with and without the patch: no house, footpath, place, bridge, gate or kept place moved. New among the houses: `smithyFront` and `stallH` in Azure.
**Not yet:** built or seen. That trial ends before the props are set down, so whether each prop finds its room shows in the build report.
**Switch off:** leave the land's file out. For one piece, take out its line.

No house, footpath or kept place of today is moved. Nearly all of it is things set down last. Azure has two pieces with a floor of their own (`smithyFront`, `stallH`), which go down before the kept places are chosen; the trial shows that nothing moves for them.

**Worth a build of their own, in this order:** Frostpeak, Ember, Azure, Red Dust, Marsh, Soul Valley, Willowmere (only once `riceRack` is in the kit).
**Not worth one:** Kunlun, Mirage Sands, Coast, Venom, Isles, Fens. One to four small things each; put them on only if that land is built for something else.

| File | Rows | What | Look at after the build |
| --- | --- | --- | --- |
| `land-frostpeak` | L1992, L1949.2, L1962 | Four worn kneeling stones before the Frozen Sage; seven drifts and seven lanterns, benches and vats that had no room | Sage from the front; "NO ROOM FOR" at 16 before, about 3 left |
| `land-emberWastes` | L1858, L1881 | A crust of dark burnt ground under the Glass Field; trees and bushes off the lava's edge (`OffLava`, LandLava.cs); five pieces find room | `ember-moat-north2`; the Glass Field from 20 m; the report's "taken from the lava's edge" (0, or many hundreds, is wrong) |
| `land-venomJungle` | | One fire basket finds room | the report's "NO ROOM FOR" |
| `land-willowmere` | L1618 | Two rice racks at Millrace | needs `riceRack` from structures |
| `land-blackwindMarsh` | L1702 | Two eel traps at Eelgrass; eleven things find room | needs `eelTrap` from structures |
| `land-azureFoothills` | L1507, L1509, L1534 | The smithy, a night stall and five things find room | the smiths' lanes. Left out: the road shrine (226, -125.7) and two stalls (87.5, -64 and 76.5, -59); the only free spots near are closed yards |
| `land-redDust` | L1788 | Two money changers' fronts and nine things find room. Left out: a bazaar stall (2207.4, -1095.1), only a closed yard is free | money changers at 2136 E, -1037 N and 2471 E, -1055 N |
| `land-soulValley` | L2308 | Four bowls and the empty chair by the doors, four other things | Lantern Rest's doors |
| `land-leviathanCoast`, `land-thousandIsles`, `land-kunlun`, `land-mirageSands`, `land-ghostlightFens` | | One to four things each that had no room | the report's "NO ROOM FOR" |

Nothing was needed for the Battlefield, Cloudpiercer and the Wilds: every piece of their plans found its place, and the stele at the Long Stair is moved already.
Many of the things are the expansion's dressing. If `dress-into.mjs` writes those sets anew before the build, a file may no longer apply there: then leave that part out.

## Rows that the lands of 28 December already meet, on paper

The overhaul's sixteen land plans of round D2 are in `steam-lore` and built. The rows below are named in those plans and the pieces are in the built plan. **This is read from plans and reports, not from pictures:** `done` still wants a look. In the last column a part is still open. L1507, L1534 and L1788 were short of pieces that had no room; the patches above bring them.

| Land | In the built plan | In part |
| --- | --- | --- |
| azureFoothills | L1530, L1507, L1506, L1551, L1532, L1534, F029, L1510, L1509, L1515, L1489, L1493, L1301, L1495, L1556, L1559, L1555, L1328, L1359, L1360, L1362 | none |
| willowmere | L1613, F046, L1614, L1615, F046.2, L1599, L1493, L1301, L1630, L1651, L1642, L1638, L1328, L1360 | none |
| blackwindMarsh | L1726, L1684, L1688, L1700, L1707, L1708, L1704, L1706, L1493, L1301, L1328, L1359, L1360, L1362 | L1737 |
| redDust | L1785, L1780, L1770, L1493, L1301, L1796, L1788, L1801, L5388, L5394, L5375 | L1813.2, L1813.3, L1826 |
| emberWastes | L1906, L1884, L1872, L1873, L1871, L1874, L1869, L1877, L1860, L1856, L1493, L1301 | L1908 |
| frostpeak | L1964, L1976, L1966, L1973, L1971, L1978, F114, L1975, L1962, L1990.2, L1360, L1335, L1214.2 | L1969, L2005, L1949.2 |
| kunlun | L2035, L2059, L2045, L2057, L2055, L2056, L2071, L2082, L2037, L2053, L2050, L5448 | L2048, L2046, L2033 |
| mirageSands | L2122, L2123, L2166, L2129, L2147, L2130, L2132, L2135, L2127, L2114, L2141, L2112, L2149, L1446 | L2126 |
| leviathanCoast | L2211, L2250, L1386, L2198, L2225, L2224, L2218, L2240, L2210, L2228, L2212, L2213, L2216, L2223, L2221 | none |
| soulValley | L2324, L2320, L2299, L2282, L2284, L2286, L2303 | L2302 |
| venomJungle | L2421, L2383, L2376, L2408, L1359, L1418, L2368, L2364 | L2419, L2384 |
| thousandIsles | L2487, L2472, L2497, L2471, L2469, L2450, L1386, L2223 | none |
| ghostlightFens | L2540, L2544, L2552, L2553, L2560, L2577, L2557, L2561, L2598.1, L2556, L1359, L1360 | none |
| fallenBattlefield | L2667, L2655, L2627, L2653, L2651, L2636, L2646, L2635, L2640, L2625, L2638, L2641, L2639, L2647, L2661, L1301, L1359, L1360 | none |
| cloudpiercer | L2744.1, L2744.2, L2744.3, L2734, L2715, L2758, L2713, L1274, L2714, L1359, L1360 | L2744.4, L2744.5, L2756 |
| southernWilds | L2796, L2819, L1282, L2812, L2814, L1359, L1360, L2802.1, L2839, L2820, L1361, L1386, L1301 | L2813, L2800 |

## Held, waits for a word

- **The way to the great bell of Frostpeak (L1207, L1209, L1214.1, L1218).** The 45% path could only go if the footpath or the knoll changes. The plan that did so was taken out on 28 December because things of today moved, and the rule for this week is that no footpath moves. The snow bank is only in front of the old view point (4171 E, 2931 N, ground 168 m; the bell stands on 172 m). From 4172 E, 2945 N the ground is level with it: take the picture there.
- **The Frog Pools of Venom (L2351): `land-venomJungle-pools-HELD.patch`, do not put on without a yes.** Three of the four venom pools would stand about the middle of the hunting ground (26 to 28 m off). But they are kept places of today, so this breaks the week's rule. If it goes on: the ground must still be at 3734 E, -5596 N, the way to it dry, and the land's spots read anew.
- **The stone foot under the bell (L1953):** left out with it, since it was reckoned from the wider knoll.

## After Thursday

- L1624 raised footpaths between Paddyford's paddies: builder code.
- L1332, L4448, L1965 banks and ice in saw teeth: `FoothillsGround.cs`, changes every bank before the houses stand.
- L2067, L2065 the steps that show from the First Step: a ledge and code. L2069 the room under the sword court: a cavern, and the owner's word.
- L1996.2 the shut warm chamber behind the springs: a cavern. L1340 mine mouths alike: kit, all lands.
- L2706 the green sliver by a pillar's foot in Cloudpiercer: nobody has its spot in metres.
- L1876 scorched houses in Cinderforge: a new kit look.
- The reef shark's ground in the Isles, if `shark-by-what-stands` finds nothing in the next build either.
