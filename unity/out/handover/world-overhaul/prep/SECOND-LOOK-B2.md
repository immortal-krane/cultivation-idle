# Second look at B2: Azure, Willowmere, Blackwind, Frostpeak, Kunlun (24 December 2026)

By `second-look-1-5`. Pictures and reading only: no game, Unity, Blender or build. **Seen** = in a picture. **Read** = in the code. **Guess** = neither. A still proves nothing about motion or sound.
Pictures are under `unity/out/overhaul/b2/` unless a `batch-*` folder is named. Most were looked at small, the doubtful ones at full size.

## In short

- **Nothing seen that stops anyone playing.**
- **B1's faults:** the fair-day clouds, Soul Valley's stream and Kilnrow's hall are mended. The Red Gate's lantern was no fault.
- **The rice (pictures of 03:38): paddies from the air, a grass slope on foot.** Now fault 25.
- **The gates' new steps are right**, and Caravan Rest's street is good.
- **Ten new faults, 17 to 26.** 25 and 26 were added after the last pictures; 19 is better understood. Worst: an open door hides the player in small houses, and rooms show through gaps in the lake pagoda.

## New faults, worst first

| No. | What the player sees | Picture | What would mend it |
| --- | --- | --- | --- |
| 17 | **An open door leaf hides the player in small houses.** In Azure's farmhouse only the hair shows, in Kunlun's long house only the head; partly in Frostpeak's house A and Kunlun's house A. By day and at dusk. The check says PASS with "something between for 0.0 s", so it does not notice | `rooms-houses/room-farmHouseC-0-in.png`, `-1-in`; `rooms-kunlun/room-hmKunlunLongHouse-4-in.png`, `room-hmKunlunHouseA-8-in`; `rooms-frosthouse/room-hmFrostHouseA-1-in` | **Pack only (guess):** hide or thin the leaf when it stands between eye and player. The camera and the check both go by solid shapes (read); that the leaf has none is a guess. Closing the door behind the player would also do |
| 18 | **Lake pagoda (Willowmere): the rooms show through gaps between each roof and the wall above it.** Red chest, lanterns and the great lamp stand in two open strips. The gaps are old (sky showed through on the 20th); the rooms behind them are new. The Isles' pavilion in the ring uses the same model (read), so probably the same there | `batch-willowmere-views-willowmere/willowmere-lakePagoda.png`; before: `overhaul/p1/willow/` | **Kit, then the lands rebuilt:** a skirt of wall from each roof's top to the storey above. The walls start 4.5 m and 7.7 m over the terrace, the lower room's floor at 4.05 m (read: `willow.py` 199, `in_lakePagoda.py`). Reedmoor's pavilion is closed and right |
| 19 | **The sea off Cloudpiercer's coast ends in a straight slanting line from the air**, with pale emptiness beyond it, and pale squares near the shore. In the same picture the far land stops in an upright cut corner. Same family as Willowmere's western lake (known), but larger | `beyond2/north-coast-high.png` (clearest), `beyond/north-coast-high.png`, `beyond/cloud-north-high.png` | **Land beyond rebuilt (guess).** The sea is laid as small squares inside the world and four huge pieces outside, 9 km past its edge (read: `LandCoast.cs`, `PutSea`). So there should be water beyond the line. Guess: the line is where the huge piece begins, and it is missing there or drawn as pale as the sky |
| 20 | **Steep banks beside sights wear blurred, stretched rock:** both sides of Frostpeak's great bell, its pavilion and east terrace; left of Kunlun's wall of swords, beside its gate stair, and by the house at the sea; a grey smear right before Willowmere's Grandmother Willow. The willow's and the swords' were there before B2 | `batch-frostpeak-views-frostpeak/` `bell`, `pavilionW`, `terraceE`; `batch-kunlun-views-kunlun/` `swords`, `gate`, `b-sea`; `batch-willowmere-views-willowmere/willowmere-grandmotherWillow.png` | **Land rebuilt:** gentler banks there, or grass kept on small ones. Paint that does not stretch would mend all at once; whether that is pack only is a guess |
| 21 | **Gorgehead jade mine (Soul Valley) is still black away from its lamps**, and the player a black figure. The black-iron trenches (Fallen Battlefield) are milder: the way is clear, the player is black | `under/under-soulValley-mine-6-stand.png`, `-4-stand`; `under/under-fallenBattlefield-mine-6-stand.png` | A lamp or a little more light there, as was done for Kilnrow. Pack only or rebuild: not known |
| 22 | **Upstairs in the tall shops is bare**, and in Coldforge also dark, with smeared black timber on every wall. Kunlun's is lighter | `rooms-frosthouse/room-hmFrostShopTall-5-up.png`, `-up-night`; `rooms-kunlun/room-hmKunlunShopTall-12-up` | **Kit, then the lands rebuilt:** a lamp and a few things up there |
| 23 | **Blue flakes along the chipped plaster** upstairs in the evening. Small | `rooms-houses/room-resCommonG-4-up-night.png`, `-3-up-night` | **Pack only (guess):** the plaster's shine |
| 24 | **Willowmere's longest bridge:** pale square-edged pieces of water under the arches, and a green hump climbing one end. Small | `batch-willowmere-views-willowmere/willowmere-longestBridge.png` | **Land rebuilt (guess)** |
| 25 | **The rice hillsides look like plain grass slopes to somebody on foot.** Only threads of water show. Worst in Azure (none seen) and Blackwind; Kunlun shows one strip | `rice/rice-*-foot.png` | **Land rebuilt:** wider steps low on the slope, or darker mud banks so each step shows from below. See "Rice" |
| 26 | **The open sea in the south wears long upright smears from 250 m up**, like a wet curtain, and the sun's glitter is cut off along straight sides | `beyond2/wilds-south-high.png`, `jungle-south-high.png` | **Pack only (guess):** the water mirrors what is on the screen (read: the water shader); clouds drawn out long would look like this |

