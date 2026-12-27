# Performance (27 December 2026)

Main PC: Ryzen 7 5800X, RX 9060 XT, 32 GB; window of 1600 by 900, High. 29 places, three runs each by turns, a cold one thrown away, nobody at the PC. The laptop (780M) has never been measured.

| Pack | Middle picture | 99 of 100 under | Against |
| --- | --- | --- | --- |
| C2b, 25 Dec | 4.64 ms | 5.70 ms | World-b3b 4.58 and 5.55 |
| D1, 25 Dec | 4.63 ms | 5.68 ms | C2b 4.54 and 5.49, measured again |
| E1, 26 Dec | 4.69 ms | 5.57 ms | D1 4.71 and 5.52, measured again |
| F1, F2 | not measured yet | | |

- No place on E1 is more than 0.1 ms slower than on D1. All 29: `out/overhaul/e1/ft-table.txt`.
- **Two hours without a break** (D1, 89 stays in 16 lands): nothing thrown, 31 MB more an hour in the middle land, a picture takes 1.02 times as long at the end; worst Venom Jungle, 1.64.
- **Shadows** cost 0.09 to 0.59 ms in 28 views (E1). Asking a lantern for its place takes at most 0.09 ms.
- **The mirror pool** costs 1.1 ms, at the pool only. Boats, gulls, funeral lights, falling stars and cloud banks 0.1 ms or less each.
- F2: 4,406 MB, 2,359 scenes, 3,165 joined meshes. Least memory free in its checks so far: over 4 GB.
- Limits: no view's middle over 8 ms on this PC, no picture over 33 ms outside loading. D1 once had one of 59 ms at Soul Valley's arrival.
- To measure on F2 in quiet: the heavier rain (downpour) and the 29 places.
