# Battlefield of Fallen Gods: what changes when it is built again

On paper, 25 December. Nothing here has been built or seen in the game. Metres east and north of Cloudrest's square. Free ground was read from the dry run of 24 December (`batch/x-b3b`), the expansion's places from `steam-lore` at `db5312a9`.

## The battle, from what already stands

No new lore, only an order for the pieces. One host came from the west, under the red cloth of the Last Banner (1120, -3880). The other held the east, under the General's hill (3720, -3180). They met in the middle, at the Revenant Lines. So red cloth goes west and blue cloth east, and both fronts face the middle.

## Must exist first, for structures

None of these is in the patch, so the land can be built without them. Best first.

| Piece | Row | What waits for it |
| --- | --- | --- |
| Something of the Fallen God that stands high (a raised knee, or a crown twice as tall) | L2653 | He is 30 m high and does not read from 2 km |
| `campTentBlue` | L2651 | The east host's tents; until then only its banners are blue |
| `pavilionTorn` with two seats and a board | L2667 | The unfinished game. Its story also waits for the owner |

**Must be in Unity's kit before the build** (all built on main): `treeBlownDown`, `treeSnapped`, `tentBurnt`, `ashRing`, `stakesRow`, `tentSick`.

**Put on, in this order:** the expansion (branch `steam-lore`) with main's new kit pieces, [land-stands.patch](land-stands.patch) (once for all lands), then [fallenBattlefield-plan.patch](fallenBattlefield-plan.patch). That last one also switches the expansion on in this land (`"spots": ["all"]`).

## Rows it closes, best first

| Rows | What the player finds | Where |
| --- | --- | --- |
| L2655, L2627 | The furrow the god ploughed as he fell: about 170 m long, up to 6 m deep where it cuts the ring round him, with trees blown down beside it | From 1989, -3669 south-west to where he lies |
| L2636 | A trench one can walk through, 150 m long and about 1.5 m deep, with two bends and a slope up at each end | 2260, -3105 to 2260, -3255 |
| L2646 | Nine craters, 16 to 40 m across, 2 to 5 m deep, dry | 2348, -3016; 2038, -3286; 1980, -3390; 2420, -3524; 1458, -4038; 2168, -4072; 1234, -3644; 3420, -3402; 1474, -4466 |
| L2635, L2640 | Two fronts that hold together: walls with rows of shields and spears between them | East: 3524, -3232 to -3334. West: 1314, -3738 to -3806 |
| L2625 | Ash, old earth and burnt straw in bands in place of one red | Eight patches in `look` |
| L2638, L2641 | One burnt camp on each side; stakes and overturned carts before both camps and along the trench | 1270, -4290 and 3590, -3670 |
| L2639 | A long tent for the hurt, open to the south road | 2140, -4057 |
| L2647 | Two woods of burnt trunks standing close | 2660, -3300 and 1640, -4500 |
| L2661 | A ring of flowers on green grass with a bench, in a hollow no road goes to. No find, no words | 1976, -4492 |
| L1301, L1359, L1360 | Broken carts and trunks by the roads | Five places; `floor` 0.25 |

**Partly:** L2651 (banners in two colours; tents wait for `campTentBlue`).

## Who gives way

Nothing of the expansion moves. The new ground ends 33 m or more from its buildings, and the nearest new piece is 78 m away. The war tunnels are untouched. No road moves: the furrow, the only new ground near one, was checked and changes no road.

## What the check afterwards must show, the riskiest first

1. **The new ground.** Walk in and out of the trench, two craters and the furrow, on foot and riding. Worked out on paper, the steepest slope is 43 degrees in the furrow, 41 in the trench and 35 in the craters, and from every bottom there is a way out no steeper than 34; nobody may get stuck. Foes must cross them too, above all near the Revenant Lines (2227, -3411).
2. No wall of the god's ring hangs over the furrow, and he still lies on level ground.
3. The trench reads as dug, not as a ditch of steps: it is made of 59 small round pieces of ground.
4. The crowns of the blown trees point away from the god (which end is the crown was read from the kit's notes, not seen).
5. From godAir and wide: two fronts facing each other, and bands of colour.
6. The report says nothing of `NO ROOM FOR` or `NOT IN THE KIT`.

**If the riskiest part fails:** take out the mounds from the first "the lip of a crater" to the end of the list. The trench's stakes, the blown trees and the two patches of raw earth (the furrow and the trench) then go too; the fronts, camps, woods and flowers stand without them. One crater or the trench alone can also be taken out.

## Still open

L2653 and L2667 as above.
