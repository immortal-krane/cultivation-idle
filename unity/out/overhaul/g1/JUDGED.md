# G1, judged (28 December, 05:42 to 06:55). Frame times still to come

`F:/AscendantDao-packs/World-g1`: 0 exceptions in every run whose log was read by the round. **Nothing found needs G1 taken back or a draft taken out.** What fails is mostly simply not there. The exceptions, both small: walkers hop at bends and can stand for good before the player; Pearlhaven's harbour has lost its colour.

| | Drafts |
| --- | --- |
| **Good, seen by me or by their check** | pens, guards, herd-apart, draws-larger, arts-at-nothing, own-things (19 of 19), tail-room-2 (10 PASS), map-plate, second-clue, lone-flower, fallen-star; three of the four bystanders; moss, stone, mud |
| **Good, with a small mend waiting** | loose-stone, coral, foam, ruts |
| **Works by its check, look not proven** | dark-back (seen well only in the Isles), isle-breathes (no far picture), wet-banks |
| **Not there, or not for everybody; mended for the next pack** | divers, dawn-bow, lawns (only some lands), star-floor (only its check was wrong; the ring itself never seen), town-walkers (hop, stand still) |
| **No place in main's lands; judge in the expansion's** | clever-beast, the bystanders' street show |
| **Not seen by eye** | snow-drifts |

- Old ways: 14 runs with a draft switched off, all FAIL as they must. For divers, bow, clever and starfloor that proves little: they fail with the draft on too.
- Hunts: `hunts-check.py -shots` 30 PASS, 0 FAIL; `-den -feel -shots` 15 PASS, 0 FAIL. Three beasts had a frame over 25 ms, so whether they drop was not judged; an answer in the middle of a step aside was not tried. Picture `look/hunts.jpg`: the serpent rears, the fish and the stone general grow plainly larger; the crab is too small to tell.
- Not tried: the dark back by itself at a lair (no terror was at home in this save); `herd-apart`'s cost; the falling star's thud, which is for the owner's ear.
- Causes in `FAULTS.md`, paint in `PAINT.md`. The runs were played beside Blender and the expansion's Unity, so no time in them counts.

**Next:** `cost.sh` in a quiet window (18 places, about 30 minutes), then `cost.sh`'s scenes part.

## Third round (07:31 to 08:51), after the second PC's list for F3

- **Tales of a slain terror, all 16 lands:** 110 PASS, 2 FAIL, 0 exceptions, the same as on F1. The 38 story fails of the second PC are the lines that wait for a dead terror.
- **Divers' huts:** 27 PASS, 0 FAIL, nine doors (F2: 3 FAIL).
- **Last lands:** the whole run is no use after its part `below`: that check presses Enter on the map too early, stays down the mine, and all later parts are tried from there (four bush fails, 46 minutes, stopped by me). The later parts by themselves, `play4.sh`: 53 PASS, 1 FAIL, the golden carp of Willowmere over grass, old and known from F3. Not played by themselves: `dusk`.
- **Two pictures of the Isles** (notch in the reef islet's rim, straight shade): the same on F1. `look/isles.jpg`.
- **Frame times: not taken.** The window at 09:15 passed while this session hung.
- **Correction to "Last lands" (prep-code):** the bushes failed because the map was still open over them, not because they were tried down the mine. Pictures of that stopped run taken after `below` are not to be judged. Mend: `g1-mine-map.patch` (`7022db28`), an eleventh for the next pack; try it with `-only below,bush`.
- **The second PC's two lairs, played here on G1:** Venom Jungle 15 PASS, 0 FAIL, Southern Wilds 15 PASS, 0 FAIL. So its four fails of F3 do not come again here.
- **Dusk by itself:** 10 PASS, 1 FAIL, F3's own (a traveller passes one village on half a round, the check wants two). Nobody was seen going in at a door between five and eight, so that is still not tried.

## Frame times (28 December, 13:47 to 14:30, quiet; 13 runs, a cold one thrown away)

18 places, three runs each, `cost.sh` and `ft.py`, table in `ft.txt`. **G1 is as fast as F3:** 4.48 ms against 4.42 in the middle, 5.38 against 5.31 for 99 of 100 frames. All of G1 costs about 0.06 ms, about as much as two runs of one pack differ. At most +0.2 ms at one place: snow drifts, Pearlhaven, the Fens' lamp. The paint alone about 0.06 ms, the life about 0.04. Walkers 0 to 0.1 ms; pens and belongings within the runs' own difference. Not taken: the single costs of lawns, drifts, coral and ruts (the window was over); they are due on the next pack anyway.
