# A second look at lands 1 to 5

Written 2026-12-22 by a session that built none of them. I looked at the newest pictures at full size and wrote my view down before opening the
records. Only `VISUAL-STANDARDS.md` and the run logs beside the pictures were read first.

- **Pictures:** Azure, Willowmere, Blackwind and Red Dust from `unity/out/overhaul/x1/` (2026-12-22, about 04:00 to 05:00, the first pack of the
  clean-up). Ember Wastes from `unity/out/overhaul/w1/land/` (2026-12-21, 23:27 to 23:33). `x1/f/` was still empty then; **the second pack is judged in the last section**.
- **Nothing was run or changed.** No game, Unity, Blender or test. A still picture cannot show movement, sound or feel, so none is claimed.
- Paths below start at `unity/out/overhaul/`. "Read" means I read the cause in the code or the model file. "Guess" means I did not.
- **Weight:** *spoils* the place, *noticeable*, or *small*. **New** means I did not find it in the records.

## The short answer
The big views are good, some very good. What still looks unfinished is close up: broken dead trees, bare caves, flat fire, and Ember's named wonders.
Most of these are shared models, so one fix helps every land.

## The five fixes most worth doing
| # | Fix | Why | Rides with the Ember rebuild? |
| --- | --- | --- | --- |
| 1 | Mend the dead tree model (finding 1) | One small model fix. Seen in Azure, Red Dust and over the Willowmere border, and all over Ember | **Yes. Do it first** |
| 2 | Finish the Ash Colossus, the First Furnace and the glass (12, 13, 14) | Named wonders that look like plain shapes | **Yes**, with a kit build. The glass marks are planned already |
| 3 | Real-looking fire (3) | Ember is the land of fire and its fire is flat tiles | **Yes**, same kit build |
| 4 | Give the cave walls and floors a surface (2) | Every cave looks like a prototype inside | Kit build and pack. Not a land matter, but can share the pack |
| 5 | Willowmere's landing: ground sticking up through the paving (8) | It spoils the first spot one stands on there | **No.** Needs a Willowmere rebuild |

Also cheap to ride with Ember: paving at the pill sect's hall (15), one or two different gates and halts (16), lit windows at Slagfoot (17).
The drafted `arch-trees.patch` and `emberhook-pine.patch` cure two faults I also saw.

## In every land, or most

**1. Dead trees fall to pieces. Noticeable; close to spoils in Emberhook. New.**
`w1/land/w-hook-street2.png`, `w-hook-street.png`, `w-salt-road.png`, `w-smelterSlagfoot.png`; `x1/perch-shots/hunts-page-over-blow.png`, `hunts-walk-home-end.png`; `x1/land/x-dust-ember.png`, `x-soul-willow.png`.
- *Player notices:* dark shards hang in the air round the branch ends, even from a few metres.
- *Cause, read:* it is in the model. `Assets/Models/trees/deadTree.gltf` has 30 separate pieces: two make the tree, the other 28 are scraps of 2 to 10 triangles. On a 5 m tree they float 3 to 37 cm from it.
- *Fix:* take the 28 scraps out, or join them on. The web game's `deadTree.glb` has the same name and may have the same fault; I did not check it.
- *Rebuild:* the near trees point at this model, so a pack may be enough. The far pictures of trees are baked with the land, so they change at a land's next rebuild.

**2. Caves are bare inside. Spoils. New.**
`x1/under/under-hermitCave-1-meditate.png`, `under-springCave-2-herb.png`, `under-den-1-lair.png`, `under-den-4-lair.png`, `under-mine-1-ore.png`.
- *Player notices:* walls and floor are big plain grey triangles. Den bones are sticks and balls. The Spring Cave's lotus stands on dry mud and its pool is flat blue. The Hermit's cave is nearly empty.
- *Cause, partly read:* `caverns.py` carves the rock in 0.6 m cells with hard edges. That gives the triangles. Why the rock's painted surface does not show, I did not find.
- *Fix:* smoother or finer rock, a painted stone surface, damp and moss, better bones.
- *Rebuild:* the kit's caverns and a pack; no land's ground has to change, as I read it.

