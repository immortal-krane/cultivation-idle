# Rain draws rings on water (L1380)

- **Files:** `Water.shader` (one new function, three lines), `Weather.cs` (the switch). No land build, nothing saved.
- **What it does:** two layers of cells, 0.95 m and 0.67 m. In each, now and then, one drop: a thin ring that widens and fades within a second, each at its own place and time, more of them the harder it rains. Whole up to 7 m from the eye, gone from 25 m, none on falls. Further out the jitter of before.
- **Off:** `-norainrings`.
- **Look at:** `ripples-rain-near` in main's `prep/views/again.txt` (Willowmere, -908/-2096, a person's height), once as it is and once with `-norainrings`: the log says each view's frame time.
- **Not compiled by Unity, not seen.**
