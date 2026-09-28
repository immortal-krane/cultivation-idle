# M19 - Walking the world (third person)

> Status: **M19.1–M19.8 shipped** (walk every region; every town, sect and landmark built; every venue and sect hall entered from the street; the cast, keepers, townsfolk and disciples in their places, and talked to; gathering by hand, landmarks, secrets, the region's map, and the roads out; hunting grounds with the region's monsters, fought by hand; the hour's light, the region's weather, waterfalls and the ink pass, and a player model taken in when there is one; walking on a phone). All eight steps are done; what comes next is the owner's changes, and the player model when it is made.

## What it is

A third-person mode inside the same game: press **Walk** on the World page (or **Walk here** in the
town you are standing in) and the region you are in opens as a place you can walk around. Later,
its monsters roam it and you hunt them by hand. It is part of the idle game, not a second game:

- **One save.** Whatever you kill, pick or find in the 3D world goes through the same engine
  (`src/engine`) as idle play, so loot, experience, the codex and achievements are the same thing
  either way. Idle keeps running while you walk.
- **Optional, and paid for only by those who use it.** The 3D code is its own download (about
  250 KB compressed), fetched the first time somebody presses Walk, and kept out of the offline
  precache so installing the game does not fetch it either. Idle players never download it
  (e2e/walk.spec.ts and gate G90 check both).
- **Desktop first, phones too.** Keyboard and mouse in a computer's browser; a thumbstick and
  buttons on a phone (M19.8).

## Decisions

- **Engine:** Three.js through react-three-fiber (React 19, so fiber 9). It fits the code that is
  already here, runs in the browser the game already runs in, and needs no second toolchain.
  No physics engine yet: the ground is a height function, and walking on it needs nothing more.
- **Look:** the ink-wash look carried into 3D - flat, banded ("toon") shading, dark ink outlines on
  figures and trees, fog in the region's colour, and each region's palette taken from its painting.
  A simple model reads well in this style, which keeps the art cost down.
- **Monsters before models:** the painted monster portraits already on transparent ground stand in
  the world as flat cut-outs that turn to face the camera (as in many 2.5D games). Hunting can ship
  before a single 3D monster exists.
- **The land is generated, not modelled:** each region is a seeded height function with a
  palette, so all eight regions are walkable from the start and cost no art.

## Steps

In the order agreed on 2026-09-27: the places first, then what you do in them, then the people, then
hunting, then the look.

| Step | What ships | Art needed |
|---|---|---|
| **M19.1 Walk** (shipped) | Every region walkable: generated land in its palette, water or lava, trees and rocks. A stand-in cultivator moved with WASD, camera by mouse or Q/E, run, jump. Heads-up display and Leave. | None |
| **M19.2 Places** (shipped) | Every town built to its size (a village of huts, a walled town, a city with gatehouses), each venue its own building with its signboard, the region's sect on a plateau above the town with its own colours and its signature (the sword, the bell, the cauldron, the star array...), a road up to it, the harbour's docks, the battlefield's fallen god. Buildings are solid. | None |
| **M19.3 Doors** (shipped) | Walk up to a venue and open it: the market, the auction, the restaurant, the teahouse, the sect's hall - the same screens as on the map, entered from the street. | None |
| **M19.4 People** (shipped) | Townsfolk, shopkeepers and sect disciples standing and walking about; the cast (rivals, wanderers) met in the places they belong, and talked to. | Stand-ins first |
| **M19.5 Exploring** (shipped) | Gathering spots picked by hand, landmarks found by walking onto them, secrets searched out, the region's map, and a waystone at the end of a road out to each neighbouring region. | None |
| **M19.6 Hunt** (shipped) | Hunting grounds away from the towns, the region's monsters roaming them as painted cut-outs, fought in real time; a kill pays out as an idle kill does. | None |
| **M19.7 Look** (shipped) | Mist, waterfalls, time of day and weather from the game clock, a whole-frame ink pass, and the 3D player model. | The player model (below) |
| **M19.8 Phones** (shipped) | Touch joystick and camera, and a lighter quality setting. | None |

