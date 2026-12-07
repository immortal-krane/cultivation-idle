# Unity prototype frame times

- When: 2026-12-05 01:38
- Card: AMD Radeon 780M Graphics (Direct3D11, 16006 MB)
- CPU: AMD Ryzen 7 260 w/ Radeon 780M Graphics, 32013 MB
- Window: 1600x900, preset High, vsync off, no frame cap
- First use of the combat effect: 10.0 ms frame

| Part | Frames |
| --- | --- |
| All | 13054 frames, median 9.1 ms, p95 11.1, p99 33.3, worst 200.3, over 50 ms 27, average 106 fps |
| start | 1 frames, median 50.3 ms, p95 50.3, p99 50.3, worst 50.3, over 50 ms 1, average 20 fps |
| first seconds | 158 frames, median 9.3 ms, p95 13.9, p99 19.2, worst 29.0, over 50 ms 0, average 103 fps |
| scenery coming in | 336 frames, median 8.9 ms, p95 10.4, p99 13.3, worst 21.7, over 50 ms 0, average 111 fps |
| street to restaurant | 1085 frames, median 8.6 ms, p95 10.4, p99 11.2, worst 23.9, over 50 ms 0, average 112 fps |
| restaurant inside | 225 frames, median 6.7 ms, p95 7.8, p99 10.3, worst 20.5, over 50 ms 0, average 148 fps |
| street to teahouse | 1244 frames, median 8.2 ms, p95 10.3, p99 11.7, worst 17.1, over 50 ms 0, average 119 fps |
| teahouse inside | 302 frames, median 6.2 ms, p95 9.4, p99 11.4, worst 18.2, over 50 ms 0, average 149 fps |
| camera turn | 477 frames, median 8.3 ms, p95 10.4, p99 12.2, worst 20.0, over 50 ms 0, average 119 fps |
| first combat effect | 232 frames, median 8.9 ms, p95 10.5, p99 12.4, worst 22.6, over 50 ms 0, average 108 fps |
| road to the waystation | 4693 frames, median 9.7 ms, p95 11.4, p99 12.5, worst 23.9, over 50 ms 0, average 101 fps |
| road to Red Dust | 2517 frames, median 9.0 ms, p95 10.1, p99 11.0, worst 27.1, over 50 ms 0, average 123 fps |
| fast travel | 183 frames, median 8.3 ms, p95 8.6, p99 13.2, worst 20.6, over 50 ms 0, average 119 fps |
| menus | 117 frames, median 8.4 ms, p95 11.4, p99 30.1, worst 39.6, over 50 ms 0, average 111 fps |
| standing | 616 frames, median 8.2 ms, p95 9.6, p99 10.4, worst 19.0, over 50 ms 0, average 136 fps |
| minimised | 145 frames, median 6.9 ms, p95 200.0, p99 200.0, worst 200.3, over 50 ms 26, average 24 fps |
| behind another window | 291 frames, median 33.3 ms, p95 33.3, p99 33.3, worst 35.7, over 50 ms 0, average 48 fps |
| in front again | 432 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 13.9, over 50 ms 0, average 144 fps |

## Log

```
cold entry: first frame 3312 ms after start (2814 ms before scripts)
cultivator: Lan Wuxie (test), Earth Immortal, stage 4, Gathering: Morning Dew Lotus, sync Saved to your account 01:36
commission claim: reply lost (The connection dropped before the server answered. It will be sent again; the reward cannot arrive twice.)
commission retried: 1 answered, 0 still waiting
commission claimed again: receipt 1
fast travel to Cloudrest: 16 ms to the second frame
idle menu open: world input off, selected Back to walking
menu closed: world input on
key change kept after a restart: use is F
keys put back: use is E
prompt names: E use, Left mouse strike, Tab card
found places in the save: arrival, road:redDustGate, road:redDustWaystone, waystation:yard
left at waystation:yard, sync: Saved to your account 01:38, stamp 2026-12-05T06:38:01.068576+00:00
minimised: camera off, frame cap 5, state minimised
behind another window: focused False, frame cap 30, state background
in front again: state front, camera on
```