**3. Fire is a flat coloured shape. Noticeable. New** (the First Furnace being cold is known).
`w1/land/w-gate-kunlun-in.png`, `w-border-mirage-air.png`, `w-smelterSouth.png`, `w-hpFurnace.png`, `w-firstFurnace.png`, `w-night-slag.png`.
- *Player notices:* gate beacons are plain yellow cones, and furnace mouths and lamps are flat orange blocks. At night they are bright squares.
- *Cause, read:* in `ember.py` each is one cone or box in a single glowing colour.
- *Fix:* a small flame with two or three colours, dark coals and a softer edge.
- *Rebuild:* kit build, then Ember.

**4. Shopkeepers stand in front of their shop, not behind the counter. Noticeable. New.**
`x1/land/kiln-shop.png`, `cinn-shop.png`, `salt-shop.png`, `dust-porter.png`; `w1/land/w-slag-counter.png`, `w-ford-counter.png`, `w-salt-counter.png`.
- *Cause, read:* `Keepers()` in `FoothillsPeople.cs` and its twin in `FoothillsVillagePeople.cs` put the keeper just outside the shop's front, facing the street. Market stalls do it right: there the keeper is behind.
- *Fix:* stand them behind the goods where the shop is open. Check first that there is room.
- *Rebuild:* each land. Worth having in Ember's rebuild and every new land, not worth four rebuilds alone.

**5. A broken line along the land borders. Small on grass, noticeable on the river. New.**
`x1/land/x-dust-ember2.png`, `x-ember-dust.png`, `x-willow-soul.png`, `xa-marsh-field.png`; on water `x1/land/x-dust-frost.png`, `xa-dust-frost.png`.
- *Player notices:* a row of tiny dark squares and a thin pale line across grass and road. From the bridge to Frostpeak a straight brown bar lies across the whole river. It was there before the clean-up too.
- *Likely cause:* `SeamTile` in `LandTint.cs` hangs a strip of ground along exactly these edges, level with the ground, so the two may fight to be seen. The strip and its place are read; that it is what we see is a guess, more so on the river.
- *Fix to try:* lower the strip's top by a few centimetres and leave it out under water. Prove it in the editor before any rebuild.
- *Rebuild:* the lands on both sides.

**6. Falls look like flat white sheets from afar. Noticeable. Known; `PRIORITIES.md` calls the lower sheet done, but I still see it.**
`x1/views/fly-sect-01.png`, `fly-sect-02.png`, `x1/land/sect-lantern.png`, `x1/night/n-4-sectRoad.png`; `w1/land/w-ford-street2.png`.
- *Player notices:* a white rectangle with straight sides. In `fly-sect-02` a straight-cut grey slab stands beside the right-hand fall.
- *Fix:* uneven edges, gaps where rock shows, mist at the foot. The water's look needs a pack; the slab needs an Azure rebuild.

**7. Smaller things seen in several lands. All small. New unless marked.**
- Signboards on shops and halls are blank (`kits.py` draws a plain board: read).
- The card at the top left keeps the land's name inside some towns: `w1/land/w-salt-street.png`, `w-hook-street.png`; over the sect it says "Cloudrest City" (`x1/views/fly-sect-00.png`).
- Red and green trees have hard, jagged edges; far ones are flat blobs.
- The same sharp patches of cracked stone repeat on every road.
- Rain is drawn as thick grey bars (`x1/walk-again1/road-1-2.png`).
- At night the player is close to a black shape (`x1/night/n-2-sectRoad.png`).

