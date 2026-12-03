# Performance Audit

> **Generated file.** Produced by `node scripts/perf-audit-table.mjs` from docs/perf-audit/. Do not edit by hand.

Measured on: AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0; 16 threads, 32 GB; Chrome/153.0.8010.12, a real window (not headless); viewport 1920x1080, device pixel ratio 1, browser zoom 100%. A production build served locally, so the network is not in these numbers.

Each cell is **before → after**. Before is the game as it was on 2026-12-03 (`a73a14e`).

- **Answered**: from the click to the first change painted on screen. The target is 100 ms.
- **Usable**: the new page’s controls are there.
- **Finished**: nothing more is loading, decoding or blocking the page.
- **Blocked**: time the page could not respond at all while that happened (tasks over 50 ms).
- **Cold** is the first time in a fresh browser; **again** is the second.

## What it found

- **Slow clicks**: one page. A very full Storage Ring redrew every slot ten times a second, and its "Better than what you wear" list tried on every piece of gear in the ring during the click. The slots are now kept between ticks, the first 240 are drawn at once, and the gear list tries the best grade of each piece after the page is drawn. On the maxed save the first open is now about 120 ms (just over the 100 ms target) and 45 ms after that; it no longer stutters while open.
- **Entering the walk** the first time: the ground is drawn and the figure answers after 1 to 2 seconds; then the region’s 44 to 64 models arrive and the picture stutters until they are all in. Every figure’s ink outline compiled a shader of its own as it arrived (about fifty of them). They now share one: 128 shader programs became 82 in Azure Foothills, the stutter frames 34 became 27, and it settles in about 6.2 to 6.7 seconds instead of 7.5. Still a miss: see "The first walk, in pieces".
- **Alchemy’s first opening on the maxed save** is still about 200 ms. A profile of the press shows the time is the page’s first layout (235 ms in an unminified build), not the game’s own code. Its ingredient list no longer builds a number formatter per row, which measured no gain by itself.
- **Launch** is a 4 MB script; the first paint comes at about half a second on a local server.
- **Soft 3D**: the ink outlines were drawn at half the screen’s size (960x540 on a 1080p screen) and nothing smooths edges. The outlines are now drawn at the screen’s own size on a desktop; phones and the lighter path keep half size. Edges are still stepped: the card’s own smoothing costs about 6 ms a frame on this machine, so it stays off.
- **Soft 2D**: nothing is stretched at 100% scaling. On a screen scaled to 150% seven paintings are stretched: the Cultivation backdrop 1.58 times (it would want 2430 pixels across) and six page banners 1.34 times (2054 across). Their masters in art/headers are themselves 1536x1024, so there is no larger picture to ship: it needs new paintings, and only those seven.
- Medians of 7 ms against 14 ms in the walk table are the screen’s 144 Hz rhythm (one frame or two), not a change in the game.
- A phone-sized window (390x844 at 3x) could not be driven by this harness; the lighter path needs a real phone.

## Clicks: A lived-in save (Spirit Severing, an ordinary storage ring)

