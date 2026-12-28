# Frostpeak, Cloudpiercer and Ember: what the next build could take along

Written on 28 December 2026 for the expansion's session, from reading alone (quiet hour). Nothing here has been seen in Unity.
The path faults in `FAULTS.md` are left out. No build has to wait for this.

## Frostpeak

- **The Rod Terrace (E159.1): a goods rope instead of steps.** Tried with the layout tool at 13:31 and 13:33 on a copy: no steps hold from the side
  it has now, nor with the terrace turned to face the monastery (`turn: 262`). The ground climbs from 172 m to 290 m within about 120 m.
  A ride by hand does it with pieces the kit has: `kind: "cable"`, `car: "goodsRopeCar"`, the name that the Undercliff uses already
  (“Stand on the goods rope’s board”), from the gentle ground at about 4258/2934 to the terrace's own floor at about 4322/3039.
  The exact row follows as a patch once the heights are measured. The road check has to count such a ride as a way.
- **The open pond at Lowthaw (E135.2).** `pondOpen` wants `pondWater`, which the kit has not got. A row of `waters` at 3951.85/652.22 with
  `after: "pondOpen"` may do it with no model. Not certain: whether the ice there is ground or water in the build.
- **The half-way rest (E130.2c).** `nineHundredthStep` has landings of the stairs and one seat at the top. One more `seatStone` by a landing. Spot to be measured.
- The red on the snow (E143.1a) wants code, not layout.

## Cloudpiercer

- **The Sunken Stream (E186.r1): no row of `waters`, on purpose.** The mark `water` has no place of its own in the cavern, and the only wide room is the
  one with the fall (`grey`). Its floor lies at -1.4 and the shelf behind the fall at -0.5: water deep enough to swim in would cover the shelf and stand
  open in the tunnel's mouth. To swim there the room needs a basin about 1.5 m deeper, with a way out on both sides (`cave_cloudpiercer.py`, `sunken`),
  and the cavern built again. The water one sees there now stays as it is, a hand deep.
- The two cottages with no floor (7722/1540, 7735/1544; E185.1) are the builder's.

## Ember

- **Ash Crane Rookery:** the changes `chicks` and `cranesRising` still say `wants: craneChicks` and `cranesFlying`. The beasts `young`, `rising1` and `rising2`
  show both now, so no model is missing. The two `wants` are only the hook that the beasts hang on: leave them.
- The spitting vent (E363.1a) wants code, not layout.