## Willowmere (land 2)
**8. Green ground sticks up through the paved landing. Spoils that spot. New.** `x1/land/land-willow.png`, `land-willow-air.png`; the same in `x1/before/land-willow.png`.
- *Player notices:* sharp green fins cut through the stones and the steps; steps, planks and rails do not meet cleanly.
- *Cause:* a guess. The stone strip is laid level between points and the ground bulges through between them.
- *Fix:* press the ground down under the paving and steps. **Willowmere rebuild.**

**9. Wide plain lawn outside the town, and houses in rows. Noticeable. Known** (the house styles are open question 21). `x1/walk-again1/road-1-2.png`, `x1/land/xa-willow-azure.png`.

## Azure Foothills (land 1)
**10. The river's edge at the city. Noticeable. Partly known.** An Azure rebuild for all of it.
- Large bare, lime-coloured banks with torn, blurred ground (`x1/land/land-azure.png`, `x1/landing/road-0-0.png`). New.
- The river bridge's stone end tapers to a point in front of the bank (`x1/views/river-bridge.png`). New.
- The house on a tall blank grey foot (`x1/land/land-azure-s.png`). Known; left by an earlier session's judgement.
- The landing's step up. The new log still says STUCK there (`x1/after.txt`), and `x1/landing/road-1-1.png` shows the player under the deck. Known.

**11. Smaller things.**
- From about 1 km up, part of the walled city is empty green field (`x1/views/air-valley.png`). Noticeable when flying. Known in `VISUAL-AUDIT.md`, missing from `KNOWN-ISSUES.md`. Likely cause: `TileStreamer.cs` loads full tiles only within 770 m, and beyond that there is only bare far ground.
- Cave mouths are boulders on a lawn with a flat black back wall (`x1/under/under-hermitCave-mouth.png`, `under-den-mouth.png`). Noticeable. Partly known.
- The sect's lower courts are halls on bare lawn; the ground is stretched beside the stair (`x1/views/sect-gate.png`). Small. New.
- A lantern pole stands in the mouth of the road at the sect bridge (`x1/land/sect-lantern.png`). Small. New.

## Blackwind Marsh (land 3)
No large fault in what was pictured. **It would not need a rebuild for anything here.**
- The road at the water's edge is a straight red strip through a mud bank, and a tree stands in a pond (`x1/land/xa-marsh-field.png`). Small. New.
- Two lantern posts overlap in the street (`x1/land/reed-st2.png`). Small. New.
- Border country looks like a sunny meadow (`x1/land/x-marsh-willow.png`, `x-marsh-fens2.png`). The plan makes these edges drier on purpose. Whether the *middle* feels like a dark marsh cannot be judged: nobody pictured it this time.

## Red Dust Crossroads (land 4)
- The three village shops are one building with the same goods in the same row (`x1/land/kiln-shop.png`, `cinn-shop.png`, `salt-shop.png`). Noticeable once two are visited. New. Needs a rebuild.
- A ruined arch stands alone on green lawn at the Azure border (`x1/land/xa-dust-azure.png`). Small. The green there is known.

## Ember Wastes (land 5)
Everything here can go into the rebuild that is planned. "Kit" means the model is built again in Blender first.

**12. The Ash Colossus looks unfinished. Spoils it as a wonder. New. Kit.** `w1/land/w-ashColossus.png`, `w-smelterSouth.png`.
- *Player notices:* a smooth plain grey body, block hands, three flat orange sticks for cracks. From its own viewing spot the head is cut off.
- *Cause, read:* `ash_colossus` in `ember.py` is a few round lumps and boxes in one plain grey.
- *Fix:* cracked stone, folds in the robe, a real face and fingers, glow set down inside the cracks, and a viewing spot further back.

**13. The Furnace of the First Pill. Noticeable. New, but for the missing glow. Kit.** `w1/land/w-firstFurnace.png`.
- *Player notices:* a huge plain olive pot with orange panels and a yellow cone under it, on nearly bare sand. Its top is out of view.
- *Fix:* carved bands, soot and heat marks, a real fire, and a court of old stone round it.