| What was pressed | | Answered | Usable | Finished | Blocked |
|---|---|---|---|---|---|
| Launch to Cultivation **(misses 100 ms)** | cold | 552 ms → 468 ms | 2043 ms → 1913 ms | 2044 ms → 1914 ms | 776 ms → 420 ms |
| Qi to Body | cold | 22 ms → 20 ms | 22 ms → 20 ms | 29 ms → 44 ms | 0 ms → 0 ms |
| Body to Soul | cold | 22 ms → 19 ms | 22 ms → 19 ms | 0 ms → 0 ms | 0 ms → 0 ms |
| Soul to Qi | cold | 15 ms → 13 ms | 14 ms → 13 ms | 0 ms → 0 ms | 0 ms → 0 ms |
| Open Character | cold | 46 ms → 34 ms | 45 ms → 34 ms | 82 ms → 43 ms | 0 ms → 0 ms |
| Open Storage Ring | cold | 64 ms → 51 ms | 63 ms → 51 ms | 163 ms → 138 ms | 152 ms → 129 ms |
| Open the World map | cold | 54 ms → 42 ms | 54 ms → 41 ms | 100 ms → 95 ms | 53 ms → 0 ms |
| Open Techniques | cold | 14 ms → 12 ms | 14 ms → 12 ms | 23 ms → 24 ms | 0 ms → 0 ms |
| Open Alchemy | cold | 48 ms → 48 ms | 48 ms → 48 ms | 56 ms → 58 ms | 0 ms → 0 ms |
| Back to Qi Cultivation | cold | 15 ms → 15 ms | 15 ms → 15 ms | 22 ms → 23 ms | 0 ms → 0 ms |
| Qi to Body | repeat | 7 ms → 6 ms | 7 ms → 6 ms | 10 ms → 16 ms | 0 ms → 0 ms |
| Body to Soul | repeat | 7 ms → 11 ms | 6 ms → 10 ms | 0 ms → 0 ms | 0 ms → 0 ms |
| Soul to Qi | repeat | 16 ms → 19 ms | 15 ms → 19 ms | 25 ms → 24 ms | 0 ms → 0 ms |
| Open Character | repeat | 14 ms → 13 ms | 14 ms → 13 ms | 39 ms → 17 ms | 0 ms → 0 ms |
| Open Storage Ring | repeat | 9 ms → 8 ms | 9 ms → 8 ms | 83 ms → 76 ms | 67 ms → 59 ms |
| Open the World map | repeat | 12 ms → 16 ms | 11 ms → 16 ms | 51 ms → 92 ms | 0 ms → 0 ms |
| Open Techniques | repeat | 8 ms → 8 ms | 8 ms → 8 ms | 18 ms → 16 ms | 0 ms → 0 ms |
| Open Alchemy | repeat | 12 ms → 11 ms | 12 ms → 11 ms | 17 ms → 18 ms | 0 ms → 0 ms |
| Back to Qi Cultivation | repeat | 17 ms → 14 ms | 16 ms → 14 ms | 27 ms → 42 ms | 0 ms → 0 ms |
| Enter the walk (Azure Foothills) | cold | 22 ms → 5 ms | 2019 ms → 1970 ms | 7011 ms → 6511 ms | 4896 ms → 4746 ms |
| Leave the walk | cold | 49 ms → 35 ms | 49 ms → 35 ms | 0 ms → 0 ms | 0 ms → 0 ms |
| Enter the walk (Azure Foothills) | repeat | 15 ms → 18 ms | 15 ms → 18 ms | 3864 ms → 3582 ms | 2388 ms → 2222 ms |
| Leave the walk | repeat | 36 ms → 30 ms | 36 ms → 30 ms | 0 ms → 0 ms | 0 ms → 0 ms |
| Launch to Cultivation **(misses 100 ms)** | repeat | 236 ms → 232 ms | 1604 ms → 1604 ms | 1606 ms → 1606 ms | 111 ms → 108 ms |

## Clicks: A maxed save (the last realm, 14,700 things on the Storage Ring page)

