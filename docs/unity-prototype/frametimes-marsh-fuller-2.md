# Unity prototype frame times

- When: 2026-12-05 01:41
- Card: AMD Radeon 780M Graphics (Direct3D11, 16006 MB)
- CPU: AMD Ryzen 7 260 w/ Radeon 780M Graphics, 32013 MB
- Window: 1600x900, preset High, vsync off, no frame cap
- First use of the combat effect: 9.6 ms frame

| Part | Frames |
| --- | --- |
| All | 2327 frames, median 9.7 ms, p95 10.8, p99 11.6, worst 24.0, over 50 ms 0, average 103 fps |
| start | 2 frames, median 13.0 ms, p95 17.6, p99 17.6, worst 17.6, over 50 ms 0, average 65 fps |
| marsh first seconds | 196 frames, median 10.1 ms, p95 11.0, p99 22.1, worst 24.0, over 50 ms 0, average 97 fps |
| marsh walk | 812 frames, median 9.7 ms, p95 10.8, p99 11.2, worst 14.1, over 50 ms 0, average 101 fps |
| marsh camera turn | 412 frames, median 9.7 ms, p95 11.4, p99 11.8, worst 14.7, over 50 ms 0, average 103 fps |
| marsh first combat effect | 45 frames, median 9.0 ms, p95 10.2, p99 23.3, worst 23.3, over 50 ms 0, average 105 fps |
| marsh typical | 860 frames, median 9.2 ms, p95 10.6, p99 11.2, worst 11.7, over 50 ms 0, average 107 fps |

## Log

```
cold entry: first frame 3151 ms after start (2747 ms before scripts)
```