**14. The glass does not look like glass. Noticeable. Partly known. Kit.** `w1/land/w-glassCrater.png`, `w-glassCrater-air.png`, `w-glassField.png`, `w-widowCrater.png`.
- *Player notices:* plain dark cones round a flat painted sun, on level ground. There is no hollow, so it is not a crater.
- *Cause, read:* `glass_crater` uses one plain colour with no shine, and a disc almost level with the ground.
- *Fix:* shine and paler edges on the blades, a sunken middle with a raised rim. The planned marks alone will not cure this.

**15. The Hundred Pills sect stands on bare ash. Noticeable. New.** `w1/land/w-hpHall.png`, `w-hpFurnace.png`.
- The hall itself is handsome, but it has no court, wall or paved way. The planned rooms inside will not change that. *Fix:* a paved court joining hall, furnace and herb hall.

**16. The same things again and again. Noticeable. Partly known.**
- One gate model on every road, standing alone so that anyone walks round it (`w1/land/w-gate-*.png`). *Fix:* rocks or a low wall at each side.
- Every halt has the same tent, stone, bench and rail (`w1/land/w-halt*.png`). The sheet tent seen flat-on is a blank rectangle.
- Four smelters are the same, with no smoke in any picture (`w1/land/w-smelter*.png`).
- Village streets show the blank sides of the same grey houses (`w1/land/w-slag-*.png`, `w-ford-street*.png`).

**17. Slagfoot is dark at night. Noticeable. New.** `w1/land/w-night-slag.png`. Only the inn, the gate and the furnace are lit. *Fix:* some lit windows and lamps.

**18. Cinderforge's square. Noticeable. New.** `w1/land/w-street.png`. The stone road lies over the tiled square and both end in ragged edges. *Fix:* one clean edge.

**19. Smaller things.**
- Bright ferns, flowers and leafy green trees on ash (`w1/land/w-farm3.png`, `w-farm4.png`, `w-border-isles-air.png`). Partly known.
- A mound of earth in Slagfoot's gate (`w1/land/w-slag-air.png`), and houses on tall blank stone feet (`w-slag-road.png`, `w-bridge-kunlun.png`). New.
- A red tree hides one leg of the Rainy gate (`w1/land/w-gate-rainy.png`), and a green pine in Emberhook. Known, both fixes drafted.

## What looks good
- **Ember:** the city from the crater's rim at dusk (`w1/land/w-crater.png`), the best picture of the five lands. The bridge over the lava (`w-bridge-kunlun-mid.png`), Cooling Ford from the air (`w-ford-air.png`), Saltash's market street (`w-salt-street2.png`).
- **Azure:** the avenue, the market by day, dusk and night, the city and the sect from the air (`x1/views/avenue.png`, `market-*.png`, `fly-town-*.png`, `fly-sect-00.png`), the lantern-lit road (`x1/night/`), the lake and its bridge (`x1/views/lake.png`), and Greymane.
- **Blackwind:** Reedmoor, on foot and from the air (`x1/land/reed-st1.png`, `reed-air.png`). It has the most character of any small town here.
- **Red Dust:** the city corner (`x1/land/dust-porter.png`), the mesas (`x-field-dust.png`), the bridge toward Frostpeak apart from its brown bar.
- **Willowmere:** the town from the air (`x1/land/land-willow-air.png`) and the willow road (`x-willow-soul.png`).
- **Borders:** the ground now changes colour softly. I saw no hard colour edge.

## Important places with no new picture
Older pictures of some exist; these are missing from the newest sets.
- **Willowmere:** any street, the market, the lake shore, night, the mill, Grandmother Willow, the worn yards just made. The least-seen land.
- **Blackwind:** the open marsh in its middle, night, the Blood Moon halls, the Nine Serpents, the piers on foot.
- **Red Dust:** the city's main street and crossroads, night, any village street, Mapleford, the caravan yards, the well.
- **Azure:** the falls from below, the sect's front gate, side streets, the river at night, the top of the landing. `falls-00` to `02` and `stream-falls` show no fall.
- **Ember:** Cinderforge by day, lava close up, village streets at night, inside any hall. The Colossus and the First Furnace from where the whole can be seen.
- **Caves:** the newest pictures show only Azure's.

