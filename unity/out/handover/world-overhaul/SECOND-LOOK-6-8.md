# A second look at lands 6 to 8

Written 2026-12-22 by a session that built none of them. I looked at every picture at full size and wrote my view down before opening the records.

- **Pictures, 141, all from the first round:** Frostpeak 38, Kunlun 40, Mirage Sands 45, in `unity/out/batch-frostpeak-kunlun-mirageSands-views-<land>/`,
  and 18 of the hidden finds in `unity/out/overhaul/g6a/finds/`.
- **Nothing was run or changed.** No game, Unity, Blender, build or test. A still picture cannot show movement, sound or feel, so none is claimed.
- Names below are picture names in the land's own folder. "Read" means I read the cause in the code, the plan or a report. "Guess" means I did not.
- **Weight:** *spoils* the place, *noticeable*, or *small*. **New** means I did not find it in the records.
- **Cost:** *land* = that land built again, *kit* = models built again in Blender, *pack* = only a new pack.

## The short answer
All three lands now look like places of their own, and the borders change softly from one to the next. The big views and most landmarks are good.
What spoils them is close up: two stone walks over water that look broken, a road sunk in a trench, and a poor first view of Frostpeak.
Those are all land work, so they can ride with the second round.

## Looked at again, 2026-12-22, after the second round
From the pictures in `unity/out/overhaul/n12-for-6-8/` (`round3/` and `finds/`; the lands were built again at 13:05 to 13:18). Only what those pictures show:
- **Cured:** the buried gate at the Cloudpiercer border (5), `f-cloud`: all its posts stand clear on their stones. The waystone at the split pine (6), `f-split-pine`: it stands on the mound. The Blank Stele (6), `f-stele`: it can be seen from its path. The palms in the buried court's doorway, `m-court`.
- **Can be judged now:** the First Step, `k-first-step`: a clear footprint in the stone, and good. `kunlunBones` and `sandBones`: both good and easy to read, though the sand on `sandBones` was paler than the ground (since changed in `5d36b55f`, not seen). `kunlunHollow`: a broken bit of wall at the gate's foot, clear from the south.
- **Still there:** the lantern at head height, `m-shop`. Jungle ferns at the Ember border under the cliffs (3), `k-cliffw`. Plain pale boxes at the halt (10), `k-cloud`. The yellow sand heap on grass (12), `m-jungle`. Summer clothes in the snow (6b), `f-warm`. The split pine as two bare spikes (6). The stepped shore (14), `sandChest-s`.
- **Still can't be judged:** `frostUrn` (trees in front) and `sandUrn` (inside the Watcher's crown). The stone walk on the ice (1) is only seen from the air, `f-town-air`, where it still turns at every few steps. Seafoot's road (7) and the arrival (4) are not in this set.

## Night and weather, looked at 2026-12-22, evening
From the 15:52 pack: all 16 pictures in `overhaul/n12a/mood/` and `folkcheck/folk-moGang.png`. Looking only, nothing run.

**The short answer.** Night is one of the best things in these lands, and snow and rain both look right. Pinewatch is the one dark village.

**Ranked**
1. **Pinewatch's houses are dark at night. Noticeable. Known fault (`poor-windows`), new here.** `n-pine`: four or five houses with barred windows and not one lit; two lanterns and a fire do all the work. The same windows glow warmly at Ramstone Camp, `n-camp`. *Cause, read:* Frostpeak's own copy of its house colours, `World/Built/frostpeak/steamKit_homesFrost.mat`, is from 12:59 and still points to the old light picture; the new one, with the bars lit, was made at 14:03. *Cost:* building Frostpeak again should cure it. No new mend.
2. **People and beasts turn almost black at night. Noticeable. New.** `n-pine`, `n-camp`, `n-town`, while the snow beside them is bright. The player's green robe is lost. *Fix:* a little more sky light or a soft edge light on people after dark. *Cost:* pack.
3. **Mo Gang can't be seen. Noticeable. New.** `folk-moGang`: his words show, but the player hangs before a window of the bell keepers' hall, above its fence, and nobody is there. The check says he is 0.0 m from his place. *Guess:* that place is inside the wall or the room. *Fix:* move him to the yard. *Cost:* read `Folk` first; pack if his place is only data.
4. **Ninewells' lanterns hang in the player's face. Noticeable. Known.** `n-bazaar`, `dust-hard`: the middle one covers the head. This is the picture people would take of that street.
5. **The stormy view at Ember shows a clear blue sky. Small.** `x-dust-ember2`: no dust at all. *Guess:* the view, or the border's own weather; the two Mirage storms are fine.
6. **Rain leaves the ground dry. Small. New.** `rain-horn`: good streaks and a grey sky, but no wet stone, puddles or drips. Pack.
7. **The tip of the tiger's tail comes away on a slope. Small. New.** `n-lakewalk`, `rain-horn`: the tail dips into the ground and its end lies loose beyond. Pack.
8. Summer clothes in the snow (6b) are still there, `snow-warm`, `n-town`: a straw hat and bare arms in a snowfall.

