# A second look at the pictures of B1 (Red Dust)

2026-12-23, by a session that did not make them. I looked first and read the results and known issues afterwards. Everything here was seen by me, most of it at half size, the doubtful ones at full size. No game, build or Blender was run. "Read" means read in the code. "Guess" means just that.

Pictures: in `unity/out/overhaul/b1/`: `rooms-great2`, `gate-steps`, `gates`, `under`, `clouds2`, `incloud`, `smoke`; and `unity/out/batch-redDust-views-redDust`. All but `under` and `smoke` are from the pack of 14:27.

## In short

- **Tower of Six Roads:** good, by day and at dusk, outside and in.
- **Kilnrow's mine:** whole, and unlike the other mines. Its hall is very dark away from the lamps (14).
- **Caravan Rest:** the houses are good. **The new street cannot be judged:** no picture looks along it.
- **Clouds:** good. They wrap the peaks, thicken as one flies in, and take the colour of the hour. No square edge or hard cut in any still.
- **Gates:** good from outside. **The new steps are in no picture.** The check walked them, up and down in two gates: 0 wrong.
- **New faults: 13 to 15**, none of which should hold B1 up.

## New faults

| | What the player sees | Picture | Cause and cost |
| --- | --- | --- | --- |
| **13** | **The stream in Soul Valley's jade mine shines pale sky blue in the dark**, like a hole into daylight. It is in view from the entrance | `under/under-soulValley-mine-0-arrive` | Read, not tried (corrected by cleanup-1-4; I had first named `Water.shader`, which this water does not use): the stream wears `pondWater`, which `FoothillsPlants.cs` makes a plain smooth material with reflections, and nothing in the code turns the day sky's reflection down underground. Let `RenderSettings.reflectionIntensity` go to 0 with `deep` in `DayLight.Apply`. Pack only. The other caverns' pools wear the same water (`caverns.py:221`), so likely the same |
| **14** | **Kilnrow's hall is too dark** to make out what makes it Kilnrow's: the stacked bricks and the big jars are dim shapes, and the player is a black figure | `under/under-redDust-mineKilnrow-3-stand`, `-4-stand`, `-6-stand` | Guess: too few lamps near them. A lamp by the bricks and one by the jars. The lamps are in the cavern's own room (`caves.py`, `c.hang`): the caves set, "Make the rooms again" and a pack, no land build |
| **15** | **One end of Red Dust's longest bridge hangs over its bank.** The stone under the deck stops in the air as a wedge, with a gap to the ground. Small, seen from the river only | `redDust-longestBridge` (left end) | Not new in B1: the same in the picture of 17 December. Guess: the river is cut after the bridge's end is set. Needs Red Dust built again: only together with something else |

## Only the check's doing, not the game's

- **The person who lives there stands between the eye and the player** in six dusk pictures: `room-crossTower-1`, `customsHouse-3`, `redCornerTower-4`, `redGate-5`, and both dusk pictures of `gate-steps`. Guess: the check puts the player where that person spends the evening. In the game one could step aside.
- **The gate pictures are taken in one spot of the guardroom**, facing a brick wall. For the steps, a picture is wanted from the foot of a flight and one from its top.
- `rest-low` looks into a red tree (known, and still so at its new place), `gate-north-side` into a house corner, `caravanYard` onto a roof. `debtorsWell`, `gateOutside`, `street` and `milestone` have a roof or house in front.
- `customsHouse` among the views shows the ruined arch, not the customs house one can enter.

## Small, for whoever is there anyway

- The gates' and tower's red banners hang on red brick and hardly show.
- In the caravanserai a big lantern hangs before the merchant's face; in the mines some hang before a miner's.
- Lotus grows in the desert river.

## Known already, seen again

- Trees standing in pale water beyond Cloudpiercer's northern edge, with a dead straight border (`seaofcloud`, `fly-peaks-*`). Plain to see when flying. Drafted: `sky-and-beyond`, `3-land-beyond`.
- Blank boards over the gates and mine mouths. Blue-green stones in the carts outside the mines. Snow over Red Dust just after a jump (12).
- Pink blossom in Red Dust City (`gate-south-in`, `town`). Outside it the blossom by the long bridge is gone.

## Good

- **Red Dust reads as one land:** red walls, dry villages, mesas, red maples. The Salt Tower and the red arch stand well on their ground.
- **The three new caverns are places of their own:** the quarry with its cut blocks and wedge holes, the jade cleft with its walled-up niche and lamps, the war tunnels with black iron in pale beds.
- **Ore (8):** each mine I looked at now has its own colours, and they show plainly on the rock, in Red Dust and Ember too.
- **Smoke (9):** reads as smoke at noon and at dusk, from the street and from the air. At Leviathan Coast many chimneys lean the same way at once, which is right for wind.
- No thin black lines on bare ground in any of them.
- No mine or cave picture is tipped down by the mouse (11).

## Looked wrong small, is right at full size

- A figure on Caravan Rest's striped awning: they walk behind it.
- A gap under the trees beside the red arch: bare red ground.
- The white slot in Kunlun's quarry: the daylight at its mouth.

## Not judged

Caravan Rest's street; the gates' steps; anything that moves (clouds drifting, smoke, flicker); sound; frame times. Caves that differ from A1 only in their ore I did not go through again.
