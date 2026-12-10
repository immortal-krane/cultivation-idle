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
| 2026-11-29 | before the new buildings, release 1 | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1778 | 8.6 | 17.6 | 29.7 | 100 | 8.4% | 0.6% |
| 2026-11-29 | before the new buildings, release 1 | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 3138 | 6.4 | 10.5 | 14.9 | 150 | 0.7% | 0.2% |
| 2026-11-29 | after the new buildings, release 1 | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1628 | 9.3 | 19.3 | 35.7 | 91 | 12.7% | 1.4% |
| 2026-11-29 | after the new buildings, release 1 | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2815 | 7.0 | 10.7 | 17.9 | 139 | 1.2% | 0.5% |
| 2026-11-29 | after the new buildings, release 1 (second run) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1625 | 9.3 | 19.5 | 36.9 | 91 | 12.4% | 1.8% |
| 2026-11-29 | after the new buildings, release 1 (second run) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2780 | 7.0 | 10.6 | 16.4 | 139 | 0.9% | 0.3% |
| 2026-11-29 | before the new buildings, release 2 | frostpeak | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1511 | 6.3 | 9.7 | 13.0 | 141 | 0.5% | 0.3% |
| 2026-11-29 | before the new buildings, release 2 | frostpeak | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2388 | 3.5 | 8.0 | 15.9 | 219 | 0.8% | 0.3% |
| 2026-11-29 | before the new buildings, release 2 | willowmere | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2662 | 10.5 | 18.3 | 35.7 | 95 | 9.4% | 1.4% |
| 2026-11-29 | before the new buildings, release 2 | willowmere | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 4440 | 6.7 | 12.0 | 19.0 | 155 | 1.8% | 0.1% |
| 2026-11-29 | after the new buildings, release 2 | frostpeak | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1542 | 5.9 | 9.2 | 11.1 | 147 | 0.6% | 0.3% |
| 2026-11-29 | after the new buildings, release 2 | frostpeak | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2456 | 3.2 | 8.0 | 13.2 | 233 | 0.5% | 0.2% |
| 2026-11-29 | after the new buildings, release 2 | willowmere | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2664 | 10.1 | 19.5 | 34.8 | 95 | 9.3% | 1.5% |
| 2026-11-29 | after the new buildings, release 2 | willowmere | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 4645 | 6.5 | 10.8 | 17.5 | 164 | 1.5% | 0.1% |
| 2026-11-29 | before the new buildings, release 3 | redDust | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1510 | 8.0 | 16.2 | 32.1 | 112 | 4.8% | 0.9% |
| 2026-11-29 | before the new buildings, release 3 | redDust | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2517 | 4.2 | 14.7 | 18.6 | 176 | 2.2% | 0.3% |
| 2026-11-29 | after the new buildings, release 3 | redDust | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1614 | 8.3 | 13.4 | 29.2 | 111 | 3.6% | 0.4% |
| 2026-11-29 | after the new buildings, release 3 | redDust | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2401 | 4.5 | 15.2 | 19.0 | 167 | 2.5% | 0.5% |
| 2026-11-29 | before the props, release 1 | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1691 | 8.7 | 19.2 | 35.0 | 94 | 9.4% | 2.0% |
| 2026-11-29 | before the props, release 1 | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2817 | 6.9 | 10.6 | 16.8 | 141 | 1.0% | 0.3% |
| 2026-11-29 | after the props, release 1 | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1654 | 8.7 | 24.9 | 35.3 | 92 | 11.5% | 2.5% |
| 2026-11-29 | after the props, release 1 | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2943 | 7.0 | 10.4 | 14.1 | 142 | 0.5% | 0.3% |
| 2026-11-29 | after the props, release 2 | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1489 | 9.5 | 32.0 | 35.9 | 83 | 17.9% | 4.0% |
| 2026-11-29 | after the props, release 2 | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2635 | 7.4 | 11.3 | 16.2 | 132 | 0.9% | 0.4% |
| 2026-11-29 | after the props, release 2 (second run) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1433 | 9.8 | 32.3 | 36.4 | 79 | 22.2% | 3.6% |
| 2026-11-29 | after the props, release 2 (second run) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2560 | 7.7 | 11.6 | 15.5 | 128 | 0.7% | 0.4% |
| 2026-11-29 | control: props release 2 switched off, same hour | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1452 | 10.2 | 32.2 | 35.8 | 80 | 19.5% | 4.3% |
| 2026-11-29 | control: props release 2 switched off, same hour | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2864 | 8.0 | 11.7 | 15.6 | 125 | 0.9% | 0.4% |
| 2026-11-29 | before the props, release 3 | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1594 | 8.9 | 27.8 | 35.5 | 89 | 12.9% | 3.3% |
| 2026-11-29 | before the props, release 3 | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2614 | 7.3 | 11.4 | 16.6 | 133 | 1.0% | 0.3% |
| 2026-11-29 | after the props, release 3 | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1199 | 11.5 | 34.7 | 37.4 | 65 | 35.7% | 7.5% |
| 2026-11-29 | after the props, release 3 | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2302 | 8.5 | 13.6 | 18.9 | 113 | 1.7% | 0.5% |
| 2026-11-29 | control: props release 3 switched off, same hour | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1394 | 10.2 | 31.6 | 36.5 | 77 | 23.4% | 3.9% |
| 2026-11-29 | control: props release 3 switched off, same hour | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2634 | 7.9 | 13.1 | 18.0 | 119 | 1.5% | 0.5% |
| 2026-11-29 | after the props, release 3 (second run) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1368 | 10.2 | 33.3 | 36.6 | 75 | 26.2% | 4.8% |
| 2026-11-29 | after the props, release 3 (second run) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2463 | 8.0 | 12.5 | 16.4 | 123 | 1.0% | 0.4% |
| 2026-11-29 | Blender hut and stilt hut | willowmere | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2186 | 11.4 | 32.7 | 36.0 | 77 | 25.9% | 3.9% |
| 2026-11-29 | Blender hut and stilt hut | willowmere | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 4090 | 7.8 | 12.7 | 17.2 | 138 | 1.2% | 0.1% |
| 2026-11-29 | control: Meshy hut and stilt hut, same hour | willowmere | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2121 | 11.3 | 33.6 | 36.4 | 74 | 30.7% | 5.5% |
| 2026-11-29 | control: Meshy hut and stilt hut, same hour | willowmere | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 3815 | 7.9 | 13.4 | 26.2 | 134 | 2.3% | 0.4% |
| 2026-11-29 | Blender venues (teahouse, restaurant, auction, stall, shrine) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1167 | 12.3 | 33.8 | 40.1 | 63 | 34.2% | 5.7% |
| 2026-11-29 | Blender venues (teahouse, restaurant, auction, stall, shrine) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2365 | 8.9 | 13.8 | 24.9 | 110 | 2.2% | 0.7% |
| 2026-11-29 | control: Meshy venues, same hour | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1283 | 11.2 | 33.1 | 37.2 | 70 | 27.7% | 5.0% |
| 2026-11-29 | control: Meshy venues, same hour | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2466 | 8.2 | 12.7 | 18.6 | 117 | 1.5% | 0.3% |
| 2026-11-29 | Blender venues (second run) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1302 | 10.8 | 34.2 | 36.9 | 71 | 28.0% | 5.9% |
| 2026-11-29 | Blender venues (second run) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2617 | 8.3 | 13.0 | 19.8 | 117 | 1.7% | 0.5% |
| 2026-11-29 | Blender halls (settling run, not counted) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1561 | 9.3 | 31.3 | 35.5 | 87 | 14.7% | 3.1% |
| 2026-11-29 | Blender halls (settling run, not counted) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2831 | 7.1 | 11.8 | 16.7 | 135 | 1.0% | 0.4% |
| 2026-11-29 | control: Meshy halls, same hour | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1392 | 10.2 | 32.8 | 36.3 | 77 | 21.7% | 4.5% |
| 2026-11-29 | control: Meshy halls, same hour | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2658 | 7.6 | 12.3 | 28.4 | 127 | 1.7% | 0.6% |
| 2026-11-29 | Blender halls (hall, pagoda, gate, gatehouse, bell tower) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1331 | 10.4 | 33.8 | 41.9 | 73 | 27.3% | 5.7% |
| 2026-11-29 | Blender halls (hall, pagoda, gate, gatehouse, bell tower) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2574 | 7.9 | 12.7 | 21.6 | 122 | 1.9% | 0.5% |
| 2026-11-29 | Blender small things (settling run, not counted) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1134 | 12.8 | 34.2 | 49.7 | 61 | 35.9% | 6.1% |
| 2026-11-29 | Blender small things (settling run, not counted) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2322 | 8.4 | 13.2 | 17.7 | 115 | 1.4% | 0.4% |
| 2026-11-29 | control: Meshy small things, same hour | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1246 | 11.7 | 31.8 | 39.1 | 68 | 30.9% | 4.2% |
| 2026-11-29 | control: Meshy small things, same hour | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2402 | 8.7 | 13.2 | 23.8 | 114 | 1.7% | 0.5% |
| 2026-11-29 | Blender small things (lantern, waystone, chimney, boat, cauldron, sword, star array) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1273 | 11.1 | 33.7 | 36.7 | 70 | 29.9% | 5.3% |
| 2026-11-29 | Blender small things (lantern, waystone, chimney, boat, cauldron, sword, star array) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2139 | 9.1 | 14.5 | 22.1 | 105 | 2.3% | 0.7% |
| 2026-11-30 | Foothills from the map (settling run, not counted) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 943 | 13.6 | 34.2 | 47.7 | 57 | 38.5% | 6.8% |
| 2026-11-30 | Foothills from the map (settling run, not counted) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2108 | 9.1 | 16.4 | 32.0 | 100 | 4.2% | 0.8% |
| 2026-11-30 | control: the Foothills before the map rebuild, same hour | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1229 | 11.9 | 33.2 | 39.9 | 67 | 30.3% | 5.0% |
| 2026-11-30 | control: the Foothills before the map rebuild, same hour | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2467 | 8.2 | 13.5 | 27.6 | 117 | 2.4% | 0.6% |
| 2026-11-30 | Foothills from the map: cliff, falls, village, seat, roads, fields | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 973 | 13.1 | 33.0 | 45.4 | 59 | 38.2% | 4.4% |
| 2026-11-30 | Foothills from the map: cliff, falls, village, seat, roads, fields | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2196 | 9.0 | 16.3 | 31.8 | 102 | 4.4% | 0.8% |
| 2026-11-30 | control: the Foothills before the map rebuild (second run) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1289 | 11.3 | 32.6 | 36.6 | 70 | 29.9% | 4.1% |
| 2026-11-30 | control: the Foothills before the map rebuild (second run) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2536 | 8.4 | 13.2 | 28.9 | 114 | 1.7% | 0.7% |
| 2026-11-30 | Foothills from the map (second run) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 922 | 13.6 | 35.0 | 50.5 | 56 | 40.7% | 8.0% |
| 2026-11-30 | Foothills from the map (second run) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2131 | 9.4 | 16.5 | 33.0 | 100 | 4.7% | 0.9% |
| 2026-11-30 | profiling run, unminified (Foothills from the map) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 879 | 14.1 | 44.7 | 69.9 | 52 | 42.1% | 13.2% |
| 2026-11-30 | profiling run, unminified (Foothills from the map) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1960 | 9.5 | 18.0 | 32.8 | 93 | 7.8% | 0.8% |
| 2026-11-30 | profiling run, unminified (control) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1168 | 12.6 | 32.6 | 43.1 | 63 | 35.0% | 4.3% |
| 2026-11-30 | profiling run, unminified (control) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2268 | 9.1 | 15.0 | 26.3 | 108 | 3.0% | 0.6% |
| 2026-11-30 | Foothills from the map, grass mended | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 873 | 11.8 | 17.2 | 47.6 | 80 | 5.8% | 1.7% |
| 2026-11-30 | Foothills from the map, grass mended | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1553 | 4.8 | 20.0 | 34.3 | 135 | 7.5% | 1.2% |
| 2026-11-30 | control: before the map rebuild, grass mended too | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1196 | 9.7 | 15.0 | 38.4 | 93 | 3.2% | 1.1% |
| 2026-11-30 | control: before the map rebuild, grass mended too | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1806 | 4.8 | 18.8 | 35.0 | 136 | 7.1% | 1.3% |
| 2026-11-30 | control: before the map rebuild, grass as it was (third run) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1258 | 11.6 | 33.8 | 36.5 | 69 | 29.8% | 5.7% |
| 2026-11-30 | control: before the map rebuild, grass as it was (third run) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2303 | 8.5 | 13.2 | 18.2 | 115 | 1.3% | 0.5% |
| 2026-11-30 | Foothills from the map, grass mended (second run) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 873 | 11.6 | 17.4 | 58.4 | 79 | 6.2% | 1.4% |
| 2026-11-30 | Foothills from the map, grass mended (second run) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1513 | 4.9 | 20.4 | 35.3 | 133 | 7.4% | 1.1% |
| 2026-11-30 | control: before the map rebuild, grass mended too (second run) | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1154 | 10.2 | 16.7 | 36.4 | 89 | 5.1% | 1.1% |
| 2026-11-30 | control: before the map rebuild, grass mended too (second run) | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1807 | 4.7 | 18.9 | 35.5 | 137 | 6.9% | 1.4% |

