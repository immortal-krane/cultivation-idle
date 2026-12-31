# after-e6-roof-map: the map mender's roof carries its map

**Written on 31 December, row E066.2, from the picture. NOT PLAYED.** Compiles with World-e6's code, together with `after-e6-hidden-rewards` and `after-e6-vent-cloud`: 0 errors.

- **What a player saw:** a bare orange roof (`unity/out/e6/aim-redDust/E066.2-map-11-a.png`). The tiles were only ever laid on a sloping roof, and this house has a flat one.
- **The mend:** they lie on a flat roof as well, inside its low wall, 0.33 m over the solid box of the house (the box ends 0.3 m under the roof one sees). The sixteen lands are fitted to the roof; before, only four would have been on it. Reckoned from the model's measures: 84 tiles, all 16 lands.
- **Cost:** one mesh, made once when one comes near. Without the mend the game looked for a roof again and again and never found one.
- **File:** `Scripts/Game/School.Shown.Things.cs` only, after `after-e6-vent-cloud`. No land is built for it, no words, nothing in the save.
- **Look at:** the two views `E066.2-map-11` in `views-aim-redDust.txt`. If the tiles sink into the roof or hang over it: `Tamped`.
