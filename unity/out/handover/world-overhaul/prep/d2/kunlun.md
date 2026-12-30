# Kunlun: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square.

## Must exist first, for structures

All built and now in the patch. `gateStairBroken` stands by itself instead of changing `fallenGate`; the great stair stays whole, since it is the only way up. The expansion's `needleLedge` is not used: the plank walk begins and ends on the bank.

**Must be in Unity's kit before the build,** all built on main: `pavingBroken`, `wallStumpA`, `wallStumpB`, `gatePostStump`, `pillarBroken`, `pillarDrums`, `pillarBaseGiant`, `statueFallen`, `statueHalfSunk`, `statueFeet`, `bladeRackRusted`, `bladesInGround`, `rubbleHeap`, `lesserHallB`, `gateStairBroken`, `boulderSplit`, `cragCut`, `nameNiches`, `nameStone`, `cliffWalk`.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [kunlun-plan.patch](kunlun-plan.patch), which also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

All on the sect's level (203 m), between 7900 and 8100 east and 965 and 1120 north, unless said.

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2035, L2059, L2047 | One plan, seen from above: a paved way with stones missing from the gate past the court to the hall, cross ways to both lesser halls, and an outer wall in stumps on all four sides | Paving on the line 7990 east, 979 to 1071 north. Wall at 969 and 1118 north, 7908 and 8092 east. Three pairs of gate posts on the way |
| L2045 | The hall of the third lesson is another ruin than the hall of the first vows | Where it stood, 8075, 1040: held there (`"to": 0`) |
| L2048, L2057 | A broken stair with one line up it, a little left of the middle, to a low terrace with two walls of name niches and seven worn stones | Stair 8052, 1092; terrace 8052, 1108, 13 m each way, 2.4 m high |
| L2055 | Name niches by the swords | 7672, 1027, east of the cliff |
| L2056 | Two split boulders and two crags cut in one stroke | Beside the road from the west, below the great stair: 7958, 837; 7861, 846; 7938, 819; 7900, 855 |
| L2071 | A plank walk over the drop behind the Westwind Bell, 12 m | 7894, 1106 |
| L2082 | A ring to fight in before the Broken Hall: six broken columns and two in drums to step behind | Middle 7993, 1056; 11 m clear each way |
| L2046 | Two great pillars lying in drums either side of the way in | 7972, 983 and 8034, 985 |
| L2037 | Two giant column bases and two pairs of stone feet | By the hall: 7960, 1072 and 8028, 1078. By the court: 7976 and 8010, 1036 |
| L2053 | Two thrown statues, two sunk to the chest | 8004, 1041; 8046, 1012; 7942, 1006; 8000, 981 |
| L2050 | Four racks of rusted blades, two stands of blades in the ground | Two racks at the sword court, two at the west lesser hall |
| L2033 | Rubble or broken paving at every ruin, in 20 places | Also at the first step, the far arches and the sword cliff |
| L5448 (Kunlun's half) | Posts in pairs up the gate stair, one missing | 880 to 941 north, on both banks of the stair |

**Partly:** L2077 has its stones; their names are words for a pack. L2067 (steps that show one at a time) is code. L2048's row speaks of the gate itself, which stays as it is. L2033 also asks for dug-up ground; the level stays flat. L2046 asks for pillars across the road; these leave it open, since people and beasts walk there.

**Comes with the expansion, so not planned again:** the back practice court, the struck table, the west door, the unsworn house, the rope basket library (L2049, L2054, F128, F130, L2935).

## Who gives way

The expansion never moves, and its nearest place is over 500 m from the sect. The two paths to the lesser halls cross the level; no piece stands on them. The hunting ground (8012, 995) is kept clear for 9 m of all but paving and gate posts, the king's clearing (8116, 1033) for 16 m, the meeting place (7946, 984) for 8 m.

## What the check afterwards must show

1. **The hunting ground, the king's clearing and the ring, the riskiest part.** The builder looks for them after my pieces stand and may choose other ground. Compare the three with 8012, 995; 8116, 1033; and the hall. If one has moved, take out the set nearest to it and build again.
2. The fight before the hall: the terror must not stick on a column, and nobody may be shut in the ring.
3. The two pictures that matter: from above over 7990, 1040, one square plan; from the head of the stair at 7985, 950, the way leading in.
4. **The terrace.** Walk up the one line of the broken stair; the terrace's edge must meet its landing (the corners may dip by about a metre), and one must get down again on every side. **The plank walk:** on at both ends, and a fall from it ends on the path below, not in a hole. If the terrace has moved another place, take out its mound and its set.
5. "NO ROOM FOR" in both "set down by the plan" lines.
6. Ways, roads, villages and cameras with no more faults than before (0 cut short, 0 without a way home).
7. The steps, by the report's own list, as the expansion's build order asks.
8. The places named in `dial-stone` and `sect-last-day` read again from the new report: the sword court 7985, 1009, and the west lesser hall 7926, 1042, which is the hall of the first vows.

**Still open:** vines on the ruins (L1353) hang from a top edge whose height I cannot read on paper. The room under the sword court (L2069) needs a cavern and the owner's word on what it gives. The sect's last day waits for the owner's yes.