Past Frostpeak's north edge, near 3400 E, a mountain is drawn out into long folds (`beyond2/frost-north-low.png`, `edge-fly-frost`). `lands-13-16` found it and mends it with B3; I see the same, and it is the first thing one notices there.

Smaller still: an odd ring of foam in the lagoon where Soul Valley meets Willowmere (`beyond/meet-soul-willow.png`); Kunlun's gate stair has posts standing in overlapping pairs (`gate.png`).

## Are B1's faults mended?

| B1 | Now |
| --- | --- |
| Fair-day clouds dark like smoke | **Mended (seen).** White or cream with soft grey undersides, peach in the evening: `clouds/fly-azure-*`, `fly-peaks-*`, `fly-frost-*` |
| 13, Soul Valley's stream shines | **Mended (seen):** dark now. The Spring Cave's pool is dark teal and reads well |
| 14, Kilnrow too dark | **Mended enough (seen):** bricks, miners and the green coat can be made out. The floor is still dim |
| Red Gate's grey lantern | No fault, as the run list says. No new picture settles more |

## Rice: do the terraces still read as paddies?

Seen in the eight pictures of `rice/`, one hour of the day, one spot each on foot.

| Land | From the air | On foot, below it |
| --- | --- | --- |
| Frostpeak | **Yes**, the best: broad curved pools low down, threads higher up | Grass steps, no clear water |
| Kunlun | **Yes** | One strip of water and shoots, then grass |
| Azure | **Yes, thinner:** good pools below, narrow lines above | No: a meadow behind trees |
| Blackwind | **Weak:** short separate strips on a lawn | Hardly: thin bright lines; the people in the field help most |

- From below one always looks at the banks, so little water there is natural. The banks being the same green as the meadow is what hides the steps (my judgement).
- If only one land is mended, take **Blackwind**: it is weak from both places.
- Not judged: the view from the top of the slope, or from the path between the fields.
- Willowmere's level fields by Paddyford read clearly as paddies (`willowmere-paddyford.png`).

## The 12 asked for, and the second try

- **Caravan Rest's street: good**, from standing height too (`asked2/street2-*`). `street2-e` looks over a fence from outside the street.
- **The Red Gates' steps: right.** The south door has three stone steps down to the paving (`asked2/steps2-south.png`). The north door has none and needs none: the ground reaches its foot (`steps2-north.png`). Nobody is seen walking them.

## Good

- The new insides are furnished, and warm at dusk. Reedmoor's pavilion and the Blood Moon hall over the water are the best of them from outside.
- The mines' ores show their own colours. Frostpeak's lake and ice, Kunlun's quarry, Cloudrest and the markets look right.
- Beyond the border: hills, lakes and woods, no floating trees; Soul Valley's north and the meeting with Frostpeak look right. No ink lines on bare ground.

## Known already, seen again

Willowmere's western lake edge; the steep dip in Frostpeak at 3903 E, 2953 N; heavy storm flat grey from the air; blank boards over gates and mines; snow that does not lie.

## Only the check's doing

- A resident's hat fills some dusk pictures: they stand between the eye and the player.
- In Kunlun's quarry the camera sits behind a step and cuts off the player's legs (`under/under-kunlun-mine-6-stand.png`). A player could meet this too, but turning the view clears it (guess).
- Azure's falls, `step-above`, `springLow` and `stele` look into trees or slopes.

## Not judged

The four lands' story pictures (wiped before I came), anything that moves, sound, and how long it all takes to draw. `lighter` and `calm` were looked at on the small sheet only: nothing new there.
