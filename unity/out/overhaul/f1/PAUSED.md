# Round F, paused 26 Dec 18:46 (the owner's word: "pause here", told by the coordinator)

Nothing of this session runs: no script, no packaged game, no Unity, no helper. Start nothing until the coordinator writes that the owner says go on.

## What stands
- Pack F1 = `Builds/World`, made 26 Dec 17:17 to 17:49 from 527c168b, all 21 patches in, 0 errors, 2,359 scenes, none torn. Seven shaders compile clean.
- The pack before it, E1b, is on `F:\AscendantDao-packs\` twice, the same (`World-e1b`, `World-e1b-from-C`).
- `Builds/World-f1try`: hard links to World, with a game DLL of its own. Write only its `Managed/AscendantDao.Game.dll`, with `cp --remove-destination`.
- Commits since: 527c168b (the patches), the water check's line, three reviewed checks (checks-g). NOT PUSHED by this session.
- `bark-mend.patch` is reviewed and waits for the next pack (it changes Snowy.shader).

## Played (logs `f-*.txt.log`, `g-*.txt.log`; first pictures seen by me: `look/`)
- Pass: coat, rain, water, air, fish, heels, struck, out, motes, thunder, scraps, mist, map (31). Smoke has only pictures: good.
- Cost in quiet, with / without / with again, ms: coat 6.37 / 6.34 / 6.34; rain 6.33 / 6.27 / 6.15; leaves 4.24 / 4.32 / 4.47; fish Coast 2.82 / 2.92 / 2.74, Isles 3.52 / 3.64 / 3.71; water over the sea 4.32 / 4.12 / 3.98, 5.13 / 5.42 / 5.19 (my own searches ran beside it), 4.54 / 4.74 / 4.79. Nothing measurable. Taken where each check stands, not at the forest edge.
- FAIL bark: the patch does nothing for bark with detail 2. By prep-code's reading, one-piece trees (banyan, bamboo, palms, tallPine, huangshanPine) no longer open before the player: NOT PROVEN.
- FAIL lair was the check's; with checks-g it passes (6). `f-lair` is the old check.
- FAIL rooms: shopPoorB (-100 E, -130 N) and countryStore (-47 E, -647 N), camera too near 0.2 s, as in E1.
- pool and wood fail as in D1 and E1: old. White ends of Tidewatch Pier's posts: also with the old water, old.
- The first `f-water` stood in the town: only its fall pictures count. The sea is in `f-sea`.

## Half done
- `f-banyan` did not play ("no part ran: banyan"). Likely cause, not tried: Unity lists the start-up methods when it packs, so a new part in a trial DLL is never called. Hang it on a part that exists (for example call BanyanRun from BarkRun in the trial copy). Source: `try/`.
- `g-mist` passes, but says of all three lands that no clear place was found for the open pictures. Pictures not looked at.
- `g-rooms` does not count: the guard stopped it ("Fortnite opened or memory ran out"). To be played again.

## Next, in this order
1. banyan mended, then g-rooms again (both on World-f1try). Send prep-code the two rooms' lines and the names of the mist-open pictures.
2. If banyans do hide the player: tell the coordinator, with pictures; F1 then needs bark-mend and a new pack, or the old bark.
3. `round.sh` from `f-map-old` on (take its trial line out first): old map and old rain, look-rooms, look-herd, look-views (none tried yet), red, hunts with new and old ring, den, acts with one and two reds, lairs, keep, the usual round, last `sites -shots` (about an hour and a half).
4. Judge, before and after pictures of the rain, the map, the menus and the ring, records, push, report.

The runs under `FRONT=1` need five minutes without anybody at the PC. No game while Fortnite is open. The expansion was to open its own Unity from 18:35.
