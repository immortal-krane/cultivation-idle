# Land mends for pack C2 (prep-code, 24 December)

Seven drafts in `land-mends/`. None is in the game. They go on in any order, except that 4 does nothing without 1.
Nothing here was seen in Unity or in the game. "Dry run" means the land worked out without Unity, once as it is today and once with all drafts in.

**No kept place, story spot, find, gate or bridge moves in Azure, Blackwind or the Coast, and the ground under them is the same to 5 cm** (dry runs compared: 75, 69 and 64 kept places).

| No. | Draft | Needs | What the player gets | Dry run |
| --- | --- | --- | --- | --- |
| 1 | `1-street-heights` | Azure built | City hillside and Riverside: houses stand at their street, with one even slope from door to kerb | Doors over 1 m off their street: hillside 15 → 9, Riverside 7 → 5. New sheer drops over 2 m: none; 26 m of old ones gone |
| 2 | `2-gate-quay` | Azure built | East gate: a stone quay with a parapet from the bridge to the stair door | Not covered by it. Compiles; walked on paper (`quay.js`): 13% slope, biggest step 2 cm, 0.65 m clear |
| 3 | `3-blood-tower-walks` | Blackwind built | Both shrine walks reach the blood tower | Two points added; walks 5 m longer; no ground changes |
| 4 | `4-tidewatch-streets` | the Coast built, and 1 | Tidewatch: no more steps in the street | 15 → 4, one of them the pier (no fault). New drops over 2 m: 10 m of bank at 9961 E, 408 N, 2.2 m high (was 1.1); 39 m of old ones gone |
| 5 | `5-rice-banks` | Azure and Blackwind built | Each rice step has a bare, dark bank, seen from below | No height changes. The look is not proven |
| 6 | `6-far-water` | pack only | The sea goes on to the haze; a far lake is lit like the near one | Shaders compile. The look is not proven |
| 7 | `7-room-check-tries` | nothing | Only the room check: it says what stopped each of its four tries | Compiles |

## Why, and how

- **1 and 4.** A pad was laid at the mean height of its own ground, so on a slope it lay metres over or under the street cut past it. A plan may now say `"atStreet"`: in those circles only, a house comes to within a few steps of the street its door faces. A land without the entry is built exactly as before. All houses are placed before this, so none moves sideways.
  - **Second version, after review.** The first left sheer drops up to 4.9 m where a bank meets water, a street or a neighbour's pad. Now a house moves only as far as that drop stays under 1 m plus 0.7 m a metre, or no greater than it was. Whoever cannot come all the way stays off the street: 10 in Azure, 1 on the Coast.
  - A house high over its street used to turn its door to the back (the builder counts a drop of 0.6 m as shut). Some hillside houses will now face their street.
- **2.** The door is 6 m over the river, and its steps went down into the water. Those steps are taken away and the quay is there instead. Plan entry: `"gateLandings"`.
- **3.** The walks ended 7.1 m from the tower's middle. The other towers' walks end 4.6 m out, and now these do too.
- **5.** Plan entry `"riceBanks": "mud"`. Without it, rice stays as it is, so Kunlun and Frostpeak are untouched.
- **6.** The water worked out its haze at the corners of each piece only. The open sea's pieces are 9 km long, so all their corners lie in the haze and the whole piece was drawn sky-pale (read in the shader; not measured in a picture). Willowmere's edge is where the loaded tiles end: beyond it, water is flat paint. That paint is now lit by the water's own rules, and the near ripples fade out before the edge. This touches **all** water.

## Left as it is

