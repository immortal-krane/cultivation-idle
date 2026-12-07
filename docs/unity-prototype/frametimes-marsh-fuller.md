# Unity prototype frame times

- When: 2026-12-05 01:40
- Card: AMD Radeon 780M Graphics (Direct3D11, 16006 MB)
- CPU: AMD Ryzen 7 260 w/ Radeon 780M Graphics, 32013 MB
- Window: 1600x900, preset High, vsync off, no frame cap
- First use of the combat effect: 10.1 ms frame

| Part | Frames |
| --- | --- |
| All | 2345 frames, median 9.6 ms, p95 10.8, p99 11.4, worst 24.8, over 50 ms 0, average 104 fps |
| start | 2 frames, median 21.1 ms, p95 24.8, p99 24.8, worst 24.8, over 50 ms 0, average 44 fps |
| marsh first seconds | 199 frames, median 10.1 ms, p95 10.8, p99 23.8, worst 24.1, over 50 ms 0, average 98 fps |
| marsh walk | 819 frames, median 9.7 ms, p95 10.7, p99 11.0, worst 13.5, over 50 ms 0, average 102 fps |
| marsh camera turn | 414 frames, median 9.7 ms, p95 11.1, p99 11.6, worst 14.0, over 50 ms 0, average 103 fps |
| marsh first combat effect | 45 frames, median 9.0 ms, p95 10.1, p99 22.2, worst 22.2, over 50 ms 0, average 105 fps |
| marsh typical | 866 frames, median 9.1 ms, p95 10.7, p99 11.2, worst 13.9, over 50 ms 0, average 108 fps |

## Log

```
cold entry: first frame 3182 ms after start (2750 ms before scripts)
```
