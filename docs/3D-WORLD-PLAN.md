# The 3D world: a real cultivation world to walk (plan, 2026-11-19)

**Status, checked 2026-12-22:** built for the website as the sixteen mortal lands. The Upper Lands and the World Below moved to the Steam game in Unity ([STEAM-UNITY-PLAN.md](STEAM-UNITY-PLAN.md)). The text below is the plan as it was written.

Not built. On the roadmap as stage 51, Next (owner, 2026-11-20), before the votes (stage 48). It comes from a long
conversation the owner had with another assistant about the walk mode. Every claim that conversation
made about the code was checked against the repo on 2026-11-19; where it was wrong, this says so.

## In short

- **Places that look painted.** Azure Foothills first, as the showcase. Blackwind Marsh second, as
  the test of whether a slow machine can keep up. Then Frostpeak and Willowmere. Things are placed by
  rules (reeds at the waterline, fungus on dead trunks), not scattered evenly.
- **A sword you carry.** It hangs at your hip, you draw it, you put it away. Four sword arts get a
  form you would recognise. The saber, spear and staff follow.
- **Beasts that move like their kind.** A koi swims, a roc takes off and lands, a wolf follows your
  scent, a crocodile slides out of the water.
- **A sect that lives by the bell.** Three landscapes for the three alignments, disciples who keep
  hours, and an instructor you can practise with.
- **The two other worlds, walkable.** Today nobody can walk the Upper Lands or the World Below. This
  opens them, region by region.
- **Buildings that join.** Sets of parts (galleries, terraces, docks) that snap together with no
  gaps.
- **The seated figure** for the Body and Soul roads, breathing, changing visibly rank by rank.
- **Nothing here changes the numbers.** It is how the world looks and feels. Where something could
  give power (the instructor), it is capped and the owner sets it.

## What the code has today (checked 2026-11-19)

| The conversation said | What the repo says |
| --- | --- |
| 20 building models | **Right.** 19 kinds in `MODEL_OF` (`world3d/buildingModels.ts`) plus the marsh's stilt hut. Each is stretched to fit its footprint. None has snap points |
| 14 Upper Lands regions, 8 World Below regions | **Right** (`data/upperMap.ts`; `data/worldBelow.ts` and `data/belowMap.ts`). But **neither can be walked**: the Walk button says "not in the Upper Lands yet" (`ui/pages/WorldPage.tsx`) |
| Unassigned regions fall back to Azure Foothills terrain | **True in the code, never seen in play.** `landFor` and `undergrowthFor` fall back to the foothills, but all 16 mortal regions and your own sect have their own land. The fallback would only show if the two other worlds were opened without land of their own, so each of their 22 regions needs one |
| Regional ground cover | **Right.** 14 free (CC0) plant and stone models, a mix for each region (`world3d/undergrowth.ts`). There are no reed models: the marsh's reeds are tall grass tufts (`world3d/grass.ts`) |
| Beasts bend by body shape | **Right.** Four shapes: serpent, wings, legs, ghost hem (`world3d/bodyBend.ts`), on top of the whole-body bob, lunge and fall (`world3d/beastMotion.ts`). There is no fish shape: the Yin-Yang Koi swims as a serpent. Fliers hover and beat; nothing takes off or lands |
| Hunting is ground roaming and pursuit | **Right** (`world3d/herd.ts`, `world3d/hunting.ts`): roam, alert, chase, wind-up, swing, flee, go home. It is all flat ground. Only the walk's edge, lava and walls block a beast (`WalkMode.tsx`), so a crocodile **walks through water as if it were ground** |
| The player's combo, heavy blow, roll, cast and flinch | **Right.** Both player models carry Attack, Slash2, Slash3, Heavy, Cast, Dodge and Flinch clips (`world3d/moves.ts`, `playerModel.ts`). Every art plays the one Cast clip |
| The sword at the hip | **Half right.** The male model's sword is part of its body mesh (one mesh, weighted to the hips in the 3D pass). The female model has no sword. Nothing in the code holds a weapon. There is no draw, sheathe or sit clip |
| NPC hours of presence | **Right, and only presence.** `presentAt` says whether someone is there at an hour; disciples drill from 5 to 21 (`world3d/people.ts`). Nobody moves between places by the clock |
| Swamp reed updates and frame-rate-dependent movement in Blackwind Marsh | **Not found.** Everything that moves scales by frame time (the walker caps a frame at 0.25 s, scenery at 0.1 s). The reed field does check every tuft on the processor each frame (`GrassScene.tsx`), which may cost on a slow machine. That needs measuring, not assuming: hence the frame-time test below |
| A Steam 3D client beside the web game | **Not decided.** The game is web. Unity and Unreal are installed, but the game stays web. Listed as an open question |

