# Three shores: what the game calls a pier, a jetty or a pond stands at the water (VJ5, CO5, CO6, IS4; E406.1, E449.1)

Three patches, one for each land. Take them together: the test `shoreSpots.test.ts` (in the Isles' patch) looks at all three.

| Patch | What was wrong | Now | Needs |
|---|---|---|---|
| `e10-jungle-fernwater-jetty` | "The end of the jetty" was on a green | on the boards of the landing stage that stands there already, 5036/-4994; the ferns' spot and its snake on the bank beside it | new plans only |
| `e10-coast-pond-and-pier` | Dewfield had no water at its lotus pond. Tidewatch's pier, its night catch and three people were in a street | Dewfield: a pond of 7 x 5 m with three lotus at 10163/1423.8 and a small one beside it. Tidewatch: all five on the landing end of the real pier, the post at its bollard, 9948/256 | the Coast built, for the pond; Tidewatch new plans only |
| `e10-isles-goldsteps-pier` | the pier's spot was among the barns, 84 m from the sea | on the pier Goldsteps has, 9753/-2093, with the one who counts, the tally and the sacks | new plans only |

**Checked:** every moved spot against the built land: there is a floor within 10 cm of the height given, and nothing in the way. `shoreSpots`, `laid`, `junglePieces`, `standing`, `ways`, `reach` pass on a copy. **Not built, not seen in the game.**

**Good to know**
- The three towns reach further now, for their spots lie further out: Fernwater 48 to 64 m, Tidewatch 102 to 118 m, Goldsteps 44 to 100 m.
- Goldsteps' pier is the ring boat's pier, so one's own boat comes to lie near the ring boat. Look whether they touch.
- At Fernwater no ferns are planted at the spot itself. Look whether those on the bank are enough.
- Dewfield's pond lies at the north edge of the open green. I could not read the painted street in the built files: look whether it cuts into one.

**Files:** the three `shared/world/spots/*.json`, `src/steam/mapShipped.ts`, the new test. The plans are changed by hand: if `spots-layout.py` writes one of these lands again, put them in again.
