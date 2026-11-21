# Frame times in the walk

Written by the frame-time test (`npx playwright test --config playwright.frametime.config.ts`).
Target: 60 a second in the fuller drawing on the owner's machine (16.7 ms a frame), 30 on a phone in the lighter.
"Over 16.7" and "over 33" are the share of frames slower than that.

| Date | Label | Region | Drawing | Card | Frames | Median ms | 95% ms | 99% ms | Average fps | Over 16.7 | Over 33 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-11-20 | before release 1 | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1312 | 14.8 | 35.0 | 36.4 | 61 | 35.7% | 9.8% |
| 2026-11-20 | before release 1 | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 3116 | 7.1 | 9.8 | 14.1 | 136 | 0.5% | 0.2% |
| 2026-11-20 | ponds, koi, farms, rules; mirror skips small things | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1223 | 19.1 | 35.2 | 36.8 | 52 | 63.6% | 9.6% |
| 2026-11-20 | ponds, koi, farms, rules; mirror skips small things | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2935 | 7.8 | 11.1 | 15.5 | 123 | 0.9% | 0.2% |
| 2026-11-20 | profiling run | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1160 | 20.8 | 35.0 | 36.9 | 48 | 74.0% | 7.2% |
| 2026-11-20 | profiling run (dev server) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 596 | 27.3 | 67.9 | 87.9 | 31 | 81.0% | 36.4% |
| 2026-11-20 | scene parts memoized; mirror skips small things | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1245 | 18.1 | 35.5 | 36.8 | 52 | 60.3% | 9.3% |
| 2026-11-20 | scene parts memoized; mirror skips small things | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 3014 | 7.9 | 11.5 | 18.6 | 121 | 1.4% | 0.4% |
| 2026-11-20 | what each part costs | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1201 | 19.8 | 34.3 | 37.4 | 50 | 70.3% | 6.2% |
| 2026-11-20 | what each part costs | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 3148 | 7.8 | 11.3 | 17.0 | 122 | 1.2% | 0.2% |
| 2026-11-20 | what each part costs | azureFoothills | fuller, without ink | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1601 | 15.0 | 35.0 | 36.6 | 60 | 36.1% | 10.0% |
| 2026-11-20 | what each part costs | azureFoothills | fuller, without mirror | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1394 | 17.6 | 33.0 | 36.9 | 54 | 57.5% | 4.7% |
| 2026-11-20 | what each part costs | azureFoothills | fuller, without shadows | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1420 | 16.4 | 35.1 | 36.9 | 55 | 48.0% | 8.7% |
| 2026-11-20 | what each part costs | azureFoothills | fuller, without small | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1312 | 17.9 | 35.4 | 36.9 | 53 | 61.3% | 9.5% |
| 2026-11-20 | what each part costs | azureFoothills | fuller, without people | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1431 | 16.8 | 35.5 | 36.8 | 56 | 51.2% | 9.6% |
| 2026-11-20 | what each part costs | azureFoothills | fuller, without weather | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1153 | 20.6 | 35.9 | 37.8 | 49 | 72.8% | 9.5% |
| 2026-11-20 | timers | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1197 | 19.5 | 35.3 | 37.7 | 50 | 65.3% | 8.6% |
| 2026-11-20 | grass moved a share a frame | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1201 | 19.4 | 35.1 | 37.2 | 51 | 70.5% | 7.9% |
| 2026-11-20 | standing still | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1079 | 17.4 | 35.1 | 37.2 | 54 | 52.7% | 9.0% |
| 2026-11-20 | standing still | azureFoothills | fuller, without forest | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1145 | 16.0 | 35.4 | 37.3 | 57 | 45.9% | 9.0% |
| 2026-11-20 | standing still, game tick held | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1057 | 17.9 | 35.5 | 37.8 | 53 | 59.8% | 9.5% |
| 2026-11-20 | standing still | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1018 | 19.4 | 35.2 | 37.0 | 51 | 63.1% | 8.5% |
| 2026-11-20 | standing still | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2273 | 8.7 | 15.0 | 21.3 | 113 | 4.3% | 0.4% |
| 2026-11-20 | trees, undergrowth and rocks in patches | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 602 | 29.1 | 49.8 | 60.7 | 32 | 100.0% | 24.3% |
| 2026-11-20 | trees, undergrowth and rocks in patches | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2534 | 9.0 | 12.8 | 23.4 | 106 | 2.1% | 0.4% |
| 2026-11-20 | patches of 124 m, fading copies drawn only while fading | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 991 | 20.6 | 34.3 | 39.0 | 48 | 76.3% | 7.0% |
| 2026-11-20 | patches of 124 m (walk pane closed) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1064 | 20.0 | 32.7 | 37.6 | 49 | 72.8% | 3.9% |
| 2026-11-20 | patches of 124 m (walk pane closed) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2966 | 8.5 | 12.0 | 18.8 | 114 | 1.6% | 0.3% |
| 2026-11-20 | patches of 124 m (pane closed, Blender busy) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1087 | 19.3 | 33.1 | 37.0 | 50 | 66.1% | 4.7% |
| 2026-11-20 | original code, measured again now (Blender busy) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1211 | 17.5 | 35.6 | 37.4 | 53 | 56.2% | 11.9% |
| 2026-11-20 | original code, measured again now (Blender busy) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 3170 | 7.5 | 10.8 | 16.4 | 128 | 0.9% | 0.3% |