Also useful, and not in the conversation:
- The marsh already has its ferryman: **Mu Chengfeng, the Ferryman of the Black Water**, standing at
  the water's edge with his boat. The road down to the World Below starts in this marsh.
- **Gatewatch City** already exists as a town in the Ascension Gate region (`data/settlements.ts`).
  Meng Po already serves soup at the Bridge of No Return.
- The owner has painted **all 16 mortal regions** (`art/regions/`) and a **battleground for every
  Upper Lands and World Below region** (`art/battlegrounds/`). Those are the references.
- Sect alignment only changes your sect's **colours** today (`site.ts`, `ownSectSite`). The land is
  the same mountain for all three.
- The game draws every model in its own toon light from the **painted colour alone**. Normal and
  roughness maps never reach the screen, so detail has to be in the shape or the paint.
- Keys in the walk are fixed (`WalkMode.tsx`: 1 to 4 for arts, R, F, Space). Nothing can be rebound
  yet.

## Rules for all of it

- **The owner paints all 2D art.** No generated images, ever. Pose sheets are posed renders of the
  player model in Blender, which the owner may paint over.
- **Meshy only when the owner asks**, with what will be made and its credits said first.
- **The lighter drawing stays.** Every new thing either has a light version or is left out of the
  lighter drawing, as the undergrowth is now.
- **Measure before repeating.** No Meshy ornament is copied across a region until the frame-time
  test says the region still keeps its budget.
- **No new numbers by the back door.** Drawing the sword, swimming koi and sect routines change no
  damage, cooldown or reward. The one exception (the instructor) is the owner's to set.
- **Walk state is not saved state.** Whether your sword is drawn lives in the walk, not in the save.
  A Draw/Sheathe key is a device setting. Neither bumps the save version. Anything that does (a new
  place you can stand in the World Below) gets its migration.

## 1. Scenery from the owner's paintings

**Azure Foothills, the showcase.**
- Wind-shaped pines leaning one way on the ridges.
- Terraces with low earth walls, irrigation channels between them, water stepping down.
- Arch bridges over the channels and the stream.
- White-walled halls with grey tile roofs on the terraces.
- Koi in the ponds (cheap ones, see beasts).

**Blackwind Marsh, the performance test.**
- Broken boardwalks across the water, some planks missing.
- Reeds at the waterline only, thick in the shallows, gone on dry ground and in deep water.
- Shelf fungi on dead trunks, not on the ground.
- Open water kept open: nothing grows in the middle of a pool.
- The ferryman's lantern at Mu Chengfeng's boat, the one warm light in the marsh at night.

**Then Frostpeak** (snow lying in the lee of rocks, wind-bent snow pines) **and Willowmere** (willows
over water, lotus in the shallows).

**Placement rules, not even scatter.** Each kind of thing says where it may stand: by height above
the water, slope, nearness to a path, to a trunk, to a building. Today's undergrowth is spread across
the land by count; it gains these rules. The rules are pure and tested without a screen, like the
herd.

**The first art batch:**

| Piece | Made with | Notes |
| --- | --- | --- |
| Three shrubs | Free CC0 kit first, Meshy if none fits | Foothills and Willowmere |
| Lotus patch | Meshy (about 15 credits) | Willowmere, foothill ponds |
| Reed clump | Meshy (about 15 credits) | Replaces the tall grass at the marsh's waterline, near you only |
| Root system | Meshy (about 15 credits) | Marsh banks, the World Below's hollow |
| Modular boardwalk | Blender | Straight, broken, end, turn |
| Stone bridge | Blender | The arch over the foothills' channels |
| Shrine | **Already made** (`shrine.glb`) | Reused; a wayside version may follow |
| Pavilion | Blender | Open-sided, for terraces and the sect |

Meshy prices are for a game-ready model with smart topology and its texture; each is confirmed with
the owner before it is made.

## 2. The weapon as a carried object

