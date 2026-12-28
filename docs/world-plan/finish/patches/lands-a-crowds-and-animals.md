# Crowds, animals and moving things that are only told of today

Patch: `lands-a-crowds-and-animals.patch`, for `scripts/spots-layout/` of Willowmere, Azure Foothills, Red Dust and Soul Valley. For the
expansion's session: apply it, run `spots-layout.py` for these four lands, then `Land.Build`. Tried on 28 December 2026 with
`git apply --check`, and with the layout tool (`--only`): no WRONG line, and nothing moves but what is listed. Nobody has seen any of it
in Unity. No new body and no new piece.

| Place | What comes | Rows | Look at in the pictures |
| --- | --- | --- | --- |
| `hoofmarshStud` | Five buffalo on the wet pasture, two in the wallow, three geese by the hay; one calf on a straw bed once it is born | E011.1a, .1b, .1d, .o1 | Whether a buffalo stands in the fence, and how big the calf is |
| `sluiceUnderTheDyke` | Four crabs on the lowest floor | E015.1d | Whether they lie on the floor and not in it, and their size |
| `ninePaddleLanding` | Three boats race round the buoys on race day, 9 to 18 | E023.r1 | Whether one's own race meets them too hard |
| `heronwatch` | Two boats go out and back on the day of the rice packets, 9 to 13. They are the plain hull, not the red one | E024.r1 | The way out from the slip |
| `townCloudrest` | Nine people under the riddle lanterns, 17 to 23 | E049.1b | The arch must stay free to walk through |
| `azureSword` | Five rings in the air for the ride round the peak, 9 to 22 m up | E036.r1, .2d | Fly it: are the heights and 240, 150, 95 and 60 seconds fair? |
| `dustwheelCircle` | Thirteen people watch on wheel day, 8 to 18 | E080.1b | Nobody may stand on the track |
| `twinRopes` | A rope over the river and five people at each end on pull day, 9 to 18 | E081.1a | Whether the two halves of the rope meet, and whether the ferry still passes |
| `lastCoolWell` | A light in the well on the night of the moon, 19 to 24. It is the warm lantern light; a pale one wants a line of C# | E082.1 | Whether it reads as the moon at all |
| `starGarden` | Three hedges of the outer ring move 2.5 m every six hours while nobody looks | E107.r1, .1b | That the way in and to the heart is always open |
| `palewater` | Four more drying racks and ten people at them on sheet day, 6 to 18 | E128.1 | Whether the racks stand clear of the houses |

The straw bed (`calfBed`), the chalk lines (`chalkLines`) and the seven signs (`signHooks`, both E121.r1) are in the second layer already,
`src/steam/spots/more`: they come with the next run of the layout tool, patch or not.

## The second patch, for the same build

`lands-a-second-patch.patch` goes on top of the first, for Azure Foothills, Red Dust and Soul Valley. Willowmere needs nothing more. With both,
each of the four lands is laid out and built once. Tried like the first: no WRONG line.

- **Fewer guests on feast days** in the two large lands, for the frame time: 9 at Cloudrest, 13 at the races, 10 at the rope. The numbers above are the new ones.
- **`coldPineHollow`** (E028.2): the green line lies there from the start (`greenLine`), and a second one beside it after the second depth
  (`greenWakes`, as before). Look whether the new one lies in the pool: the tool does not know its edge.
- **`witheredBoneGate`** (E031.3): a light by the great rib while the secret realm is open (`ribsAlight`). It goes by the real clock.
- **`lampHead`** (E119.r1): a light high over the lamp council once the wick is trimmed (`lampBrighter`). Look whether that is where the great lamp is.