## What the first runs found (2026-11-20, release 1 of the 3D world plan)

- **The fuller drawing missed 60 a second before any change.** The first run gave 61 on average, but
  a third of frames over 16.7 ms and one in ten over 33. Measured again later under the same load as
  the changes, the original code gave 53. The lighter drawing is far inside its target (115 to 135).
- **The machine's load moves the numbers by 10 a second or more.** Blender was open and using a whole
  core for most of these runs, and for a while the in-app browser had the walk open on the same
  card. Compare runs made together, never runs made hours apart.
- **What each part of the fuller drawing costs** (one run each, walking, switched off one at a time):
  the ink outlines about 5 ms a frame, the sun's shadows about 3, people and beasts about 3, the
  water's mirror about 2, the modelled trees about 3. The grass, the undergrowth and the weather
  cost little.
- **Not the cause of the slow frames:** the game's ten ticks a second and React redrawing the walk
  (holding the tick changed nothing), moving (standing still changed nothing), and the grass's
  placement as you walk.
- **What helped:** drawing the trees, undergrowth and rocks in patches of 124 m that the renderer
  skips when out of view, with each forest's fading copy drawn only while a tree is fading: frames
  over 33 ms fell from 12% to 5%. Patches of 48 m made it much worse (too many separate draws).

## The speed pass (2026-11-20)

Measured in pairs (`FRAMETIME_AB`): one page flipping between the walk as it is and with a change
undone, eight times each, so both sides see the same load. Runs made minutes apart moved by 10 a
second with the machine's load, which is more than any one change is worth.

| Change | Average frame, new / old | Kept |
| --- | --- | --- |
| The ink's depth drawn only to 200 m (its lines fade out by 190) | 17.0 / 16.8 ms | yes, harmless |
| Shadows and the water's mirror on alternate frames | 19.7 / 19.5 ms | yes, harmless |
| The glow blurred at a quarter of the screen's size | 16.8 / 17.6 ms | yes |
| The extra drawings reuse each object's place instead of working it out again | 16.4 / 17.6 ms | yes |
| The glow skipped when nothing that shines is in view | 16.1 / 16.3 ms | yes; a gathering spot's mote is nearly always in view, so it seldom skips |
| All of the above together | 15.2 / 18.5 ms | |
| No edge smoothing (separate runs, back to back, twice) | 14.0 / 16.6 ms | yes: side by side the pictures could hardly be told apart |

**After the speed pass:** the fuller drawing averages 59 to 60 a second on the owner's machine with
Blender busy (median frame 14 ms), the lighter 117. **Not solved:** about 6% of frames in the fuller
drawing still take about 34 ms (12% before). They come whatever is switched off, standing or
walking, with the game's tick held, so they are not the walk's own work; most likely the browser's
frame pacing on a card this busy. Worth a look on a quiet machine.