- **The house at 109 E, 69 S: no land mend.** Two of its four places are reached through the same door as the other two, so a player gets in. Same-sized houses of the same kind pass. The check only printed its last try. Draft 7 makes it print all four; decide after that.
- Still over 1 m off their street, in metres. Hillside: 238 E, 149 S (−3.1); 169 E, 208 S (−2.2); 174 E, 52 S (+1.9); 176 E, 208 S (−1.9); 234 E, 129 S (−1.8); 243 E, 110 S (−1.3); 112 E, 208 S (+1.2); 130 E, 203 S (+1.1); 44 E, 98 S (+1.0, over 16 m). Riverside: the farmhouse on the river bank at 565 W, 304 S (−4.4, over 8 m); 552 W, 273 S (+2.1); 554 W, 242 S (−2.1); 555 W, 252 S (+1.5); 516 W, 156 S (+1.2, over 14 m). Tidewatch: the barn at 9950 E, 321 N (−2.2, was −4.1); 9914 E, 317 N (−1.3); 9811 E, 242 N (−1.2). Bringing these closer needs retaining walls.
- The far land north-east of Cloudpiercer still ends in an upright cut corner. That is land, not water, and is not in these drafts.

## The checks that prove it

1. After Azure's build: its report says `at the street: 34 of 167` and `a quay from the bridge to the gate's stair door`. After the Coast's: `31 of 109`.
2. Room check on Azure: `cityGateGrand at 270 E, 0 N` reads `ok`. For 109 E, 69 S, read the four tries.
3. Compare kept places with `unity/out/overhaul/b2/dry.py`: moved, gone and new are empty.
4. Walk check over the tower at 2404 W, 3466 S: both walks join it.
5. Pictures: the hillside at 149 E, 111 S and 160 E, 176 S; Riverside at 527 W, 179 S; Tidewatch at 9950 E, 321 N; `rice-azure-foot`, `rice-blackwind-foot`; `north-coast-high`, `willow-west-high`, and one river near by, at noon and at dusk.

By hand, without Unity: `python doors.py <dry run's out folder> <land> <e,n,radius>` lists doors against their street; `python drops.py <before> <after> <land>` counts new sheer drops; `python shader-check.py <file.shader>` compiles a shader.

## Draft 8: the two straight edges draft 6 left (`8-far-water-edges`)

Pack only, no land built. Goes on after 6. It changes `Air.shader`, `FarLand.shader` and `DayLight.cs`.
**Not seen in the game: the look is still to be proven by pictures.**

- **The sea (north coast, Leviathan Coast).** The line is where the seabed ends, 40 m down. Projected into the pictures it falls within 2 pixels of the line seen: at 11,600 E on the Coast (the map's edge) and at 11,472 E in the north (the last square of the land beyond). The air pass reads depth, and water leaves none. Past the bed it took the sea for sky and filled 2,600 m with mist, under the surface too: about 33% mist beyond the line, 2 to 8% before it. Now the air ends at the water's face on both sides, so both get the same.
- **Willowmere's lake.** Its water stands at 0 m and its bed at -6.5 m, so the far land's older rule for "ground under the waterline" was painted over draft 6's new colours. Draft 6 never showed there. Both now go through one function, a copy of `Water.shader`'s far look: the same colours by depth, evening colours, sky, long swell and sun path.
- **What else it changes:** all far water under the waterline (sea, lakes, the Fens' and Blackwind's marsh pools), and the haze over water beyond 1 km, which now fades into the sky's.
- **Known differences left:** the far copy takes 2.5 m as the depth to full colour for every land, though a land's plan may set its own; and it has no small ripples.
- **The open sea at dusk (second version, after review).** The sea outside the built tiles kept its noon colours all night: its own light was about 8 times as bright as the tiles' water, and the first version would have opened a straight edge there at dusk. `DayLight.cs` now gives it the same evening colours as each land's water, when the game starts, on a copy of its material.
- **The swell** on far water starts where the bed is 3.2 to 5 m down (first 2 to 4), so the Blackwind River, up to 3.0 m deep, stays still. Some 20 tiles of the Fens hold real sea and are marked still near by: a small difference stays there.
- **Look for in the pictures:** far shores at 2 to 3 km, where the land keeps its cool tint and the water now does not; and in `fens-wide-noon` a line where the tiles end, for the Fens' plan sets 5 m to full colour. If it shows, hand the shader each land's own number.

Proven: both shaders compile (`shader-check.py`), `together.cjs` says ALL PASS. To look at: `willow-west-high-noon` and `-dusk`, `north-coast-high`, `coast-sea-high`, the same at dusk, `fens-wide-noon` and `-dusk`, and the low views for the horizon.