| What was pressed | | Answered | Usable | Finished | Blocked |
|---|---|---|---|---|---|
| Launch to Cultivation **(misses 100 ms)** | cold | 520 ms → 492 ms | 2210 ms → 2209 ms | 2212 ms → 2211 ms | 783 ms → 784 ms |
| Qi to Body | cold | 36 ms → 34 ms | 36 ms → 34 ms | 45 ms → 53 ms | 0 ms → 0 ms |
| Body to Soul | cold | 33 ms → 33 ms | 33 ms → 33 ms | 38 ms → 39 ms | 0 ms → 0 ms |
| Soul to Qi | cold | 62 ms → 57 ms | 60 ms → 57 ms | 59 ms → 56 ms | 59 ms → 56 ms |
| Open Character | cold | 40 ms → 30 ms | 40 ms → 29 ms | 44 ms → 39 ms | 0 ms → 0 ms |
| Open Storage Ring **(misses 100 ms)** | cold | 1233 ms → 136 ms | 1232 ms → 135 ms | 26.4 s → 718 ms | 12.4 s → 510 ms |
| Open the World map | cold | 69 ms → 53 ms | 69 ms → 53 ms | 117 ms → 102 ms | 81 ms → 67 ms |
| Open Techniques | cold | 45 ms → 43 ms | 45 ms → 42 ms | 64 ms → 61 ms | 0 ms → 0 ms |
| Open Alchemy **(misses 100 ms)** | cold | 233 ms → 206 ms | 232 ms → 206 ms | 256 ms → 213 ms | 231 ms → 205 ms |
| Back to Qi Cultivation | cold | 57 ms → 59 ms | 55 ms → 57 ms | 87 ms → 57 ms | 55 ms → 57 ms |
| Qi to Body | repeat | 26 ms → 26 ms | 26 ms → 26 ms | 31 ms → 0 ms | 0 ms → 0 ms |
| Body to Soul | repeat | 22 ms → 22 ms | 22 ms → 22 ms | 26 ms → 38 ms | 0 ms → 0 ms |
| Soul to Qi | repeat | 53 ms → 51 ms | 52 ms → 49 ms | 79 ms → 61 ms | 51 ms → 0 ms |
| Open Character | repeat | 20 ms → 24 ms | 20 ms → 24 ms | 32 ms → 32 ms | 0 ms → 0 ms |
| Open Storage Ring | repeat | 580 ms → 43 ms | 578 ms → 42 ms | 1918 ms → 537 ms | 1431 ms → 327 ms |
| Open the World map | repeat | 37 ms → 29 ms | 37 ms → 29 ms | 102 ms → 92 ms | 51 ms → 60 ms |
| Open Techniques | repeat | 38 ms → 38 ms | 38 ms → 37 ms | 55 ms → 49 ms | 0 ms → 0 ms |
| Open Alchemy | repeat | 42 ms → 50 ms | 42 ms → 50 ms | 58 ms → 58 ms | 0 ms → 50 ms |
| Back to Qi Cultivation | repeat | 44 ms → 44 ms | 43 ms → 43 ms | 51 ms → 50 ms | 0 ms → 0 ms |
| Enter the walk (Azure Foothills) | cold | 13 ms → 5 ms | 2099 ms → 2180 ms | 6901 ms → 6006 ms | 4814 ms → 4028 ms |
| Leave the walk | cold | 36 ms → 33 ms | 35 ms → 32 ms | 91 ms → 85 ms | 53 ms → 50 ms |
| Enter the walk (Azure Foothills) | repeat | 15 ms → 15 ms | 15 ms → 15 ms | 3683 ms → 3623 ms | 2138 ms → 2128 ms |
| Leave the walk | repeat | 36 ms → 30 ms | 36 ms → 30 ms | 0 ms → 0 ms | 0 ms → 0 ms |
| Launch to Cultivation **(misses 100 ms)** | repeat | 248 ms → 260 ms | 1659 ms → 1657 ms | 1660 ms → 1658 ms | 219 ms → 216 ms |

## Every page on the maxed save: opened, then left open

Only the pages that miss a target before or after. "Idle" is the page sitting open for 2.5 seconds: the worst frame, and frames over 50 ms.

| Page | Answered | Idle worst frame | Idle frames over 50 ms | Things on the page |
|---|---|---|---|---|
| Storage Ring | 982 ms → 123 ms | 517 ms → 21 ms | 4 → 0 | 14740 → 14740 |
| The World | 31 ms → 29 ms | 50 ms → 63 ms | 0 → 1 | 916 → 916 |

29 pages opened; 27 of them answer inside 100 ms and hold a steady frame both times.

## The 3D walk: frame times

The frame cap is on (what the screen shows). Median, 95th percentile and worst frame in milliseconds, and frames over 50 ms. The budget is 16.7 ms.

