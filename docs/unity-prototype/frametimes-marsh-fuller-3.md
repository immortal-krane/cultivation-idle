# Unity prototype frame times

- When: 2026-12-05 01:41
- Card: AMD Radeon 780M Graphics (Direct3D11, 16006 MB)
- CPU: AMD Ryzen 7 260 w/ Radeon 780M Graphics, 32013 MB
- Window: 1600x900, preset High, vsync off, no frame cap
- First use of the combat effect: 12.3 ms frame

| Part | Frames |
| --- | --- |
| All | 2122 frames, median 10.6 ms, p95 13.0, p99 14.1, worst 32.5, over 50 ms 0, average 94 fps |
| start | 2 frames, median 12.6 ms, p95 17.1, p99 17.1, worst 17.1, over 50 ms 0, average 67 fps |
| marsh first seconds | 193 frames, median 10.3 ms, p95 11.2, p99 20.5, worst 25.9, over 50 ms 0, average 95 fps |
| marsh walk | 737 frames, median 10.7 ms, p95 12.9, p99 14.1, worst 32.5, over 50 ms 0, average 92 fps |
| marsh camera turn | 362 frames, median 10.9 ms, p95 13.3, p99 13.9, worst 14.3, over 50 ms 0, average 90 fps |
| marsh first combat effect | 40 frames, median 10.3 ms, p95 11.6, p99 24.3, worst 24.3, over 50 ms 0, average 94 fps |
| marsh typical | 788 frames, median 10.3 ms, p95 13.0, p99 13.7, worst 15.2, over 50 ms 0, average 98 fps |

## Log

```
cold entry: first frame 3125 ms after start (2735 ms before scripts)
```
