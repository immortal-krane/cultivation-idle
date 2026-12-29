# No green stones in the dry and burnt lands

Seen in World-e3 by the mines of Red Dust, Ember and the Battlefield: `mine-yard-stones` took the mossy boulder away, but moss is painted into the picture of every stone (`rock1`, `rock2`, `rock3`), so the yards are green still.

Two patches do it together, both on top of `land2-code` and the land patches:
- **`bare-stones`** (`LandLoose.cs` and three plans): every wild stone of a land with a `"stone"` colour gets a picture without the moss, made once by the builder from the stones' own (`Built/Common/Stones`), and the land's colour on it. New `"stone"` in Red Dust, Ember and the Battlefield. The Sands had one and lose their green too.
- **`dry-mine-stones`** (structures): the stones in the mine yards of all five dry, burnt and cold lands, with a softer picture and the colour of the rock the mine is cut into.

Kunlun and Frostpeak keep the moss on their stones outside the mine yards, high ones too: the builder gives a stone kind one look for a whole land and cannot tell high ground from low.

**Needs** the lands built. **Off:** take `"stone"` out of the plan; for the mine yards take the land out of `mineRock` in `LandStones.cs`; build the land again. No words, nothing saved, no place moved.
**Look at** `play/stones.txt` before and after, 26 views from the same spots. If the stones look flat or painted, both stay out.
**State:** compiled outside Unity with the whole set, not built.
