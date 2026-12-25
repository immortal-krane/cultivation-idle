# The Southern Wilds: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square. Free ground was read from the dry run of 24 December (`batch/x-b3b`), the expansion's places from `steam-lore` at `db5312a9`.

## Must exist first, for structures

None of these is in the patch, so the land can be built without them. Best first.

| Piece | Row | What waits for it |
| --- | --- | --- |
| Moss on the boulders' colours | L2813 | More boulders are in the patch, in the moss they have now |

**Must be in Unity's kit before the build** (all built on main): `cordAltar`, `trunkBridge`, `trunkLong`, `trunkShort`, `rootRingA/B`, `driftwoodA/B`, `tideLine`, `stockadeMended`, `stockadeLeaning`. The hollow tree comes with the expansion.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [southernWilds-plan.patch](southernWilds-plan.patch). That last one also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2796, L2819, L1282 | The stone ring, the Last Red Cord and the idol are seen from the road, with no tree between | Three `views` |
| L2800 | An older wood: more giants and banyans, fewer fan palms | Whole land, `woods.mix` |
| L2812, L2814, L1359, L1360 | Fallen giants by the roads, two of them across streams so one can walk over; stumps, mushrooms, litter | Over the water: 8584, -5007 and 9286, -4719. Twelve by the ways; `floor` 0.8 |
| L2802.1 | Redcord Watch's wall is no longer all one age: three lengths mended with new wood, two leaning outward | Mended: 9048, -4821; 9121, -4894; 8979, -4989. Leaning: 9060, -5000; 8939, -4930 |
| L2839 | A quiet grove past the last cord, with no path: old bent trees in a ring, flowers, a bench. No find, no words | 9326, -5432, 257 m from the cord |
| L2820 | Three small altars of cord where hunters leave the trail | 9101, -5496; 8129, -4586; 8386, -4689 |
| L1361 | Rings of root standing out of the ground | Six places |
| L1386 | Driftwood and a line of weed on Cordhaven's beach | 10629, -4788 to 10693, -4892 |
| L1301 | A broken cart by the harbour road | 10021, -4972 |

**Partly:** L2813 (eight more boulders; their colours wait); L2800 also asks for fewer hanging vines, which this plan does not change.

## The stone before the idol

The stone slab that hides the idol in the picture is most likely the waystone the builder sets where the path to every planned place leaves its road (`FoothillsPlaces.cs`, "A stone where the path to a planned place leaves the road"). This is read from the code, not proven. The patch now leaves it out: `"waystone": 0` on the idol's place, a key that `land-stands.patch` has since `97f1b83b`. If the slab still stands there after the build, it is something else.

## Who gives way

Nothing of the expansion moves. The nearest new piece is 10 m from one of its buildings and 22 m from its lanes.

## What the check afterwards must show, the riskiest first

1. **The wood's new mix.** Giants and banyans are the heaviest trees here (the land has about 246,000 trees): measure the frame time at country1 to country5 and in town-air against the last build. It must be no worse than now by more than the pack's usual spread.
2. Walk over both trunks and swim under them: each lies across its stream at a narrow place (water 8 to 9 m wide, 1.4 m deep), both ends on dry bank about 0.3 m over the water, and one can step up at either end.
3. The three views, from the points in `prep/views/southernWilds.txt`.
4. The grove cannot be seen from the trail, and can be found by walking on past the cord.
5. The driftwood lies on sand, not in the surf.
6. Redcord Watch's wall has no gap beside the five changed lengths, above all beside the two that lean, and they lean outward, not in.
7. The report says nothing of `NO ROOM FOR` or `NOT IN THE KIT`.

**If the riskiest part fails:** put back the three old shares in `woods.mix` (giant 2.6, banyan 2.4, fan palm 1.4), then `floor` 0.8 down to 0.4. Everything else stands without them.

## Still open

L2813's colours, as above. L2837 (the cave) waits for the owner.
