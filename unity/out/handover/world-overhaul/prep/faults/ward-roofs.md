# Two roof colours for each ward of Cloudrest (L1491, AZ9)

`ward-roofs.patch` is the patch of 27 December (prep/kit-d2/roofs), cut again on 1 January 2027 so that it goes on the tip of `steam-lore` (checked with `git apply --check`). Not compiled, not seen in the game.

- New: `FoothillsRoofs.cs`. A closed house and an open one in Cloudrest's wards get one of their ward's two tile colours; all colours are on the kit's sheet already.
- It runs before the wear of houses, so a worn roof wears its ward's own tile.
- Goes in with the next build of Azure. Only Azure changes: lands without wards, and lands with roof colours of their own, keep what they have.
- To see: one picture from the city wall over four wards. The build's report says for each tile how many closed houses changed.
- The older copy in `prep/kit-d2/roofs` is out of date. Use this one.
