# City gates that shut by night (G17, L3258)

**NOT COMPILED YET (1 January, 03:50): too little memory was free beside a build. Do not take it in before this line is gone.**

From ten in the evening to five the leaves turn shut and leave 2.6 m between them, so nobody is shut in or out. They wait while the cultivator stands where they turn. Every cityGateGrand and redGate gets them.
A gate over a road (cinderGate) only where the plan's "gates" says `"night": true`: no plan says so yet.

Needs the kit pieces gateLeafA, gateLeafB, cinderLeafA, cinderLeafB (PIECES.md, built first); without them the report says so and nothing is hung. Needs the land built again.
Switches: in the game `-gatesopen`; for the builder `-gatesbare`, as a flag or in SessionState. Files: LandStands.cs, LandGorge.cs, new LandNightGates.cs, NightGate.cs.

To look at: Cloudrest's gate at 21 h and at 23 h, from outside and from under it. Open, the leaves lie along the walls and not in the old leaves. **Known limit:** people of the town do not know of the leaves. One who walks more than 1.3 m from the middle goes through a shut leaf; look whether that is seen at night.
