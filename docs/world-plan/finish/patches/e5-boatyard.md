# The boatyard at Tidewatch Harbour (card c81)

Patch: `e5-boatyard.patch`, for World-e5. Written on paper on 29 December 2026 while Unity was building: `git apply --check` passes,
and **nothing of it has been compiled, tested or seen**. It takes the place of `shared-shipyard.patch`, whose row is in already.
What stands round the house (the boat on trestles, timber, pitch, rope) is the structures session's: section 5 of
`unity/out/handover/world-overhaul/prep/SIX-YES.md` on main.

| Part | What changes |
| --- | --- |
| `house-kinds.json` | `leviathanCoast:boatyard` is approved, and takes the home nearest to 9923 E, 278 N |
| `HouseDeal.cs` | a new choice, `"which": "near"` with `"at": [east, north]` |
| `doorRoom.ts`, `types.ts`, the bench's words | a button "Your boat" at the shipwright's bench. It opens the page of one's own boat with the words it has today, and is not shown to whoever has no boat |
| `doorRoom.test.ts` | one case: no button without a boat; with one, a sail is fitted at the bench |

No landing is added, so nothing about travel changes. The save keeps its shape.

**The house, from files only.** In main's layout of 24 December it is a home of 14.4 x 10.8 m; the next home is 16 m from it. The Coast
has been built since, and its report does not list single homes, so read the line `houses: leviathanCoast:boatyard is the ...` after the
build. It should say about 9923 E, 278 N. The report of 29 December says that all 94 buildings of the town can be gone into.
The line under it says whether the hull finds a place in the room (`NO PLACE for`).

**The ground round it**, in the same layout, to the next house or the road's edge: 2.2 m on the quay side, 5.6 m at the south-west end,
about 7 m at the north-east end, 8.8 m or more behind. The kit's boat is 3 x 6 m. It does not fit on the quay side. At the north-east end, along
the wall with its middle at about 9928.5 E, 285.3 N, it leaves about 3.4 m to walk past. Fences and small things are not in these numbers.

To prove it: `npm test -- src/steam/doorRoom.test.ts -t "at the shipwright"`, then the build's two lines, then one order at the bench.
