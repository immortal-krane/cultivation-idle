# Old houses in every land, and shop signs

Patch: `aged-houses-and-signs.patch` (`Assets/Editor/LandStands.cs`: `Lived()`, and two new functions `SignOf` and `Signed`). From structures.
It applies to the tip of `steam-lore` of 28 December. **Not compiled, not built, not seen:** the models are written and wait for Blender.

- **Rows:** "How old and how used houses look" in `ledger/NOBODY-HAS.md` (worn copies in every land; what a shop sells, seen from the street).
- **What it does:** in a dry or cold land the oldest houses get `dry<House>` (dust, lost plaster, no moss) where wet lands get `worn<House>`. Shops and workshops with one clear trade get a sign on a pole (`signPost…`), no letter on it.
  It is now on in **every** land. So far a plan had to say `"lived": true`, and nine lands did not.
- **Switch off:** `"lived": false` in a land's `layout`; without the models the report says "NOT IN THE KIT" and nothing else changes.
- **Needs:** the kit set `aged`, and one build of each land. No house, door or footprint changes.
- **Look at:** the pole before a shop's awning (does it stand on the step, is the way to the counter free); a sign over a narrow street; a flat roof in Mirage Sands and Kunlun; how many signs a land's report counts.
- **In the same function:** no other patch here on 28 December.
