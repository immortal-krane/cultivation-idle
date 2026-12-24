# Land mends for pack C2 (prep-code, 24 December)

Seven drafts in `land-mends/`. None is in the game. They go on in any order, except that 4 does nothing without 1.
Nothing here was seen in Unity or in the game. "Dry run" means the land worked out without Unity, once as it is today and once with all drafts in.

**No kept place, story spot, find, gate or bridge moves in Azure, Blackwind or the Coast, and the ground under them is the same to 5 cm** (dry runs compared: 75, 69 and 64 kept places).

| No. | Draft | Needs | What the player gets | Dry run |
| --- | --- | --- | --- | --- |
| 1 | `1-street-heights` | Azure built | City hillside and Riverside: houses stand at their street, with one even slope from door to kerb | Hillside: doors over 1 m off their street 15 → 5. Riverside: 7 → 2, both gentle slopes |
| 2 | `2-gate-quay` | Azure built | East gate: a stone quay with a parapet from the bridge to the stair door | Not covered by it. Compiles; walked on paper (`quay.js`): 13% slope, biggest step 2 cm, 0.65 m clear |
| 3 | `3-blood-tower-walks` | Blackwind built | Both shrine walks reach the blood tower | Two points added; walks 5 m longer; no ground changes |
| 4 | `4-tidewatch-streets` | the Coast built, and 1 | Tidewatch: no more steps in the street | 15 → 2, one of them the pier (no fault) |
| 5 | `5-rice-banks` | Azure and Blackwind built | Each rice step has a bare, dark bank, seen from below | No height changes. The look is not proven |
| 6 | `6-far-water` | pack only | The sea goes on to the haze; a far lake is lit like the near one | Shaders compile. The look is not proven |
| 7 | `7-room-check-tries` | nothing | Only the room check: it says what stopped each of its four tries | Compiles |

## Why, and how

- **1 and 4.** A pad was laid at the mean height of its own ground, so on a slope it lay metres over or under the street cut past it. A plan may now say `"atStreet"`: in those circles only, a house comes to within a few steps of the street its door faces. A land without the entry is built exactly as before. All houses are placed before this, so none moves sideways.
  - A house high over its street used to turn its door to the back (the builder counts a drop of 0.6 m as shut). Some hillside houses will now face their street.
- **2.** The door is 6 m over the river, and its steps went down into the water. Those steps are taken away and the quay is there instead. Plan entry: `"gateLandings"`.
- **3.** The walks ended 7.1 m from the tower's middle. The other towers' walks end 4.6 m out, and now these do too.
- **5.** Plan entry `"riceBanks": "mud"`. Without it, rice stays as it is, so Kunlun and Frostpeak are untouched.
- **6.** The water worked out its haze at the corners of each piece only. The open sea's pieces are 9 km long, so all their corners lie in the haze and the whole piece was drawn sky-pale (read in the shader; not measured in a picture). Willowmere's edge is where the loaded tiles end: beyond it, water is flat paint. That paint is now lit by the water's own rules, and the near ripples fade out before the edge. This touches **all** water.

## Left as it is

- **The house at 109 E, 69 S: no land mend.** Two of its four places are reached through the same door as the other two, so a player gets in. Same-sized houses of the same kind pass. The check only printed its last try. Draft 7 makes it print all four; decide after that.
- Still over 1 m on the hillside: shops at 174 E, 52 S (+1.9), 234 E, 129 S (−1.8, by the stream) and 238 E, 149 S (−1.3); homes at 112 E, 208 S (+1.2) and 44 E, 98 S (+1.0, over 16 m). The first is one end of a yard whose middle fits its street; the others I did not trace. In Tidewatch: a cottage at 9914 E, 317 N (−1.3).
- The far land north-east of Cloudpiercer still ends in an upright cut corner. That is land, not water, and is not in these drafts.

## The checks that prove it

1. After Azure's build: its report says `at the street: 40 of 167` and `a quay from the bridge to the gate's stair door`. After the Coast's: `31 of 109`.
2. Room check on Azure: `cityGateGrand at 270 E, 0 N` reads `ok`. For 109 E, 69 S, read the four tries.
3. Compare kept places with `unity/out/overhaul/b2/dry.py`: moved, gone and new are empty.
4. Walk check over the tower at 2404 W, 3466 S: both walks join it.
5. Pictures: the hillside at 149 E, 111 S and 238 E, 149 S; Riverside at 565 W, 304 S; Tidewatch at 9950 E, 321 N; `rice-azure-foot`, `rice-blackwind-foot`; `north-coast-high`, `willow-west-high`, and one river near by, at noon and at dusk.

By hand, without Unity: `python doors.py <dry run's out folder> <land> <e,n,radius>` lists doors against their street; `python shader-check.py <file.shader>` compiles a shader.