## Exploring (M19.5)

What is found by walking is data (`src/data/explore.ts`), paid by the engine
(`src/engine/systems/explore.ts`), and placed by the layout (`src/world3d/wilds.ts`):

- **Gathering spots.** Sixteen in each region, spread evenly over its wilds: a patch of herbs, an
  outcrop of ore, a spirit tree, each of what grows in that region (its natives always among them).
  F gathers for a moment; the spot pays its idle action's own completions, worth about twenty
  seconds of doing it idle, with the same experience, comprehension, doubles and rare finds. It
  grows back in three in-game days, and asks the skill level the plant asks. A mote of qi in its
  colour hangs over one that is ready, seen from far off.
- **Landmarks.** Three in each region, twenty-four in all, each a named place with a story: the
  sword-cut boulder, the patriarch's pine, the drowned shrine, the frozen sage, the great jaw, the
  circle that faces inward, the sword grave. Walking onto one finds it, reads out its story, and
  (the first time) teaches a tenth of a level of its Dao.
- **Secrets.** Three in each region: a cairn on the heights, an urn behind a landmark, a chest at
  the shore, remains at the far edge. Each has a hint (the map lists them, and the townsfolk repeat
  them), a faint glint seen only up close, and pays once in a lifetime.
- **The region's map** (M, or the Map button): the land from above, north at the top, with the
  town, the sect, the roads, the gathering spots, the landmarks (a question mark until found), the
  secrets found and you; and beside it, the same written out, with the hints.
- **Roads out.** A waystone at the edge of the region for each neighbouring region, on the bearing
  the world map gives, at the end of a graded road from the town. Reading it sets you on the road
  by the same rules as the map; the walk ends and the journey runs as before.
- **Achievements** for finding twelve and all twenty-four landmarks, six and all secrets, and fifty
  spots picked by hand. The World page's place sheet says how much of a region has been explored.

## Hunting (M19.6)

The grounds and the feel of the fight are data (`src/data/hunt.ts`); every blow is rolled and every
kill paid by the engine (`src/engine/systems/hunt.ts`); the herds move by pure rules
(`src/world3d/herd.ts`), and the scene draws them (`HuntScene.tsx`).

- **Two grounds in every region**, open ground well away from the town, the roads and the
  landmarks: a near one with the region's lesser creatures, and a far one with its stronger ones
  and its king, alone in its lair at the heart of it. Every monster that can be hunted idle in a
  region roams one of them. They are on the region's map, with what roams them.
- **The monsters are their portraits**, standing in the world as cut-outs that turn to face you,
  sized by their realm (a king half again as large). Something that hunts comes for you when you
  come near; something skittish (the rabbit, the toad, the moth, the frog) runs, until you hit it.
  Led too far from its ground, or left behind, a monster gives up, goes home and heals. Killed, it
  is gone for 25 seconds before something else wanders in; a king is gone for five minutes.
- **The fight.** J or a click strikes whatever is in reach; K bursts qi into a heavy blow (two and
  a half strikes, 15% of your qi, every five seconds). A strike comes every 0.6 seconds and carries
  that share of an idle strike, so hunting by hand is the idle fight's strength over a minute, not
  more. What it adds is dodging: a monster winds up for half a second before its blow lands, with a
  red ring filling under it, and a blow that comes down after you have stepped out of reach misses.
- **The same kill.** The engine rolls each blow by the idle fight's formula (hit chance, crits,
  elements, realm, armour) and pays each kill by the idle kill's reward (path experience and any
  art it opens, Dao insight, spirit stones, loot, the kill counts). Driven off at no health, you
  come to where you arrived, with one point of it, as an idle defeat leaves you; whatever you were
  doing idle carries on.