## Left out on purpose
- **Settled by the owner:** Willowmere's guards, no new mines, no rooms in the Blood Moon halls, Red Dust's dust houses. The mill wheel's side is still an open question, so I took no side.
- **The Cultivate button** looks unreadable in `x1/perch-shots/hunts-page-over-blow.png`. I think the picture caught the page while its colours were still fading in: the other buttons are not their proper colour either. Look once in the game; change nothing on this picture alone.
- **The crash** noted in `x1/after.txt` during a walk from Azure to Blackwind is not a picture matter, but should not be forgotten.

## 2026-12-22, the final pack of lands 1 to 4
Pictures: `x1/f/` (`land` 53, `night` 7, `den-shots` 19, `landing` and `landing-trip` 2 each). `perch-shots` holds copies of six den pictures, and `under` holds
only a log. All judged at full size before the maker's records (`244623e2`) and `prep/faults/faults.md` were opened. Nothing was run. "Drafted" means a patch
or a mended model exists but is not in this pack.

### 1. New, or worse
**Nothing visible got worse.** Laid over the first pack's pictures at a small size, 51 of the 53 land pictures and all 7 night ones show no difference. The other
two are Reedmoor's streets, which look the same but for light and passers-by. So the points below were in the first pack too; I missed them.

| What the player sees | Where | Weight | Cause |
| --- | --- | --- | --- |
| The way into the Wolf's Den looks like a dead end from close by: a flat near-black wall with grass blades along its foot. Nothing says one can walk on | `den-shots/hunts-cave-refused.png` | noticeable | Read: the dark at the back is the doorway itself (`Underground.cs`, line 2). Guess: the grass belongs to the lawn the cave stands on. The cave draft does not mention either |
| A green slab of ground stands up at the mouth of Willowmere's canal, by the stone bank | `land/t-air.png`, right edge | noticeable | Guess: the same as finding 8, ground higher than the stone |
| The road turns back on itself in a sharp V at the Willowmere and Azure border, and has a kink at the Red Dust and Ember one | `land/xa-willow-azure.png`, `xa-dust-ember.png` | small | Guess: each land draws its own half, and only the ends are made to meet |
| Greymane fills the screen and hides the player when they stand close to him | `den-shots/hunts-wall-terror_azureFoothills.png` | small | Guess: the camera does not draw back for a big beast |
| The banyan's hanging roots break into loose drops under the crown | `land/x-azure-willow2.png` | small | Guess: the model, as with the dead tree |
| A faint wide ring lies on the sand on Ember's side of the border | `land/xa-dust-ember.png`, left of the middle | small | Not known |
| The bank beside the road at the sect bridge has a hard, straight edge | `land/sect-lantern.png` | small | Guess: the ground is cut coarsely there |