| Region | Doing | Median | p95 | Worst | Over 50 ms |
|---|---|---|---|---|---|
| azureFoothills | the first 8 seconds | 13.9 → 13.9 | 125 → 125 | 743.2 → 597.2 | 27 → 27 |
| azureFoothills | standing | 13.9 → 13.9 | 14 → 20.8 | 20.9 → 27.8 | 0 → 0 |
| azureFoothills | turning | 13.8 → 13.9 | 14 → 20.8 | 131.9 → 118 | 2 → 2 |
| azureFoothills | walking | 13.8 → 13.8 | 14.1 → 20.8 | 62.5 → 62.5 | 2 → 1 |
| blackwindMarsh | the first 8 seconds | 13.9 → 13.8 | 27.9 → 27.7 | 326.5 → 381.9 | 15 → 18 |
| blackwindMarsh | standing | 13.9 → 13.8 | 14 → 14 | 21 → 14.1 | 0 → 0 |
| blackwindMarsh | turning | 13.8 → 7.1 | 14 → 14 | 55.4 → 41.7 | 1 → 0 |
| blackwindMarsh | walking | 13.8 → 7.1 | 14 → 14 | 34.8 → 34.7 | 0 → 0 |
| frostpeak | the first 8 seconds | 13.8 → 7 | 111 → 83.4 | 368.1 → 277.7 | 27 → 27 |
| frostpeak | standing | 13.8 → 7 | 14 → 14 | 20.9 → 20.9 | 0 → 0 |
| frostpeak | turning | 13.9 → 7 | 20.9 → 13.9 | 62.6 → 62.6 | 1 → 1 |
| frostpeak | walking | 13.8 → 7 | 20.7 → 13.9 | 27.9 → 20.8 | 0 → 0 |

### What the 3D canvas draws at

- Canvas on the page: 1920x1080. Drawing buffer: 1920x1080. Render scale 1, pixel ratio 1 (the walk caps it at 1.5 on a desktop, 2 on a phone, 1 on the lighter path).
- Edge smoothing from the graphics card: off (0 samples), after: off. Shadows on. Texture filtering up to 16× offered by the card.
- In Azure Foothills: 275 shapes, 116 textures, 128 shader programs.

### Memory over repeated visits

| Region | Before the first visit | After visits 1 to 4 (MB) |
|---|---|---|
| azureFoothills | 26 MB | 265, 232, 226, 185 |
| blackwindMarsh | 26 MB | 262, 174, 191, 155 |
| frostpeak | 26 MB | 125, 245, 227, 224 |

It does not climb visit on visit: what is kept is the cache of models and textures, and it shrinks as the browser collects.

## The first walk, in pieces

A fresh browser with nothing cached, from the press on "Walk". **Canvas**: the 3D view is on the page. **Control**: the ground is drawn and the figure answers. **Settled**: the last frame over 50 ms. **Blocked**: time the page could not respond. Served from this machine, so the 17 to 23 MB of models arrive in a second or two; over a real network they are the longer wait.

### Azure Foothills, before and after the shared outline shader (the same readable build both times)

| | Canvas | Control | Settled | Frames over 50 ms | Blocked | Shader programs | Time compiling shaders |
|---|---|---|---|---|---|---|---|
| Before | 257 ms | 2.2 s | 7.5 s | 34 | 5.4 s | 128 | 2018 ms |
| After | 238 ms | 2.0 s | 6.2 s | 27 | 4.1 s | 82 | 1260 ms |

### As it is now, three regions (the build players get)

| Region | Canvas | Control | Settled | Frames over 50 ms | Blocked | Models | Last file arrived |
|---|---|---|---|---|---|---|---|
| azureFoothills | 245 ms | 2.1 s | 6.3 s | 30 | 4.2 s | 64 files, 22.0 MB | 5.4 s |
| blackwindMarsh | 175 ms | 1.4 s | 3.9 s | 18 | 2.5 s | 44 files, 16.8 MB | 1.5 s |
| frostpeak | 161 ms | 1.1 s | 5.3 s | 30 | 3.6 s | 51 files, 19.8 MB | 1.2 s |

Where the first seven seconds go in Azure Foothills (the processor’s time, readable build, after):

- Before the first frame (about 1.8 s): laying out the ground and paths, and compiling the first 29 shaders.
- After it: each model as it arrives is unpacked, repainted in the region’s colours, given its outline, and its shaders compiled. The stutters are these, one model at a time.