**The earlier findings**
- **1, the stone walks over water: cured from the air.** `walk-ice-air`, `walk-oasis-air`: clean corners and kerbs that join. They still turn often. On foot, nobody has looked.
- **"Not pictured at all"** can be struck out for night, dusk, snowfall and a sandstorm.
- `swordcliff-bench` is from high above and shows a pavilion and a cart, so the bench at the First Step (8) and the people at the cliff (9) still can't be judged.

**Good:** Frostmarch's lit windows on blue snow, `n-town`; falling snow, big and soft near and fine far off, `snow-hard`, `snow-warm`; the pavilion lit over the ice at dusk, `n-lakewalk`; the sand driving through Ninewells, `dust-hard`; Glasswind in a lighter wind, `dust-glass`; the bell and the arch at dusk, `dusk-bell`, `dusk-window`.

## The maker's own list: I agree
Roofs, paving, lantern height, house footings, Ninewells' houses, trees in front of landmarks. The clearest pictures of each:
- **Roofs:** edges that step and do not meet, `pine-st1`, `warm-st2` (Frostpeak).
- **Paving:** sand through the stones, `lamp-st2`; it also stops dead at a straight edge at the arrival, `arrive` (both Mirage).
- **Lanterns:** at chest height across the street, `bazaar-st2` (Mirage). The worst single street picture of the three lands.
- **Footings:** tall blank grey feet, `salt-st2` (Mirage), `fall-st2` (Kunlun); a corner off the ground, `pagoda` (Frostpeak).
- **Trees:** two palms in the doorway of the buried court, `buriedCourt` (Mirage); a dead tree before the ice sage, `sage` (Frostpeak); a pine in the ruined court, `court` (Kunlun).

## The five fixes most worth doing, not on that list
| # | Fix | Why | Cost |
| --- | --- | --- | --- |
| 1 | The stone walks to the lake pavilion and the oasis pagoda (finding 1) | The way to two of the best landmarks looks broken | Land, both. Kit too for a proper corner piece |
| 2 | Seafoot's border road (7) | One leaves Kunlun through a raw earth trench | Land |
| 3 | Frostpeak's arrival (4) | The first thing seen is a fence, a cart and the back of a house | Land (plan) |
| 4 | The buried gate at the Cloudpiercer border (5) | A gate half under a snow bank | Land |
| 5 | The rock seen from close by (2) | It stands right behind Frostmarch's streets | Pack, as I guess it |

## In more than one land

**1. The stone walks over water look broken. Spoils. New** (only its last 2.7 m, where a walker sticks in Mirage, is known).
Frostpeak `iceWalk`; Mirage `pagoda`.
- *Player notices:* slabs lie across each other at every bend, their joints running different ways. The low kerbs stop short and stand as loose blocks. From the shore the Mirage walk is a pile of offset steps.
- *Cause, read:* `OverTheWater()` in `FoothillsPlaces.cs` swings the walk hard from side to side on legs of about ten metres and lays straight 2.5 m slabs along each, with a square stone at the bend and no corner piece. Frostpeak has 11 bends over 88 m, Mirage 7 over 60 m. That the overlap at the corners is what we see is my reading of the pictures.
- *Fix:* fewer and gentler bends; better, a corner piece that joins slab and kerb.
- *Cost:* land, both; kit for the corner. Azure's walk to the Jade Mirror Pavilion uses the same code and was not judged here. Do not rebuild Azure for it.

