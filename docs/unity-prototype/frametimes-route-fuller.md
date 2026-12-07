# Unity prototype frame times

- When: 2026-12-05 01:53
- Card: AMD Radeon 780M Graphics (Direct3D11, 16006 MB)
- CPU: AMD Ryzen 7 260 w/ Radeon 780M Graphics, 32013 MB
- Window: 1600x900, preset High, vsync off, no frame cap
- First use of the combat effect: 9.7 ms frame

| Part | Frames |
| --- | --- |
| All | 12515 frames, median 9.3 ms, p95 13.5, p99 33.3, worst 200.1, over 50 ms 26, average 102 fps |
| start | 1 frames, median 26.9 ms, p95 26.9, p99 26.9, worst 26.9, over 50 ms 0, average 37 fps |
| first seconds | 179 frames, median 8.3 ms, p95 11.1, p99 20.6, worst 22.8, over 50 ms 0, average 117 fps |
| scenery coming in | 364 frames, median 8.2 ms, p95 8.6, p99 13.3, worst 20.2, over 50 ms 0, average 120 fps |
| street to restaurant | 1095 frames, median 8.8 ms, p95 9.2, p99 11.5, worst 24.5, over 50 ms 0, average 114 fps |
| restaurant inside | 234 frames, median 6.3 ms, p95 6.8, p99 14.1, worst 18.3, over 50 ms 0, average 154 fps |
| street to teahouse | 1237 frames, median 8.5 ms, p95 9.2, p99 12.1, worst 18.9, over 50 ms 0, average 119 fps |
| teahouse inside | 309 frames, median 5.9 ms, p95 9.4, p99 12.5, worst 18.3, over 50 ms 0, average 153 fps |
| camera turn | 485 frames, median 8.2 ms, p95 9.5, p99 12.6, worst 13.4, over 50 ms 0, average 121 fps |
| first combat effect | 222 frames, median 9.5 ms, p95 10.4, p99 13.5, worst 24.9, over 50 ms 0, average 104 fps |
| road to the waystation | 4288 frames, median 10.2 ms, p95 14.2, p99 16.1, worst 35.0, over 50 ms 0, average 92 fps |
| road to Red Dust | 2362 frames, median 9.6 ms, p95 11.6, p99 14.2, worst 40.2, over 50 ms 0, average 116 fps |
| fast travel | 173 frames, median 8.8 ms, p95 9.2, p99 12.5, worst 23.2, over 50 ms 0, average 112 fps |
| menus | 110 frames, median 8.8 ms, p95 12.7, p99 33.2, worst 33.9, over 50 ms 0, average 105 fps |
| standing | 592 frames, median 8.7 ms, p95 9.0, p99 12.2, worst 17.6, over 50 ms 0, average 131 fps |
| minimised | 143 frames, median 6.9 ms, p95 200.0, p99 200.0, worst 200.1, over 50 ms 26, average 24 fps |
| behind another window | 291 frames, median 33.3 ms, p95 33.3, p99 33.3, worst 38.6, over 50 ms 0, average 48 fps |
| in front again | 430 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 13.9, over 50 ms 0, average 143 fps |

## Log

```
cold entry: first frame 3558 ms after start (2846 ms before scripts)
cultivator: Lan Wuxie (test), Earth Immortal, stage 4, Gathering: Morning Dew Lotus, sync Saved to your account 01:51
commission claim: reply lost (The connection dropped before the server answered. It will be sent again; the reward cannot arrive twice.)
commission retried: 1 answered, 0 still waiting
commission claimed again: receipt 1
fast travel to Cloudrest: 15 ms to the second frame
idle menu open: world input off, selected Back to walking
menu closed: world input on
key change kept after a restart: use is F
keys put back: use is E
prompt names: E use, Left mouse strike, Tab card
found places in the save: arrival, road:redDustGate, road:redDustWaystone, waystation:yard
left at waystation:yard, sync: Saved to your account 01:53, stamp 2026-12-05T06:53:27.105284+00:00
minimised: camera off, frame cap 5, state minimised
behind another window: focused False, frame cap 30, state background
in front again: state front, camera on
```
