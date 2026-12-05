# The Unity prototype: route, assets, controls and measurements

What the first playable Steam route does, how the models got into it, and how it runs next to the
browser walk on the same machine. Measured 2026-12-05. Plan: `docs/STEAM-UNITY-PLAN.md`. Save rules:
`docs/CROSSPLAY-DESIGN.md`. Building and launching: `unity/README.md`. Screenshots and the full
frame-time tables: `docs/unity-prototype/`.

## The machine

| | |
| --- | --- |
| Graphics | AMD Radeon 780M (integrated), Direct3D 11, driver 32.0.22024.3004 |
| CPU | AMD Ryzen 7 260, 32 GB |
| Display | 144 Hz |
| Window | 1600 x 900 in both Unity and the browser |
| Browser | Playwright's Chromium, real GPU (ANGLE D3D11), frame limit off |

**The target card, an RX 9060 XT, is untested.** Nothing here says how the game runs on it, except that
a card that size is several times the 780M.

## The route, as the packaged build played it

`AscendantDao.exe -autotest -dropreply` walked the whole route by itself in the packaged Windows build:

1. Opened the test cultivator (Lan Wuxie, a test fixture: second life, Earth Immortal, gathering
   Morning Dew Lotus, a chaos qiongqi at his side). First frame 3.5 s after launch.
2. Walked Cloudrest's market street to the restaurant, went in, came out; the same at the teahouse.
3. Turned the camera, drew the sword, struck (the sword-qi effect).
4. Took the Red Dust road down the slope (**Steam only, PROPOSAL**) to the waystation and tea garden,
   and did the keeper's weekly tea errand. The first claim's reply was dropped on purpose; the retry
   got the same receipt; a second claim got it again, not a new one.
5. Walked on to the road's end at Red Dust Crossroads' South Gate (a blockout).
6. Fast travelled back to Cloudrest (17 to 33 ms to the second frame), opened the cultivation card and the
   map (world controls off while a menu is open, back on when it closes, first button focused).
7. Fast travelled to the waystation and left the cultivator there.
8. Checked a key change survives a restart, minimised the window, put it behind another, and brought
   it back (the next section).

![Cloudrest's market street](unity-prototype/02-cloudrest-street.png)

![Inside the restaurant](unity-prototype/04-restaurant-inside.png)

![Inside the teahouse](unity-prototype/06-teahouse-inside.png)

![The waystation on the Red Dust road (PROPOSAL)](unity-prototype/08-waystation.png)

![The road's end, Red Dust's South Gate ahead (blockout)](unity-prototype/09-red-dust-gate.png)

![The map and fast travel](unity-prototype/12-map.png)

### The round trip

Then the website's own code opened what Unity wrote (`npm run crossplay` with
`UNITY_ACCOUNT=unity/out/full/account`): **3 of 3 pass.**

| Check | Result |
| --- | --- |
| Every value of the fixture is unchanged in Unity's save; the website reads it as not edited; realm, arts, look, companion and activity are the same cultivator | **pass** |
| The place Unity left (the waystation, Steam only) is kept, and the website would send the cultivator back to it | **pass** |
| The errand claimed through a dropped reply is one receipt; the engine pays it once (2 Morning Dew Lotus and the stones), settles it, and pays nothing when it is handed back again | **pass** |

One finding: at the fixture's 4.35 octillion spirit stones, the errand's 61 million is below what a
double can add, so the stones do not visibly change; the lotus does. That is the fixture being extreme,
not a fault, but it says late-game errand rewards should be in items or scaled, not flat stones. ⚑

## Measurements

Unity: the packaged build, its own frame log. Browser: the existing frame-time test
(`playwright.frametime.config.ts`), on the live walk's code in this checkout (main at `812bf65`).
Times are per frame; lower is better; 16.7 ms is 60 a second.

**Second pass (after the fixes: compressed textures, the ink pass, the varied ground).** The fuller
level was run three times on the route and three times in the marsh; each Unity row below gives the
three runs' medians and their worst frame. Frames while the window was minimised or behind another
window are left out (they are in the next section).

