# Unity prototype frame times

- When: 2026-12-05 01:09
- Card: AMD Radeon 780M Graphics (Direct3D11, 16006 MB)
- CPU: AMD Ryzen 7 260 w/ Radeon 780M Graphics, 32013 MB
- Window: 1600x900, preset Lighter, vsync off, no frame cap
- First use of the combat effect: 7.0 ms frame

| Part | Frames |
| --- | --- |
| All | 16054 frames, median 6.9 ms, p95 7.0, p99 33.3, worst 209.6, over 50 ms 26, average 130 fps |
| start | 1 frames, median 6.9 ms, p95 6.9, p99 6.9, worst 6.9, over 50 ms 0, average 144 fps |
| first seconds | 213 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 22.2, over 50 ms 0, average 141 fps |
| scenery coming in | 433 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 13.9, over 50 ms 0, average 144 fps |
| street to restaurant | 1385 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 13.9, over 50 ms 0, average 144 fps |
| restaurant inside | 217 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 13.9, over 50 ms 0, average 143 fps |
| street to teahouse | 1501 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 7.0, over 50 ms 0, average 144 fps |
| teahouse inside | 288 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 13.9, over 50 ms 0, average 143 fps |
| camera turn | 577 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 7.0, over 50 ms 0, average 144 fps |
| first combat effect | 306 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 7.0, over 50 ms 0, average 144 fps |
| road to the waystation | 6358 frames, median 6.9 ms, p95 7.0, p99 13.9, worst 48.6, over 50 ms 0, average 137 fps |
| road to Red Dust | 2894 frames, median 6.9 ms, p95 7.0, p99 13.9, worst 34.7, over 50 ms 0, average 142 fps |
| fast travel | 220 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 7.0, over 50 ms 0, average 144 fps |
| menus | 142 frames, median 6.9 ms, p95 7.0, p99 27.8, worst 27.8, over 50 ms 0, average 138 fps |
| standing | 651 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 7.0, over 50 ms 0, average 144 fps |
| minimised | 142 frames, median 6.9 ms, p95 200.0, p99 200.0, worst 209.6, over 50 ms 26, average 24 fps |
| behind another window | 293 frames, median 33.3 ms, p95 33.3, p99 33.4, worst 33.5, over 50 ms 0, average 49 fps |
| in front again | 433 frames, median 6.9 ms, p95 6.9, p99 6.9, worst 6.9, over 50 ms 0, average 144 fps |

## Log

```
cold entry: first frame 3157 ms after start (2813 ms before scripts)
cultivator: Lan Wuxie (test), Earth Immortal, stage 4, Gathering: Morning Dew Lotus, sync Saved to your account 01:07
commission claim: receipt 1
commission claimed again: receipt 1
fast travel to Cloudrest: 12 ms to the second frame
idle menu open: world input off, selected Back to walking
menu closed: world input on
key change kept after a restart: use is F
keys put back: use is E
prompt names: E use, Left mouse strike, Tab card
found places in the save: arrival, road:redDustGate, road:redDustWaystone, waystation:yard
left at waystation:yard, sync: Saved to your account 01:08, stamp 2026-12-05T06:08:47.954150+00:00
minimised: camera off, frame cap 5, state minimised
behind another window: focused False, frame cap 30, state background
in front again: state front, camera on
```