### 2. The earlier findings
| Finding | Now |
| --- | --- |
| 1 dead trees, 2 caves, 3 fire, 4 shopkeepers, 12 to 17 Ember | **Drafted.** 1, 2 and 4 still show here. No picture of fire or Ember's inside |
| 5 dotted line on borders, brown bar on the river to Frostpeak | **Still there** (`land/x-dust-ember2.png`, `x-willow-soul.png`; bar: `x-dust-frost.png`, `xa-dust-frost.png`). No patch; a likely cause and an editor check are in `faults.md` section 21 |
| 6 the falls | **Still there** by day, a flat white sheet (`land/sect-lantern.png`); better at night. The grey slab beside them **can't be judged** |
| 7 blank signboards, jagged trees, repeating cracked patches, player black at night | **Still there** |
| 7 rain bars; the sect showing the city's name | **Can't be judged.** In the streets pictured, the card names the right town |
| 8 Willowmere's landing, ground through the paving | **Still there** (`land/land-willow.png`, `land-willow-air.png`). No patch; see section 21 |
| 9 Willowmere's plain lawn and house rows | **Still there** (`land/t-air.png`) |
| 10 Azure's landing, the step one stuck on | **Cured.** The planks now run down into the bank (`land/land-azure.png`), and `f/landing-trip.txt` passes there and back, stuck 0 times |
| 10 bare banks, the bridge's end, the house on a blank grey foot | **Still there** (`land/land-azure.png`, `landing/road-0-0.png`) |
| 11 cave mouths, the sect's bare lower courts, the lantern pole in the road at the sect bridge | **Still there** (`night/sect-gate.png`, `land/sect-lantern.png`) |
| 11 the city looking empty from 1 km up | **Can't be judged** |
| Blackwind: red strip through the mud, tree in the pond, posts in the street | **Still there** (`land/xa-marsh-field.png`, `reed-st2.png`). It is three posts in a row, not two |
| Red Dust: three shops alike, the lone arch | **Still there** (`land/kiln-shop.png`, `cinn-shop.png`, `salt-shop.png`, `xa-dust-azure.png`) |
| 18, 19 and the rest of Ember | **Can't be judged**, not in this pack |

`f/landing.txt` says FAIL on the way back. That is the check, not the game: it started the player under the planks. The maker's records say the same.

### 3. Pictures that matter most next
Names in brackets are views already written in `../batch/views/<land>*.txt`, so they only need running. Take the drafted fixes first, or the pictures repeat old faults.
1. **Inside the caves**, once the cave patch is in: the Spring Cave, the Hermit's, the den's lair, the Foothills mine and Kilnrow's red one. Add the den's doorway from 3 m, inside and out.
2. **Willowmere on foot:** the main street by day and night (`t-bridgeSt`, `t-night`), the north quay (`t-northQuay`), the mill (`w-mill`), Grandmother Willow (`w-willow`), and one fenced yard close up. The town has only been seen from the air and at its landing.
3. **Blackwind's middle:** the Nine Serpents (`stele-south`), the Blood Moon halls (`blackwindMarsh-bloodMoon`), the long walk (`blackwindMarsh-longWalk`), mist (`blackwindMarsh-fog`), Reedmoor at night (`reed-night`), and its piers on foot (no view yet).
4. **Red Dust's city:** the main street by day and at dusk (`tea`, `redDust-street`), the gate (`redDust-gateOutside`), the caravan yard (`redDust-caravanYard`), Mapleford by day and night (`maple-st1`, `maple-night`).
5. **Azure:** the falls from their foot and from the air beside the right-hand fall (the slab), the city from about 1 km up (`air-valley` is near it), the sect gate by day (`sect-gate`), the river at night (no view yet).
6. **Rain**, once in any town street.

For anything a player walks past, use a `stand` view at walking height. Most of what was wrong here showed only from there.

## 2026-12-22, evening: the caves, the den and the hunts
From the 15:52 pack. `U` = `overhaul/n12a/under/` (23 of 25 pictures opened), `H` = `huntscheck/` (9 of 9), `HD` = `huntscheck-den/` (9 of the 12 made today). Looking and
reading only, nothing run. The cave check has pictures of Azure's four caves only; the other lands' caves passed it (`under.txt`) but nobody has a picture of them.

**The short answer.** The caves are much better and no longer bare grey triangles, and the way into the den now reads as an opening. One new fault spoils them:
fine stepped lines all over the walls, like a contour map. It is in the shader, so it should need only a pack.

