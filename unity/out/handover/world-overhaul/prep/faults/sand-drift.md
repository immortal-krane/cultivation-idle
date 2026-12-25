# D1: a stronger sandstorm, sand off the dunes, low snow (`sand-drift.patch`)

Drafted 25 December 2026 by lands-6-8. Answers L2137, L2124 and L1961. Pack only, no new words, no change to what weather does to you.

- **The storm:** thicker air, coarser streaks, and sand flying more than twice as fast.
- **Along the ground:** long low wisps of sand stream past in sheets, and fly on level where a crest falls away behind them. A little on any dry day in Red Dust and Mirage Sands, a great deal in a sandstorm. They leave green ground alone.
- **Frostpeak:** the same with loose snow, only where snow lies.
- Wet ground gives none, and none blows through a roofed room (it uses the rain's own map of roofs).
- It reaches about 26 m round the camera. Plumes off far dunes are not in it.
- The map of roofs is now made afresh after a jump of more than 20 m. Before, rain and snow used the old place's map for up to about 43 frames.

**Switch:** `-nodrift` leaves out the wisps and brings back the old sandstorm: its air, its streaks and their speed.
**Wind:** the wisps follow the wind the grass feels (`FeltWind`, from `sky-moods`), so the two agree.
**Stands on:** number 10, `sky-moods`. Cut on 1 to 27 of `REVIEW-D1.md` (`537b20dc`).
**Cost:** not measured. At the forest edge nothing is drawn. In the two sand lands and Frostpeak: one draw of 1,500 soft quads (600 on Lighter), and 32 rays a frame on clear days, where there were none. Measure `sand-storm` and `sand-dunes` with and without `-nodrift`.
**Check:** the weather check now fails if sand does not drift in a sandstorm, or drifts in other weather at Cloudrest, and has a new line for a clear day in Red Dust. It proves the amount, not the look: Cloudrest has no sand, so the wisps show only in the views.
**Views:** `views/d1-lands-6-8.txt`, the `sand-` and `snow-` lines.
**Checked:** goes on after 1 to 27, and `nine-wells`, `dial-stone` and `sect-last-day` after it; all 31 together compile for editor and pack, 0 errors; the new shader compiles outside Unity, with `ground-paint`'s colours too. **Its look has not been seen at all**, not even in a drawing.