- **Achievements** for 25 monsters brought down by hand, a region's king, and all eight kings.

## The look (M19.7)

- **The hour.** The light is the game clock's (`src/world3d/sky.ts`): the sun rises at six and sets
  at six across the south, gold for the hour either side, with a long twilight; by night the moon
  lights the land blue, bright enough to walk by, the stars come out, and the lanterns glow. The
  hour (by its shichen) and the weather are written under the place's name.
- **The weather** is each region's own words made visible: mist until noon in the foothills, the
  marsh's still mist, falling ash on the wastes, snow on the peak (always in winter), storms and
  sea rain on the coast (the storm's lightning never flashes under reduced motion), warm rain or
  steam in the jungle, dust on the battlefield, and in the valley that has no weather, motes of qi
  drifting up. It changes day by day, the same for everybody on the same day.
- **Waterfalls** come down the mountains at the edge of six regions, each on a stretch of rim of
  its own; the wastes' runs with lava, and the valley's runs up.
- **The ink pass** (`InkPass.tsx`) draws brush lines where the land's silhouettes break, a faint
  paper grain and darker corners, over the finished frame, so no colour changes; the painted
  cut-outs and the weather are kept out of it.

## Phones (M19.8)

- **A thumbstick** at the bottom left walks the figure the way it is pushed, relative to the camera
  as the keys are, and runs when pushed to its edge; a small dead zone at its centre keeps a
  resting thumb from creeping. **Jump, Strike and Burst** are buttons at the bottom right, each
  over 56 px. Dragging the scene turns the camera, pinching it zooms, and a tap strikes, as a
  click does. The prompt for whatever is near (talk, enter, gather, search, read) was already a
  button, and is lifted clear of the thumbs.
- **The controls fold away** under the place's name, and the key hints (M, Esc, F, J) are hidden,
  since a thumb has no keys. The header keeps its name and buttons on one line, with health and qi
  full width below.
- **Lighter drawing** (a device setting, "Lighter walking mode", on by default where the pointer is
  a finger, and switched in the walk's controls too): no ink pass, fewer trees and rocks, half the
  weather, no antialiasing and one pixel per pixel.

## The art, when it is needed (M19.7)

The game takes the player model in when you make it; until then the stand-in figure walks, and
nothing else changes. As with the portraits, you make it and the game takes it in:

1. **The player model:** from `art/portraits/player-male.png` / `player-female.png`, an
   image-to-3D generator (Meshy or Tripo, for example) makes a textured model. Ask for a
   low-poly, stylised result in the same outfit.
2. **Rig and animate it:** Mixamo (free) rigs a humanoid automatically and gives the animations.
   Take an idle, a walk, a run and a strike (a sword slash or a punch). Put them in one file:
   Blender imports each, and exports them together as one GLB with each action named for what it
   is ("Idle", "Walk", "Run", "Attack"). The game finds each by the words in its name
   (`src/world3d/playerModel.ts`), and a model with a single clip still walks.
3. **Save as `art/models/player-male.glb`** (and `player-female.glb`), and `npm run art` ships it:
   it checks each file really is a binary glTF and is under 6 MB, and says what to do if not. The
   game scales the model to the figure's height, stands it on the ground, redraws it in the
   scene's banded light with an ink outline that bends with it, and plays its clips by how fast
   you move; a model that will not load falls back to the stand-in.

## Rules the mode keeps

- **Accessible where it can be.** The scene is a dialog: Escape leaves, focus is trapped and
  handed back, the page behind is inert, the heads-up display is real text and buttons. The
  controls are listed on screen. Reduced motion stills the camera's sway and the figure's bob.
- **Never a trap.** Leave is always on screen. A browser without WebGL gets a sentence saying so and
  the Leave button, not a blank screen.
- **Measured.** The land's height function, the movement rules and the camera are pure functions
  with unit tests; e2e walks the figure with the keyboard and checks it moved, stayed on the
  ground, and could not leave the region.
