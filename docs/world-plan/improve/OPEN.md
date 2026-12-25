# Open points while the 472 entries are built

Found by the helpers, to be settled before the handover. A line goes when it is done.

- Dustwheel's rail is 10 m too deep (record 83's neighbours, two ways out).
- Red Dust: some marks of a course stand at other places (Bittersweet Vale, melon, letters). Does the layout allow it?
- Houses: the client is written (HOUSES.md); whoever works in a converted house looks like family and has no title.
- After every approval: `node scripts/ship-spots.mjs`, then `node scripts/ship-map.mjs`, then the engine is packed again.
- Houses: a shop has no stock of its own (only which of the market's tables opens first), nothing wears out and so nothing is repaired.
- Azure: the way to the Terrace is cut off and wants a stair near [1240,1165]; seven judging games in one land may be one or two too many.
- Azure, to point out to the owner when they read it (new lore): why Lu Changfeng does not draw; the empty nail among the portraits; a false story about the Spur that the elders let stand.
- Sound: 40 named people share 7 voices; no recordings of a loom, saw, potter's wheel or brush; the Music slider moves nothing; a wolf warns and attacks in one breath.
- Cloudpiercer, for the layout: flagged ground at Lowcloud Landing and the Star Needle, steps up to the Man on the Last Step. The storm below on guest day is drawn there by the client.
- Venom Jungle: 15 eyes and 10 kept animals are many for one land; Green Ear, Verdigris Cut and the Camp on Stilts need a way in, the Green Eye its pond; two stalls of the Moth Market sell herbs that the land's day market does not.
- Frostpeak, for the layout: ways in at 130, 146, 147, 151, 159; the Blue Throat's cave. The course test cannot play a course for a sect only. For the owner: the umbrella man asks for seven snowy days, which may be long.
- Blackwind: karma from choices is frequent in the palace (count it over all lands); the boat with no oars carries one way only; walking patrols, crocodiles, crowds and stakes that break are the client's.
- Kunlun, to point out to the owner (new lore): the man on the cliff left the West Door open; the first layer only hints at it.
- Compare the days with the lands' own: `classRace` and `pearlMorning` against the School of Nine Sails and the towns of the Isles.
- For the owner: 453’s race is decided by skill and choices, not steered; no pearl exists as an item; Shen Gui at the Great Lamp says "We have not finished asking".
- Not goods in the game yet: driftwood, salt, shore weeds, amber, eels, goose eggs, flour.
- People: each sect's shares of the day (`SectDay.cs`) are a reading of `sects.ts`, for the owner to look at; no loom out of doors and no movement for work on a boat.
- When main comes in again (founder-trial.patch, `a8c24669`): put the two promises of a founder's trial back (`doorOwnSect.ts`), take out the note with `HEIR_REALM` in `doorArts.ts` and the tests "says inheritance arts cannot be learned here yet..." and "promises no founder's trial..."; ours wins in `leavePage`. The patches doors-mend A, B and D (Folk.cs, DoorTour, Cultivation.cs, MapScreen.cs, engine.ts) mend what is mended here more fully: compare, keep ours.
- Blender waits for the overhaul's word that its last pack is checked (24 Dec, 23:45). Then the models' helper runs `rest.sh` in the scratch folder, or by hand: `build.py -- --set` for `undergrounds` (the Sand Reader's three rooms; compare the other caverns), `underworks`, `dustthings`, `farthings`, `junglethings`; and somebody looks at `chalkLines`, `signHooks`, `hookWall`, `iceFall`, `brineTubPan` (MODELS.md).
- Southern Wilds: the oyster water is missing in the world; harbour day has no market of its own.
- Chess (24 Dec): the engine and the table are written and joined (`BoardTable.cs`, `Folk.cs`), never seen in Unity. How strong the six are against a person nobody knows. Red Dust’s Ah Chang and Ah Duan could have a board too.
- Two boats: Gong of the Isles gives one only to whoever has none, and makes any other better. My decision, for the owner to read.
- Windmane Flats: the herd that comes and goes wants client code.
- Every price in a door page now stands under the name of the goods. Seen by tests only.
- When a town is built again many houses and doors move: run the insides’ check and the layouts once more (BUILD-ORDER.md).
- Asked for and left out with a reason ("On purpose:" in the records), the larger ones for the owner to know: fights inside houses and halls, sharp or serious bouts at places (only friendly ones), several houses of one's own, a mentor by name in halls, freight in one's own boat, steering a race, pearls, water, salt and flour as goods, blessings with a bonus for a time, shops with a stock of their own.
- The records' `left` lines now begin with "Unity:" (look), "Code:" (missing), "Layout:" (a row) or "Owner:" (theirs).
- **Approved by the owner in this session, 25 December 2026:** "Yes to all. I approve places, days, rumours and interiors, and use Unity between the overhaul's turns." So all five `APPROVED*` lists are filled, land by land with tests after each; Unity when the overhaul's coordinator says the editor is free, after UNITY-FIRST.md. Not covered: merging into main, deploying, Meshy. Packs that write saves 171 or 172 are played with test cultivators only.
