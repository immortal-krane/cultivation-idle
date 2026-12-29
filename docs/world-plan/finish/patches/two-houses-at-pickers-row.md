# Two houses at Pickers' Row

`shared/world/spots/fallenBattlefield.json`, two entries. **Fallen Battlefield needs a new build, with `doors-of-the-new-places` in it**: without that patch these houses do not count as homes. Approved by the expansion session on 29 December. No new words ("a house" stands in many places), nothing in the save.

**Why.** Nine people there have no way home; the market has stalls and dugouts that cannot be gone into.

| Entry | Piece | Middle (east, north) | Front towards | Ground under it falls | Nearest stall or dugout | Nearest wild plant |
| --- | --- | --- | --- | --- | --- | --- |
| `pickersRow15` | `hmFieldHouseA` | 374, -2797 | 50 | 1.2 m | 10.0 m | 2.1 m |
| `pickersRow16` | `hmFieldHouseA` | 363, -2803 | 110 | 0.9 m | 10.6 m | 5.5 m |

Distances are from the wall. Measured on the ground built on 29 December (the tile's own height map, right to 0.33 m at 744 plants), with the trees, stones and plants and the stalls and dugouts of that build. The places' own people stand and walk at least 13 m away.

**Changed against the plan.** The first house stands a metre further west and turned by 20 degrees: at 375/-2797 a small plant stood 0.4 m from its wall. The second is turned so that it does not look at the back of the first.

**Nothing of today moves.** Only two entries are added. The builder levels the ground under each house and eases it over 3 m, which reaches no stall, dugout or path. Wild plants are strewn after the houses, so a few near by may stand elsewhere.

**State.** Applies to 88a0b92e and compiled together with all other patches for World-e4. Not built.

**Look at.** In the report: Pickers' Row "a house" twice, and "with no way home" at or near 0. In the game: both houses can be entered, and at night the tea sellers go there. Like every house they get people of their own indoors.

If `scripts/spots-layout.py` ever writes this land's file anew, the two entries must be added again.
