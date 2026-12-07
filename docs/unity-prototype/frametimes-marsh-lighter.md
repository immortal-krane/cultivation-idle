# Unity prototype frame times

- When: 2026-12-05 01:10
- Card: AMD Radeon 780M Graphics (Direct3D11, 16006 MB)
- CPU: AMD Ryzen 7 260 w/ Radeon 780M Graphics, 32013 MB
- Window: 1600x900, preset Lighter, vsync off, no frame cap
- First use of the combat effect: 6.9 ms frame

| Part | Frames |
| --- | --- |
| All | 3228 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 20.8, over 50 ms 0, average 144 fps |
| start | 2 frames, median 6.9 ms, p95 6.9, p99 6.9, worst 6.9, over 50 ms 0, average 144 fps |
| marsh first seconds | 284 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 20.8, over 50 ms 0, average 142 fps |
| marsh walk | 1153 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 7.0, over 50 ms 0, average 144 fps |
| marsh camera turn | 577 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 7.0, over 50 ms 0, average 144 fps |
| marsh first combat effect | 59 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 7.0, over 50 ms 0, average 144 fps |
| marsh typical | 1153 frames, median 6.9 ms, p95 7.0, p99 7.0, worst 7.0, over 50 ms 0, average 144 fps |

## Log

```
cold entry: first frame 3137 ms after start (2781 ms before scripts)
```
