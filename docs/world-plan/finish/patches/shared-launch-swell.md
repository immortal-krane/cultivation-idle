# The water at the launch of the House Under the Pines (E397.r1)

`shared-launch-swell.patch`: when "Here," says Tieshan is answered (mark `still`), the sea stirs once at the nearest deep spot, 20 to 70 m
from where the player stands: it draws back, boils and lies still. `Errand.cs` one line, `StirredWater.cs` one short function.
Tried with `git apply --check` on a55aa754. Not compiled, not seen.

**Goes in together with `lands-d-coast-beach-of-five.patch`**, which moves the marks to the open sea (`still` at 9602, -411). Without it the
marks lie on a hill, 500 m from the water, and nothing stirs. At the new beach the water is 1.1 to 1.7 m deep at 20 m out on the east to
south-east side (the land's dry run of 24 December), so the patch finds its spot at once and needs no change.

Look in the pack: the water draws back 1.1 m where it is hardly deeper, so some of the sea bed may lie bare. If it looks wrong, begin the
search at 50 m (`r = 20f` in `Answers`), where it is 2 to 3.6 m deep.