**2. Rock looks unfinished from close by. Noticeable; worst behind Frostmarch. New.**
Frostpeak `town-st1`, `town-st2`, `bellHall`, `stele`, `terraceE`; Kunlun `swords`, `gate`.
- *Player notices:* huge white crack lines on grey, beside soft blurry blotches with no detail.
- *Cause, guess:* the rock's surface is drawn too large for a wall this near, and it fades badly into snow or grass.
- *Fix:* a finer rock surface close to the walker.
- *Cost:* pack, if the guess holds.

**3. Smaller things in more than one land.**
- Jungle ferns in the wrong places: Kunlun `b-cliffw`, `cliffPavilion`; Mirage `b-ember-back`. Bright green bushes on Frostpeak's snow, `pagoda`, `iceCave`. Small. The sheets say the wayside rule plants no fern, so these come from somewhere else (guess: the wild planting).
- The same sharp patches of cracked stone on every road and yard, and firs with long bare hooked branches low down (Frostpeak `springPine`). Small. The first is known from lands 1 to 5.
- A few small grey shards hang in the air by Kunlun's bent pines, `finds/kunlunBones-ne` (left), `finds/kunlunCairn-ne`. Small. New. *Guess:* loose pieces in a tree model, as the dead tree had.

## Frostpeak

**4. One arrives looking at a fence. Noticeable, close to spoils. New.** `arrive`.
- *Player notices:* a fence corner and a cart in front, the back of a house behind. The hold and its lake are not seen.
- *Cause, part read:* it is the real arrival, not a bad view point: the report gives 4098 E, 2800 N, and the plan asked for 4080 E. The builder moved it 18 m; why, I did not find.
- *Fix:* keep a clear spot on the street, facing the lake or the gate. *Cost:* land (plan).

**5. The Cloudpiercer gate is half buried. Noticeable. New.** `b-cloud-back`.
- The posts on one side stand in the snow bank beside the road. *Cause, guess:* the gate is wider than the ground cut for the road. *Cost:* land.

**6. Lone places that let their name down. Noticeable. New unless marked.**
- `splitPine`: the waystone stands half off the slope with its base in the air (land). The pine is two plain brown spikes (kit). Close to, its blue burn marks do show (`finds/frostHollow-s`), and that find is one of the best here.
- `bell`, `stele`, `terraceW`: from the path one sees a snow bank, not the place. The steep path to the bell and the terrace against its cliff are known.
- `iceCave`: a heap of round boulders, and the path does not lead to a mouth. Known as a small model.
- `springWarm`: a drying rack stands across the way to the water. Small.

**6a. Snowmelt has snowy roofs over bare earth. Noticeable. Known as a risk on the prep sheet; now seen.** `melt-st1`, `melt-st2`.
- White boards also lie at the house feet like loose planks, there and at `pine-st1` and `cold-st1`. *Fix:* the same houses without snow for this one village. *Cost:* kit and land.

**6b. People dressed for summer. Noticeable. New.** `town-st1`, `town-st2`, `warm-st1`.
- Straw hats, short sleeves and sandals in deep snow. *Fix:* warm clothes need figures the owner makes or approves, so this is a question for later, not for round two.

## Kunlun

**7. Seafoot's border road is a trench. Spoils. New.** `b-sea`.
- *Player notices:* steep earth walls with stretched cracks on both sides, and houses on their lip. The blossom valley behind it is lovely, which makes it worse.
- *Cause, guess:* the road is cut down to its slope while the village stays level beside it. Mirage's Saltferry has a milder one, `salt-st1`: a street along the foot of a bank.
- *Fix:* ease the banks back, or put a low stone wall along them. *Cost:* land.

**8. Things set in the way. Noticeable. New.**
- `cliffPavilion`: a waystone right before the steps and a tent against the side.
- `gate`: a stone lantern stands on the great stair itself. *Cost:* land (plan), both.

**9. Ruins with nothing leading to them. Small to noticeable. Partly known** (bare ground was on the sheet; stones and dead trees are there now).
- `hall`, `vows`, `lesson`, `bell`: grass right up to the steps, no path or paving. `vows` and `lesson` are the same ruin.
- `archRoad`: an arch in a field with no road through it.
- `swords`: the hundred swords are a fine idea, but the cliff is a plain block with straight sides, and two people sit on a bench with their backs to it.