### Ranked
1. **The cave walls are covered in fine stepped lines. Spoils. New.** `U/under-mine-3-ore`, `under-mine-5-ore`, `under-den-2-lair`, `under-springCave-0-arrive`, `HD/hunts-cave-after`.
   - *Player notices:* rings and bands like a contour map or wood grain, on every wall in reach. Worst within about three metres and just inside each entrance. From further off they fade and the rock is good, `under-mine-8-stand`.
   - *Cause, guess:* the bumps are worked out in `Cave.shader` by comparing two points only 4.5 cm apart (`e = 0.045`), from places counted in thousands of metres. The rounding at that size may show as steps, and the stepped light (`StepLight`) would sharpen them. `Rock.hlsl` does the same at arm's length with 5 cm, so cliffs close to are worth a look too.
   - *Try:* count the place from a whole-metre point near the cave, not from the world's middle; or a wider `e`. *Cost:* pack.
2. **The floor meets the wall in a saw-tooth line of big flat triangles. Noticeable. New.** `under-hermitCave-1-meditate`, `under-den-1-lair`, `under-den-2-lair`, `under-mine-9-stand`. *Fix:* loose stones and earth along the foot of the wall. *Cost:* kit.
3. **The Spring Cave's water is a flat plain blue sheet. Noticeable. Known (2).** `under-springCave-1-meditate`, `under-springCave-3-pool`. No ripple, no light on it, a hard cut edge. The lotus at the back still stand on dry earth, `under-springCave-2-herb`. The stepping stones and the lit back wall are good. *Cost:* kit; or pack, if it can use the game's own water.
4. **A pine's branch lies across the player in a fight. Noticeable. New.** `H/hunts-art`, `H/hunts-burst`: bare hooked branches and a trunk stand between the eye and the fight. *Fix:* fade a tree that stands between the two, or give the firs no branches below head height. *Cost:* pack for the fade, kit for the tree.
5. **The den's bed is a plain tan disc with a hard edge. Small. Known (2).** `under-den-1-lair`, `under-den-2-lair`. Straw or fur, thinning out at its rim. Kit.
6. **The ore is plain coloured lumps stuck on the wall. Small. New.** `under-mine-3-ore`, `under-mine-5-ore`. It is easy to find, which is worth keeping. Sink it in, with a few cracks of the same colour round it. Kit.
7. **The beast is hidden by the player when one faces it. Small. New.** `H/hunts-fight`: only the serpent's head shows. A camera a little to one side in a fight would do it. Pack.
8. **A Level 8 serpent is "Weaker than you" to a Level 6 player. Small. New.** `H/hunts-fight`. It may well be right by strength, but reads as a mistake.

### Against the earlier findings
| Earlier | Now |
| --- | --- |
| 2, caves bare inside | **Mostly cured.** Blocks of rock, packed earth with stones, bones with knuckles, skulls with a muzzle and horns, `under-den-1-lair`, `under-mine-8-stand`. The Hermit's Cave is still nearly empty: a seat and a slab with a bowl, `under-hermitCave-1-meditate` |
| The den's flat near-black wall | **Cured in shape.** A paler rough arch, a stone at each side and real dark beyond, `HD/hunts-cave-refused`; it reads well from 20 m, `HD/hunts-walk-home-end`. Grass still grows in the dark until Azure is built again (faults.md, 22) |
| Cave mouths are boulders on a lawn | Still there, `under-hermitCave-mouth`, `under-springCave-mouth`: plain grey blocks, with thin gaps beside the new arch |
| 1, dead trees falling to pieces | The ones round the den hold together in these pictures, `HD/hunts-walk-home-end` |
| Greymane fills the screen | Not tried here. At a few metres he looks splendid |

**Good:** the Wolf King and the ring that warns of a blow, `H/hunts-king`, `H/hunts-wind`; being driven off ends at a fine gate, `H/hunts-driven`; the sword flight, `HD/hunts-over-den`.
**Can't be judged:** the mouths of the den and the mine (`under-den-mouth` and `under-mine-mouth` look at the ground); caves outside Azure.
