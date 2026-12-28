# The water at the launch of the House Under the Pines (E397.r1)

`shared-launch-swell.patch`: when "Here," says Tieshan is answered (mark `still`), the sea stirs once at the nearest deep spot, 20 to 70 m
from where the player stands: it draws back, boils and lies still. `Errand.cs` one line, `StirredWater.cs` one short function.
Tried with `git apply --check` on a55aa754. Not compiled, not seen.

**It does nothing yet, for there is no sea there.** The marks `beach`, `oars`, `out` and `still` all lie at 9003.75, 307.71: on the hill,
at 76 m, in the wood. The nearest water deeper than 0.7 m is at 9316, 695, about 500 m away and 76 m lower (the land's dry run of
24 December). The words speak of a boat on a beach with only water before it. The four marks and the boat have to go to a real shore first.