Options: `FRAMETIME_PARTS=1` (each part off in turn), `FRAMETIME_STILL=1` (standing),
`FRAMETIME_NOTICK=1` (the game's tick held), `FRAMETIME_TIMERS=1`, `FRAMETIME_PROFILE=1`, and
`FRAMETIME_URL=http://localhost:5173` for a profile with readable names.
| 2026-11-20 | speed pass: ink depth to 200 m, shadows and mirror take turns | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 965 | 20.9 | 34.6 | 42.3 | 46 | 76.0% | 8.1% |
| 2026-11-20 | speed pass, without edge smoothing | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1160 | 18.6 | 34.9 | 43.6 | 50 | 58.3% | 7.8% |
| 2026-11-20 | paired: speed pass | azureFoothills | new / old new ink | | 1317 / 1311 | 17.0 / 16.8 | 31.4 / 34.4 | 36.3 / 36.4 | 54 / 54 | 50.6% / 50.6% | 4.5% / 5.2% |
| 2026-11-20 | paired: speed pass | azureFoothills | new / old shadow turns | | 1219 / 1211 | 19.7 / 19.5 | 32.5 / 32.3 | 36.2 / 36.3 | 50 / 50 | 63.4% / 66.0% | 4.4% / 4.1% |
| 2026-11-20 | paired: speed pass | azureFoothills | new / old ink | | 1299 / 1570 | 18.0 / 13.8 | 32.3 / 35.5 | 36.5 / 37.2 | 54 / 65 | 55.0% / 34.5% | 4.3% / 7.4% |
| 2026-11-20 | paired: speed pass | azureFoothills | new / old glow | | 1282 / 1402 | 18.6 / 15.7 | 35.2 / 34.4 | 36.4 / 36.5 | 53 / 58 | 55.9% / 45.6% | 8.0% / 8.7% |
| 2026-11-20 | paired: speed pass | azureFoothills | new / old small in ink | | 1279 / 1294 | 17.2 / 17.9 | 34.8 / 33.2 | 36.4 / 36.4 | 53 / 54 | 52.9% / 53.3% | 5.1% / 4.9% |
| 2026-11-20 | paired: speed pass | azureFoothills | new / old quarter glow | | 1316 / 1306 | 16.8 / 17.6 | 35.0 / 34.8 | 36.3 / 36.3 | 54 / 54 | 50.5% / 53.7% | 6.6% / 5.9% |
| 2026-11-20 | paired: speed pass | azureFoothills | new / old matrices once | | 1305 / 1267 | 16.4 / 17.6 | 34.6 / 29.7 | 36.4 / 36.2 | 54 / 52 | 49.2% / 53.1% | 6.3% / 3.8% |
| 2026-11-20 | paired: speed pass | azureFoothills | new / old glow always | | 1330 / 1353 | 16.4 / 16.0 | 34.8 / 34.8 | 36.3 / 36.2 | 55 / 56 | 48.5% / 47.2% | 7.2% / 7.7% |
| 2026-11-20 | paired: speed pass, glow only when something shines in view | azureFoothills | new / old glow always | | 1341 / 1332 | 16.1 / 16.3 | 34.0 / 35.1 | 36.3 / 36.6 | 55 / 55 | 48.0% / 48.3% | 5.4% / 6.7% |
| 2026-11-20 | paired: speed pass, all together | azureFoothills | new / old new ink + shadow turns + quarter glow + matrices once + glow always | | 1367 / 1262 | 15.2 / 18.5 | 34.8 / 30.4 | 36.0 / 36.4 | 57 / 52 | 44.0% / 55.7% | 7.5% / 4.0% |
| 2026-11-20 | speed pass, smoothing on (1) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1320 | 16.4 | 35.4 | 37.6 | 53 | 49.0% | 7.0% |
| 2026-11-20 | speed pass, smoothing off (1) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1360 | 14.0 | 34.3 | 36.5 | 60 | 35.3% | 6.3% |
| 2026-11-20 | speed pass, smoothing on (2) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1302 | 16.9 | 29.8 | 37.0 | 52 | 51.3% | 3.8% |
| 2026-11-20 | speed pass, smoothing off (2) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1419 | 13.9 | 34.4 | 36.5 | 60 | 36.9% | 6.0% |
| 2026-11-20 | after the speed pass (1) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1463 | 14.1 | 34.0 | 36.5 | 59 | 37.7% | 5.9% |
| 2026-11-20 | after the speed pass (1) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 3031 | 8.2 | 11.7 | 17.0 | 117 | 1.1% | 0.3% |
| 2026-11-20 | after the speed pass (2) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1485 | 13.8 | 34.1 | 36.8 | 60 | 37.1% | 5.9% |
| 2026-11-20 | after the speed pass (2) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 3170 | 8.1 | 11.7 | 16.3 | 118 | 0.8% | 0.2% |
| 2026-11-21 | release 1: channels, footbridges, sword, courtyard (1) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1183 | 22.5 | 35.3 | 47.6 | 45 | 74.1% | 12.0% |
| 2026-11-21 | release 1: channels, footbridges, sword, courtyard (1) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2178 | 12.2 | 18.9 | 35.0 | 76 | 12.6% | 2.5% |
| 2026-11-21 | release 1: channels, footbridges, sword, courtyard (2) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1613 | 16.6 | 34.7 | 36.7 | 55 | 50.0% | 7.4% |
| 2026-11-21 | release 1 complete (machine busy: Blender, other apps) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1127 | 23.6 | 35.8 | 49.5 | 43 | 78.6% | 16.6% |
| 2026-11-21 | release 1 complete (machine busy: Blender, other apps) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2511 | 10.4 | 16.6 | 32.0 | 89 | 4.9% | 0.8% |
| 2026-11-21 | unlabelled | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1115 | 22.5 | 46.3 | 52.7 | 42 | 74.2% | 20.6% |
| 2026-11-21 | unlabelled | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2651 | 10.2 | 16.3 | 31.2 | 90 | 4.4% | 0.6% |