```
  1260 ms  onFirstUse WebglGuard-BILfDzVf.js:45728
  1219 ms  (program) :-1
  1037 ms  projectObject WebglGuard-BILfDzVf.js:51887
   782 ms  getParameters WebglGuard-BILfDzVf.js:45892
   514 ms  WebGLRenderer.renderBufferDirect WebglGuard-BILfDzVf.js:51593
   488 ms  getProgram WebglGuard-BILfDzVf.js:52034
   424 ms  outlinedTriangles RoomMode-DBgBR93C.js:11781
   397 ms  multiplyMatrices WebglGuard-BILfDzVf.js:7614
   354 ms  recolour RoomMode-DBgBR93C.js:14973
   349 ms  bindVertexArrayObject WebglGuard-BILfDzVf.js:42713
   318 ms  alongSegment RoomMode-DBgBR93C.js:3321
   311 ms  setProgram WebglGuard-BILfDzVf.js:52135
   291 ms  updateMatrixWorld WebglGuard-BILfDzVf.js:9408
   236 ms  heightAt RoomMode-DBgBR93C.js:3291
```

Next, in order of what they would buy: warm each model’s shaders off screen before showing it; do the repainting and outlining a model at a time between frames; begin the downloads at the press instead of after the ground is laid.

## What sharper drawing costs

Azure Foothills with the frame cap off, so the cost of a frame shows. Median / p95 in milliseconds. The two repeats show how much one run differs from the next on this machine: more than the ink does.

| Drawing | Standing | Turning | Walking |
|---|---|---|---|
| Ink lines at half size (as it was) | 12.2 / 17.1 | 10.8 / 14.1 | 10.1 / 14.1 |
| Ink lines at the screen’s own size (as it is now) | 11.8 / 14.4 | 13.6 / 32.2 | 14 / 31.5 |
| And the card’s edge smoothing (MSAA ×4) | 17.4 / 34.6 | 18.4 / 38 | 18.6 / 41.8 |
| Half size, measured again | 19.2 / 41.1 | 17.6 / 42.7 | 18.4 / 39.5 |
| Full size, measured again | 17.3 / 35 | 17.6 / 34.6 | 16.8 / 37.1 |

## 2D pictures at 100% scaling (before)

8 pages checked: 0 pictures shown larger than its own pixels. Fonts loaded: Cinzel, Alegreya Sans, Ma Shan Zheng. No blur filters and no scaling transforms on text.

## 2D pictures at 100% scaling (after)

8 pages checked: 0 pictures shown larger than its own pixels. Fonts loaded: Cinzel, Alegreya Sans, Ma Shan Zheng. No blur filters and no scaling transforms on text.

## 2D pictures on a screen scaled to 150%

| Page | Picture | Its own size | Shown at (device pixels) | Stretched |
|---|---|---|---|---|
| cultivation | cultivation.webp | 1536x1024 | 2430x1620 | 1.58 |
| cultivation | cultivation.webp | 1536x1024 | 2054x224 | 1.34 |
| character | cultivation.webp | 1536x1024 | 2430x1620 | 1.58 |
| character | character.webp | 1536x1024 | 2054x275 | 1.34 |
| ring | cultivation.webp | 1536x1024 | 2430x1620 | 1.58 |
| ring | bank.webp | 1536x1024 | 2076x275 | 1.35 |
| world | cultivation.webp | 1536x1024 | 2430x1620 | 1.58 |
| world | world.webp | 1536x1024 | 2054x275 | 1.34 |
| combat | cultivation.webp | 1536x1024 | 2430x1620 | 1.58 |
| combat | combat.webp | 1536x1024 | 2054x275 | 1.34 |
| techniques | cultivation.webp | 1536x1024 | 2430x1620 | 1.58 |
| techniques | techniques.webp | 1536x1024 | 2054x275 | 1.34 |
| soul | cultivation.webp | 1536x1024 | 2430x1620 | 1.58 |
| physique | cultivation.webp | 1536x1024 | 2430x1620 | 1.58 |
| physique | physique.webp | 1536x1024 | 2054x275 | 1.34 |