## The Foothills from the map, and the grass (2026-11-30)

Step 6 of the Azure Foothills rebuild (`docs/map-sheets/azure-foothills-build.md`). The control is the
branch's starting point built beside it and run in the same hour, turn about.

| What | Fuller, frames a second | Median frame | Frames over 16.7 ms | Over 33 ms | Lighter, frames a second |
| --- | --- | --- | --- | --- | --- |
| The old Foothills, as it is | 67 to 70 | 11.3 to 11.9 ms | 30% | 4 to 6% | 114 to 117 |
| The rebuilt Foothills, before the grass was mended | 56 to 59 | 13.1 to 13.6 ms | 38 to 41% | 4 to 8% | 100 to 102 |
| The old Foothills, grass mended | 89 to 93 | 9.7 to 10.2 ms | 3 to 5% | 1% | 136 to 137 |
| **The rebuilt Foothills, grass mended** | **79 to 80** | 11.6 to 11.8 ms | 6% | 1.5% | 133 to 135 |

- **The rebuild first measured under the target** (56 to 59 against 60), and 15% slower than the old land.
  Standing still the two drew nearly the same (calls and triangles a frame within 5 to 15%, the frame
  within a millisecond), so the cost was in walking, not in the new buildings.
- **The cause was older than the rebuild: the grass.** A tuft's place was measured from where the figure
  stood, and came out a hair different at every step (the last digit of a sum), so while you walked the
  game took nine tufts in ten for moved and worked each out again every frame: about 3,000 checks of
  surface, ground height, every road and every levelled patch, for the half dozen tufts that had really
  crossed the edge. The profile had `surfaceAt`, `heightAt`, `grassAt` and `alongSegment` at the top in both
  builds: a quarter of the processor's time in the fuller drawing and over a third in the lighter. The
  rebuild only made each check dearer (47 roads for 35, 30 levelled patches for 14: a height costs 1.9
  microseconds for 1.2). The fix of 2026-11-28 had mended this standing still; walking it was still there.