**Four states:** sheathed, drawing, drawn, sheathing.
- A **Draw/Sheathe key**, which the player can rebind. This brings the first rebinding to the walk:
  one setting, saved on the device.
- **Pressing a sword art while sheathed draws first.** The draw and the first cut are one motion, so
  no time is lost. Anything slower would punish people for not pressing a key.
- **Sitting sheathes.** So does entering a town's building.
- Whether the sword sheathes itself after a while out of a fight is for the owner (below).
- The sword shows on the jian path. On the fist path your hands are empty; on the other paths, their
  weapon in turn.

**What it needs in the model.** The male model's sword is fused into its body: it has to be cut out
in Blender into a separate sword and scabbard, the scabbard staying at the hip and the sword moving
to the right hand. The female model gets both, made to match. New clips on the existing rig: draw,
sheathe, a drawn idle and a drawn walk.

**The jian first, four arts with a form** (numbers unchanged, `data/combat.ts`):

| Art | What it does today | Its form |
| --- | --- | --- |
| Cloud-Piercing Thrust | 150% damage, +1 Sword Intent | One long lunge, blade level, a straight white streak ahead |
| Sword Qi Crescent | Spends 3 Sword Intent, 300% qi damage | A wide sweeping cut that throws a crescent of light at the target |
| Flowing Water Sword | A buff: +80 evasion, +20% attack speed for 8 s | **Not a strike**, so not a cut: a circling flourish, then 8 s of a low, flowing guard with a water trail on every cut |
| Plum Blossom Sword | Five hits | Five quick points, a petal burst where each lands |

**Swordplay remade in Blender (2026-12-01).** The sword, the scabbard and every sword clip are now
built by `scripts/blender/swordplay/` (`build.py` is the entry; run it on the archived figures in
`art/archive/before-swordplay-2026-12-01/`, which still carry the old sword that tells it where the
belt is):
- The jian and scabbard are their own models (`art/models/gear/`), shared by every swordsman. The
  jian's origin is the middle of its grip, blade along +Y; the scabbard's origin is where that grip
  rests sheathed. Each figure gets two socket bones in that frame, `SwordHand` in the right palm and
  `SwordHip` at the belt (and `GripLeft` in the left palm), so another sword swaps in by file.