| | Median | 95% | 99% | Worst | Frames over 50 ms |
| --- | --- | --- | --- | --- | --- |
| **Cloudrest / Azure Foothills, fuller** | | | | | |
| Unity, whole route, 3 runs (about 10,000 to 12,000 frames each) | 9.1 to 11.1 | 11.1 to 14.0 | 12.4 to 18.0 | 47.3 (a menu opening) | 0 |
| Unity, the road to the waystation | 9.7 to 12.3 | 11.4 to 14.3 | 12.5 to 18.0 | 27.8 | 0 |
| Unity, the road to Red Dust | 9.0 to 10.9 | 10.1 to 13.1 | 11.0 to 14.9 | 38.4 | 0 |
| Browser (948 frames) | 10.7 | 15.1 | 41.3 | | 1.4% over 33 ms |
| **Cloudrest / Azure Foothills, lighter** | | | | | |
| Unity (about 15,000 frames) | 6.9 | 7.0 | 13.9 | 48.6 | 0 |
| Browser (1,549 frames) | 4.7 | 20.4 | 35.4 | | 1.6% over 33 ms |
| **Blackwind Marsh, fuller** | | | | | |
| Unity test area, 3 runs (about 2,100 to 2,350 frames each) | 9.6 to 10.6 | 10.8 to 13.0 | 11.4 to 14.1 | 32.5 | 0 |
| Browser (1,071 frames) | 8.6 | 37.9 | 64.3 | | 6.0% over 33 ms |
| **Blackwind Marsh, lighter** | | | | | |
| Unity test area (3,228 frames) | 6.9 | 7.0 | 7.0 | 20.8 | 0 |
| Browser (1,537 frames) | 4.0 | 26.2 | 35.0 | | 1.4% over 33 ms |

| Moment | Unity |
| --- | --- |
| Cold start to first frame | 3.1 to 3.6 s (2.7 to 3.1 s of it before any game code runs) |
| First use of the combat effect | 10 to 12 ms fuller, 7 ms lighter (no hitch) |
| Fast travel | 12 to 33 ms to the second frame |
| Into and out of a building | no frame over 24 ms |

The fuller level now costs more than in the first pass (median 6.9 ms then, 9 to 11 ms now): that is
the ink pass and the patterned ground, the price of looking like the web walk. It still holds about
90 to 120 frames a second on the 780M, and **no frame in any of the six fuller runs went over 50 ms**
outside the away test; the first pass had one at 55.6 ms on the road and 90 ms in the marsh's first
seconds, both gone with the compressed textures.

**How to read this, exactly:**

- **The lighter level is held to the display's 144 Hz** (6.9 ms is one refresh; 13.9 is two), even
  with vsync off: the driver presents on the refresh. So its numbers say "every frame made the refresh,
  with room left", not how much room. The fuller level now sits above one refresh, so its numbers are
  the real cost. The browser ran with its frame limit off.
- **The scenes are close but not the same drawing.** Unity's Cloudrest has the same layout and models,
  now with the web's ink pass and varied ground, but URP's lit shading rather than the web's toon
  light. Unity's marsh is a test area built to be heavy (1,800 plants, 40 trees, 8 stilt huts, water,
  three figures, a foe, an effect), not the web walk's marsh.
- **What this supports:** Unity holds 90 fps or more in Cloudrest, the road, the rooms and a heavy
  marsh at the fuller level, and the display's rate at the lighter level, with no frame over 50 ms;
  the browser walk holds 60 most of the time but drops below 30 in 1.4 to 6% of frames. **What it does
  not support:** a claim that Unity is N times faster, or anything about the RX 9060 XT.

The lighter level and the browser rows ran once each; the fuller level three times each, with little
else open. The three route runs differ by about 2 ms in the median; the first was the slowest (not
traced).

## The player, the beast and the building

How one of each came from the game's models into Unity, what was checked, and what is still wrong.

| | Player (`player-male.glb`) | Beast (`beasts/chaosQiongqi.glb`) | Building (`buildings/restaurant.glb`) |
| --- | --- | --- | --- |
| Source | Meshy, rigged and animated (owner's earlier sessions) | Meshy | Blender, built by code |
| File Unity reads | the master in `art/models` (4.8 MB) | master (3.1 MB) | master (0.9 MB) |
| The web's copy | 2.9 MB (meshopt + WebP) | 0.4 MB | 0.3 MB |
| Why the master | glTFast cannot read the web copies' WebP textures and meshopt compression | same | same |
| Import | glTFast 6.21, Mecanim clips | glTFast | glTFast |
| Scale | 1.84 m model, scaled 1.278 to the web walk's 2.35 m | 0.61 m model, scaled to 2.0 m (matches the web shot) | stood on its footprint by the web's own rule (`fitBuilding`): 8.1 x 8.1 m footprint, model 10.1 x 9.0 x 6.6 m with the eaves |
| Animation | 31 clips (idle, walk, run, sword draw, sheathe, cuts, attack), played by Playables with no controller asset | none in the file: it glides | none |
| Sockets | `SwordHand` and `SwordHip` found; the jian moves hand to hip at the motion's midpoint as on the web | | |
| Collision | a capsule (CharacterController, 2.2 m) | none (follows) | a box over the footprint; the door's prompt point sits 1.6 m in front of it, inside its 2.4 m reach |
| Checked | walks, runs, draws, strikes in the packaged build | follows, keeps to the ground | the door prompt, in and out, the camera clears it |

Fixed in the second pass (2026-12-05):

- **Textures are compressed.** `tools/sync-models.mjs` now writes each master as a `.gltf` with its
  pictures beside it, and `Editor/ModelTextures.cs` imports each picture as what its model uses it for
  (colour in sRGB, normal maps as normal maps, metal/roughness/occlusion as data), BC7, with mipmaps;
  furniture, townsfolk, trees and plants at 1024 px, everything else at 2048. **The build went from
  1,021 MB to 356 MB.**
- **The beasts move.** With no clips in their files, `BeastMotion.cs` moves them the way the web's
  `beastPose` does: breathing, a bob in step with the walk, a lean into turns. Real walk cycles from
  Meshy's animate are still better (⚑ costs the owner's credits).
