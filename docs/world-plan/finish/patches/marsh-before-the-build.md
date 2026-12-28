# Blackwind Marsh before its next build

From the check of 28 December, 11:35 (`unity/out/keep/blackwindMarsh-rooms74.txt`). It calls 31 insides in 30 buildings wrong. Nothing here
was seen in Unity.

## Three houses nobody can get into (real, to mend first)

| House | What is wrong | Mend |
| --- | --- | --- |
| `wtMarshHouseA`, -1532/-2531 | Its sill is 0.55 m over the ground. From the ground to the first step it is 0.42 m, and a body climbs 0.3 m | Ground 0.25 m higher before the door, or one step more |
| `hmFensHouseA`, -4211/-4343 | The same: sill 0.51 m, first step 0.43 m. Every other house of these two models in all lands has a sill of 0.43 m at the most, and is entered | The same |
| `wtMarshHouseD`, -1452/-3889 | The ground rises by a metre within 1.8 m of the door, and one is stuck on it on the way out | Level ground before the door |

They stand on plots that the town's own plan sets, so no file in `scripts/spots-layout/` can mend them.

## The blood tower's stair: the check asks too much

The last flight ends at the upper floor. Behind it the landing is 0.57 m deep. `RoomCheck.Flights` wants a body to stand 0.4 m past the last
step, and there the wall is: it "sticks" at full height, with the climb done. The same report counts 2 sq m of floor upstairs as reached.
`room-check-top-landing.patch` lets it walk as far as the wall allows, and then the way down is tried too, which today is skipped. All 15
towers have this fault. Six have no other. No change of the model is needed, unless the way down then fails.

## Buildings that stand in the water by themselves

19 insides in 18 buildings (nine towers, the hall at -2492/-3573 with its two insides, three pavilions, three `stiltHouseB`, two `reedHut`) and the three
`stiltHouseA` are called wrong only because one cannot get far enough from the door. All seats in them are reached. To look at one by one:

- if the building is meant to be reached by boat, its row in the land's plan wants an `id`, a `cutOff` that says so and a `cutOffReach`;
  then the check lists it to be looked at instead;
- if a boardwalk should end there, the boardwalk is what is missing.

## The layout

`lands-c-empty-ferry.patch`: on the ghost festival, from 20 to 5, an empty boat goes to and fro beside the rope ferry (E269.1). It waits for
`emptyLampA`, a piece the festival puts down, as the jars of Sweeping Day do for their crowd. Tried with the layout tool on a copy: clean.
To be laid on top of `lands-c-animals-and-workers.patch`, which is in the files already.

Level Water in the Fens (E272.r1) is not in it: that is another land and needs a change in the second layer first.
