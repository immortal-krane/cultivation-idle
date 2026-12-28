# Frostpeak, Cloudpiercer and Ember: what the next build could take along

Written on 28 December 2026 for the expansion's session, from reading alone (quiet hour). Nothing here has been seen in Unity.
The path faults in `FAULTS.md` are left out. No build has to wait for this.

## Frostpeak

- **The Rod Terrace (E159.1): a goods rope instead of steps.** Tried with the layout tool at 13:31 and 13:33 on a copy: no steps hold from the side
  it has now, nor with the terrace turned to face the monastery (`turn: 262`). The ground climbs from 172 m to 290 m within about 120 m.
  A ride by hand does it with pieces the kit has: `kind: "cable"`, `car: "goodsRopeCar"`, the name that the Undercliff uses already
  (“Stand on the goods rope’s board”), from the gentle ground at about 4258/2934 to the terrace's own floor at about 4322/3039.
  The row is `lands-b-frostpeak-rope.patch` (measured 28 December, 13:53, on the ground of 24 December; **not laid out yet**). It climbs 117 m in 60 seconds and can be
  taken from both ends. The upper end (4322/3041.5) lies within the terrace's level floor, 15 m from its middle, in front of its model.
  - **A short lane to the lower end**, since none is there: `[4228, 2912], [4238, 2914], [4248, 2921], [4256, 2931]`, from the way that is there at 4228/2912. The layout file has
    no form for a lane by hand that I found, so this is the expansion's to add.
  - Its two posts are in the next patch. Without them it hangs from nothing at both ends.
- `lands-b-frostpeak-pond-posts-seat.patch`, measured 28 December at 13:54, **not laid out**. It goes on top of the rope's patch. Each of the three can be left out alone.
  - **The pond at Lowthaw (E135.2).** `pondWater` was never a model, only a material. The kit has `pondLarge` (7 x 5 m, with water; the text says “rather small”). Its old spot lay
    between two houses. Now it lies at 3939.3/675.6, on level ground beside the mark `pond`, and the hole in the ice comes at the same spot in winter. The thing `edge` and Mao, who stands
    by it, move to its south side. `more/frostpeak.ts` names the new model. In spring and autumn nothing is to be seen there, as before.
  - Posts and seat: left out of the layout of 14:50, since the tool planned both places anew around them.
- **`lands-b-frostpeak-posts-seat-2.patch`: the posts and the seat without that.** They are rows of `changed` by hand with an id such as `not:ropePostGone`: there as long as
  something has not happened that never happens (`Changed.cs`). The tool puts them down last. Tried with the tool on a copy, 28 December, 14:58, these two places only: 0 WRONG lines,
  and nothing differs from the layout as it is now but the three new pieces.
  - The posts stand 3.7 m beside each end of the rope, both as pieces of `thunderRods`.
  - The seat stands at -238/2128, beside the lane, on ground that is level to 12 cm (E130.2c). That is about a quarter of the way up and not half: by the cliff stair the ground is
    nowhere level enough without being dug. Whether one can sit down on it is not known; it needs no words.
- The red on the snow (E143.1a) wants code, not layout.

## Cloudpiercer

- **The Sunken Stream (E186.r1): no row of `waters`, on purpose.** The mark `water` has no place of its own in the cavern, and the only wide room is the
  one with the fall (`grey`). Its floor lies at -1.4 and the shelf behind the fall at -0.5: water deep enough to swim in would cover the shelf and stand
  open in the tunnel's mouth. To swim there the room needs a basin about 1.5 m deeper, with a way out on both sides (`cave_cloudpiercer.py`, `sunken`),
  and the cavern built again. The water one sees there now stays as it is, a hand deep.
- **Undercliff (E185.1): the whole place moves by 0/+44, from 7728/1568 to 7728/1612.** Read from the files at 13:51, not laid out.
  - Not only the border houses: the southern arm is nine pieces (17, 18, 19, 23, 24, 25, 27, 28, 29), among them the crane and both rope stations. The marks and
    people between them would have to move one by one.
  - Nothing ties it to a wall: the ground is a flat foot. It lies at 4 to 5 m where the place is now, and at 5 to 7 m from 1600 to 1665, with no water. After the move the
    southernmost house ends at about 1558, 22 m from the border at 1536, and the northernmost at about 1668.
  - Laid out at 14:50. The tool's own rope (7774/1671.5 to 7735.4/1681.9) may stay: 40 m, nearly level. The text “It goes up the cliff until it is a hair” is read at the pylon in the
    square and means Kunlun's cliff, 250 m south beyond the border. No rope inside this land can climb it, before or after the move.
  - The lane comes in along 1568 to 1576 and would end at about 7788/1612.
  - **The goods rope wants a line by hand.** The layout tool takes ground outside the land's own as 0 m (`Ground.h`). The rope was laid along the border over a drop of
    6 m that is only that 0. Farther north the tool may find nothing to cross. Row for `rides`, moved along with the stations, heights read from a grid of 8 m:
    `{"id": "cable", "kind": "cable", "name": "Stand on the goods rope’s board", "car": "goodsRopeCar", "line": [[7683, 1571], [7673.34, 1573.59], [7663.68, 1576.18], [7654.02, 1578.76], [7644.36, 1581.35]], "up": [0, 3, 3, 3, 0], "seconds": 15.4, "back": true}`.
    It climbs from about 5 m to about 9 m. The two `goodsStation` belong to the tool's own ride: if that finds none, they want to be added by hand at 7687.54/1569.78 (facing 285)
    and 7639.82/1582.57 (facing 105).
  - To look at after the layout: the far station, where the ground falls about 2 m within its length.

## Ember

- **Ash Crane Rookery:** the changes `chicks` and `cranesRising` still say `wants: craneChicks` and `cranesFlying`. The beasts `young`, `rising1` and `rising2`
  show both now, so no model is missing. The two `wants` are only the hook that the beasts hang on: leave them.
- The spitting vent (E363.1a) wants code, not layout.