- **Ink and ground.** The web walk's ink pass is ported (`Shaders/Ink.shader`, a full-screen pass in
  both drawing levels: lines from jumps in distance, fading at 70 to 190 m, paper grain, darker
  corners). The ground varies in broad patches and fine grain, and the town's paving has flagstones
  (`Shaders/Ground.shader`). Still no toon light; the owner's painting is the target. Phase 5 of the plan.
- **The townsfolk stand at rest.** Nothing told them to play a motion, so the host and the tea
  master stood with their arms out (the model's bind pose); every figure now starts on its resting
  clip (Idle or Stand).
- **Inside a building the camera comes in close** (3.4 m, looking down) so the room is seen from inside,
  not through the doorway.

Still open:

- **Importing in batch mode needs a graphics device.** With `-nographics`, glTFast picked the built-in
  pipeline's shaders and URP drew only the shadows (the first build looked empty). The README says so.
- **The rooms** are boxes with the game's furniture and lantern light. They need the owner's say on
  what each room should feel like.

## Controls and idle (the brief, part 6)

Keyboard and mouse, and a controller, both bound through the Input System (`Controls.cs`; the full table
is in `unity/README.md`). Menus take focus on their first button, move with the arrows or the d-pad, and
give the world controls back when they close (checked by the autotest). Settings: text size, look
sensitivity, invert look, music and effects volume, windowed or fullscreen, fuller or lighter drawing,
kept between runs.

| The window is | The game | Measured (packaged build, the window really minimised and put behind) |
| --- | --- | --- |
| In front | draws at the display's rate | 6.9 ms a frame |
| Behind another window | 30 a second | 33.3 ms a frame, every frame |
| Minimised | camera off, wakes 5 times a second | 200 ms a frame |
| In front again | camera back on | 6.9 ms from the first frame |
| Closed | writes where the cultivator stands, then quits | the save said the waystation |

Cultivation never depends on any of these: the engine counts it from the save's own clock
(`lastUpdate`, up to 24 hours away), so a minimised or closed client neither loses nor adds progress.
Coming back after more than a minute away says so.

Fixed on the way: the game used to find its window by asking which window was active, so a game
started behind another window (as the third measuring run was) never knew when it was minimised and
kept drawing. It now finds its own window by its process.

Added in the second pass, each checked by the autotest:

- **Keys can be changed** (Settings, Keys): click an action, press the new key, Esc to cancel; reset puts
  them all back. A change survives a restart (checked: use moved to F, a new start still said F).
- **The prompts name the device in use**: "E" and "Left mouse" on the keyboard, "A" and "RT" on a
  controller, switching the moment the other is touched.
- **Controller zoom** on the shoulder buttons (RB in, LB out).
- **Saving never stalls a frame.** The write to the account runs off the game's thread; the newest
  place wins, and quitting waits up to 5 s for the last one.
- **Found fast-travel places are kept in the save** (`steam.found`), so they follow the account to
  another PC. The website keeps the list as it is (checked in the round trip).

Not done: controller button pictures (the prompts are words).

## What is not verified, in one list

- Nothing ran against the real Supabase project; migration 034 is not applied.
- No Steam: no Steamworks, overlay, achievements or Steam Cloud.
- The Unity client does not run the idle game (the engine is TypeScript; embedding it is phase 2).
- The RX 9060 XT; any machine but the owner's.
- The beasts' motion is code, not walk cycles (Meshy animations would cost the owner's credits).
- The late-game errand reward (flat stones vanish at octillions) is the owner's balance call.
- The owner has not seen the route, and the waystation, its keeper and the errand are proposals.