- **Mended** (`grass.ts`, `tuftAxis`: a tuft's place is its seed moved a whole number of squares), with a
  test that walks 200 uneven steps and counts. Walking is faster in every region, not only this one.
- **Most of the slow frames went with it.** The frames of about 34 ms that the speed pass of 2026-11-20
  could not explain fell from about 5% to about 1.5%.
- **What the rebuild itself costs:** about 1.7 ms a frame in the fuller drawing against the old land with
  the same mend (80 against 90 a second), and nothing in the lighter. Inside the target with room to spare.
- The rows labelled "profiling run, unminified" are from builds with readable names and are slower: not for comparing.
| 2026-12-05 | browser, for the Unity comparison | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 948 | 10.7 | 15.1 | 41.3 | 87 | 4.2% | 1.4% |
| 2026-12-05 | browser, for the Unity comparison | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1549 | 4.7 | 20.4 | 35.4 | 138 | 7.2% | 1.6% |
| 2026-12-05 | browser, for the Unity comparison | blackwindMarsh | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1071 | 8.6 | 37.9 | 64.3 | 80 | 11.6% | 6.0% |
| 2026-12-05 | browser, for the Unity comparison | blackwindMarsh | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1537 | 4.0 | 26.2 | 35.0 | 114 | 14.6% | 1.4% |
| 2026-12-09 | before larger world | redDust | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1387 | 12.6 | 17.3 | 27.0 | 83 | 6.3% | 0.6% |
| 2026-12-09 | before larger world | redDust | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2227 | 4.9 | 18.8 | 32.8 | 128 | 12.3% | 0.9% |
| 2026-12-09 | before larger world | redDust | fuller, without ink | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1711 | 9.8 | 14.3 | 24.8 | 103 | 1.8% | 0.5% |
| 2026-12-09 | before larger world | redDust | fuller, without mirror | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1489 | 8.3 | 27.7 | 47.8 | 87 | 17.4% | 2.7% |
| 2026-12-09 | before larger world | redDust | fuller, without shadows | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1577 | 11.0 | 15.4 | 24.5 | 91 | 2.6% | 0.5% |
| 2026-12-09 | before larger world | redDust | fuller, without small | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1527 | 11.4 | 15.4 | 20.9 | 92 | 3.2% | 0.5% |
| 2026-12-09 | before larger world | redDust | fuller, without people | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1611 | 10.8 | 15.0 | 18.7 | 97 | 2.2% | 0.4% |
| 2026-12-09 | before larger world | redDust | fuller, without weather | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1470 | 11.8 | 15.9 | 26.6 | 88 | 3.7% | 0.3% |
| 2026-12-09 | before larger world | redDust | fuller, without forest | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1604 | 10.5 | 14.9 | 18.9 | 97 | 2.2% | 0.3% |
| 2026-12-09 | ground tiles, fog cull, building patches | redDust | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1651 | 9.5 | 14.1 | 28.6 | 98 | 2.5% | 0.7% |
| 2026-12-09 | ground tiles, fog cull, building patches | redDust | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 2498 | 4.7 | 17.5 | 25.3 | 141 | 8.2% | 0.6% |
| 2026-12-09 | ground tiles, fog cull, building patches | azureFoothills | fuller | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 897 | 10.9 | 17.8 | 45.4 | 80 | 7.1% | 1.4% |
| 2026-12-09 | ground tiles, fog cull, building patches | azureFoothills | lighter | ANGLE (AMD, AMD Radeon 780M Graphics (0x00001900) Direct3D11 vs_5_0 ps_5_0, D3D11) | 1596 | 5.6 | 11.2 | 26.3 | 141 | 2.8% | 0.6% |
