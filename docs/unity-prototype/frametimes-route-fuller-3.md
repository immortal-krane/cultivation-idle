# Unity prototype frame times

- When: 2026-12-05 01:40
- Card: AMD Radeon 780M Graphics (Direct3D11, 16006 MB)
- CPU: AMD Ryzen 7 260 w/ Radeon 780M Graphics, 32013 MB
- Window: 1600x900, preset High, vsync off, no frame cap
- First use of the combat effect: 10.1 ms frame

| Part | Frames |
| --- | --- |
| All | 11921 frames, median 9.3 ms, p95 11.3, p99 12.4, worst 38.3, over 50 ms 0, average 110 fps |
| start | 1 frames, median 25.9 ms, p95 25.9, p99 25.9, worst 25.9, over 50 ms 0, average 39 fps |
| first seconds | 168 frames, median 9.2 ms, p95 10.7, p99 16.5, worst 23.8, over 50 ms 0, average 110 fps |
| scenery coming in | 322 frames, median 9.3 ms, p95 10.7, p99 14.6, worst 21.7, over 50 ms 0, average 107 fps |
| street to restaurant | 1014 frames, median 9.4 ms, p95 10.8, p99 12.7, worst 24.7, over 50 ms 0, average 105 fps |
| restaurant inside | 222 frames, median 6.4 ms, p95 8.0, p99 12.4, worst 32.3, over 50 ms 0, average 146 fps |
| street to teahouse | 1201 frames, median 8.6 ms, p95 10.1, p99 12.6, worst 19.0, over 50 ms 0, average 115 fps |
| teahouse inside | 277 frames, median 6.9 ms, p95 10.6, p99 13.3, worst 22.0, over 50 ms 0, average 137 fps |
| camera turn | 496 frames, median 7.8 ms, p95 10.1, p99 12.0, worst 15.9, over 50 ms 0, average 124 fps |
| first combat effect | 225 frames, median 9.0 ms, p95 10.9, p99 13.0, worst 22.9, over 50 ms 0, average 106 fps |
| road to the waystation | 4608 frames, median 9.9 ms, p95 11.5, p99 12.5, worst 23.7, over 50 ms 0, average 99 fps |
| road to Red Dust | 2478 frames, median 9.2 ms, p95 11.1, p99 11.9, worst 38.3, over 50 ms 0, average 122 fps |
| fast travel | 181 frames, median 8.4 ms, p95 9.3, p99 12.5, worst 20.9, over 50 ms 0, average 117 fps |
| menus | 115 frames, median 8.3 ms, p95 12.3, p99 34.9, worst 35.0, over 50 ms 0, average 109 fps |
| standing | 613 frames, median 8.2 ms, p95 9.6, p99 11.2, worst 18.1, over 50 ms 0, average 135 fps |

## Log

```
cold entry: first frame 3570 ms after start (3120 ms before scripts)
cultivator: Lan Wuxie (test), Earth Immortal, stage 4, Gathering: Morning Dew Lotus, sync Saved to your account 01:38
commission claim: reply lost (The connection dropped before the server answered. It will be sent again; the reward cannot arrive twice.)
commission retried: 1 answered, 0 still waiting
commission claimed again: receipt 1
fast travel to Cloudrest: 17 ms to the second frame
idle menu open: world input off, selected Back to walking
menu closed: world input on
key change kept after a restart: use is F
keys put back: use is E
prompt names: E use, Left mouse strike, Tab card
found places in the save: arrival, road:redDustGate, road:redDustWaystone, waystation:yard
left at waystation:yard, sync: Saved to your account 01:40, stamp 2026-12-05T06:40:10.143926+00:00
away: no window handle, not measured
```