- Each hand gets a thumb of two bones and each finger three, weighted in Blender, and each figure's
  grip is fitted finger by finger round the real handle (and the left hand's round the scabbard), so
  the hand closes visibly and fits its own hilt. The forearm takes most of a wrist's twist.
- Clips are posed by where the blade goes and baked with our own two-bone IK (Meshy's bone tails
  point anywhere, so Blender's IK cannot be used). Each figure finds its own draw line, lean and
  scabbard slide so the hand can follow the blade along the scabbard's line exactly.
- The game (`swordClips.ts`, `sword.ts`, `swordPlay.ts`, `swordDriver.ts`) puts the sword on the
  belt socket until the frame the hand closes on the hilt and on the hand socket from it, back at the
  frame it is seated: one sword, never between. A swordsman's blow is taken the moment the key is
  pressed (its move begins, drawing first if need be, and the wait for the next blow starts then, so
  the fight keeps its pace) but lands when the blade gets there in the clip, never while the sword is
  at the belt: one blow a press, none if the move is cut short by a roll, a flinch, the guard or the
  sword put away.
- The four moves: **Drawing Moon** (Sword Qi Crescent's form: from the sheath, a poised low stance,
  the grip, the draw as one broad sweep left to right, rising a little; from ready, the sword brought
  back to the hip first. The level sweep is in the models too, `MOON_SLANT`: from the walk's camera,
  behind and above, the level arc is seen edge-on and reads as a line), **Cloud-Piercing Thrust** (gather,
  then the lunge, the figure travelling the art's distance once while the clip's back foot holds its
  ground, then leaps, both feet landing as the travel ends), **Four
  Currents Sword** (the Strike combo: chop, horizontal cut, rising slash to a high finish, thrust;
  each from the last one's finish, each with its own way back to ready), **Returning Mirror** (hold
  I or the Guard button: a guard raised just before a blow parries it, and a Strike in the opening is
  the riposte; raised too early, the blow beats it down; let go without a parry, it waits 0.7 s from
  when it went up before it can rise again).
- The drilling disciples carry the same sword and clips: they draw for the drill, cut Four Currents
  at their dummies, and sheathe when it ends or when you walk up.

Today every art plays the one Cast clip; these four get their own. **Then the saber, spear and
staff** (the dao, qiang and gun paths, which already exist), one at a time, each with its carry
(saber at the hip, spear and staff across the back), its draw, and its best-known arts given forms.

## 3. Beasts that move like their kind

Kept from today: the cheap bend (`bodyBend.ts`) for every beast far off, where nobody can tell. The
new motion is for what is near you.

- **Fish.** The koi gets a fish shape: the body wave grows toward the tail, the side fins steer,
  and it rises and sinks in the water. Koi in the foothill ponds are scenery; the Yin-Yang Koi you
  tame swims beside you where there is water.
- **Birds.** The Thunder Roc pushes off with its legs, tucks them in flight, glides between beats,
  and puts its talons out to land. Each place has **two perches** it can land on (a rock, a roof
  ridge). A flying monster in a hunt dives to strike and can be hit only when low, so hand combat
  still works.
- **Four-legged beasts.** A walk, a trot and a run that look different. A wolf that has not seen you
  puts its nose down and **follows your scent**, then chases once it finds you. That is a new mode in
  the herd, tested like the others.
- **Serpents and amphibians.** The hunt learns about water. The Croc King swims low with only its
  back and eyes showing, then **climbs out at the shoreline** and walks high. Fish stay in water,
  amphibians cross, everything else stops at the bank.
- **Spirits and insects.** Ghosts and moths keep the hem and wing bends; moths gain a fluttering,
  wandering path.

**Rig the koi and the roc first.** Meshy rigs only people, so these two are rigged in Blender by
hand (no credits). If it works, more beasts follow, one at a time.

## 4. Sect daily life

- **Three landscapes for the three alignments.** Today the land is the same; only colours change.
  For example: righteous on terraced peaks with white halls, neutral in a valley of workshops and
  gardens, demonic on black rock with red lanterns. The owner chooses the looks.
- **Disciples keep the bell.** The bell tower (already a model) rings the hours. Disciples go to
  morning drill, the meal, lessons and the night watch at each bell, moving between places rather
  than appearing and vanishing.
- **"Practise with the instructor."** Walk up to the courtyard's instructor and follow a short form,
  call by call, played by hand. What it gives (if anything beyond the feel) is the owner's to set; a
  small amount, once a day, capped like the walk's other daily finds, would not trivialise anything.

## 5. The Upper Lands and the World Below

Opening them to the walk is the big new work: the Walk button, a land and undergrowth for each of the
22 regions (so none falls back to the foothills), people, herds, and a gate scene at each end of the
roads (`UPPER_GATE`: the Cloudpiercer Peaks to the Sundered Monastery; `BELOW_GATE`: the marsh to the
Ghost Gate Hollow).

**Walking between regions** respects the map: the realm each region asks, finding the gate, and the
travel time. A walk across must never be faster than the road on the map.

**The Upper Lands, ascending** (first four):
- **Sundered Monastery:** half a monastery on either side of the crack, bells on the hour from no
  tower.
- **Gatewatch City** (exists as a town) under the Ascension Gate.
- **Mortal Shore:** a cloud ferry over the drop.
- **Cloud Prefecture:** rain farms, terraces that catch cloud.

**The World Below, descending:**
- **Ghost Gate Hollow:** a register office where the dead queue (the Queueing Shade is already its
  creature).
- **Yellow Springs:** a ferry across the still yellow pools.
- **Bridge of No Return:** the long stone bridge, Meng Po and her soup on the far side.
- **Lantern Forest:** black trees hung with paper lanterns.
- **Blood Pool:** a bathhouse where demons bathe. It ties to the Body Road's baths.
- **Nether Palace:** nine courts of judgement, clerks with ledgers.
- **The Abyss:** the sealed chasm, chains and runes underfoot.

The rest of the Upper Lands get their ideas when the owner has them. Each region's battleground
painting is its reference.

## 6. New building sets, in priority order

Each set is parts that snap together at marked points, with no gaps.

1. **Covered timber gallery:** straight, corner, end, steps.
2. **Stone terrace set:** walls, steps, corners, a slope.
3. **Dock and ferry set:** pier, posts, mooring, a ferry boat.
4. **Rock-cut entrance:** a doorway carved into a cliff.
5. **Gate office with interior:** the register office of the Ghost Gate Hollow, walkable inside.
6. **Bathhouse and furnace:** the Blood Pool, and the Body Road's baths.
7. **Stone bridge:** sections and an arch.
8. **Memorial and seal:** a stele, a chained seal for the Abyss.

## 7. The workflow

- **Blender, scripted by Claude, for anything you walk on or through:** buildings, galleries,
  boardwalks, bridges. Built to a fixed grid, with doors cleared for the player (the figure stands
  2.35 m in the game, so doorways of about 2.8 m). Each piece is checked **from the player's height
  with the player model standing in it** before it ships.
- **Meshy for sculpted detail and far shapes:** guardian reliefs, the cracked bronze bell, distant
  peaks and towers. Never for walkable floors.
- **Snap points.** Each part carries named markers at its joins, exported in the model. The game
  reads them to place the next part.
- **The no-gaps rule.** Outside wall faces line up on the grid; eaves and other overhangs are left
  out of the grid box, as the game already measures eaves separately (`EAVES_OF`).
- **The test of a set:** three straight sections, a corner and a slope, joined, with no gap, no
  floating part and no step that catches the player.
- **The frame-time test.** A Playwright walk of a fixed route that records frame times, in the fuller
  and the lighter drawing. Run before and after each art batch, and before any Meshy ornament is
  repeated. Measured on the owner's machine (an AMD 780M, a fair middle bar). The target is the
  owner's to set; a starting point is a smooth 60 frames a second in the fuller drawing on that
  machine, and 30 on a phone in the lighter.
- **The Blender connection** is often not running; Blender run in the background does the same work.

## 8. The seated cultivation figure (Body and Soul)

The approved Soul Road plan already asks for one seated figure on both pages, painted by the owner,
with a simple drawing until then. This part makes it a **3D figure on the existing player rig**, so it
can also sit in the walk, in your abode and at a bath. Whether the pages use the 3D figure or the
owner's painting is a decision below.

- **Body:** sits low, palms on the thighs, one breath every 8 s. A warm pulse through the part being
  tempered; steam from a prepared bath.
- **Soul:** sits tall, hands nested, one breath every 10 s. From the Awakened Soul, a faint outline of
  the soul drifts out on each exhale and returns on the inhale.
- The approved Soul plan says "palms on knees" and "hands together". Same idea; the owner picks the
  wording to build to.

**Visible change by rank.** Each body realm and each soul realm changes something you can see:
- Body: skin sheen at Skin, bath steam at Flesh, cords of sinew at Sinew, a glow at the joints at Bone,
  a red pulse at Blood, a golden skin at Golden Body.
- Soul: a ripple at Soul Sensing, incense at Spirit Gathering, dark water and a reflection at Sea
  Opening, the drifting outline at Awakened Soul, a flame above the head at Soul Lamp, a second self
  from Primordial Spirit.

**In order:**
1. A pose sheet: the player model posed in Blender, both sits, front and side.
2. Clips on the existing rig: sit down, the breathing loop (one each), stand up, and breakthrough.
3. Two props: a **carved stone bath** and a **bronze reflecting basin**.
4. **The first pair to prototype:** Flesh Tempering in a medicinal bath, and early Soul beside the
   reflecting basin.

This matches the Body Road as built in release 1: the bath is brewed at alchemy and stays for the
stage, and the stances open at Sinew. The seated figure does not show the trial, which stays a played
scene on its own.

## Releases

**Progress on release 1 (2026-11-20, uncommitted):** the frame-time test
(`playwright.frametime.config.ts`, results in `docs/FRAME_TIME_REPORT.md`); placement rules
(`world3d/placement.ts`: flowers on level ground, ferns and mushrooms in a tree's shade, shelf fungus
up the trunks, bushes off the paths, the marsh's broad leaves at the water line); wind-bent pines on
the foothills' ridges; three white farmhouses on the terraces; two terrace ponds with water of their
own, a stone rim and koi (`world3d/koi.ts`, `KoiScene.tsx`); trees, undergrowth and rocks drawn in
patches the renderer can skip. **Not yet:** the irrigation channels and arch bridges over them, the
gallery and terrace sets. **The carried sword is built:** cut out of the male model in Blender
(`scripts/blender/carried-sword.py`, originals in `art/archive/before-sword-2026-11-20/`), a black
lacquer scabbard with bronze fittings, the same on the female model; the sword skinned twice, at the
hips and in the right hand, and shown by state (`world3d/sword.ts`): X draws and sheathes (rebind in
Settings), a cut or an art draws at once, it goes back by itself six seconds after the fight, and
inside a building; the right arm reaches to the hilt in code rather than in a clip. On the sword
path only. The four arts' forms (`world3d/swordForms.ts`): the thrust's lunge and streak, the
crescent thrown, Flowing Water's ring and water-trailing cuts for eight seconds, Plum Blossom's
five points and petals. No sitting exists yet, so "sitting sheathes" waits for the seated figure. **Channels done:** five irrigation channels along the terraces with their own water
(`world3d/channels.ts`), each with a humped stone footbridge you walk over. **Sets built:** the covered
gallery (bay, corner, end, stair) and the stone terrace (wall, corner, stairs) as parts with snap
points (`world3d/sets.ts`, drawn in `architecture.ts`), tested to join with no gap; the Sword
Courtyard built from them on a Foothills terrace: a raised square yard, stairs up its front, solid
walls, gallery floors you stand on and pillars you walk round. Built in the game's own kit rather
than Blender: the joins test exactly and the sets draw in one batch with the town.
**Speed pass done:** the fuller drawing averages 60 a
second on the owner's machine (was 53), with about 6% of frames still slow (was 12%); see the report.


One playable release at a time, each with a walk you can take to see it.

1. **A sword courtyard in Azure Foothills** (first milestone).
   - The foothills' scenery: pines, terraces, channels, the arch bridge, white halls, pond koi.
   - Placement rules and the first art batch's foothill pieces.
   - The jian as a carried sword: split from the male model, made for the female, draw and sheathe
     clips, the Draw/Sheathe key, the four arts' forms.
   - The gallery and terrace sets, with snap points, built in Blender.
   - The frame-time test, run before and after.
2. **Blackwind Marsh.**
   - Boardwalks, waterline reeds, shelf fungi on trunks, open water, the ferryman's lantern.
   - The hunt learns about water: the Croc King swims and climbs out.
   - The dock and ferry set.
   - The frame-time test sets the marsh's budget for every region after it.
3. **The seated figure.** Pose sheet, clips, bath and basin, the Flesh Tempering and early Soul
   pair. Best placed beside the Body or Soul Road release it serves.
4. **Beasts.** The koi and the roc rigged in Blender; perches; gaits; the wolf that scents; moths.
5. **Sect daily life.** The three landscapes, the bell and its routines, the instructor.
6. **The World Below, first steps** (second milestone): walk from Blackwind Marsh through the Ghost
   Gate to the Yellow Springs ferry. Lands for the first regions, the register office, the
   rock-cut entrance. Bumps the save version if where you stand below must be saved.
7. **The rest of the World Below,** then **the Upper Lands** from the Sundered Monastery up, each a
   release of a few regions.
8. **Frostpeak and Willowmere,** and **the saber, spear and staff,** one weapon a release.

## Decided by the owner (2026-11-20)

1. **Roadmap:** stage 51, next, before the votes (stage 48).
2. **Steam:** web only. No separate 3D client; Steam stays the later stage 61, the same game.
3. **Seated figure on the pages:** the owner's painting, as the Soul Road plan says. The 3D seated
   figure is for the walk, the abode and the baths.
4. **Hands:** Body, palms on the thighs; Soul, hands nested in the lap.
5. **Sheathing:** the sword puts itself away a few seconds after a fight ends, and also on the key,
   on sitting and on entering a building.
6. **Instructor:** a small daily reward, once a day and capped like the walk's other daily finds
   (for example a little technique mastery). The exact amount goes to the owner with release 5.
7. **Sect landscapes:** as proposed. Righteous on terraced peaks with white halls, neutral in a
   valley of workshops and gardens, demonic on black rock with red lanterns.
8. **Frame-time target:** a smooth 60 frames a second in the fuller drawing on the owner's AMD 780M,
   30 on a phone in the lighter drawing. A release that misses it does not ship.
9. **Credits:** yes to about 45 for the lotus, reeds and roots. Each piece is still confirmed with
   the owner, with its cost, just before it is made.