**10. Plain or repeated pieces. Small to noticeable.**
- The cut stone at the halts and the quarry is plain pale boxes, `b-dust-back`, `b-cloud`, `crane`. New. Kit.
- Hornfold and Ramstone show many blank walls, and each door has the same ram skull, `horn-st2`, `camp-st1`. The sheet feared copies. From the air Ramstone passes; on foot it is the blank walls one notices.
- Hornfold's middle is a wide empty yard, `horn-st2`.

## Mirage Sands

**11. The desert reads as thin woodland. Noticeable. Known** ("scrub is sprinkled evenly"), **and still there.** `dunes`, `tomb`, `finds/sandBones-ne`, `sandUrn-ne`.
- Palms and black dead trees stand evenly over all the open sand. *Fix:* far fewer on the dunes, and clumps where there is water. This would do more for the land than any single model. *Cost:* land.

**12. One ruin, nine times. Noticeable. New.** All five `b-` pairs, `columns`.
- *Cause, read:* the plan places `sandColumns` at five border halts and four lone spots, with the same tent, rail, bench and waystone at each halt. *Fix:* one or two other ruins. *Cost:* kit and land.
- On the green borders its heap of yellow sand lies on grass, `b-jungle`, `b-wilds-back`.

**13. The buried caravan's sand is hard-edged. Noticeable. New.** `caravan`.
- The mounds under the bells are flat facets, paler than the sand round them. *Cause, part read:* they belong to the model in `dunes.py`. *Fix:* smoother mounds in the ground's own colour. *Cost:* kit. The bells and wagons are good.

**14. Smaller things.**
- A waystone stands before the Queen's Watcher's crown, `watcher`. New.
- The shore is a row of square steps, `finds/sandChest-s`. New. *Guess:* the ground's own coarse grid.
- Some townsfolk's clothes are nearly the colour of their skin, `bazaar-st2`, so from a distance they look undressed. New. A different cloth colour is enough.

## The hidden finds
| Find | Verdict |
| --- | --- |
| `kunlunCairn` | Very good. Tall, seen from afar, with something in its foot |
| `frostHollow` | Very good. A stump beside the burnt pine, as the hint says |
| `frostCairn` | Good from the south; its red strip shows |
| `sandChest` | Set well, in the reeds at the water's edge; only its top is in the picture |
| `kunlunHollow` | Only partly in the picture |
| `frostUrn`, `kunlunBones`, `sandBones`, `sandUrn` | **Can't be judged.** The find is out of the picture, or at its very edge |

At `kunlunHollow` the game says "You have not made the journey to Kunlun Highlands" to someone standing there. That is known and drafted (`finds-on-foot.patch`).

## What looks good
- **Frostpeak:** the hold, its frozen lake and the bell's height from the air (`town-air`), the valley (`wide`), Pinewatch and Warmwater's streets, the pavilions with their icicles.
- **Kunlun:** the bell in its arch (`bell`), the quarry with its crane (`quarry-air`, `crane`), the fallen gate and hall, Seafoot above the blossom valley (`seafoot-air`, my favourite of the 141), the stone pillars on the skyline.
- **Mirage Sands:** the Sundial (`dial`), the Queen's Watcher (`watcher`), the red rock window (`window`), which is now rock and not brick drums, the buried court's lions, Palm Gate and Saltferry from the air.
- **Borders:** snow into green, grass into sand, sand into Ember's red hills. I saw no hard colour edge.
- **Dead trees** look whole now: I saw no scraps hanging round them.

## Could not be judged
- **View points to move:** Frostpeak `springLow` (inside a tree), `terraceW`, `stele`, `bell` (a bank in front); `finds/frostCairn-ne`, both `frostUrn` (inside pines) and both of `kunlunBones`, `sandBones` and `sandUrn`.
- **The First Step**, redrawn as a footprint: `step` stands some 20 m off and I cannot make a footprint out. It needs a view from 3 m.
- **Not pictured at all:** night and dusk in any street, snowfall, a sandstorm, the insides of halls, houses, mines and dens, the Bell Under the Ice.
- **Many lone-place views** stand at a point worked out from the building's front, not on a path (the view files say so). They show the place, not how one comes to it.

## Left out on purpose
- **Settled:** camels at the caravan and a standing Queen's Watcher wait for models the owner makes. Named people and side stories are not picture matters.
- **Drafted already:** dark barred windows (`poor-windows`), a tree hiding an arch (`arch-trees`), shopkeepers, caves.
- **The bell's 45% path** is known, and the sheet says why it stayed.
