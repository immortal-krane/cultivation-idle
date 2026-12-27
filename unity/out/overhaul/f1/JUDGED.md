# F1, what was judged by eye (lands-13-16)

Views of F-LOOK A4 (first look by a Sonnet helper, `look/VIEWS.md`; the nine it flagged seen by me, `look/flagged.jpg`):
- **ice-lake-air** (Frostpeak, 4000 E 2600 N): the ice's edge against the snow is a saw, clearly seen from the air. Small fault, the land's or the ice's.
- **grass-reeds** (Southern Wilds, 7942 E -6432 N): a closed white foam loop in the middle of the pond, round a shallow place. Small fault of the water's foam. Whether F1's water made it is not known: play it once with the old water.
- **coral-above** (Isles, 9880 E -2310 N): coral under water loses its own colours and reads as flat teal shapes; some tips stand out of the water white. Small fault.
- **coral-stand**: the check set the player down on the sea floor. Not a place to walk to; no fault. The view must move.
- **frost-terrace**: a snow hump with bare stone before the terrace. Looks natural to me.
- **frost-pavilion, fly-cloud, bell-stand**: nothing wrong seen; pavilion and bell views should move. The net of lines is on bare rock, not on the snow.
- Rows still without a look: L1968 (paw prints), L2236, L1281, L3570, L3554, L4657, L3161, L3163.

## The quiet half, first part (27 Dec, 00:14 to 02:40), by the logs; pictures not looked at yet
- stir 17, stir-coast 5, stir-isles 5, boats 14, far 3, prints 5, life 17, wood 2, under 15, moves 48, folk 154, versions 9: all pass. summit 12 pass, 1 FAIL (the pool's 7 degrees, word for word as on E1). 0 exceptions, least memory 4.2 GB.
- 20 story runs: every land has E1's number of fails (38 in all), each the last lines that wait for a slain terror, which this check cannot fight. `slain.sh` plays them with the terror slain first, after the lairs.

## The quiet half, the rest (27 Dec, 02:40 to 06:04), by the logs
- doors-folk 150, shelter 15, gaits 16, weather 18, herdlife 23, smalllife 14, wonders 58 (E1 57 and 1 FAIL), sway 6, heat 8, doors 53, journey 40, sites 1079: all pass, as many as on E1 in sites. lighter and calm only take pictures. 0 exceptions, least memory 4.4 GB. From 04:00 on Unity was open or building beside them.
- lastlands 62 pass, 5 FAIL: pool, wood (the wood run on its own passes), bark (the patch did nothing; bark-mend is in F2), lair (its stones, mended in the check since).
- rooms-each 347 pass, 10 FAIL, all the camera too near for 0.2 to 0.6 s: countryStore and shopPoorB as on E1; new farmHouseA twice, farmHouseC, resRichA, resRichC, sectHallSideGreen, hmSoulHouseA, wtDustHouseA. Gone against E1: wtLoftHouse twice, wtDustTallHouse twice, crossTower, shopRichA's lanterns. F2 has camera-turn, so all of them are played there again before anything is called a fault.
- **The divers' house and the plain tent: no fault of the buildings, the check started in the wrong place.** Found by a Sonnet helper, the main points looked up again by me. Three divers' huts stand in the Isles (8690 E -2480 N, 8705 E -2580 N, 8648 E -2516 N), nine rooms; 13 plain tents on the Battlefield. Each open twin in kit.json has its doors and an inside, and players got in on 24 Dec (b3b). F-LOOK A3 gave no `-from`, so only Azure's doors were loaded, and "0 wrong" with no door matched proves nothing. Played on F2 with the right start: `f2-far.sh`. The drying house (8705 E -2580 N) has no walk to it by plan: one flies there.
- For prep-code, small: the rooms check should FAIL when `-only` matches no door.

## Pictures of the quiet half (27 Dec)
Seen by a Sonnet helper on small sheets: 1365, of the places every fourth (`look/QUIET.md`). Seen by me: only the nine pictures it flagged (`look/flags-quiet.jpg`). Nothing new to stop F1.
- No fault: the lines on the stilt house's wall are sun through its boards; the bright bars on the marsh bank are sun between leaves; the body under water by Lampwick is where that view was put; the titles naming another place are the check's quick jumps from place to place.
- **Small and old, for a later land build:** the two giant trees (the eldest's stump in the Southern Wilds, the Watcher's Platform) are smooth plain brown with no bark one can see, and one stands right before them. The Hanging Garden is met from the side of a bare smooth rock wall.
- **Not known:** a dark round patch with mist in it on the rock beside the waterfall (`lastlands-water-fall`), with F1's water and without it, so not from F1.

## The thirteen lairs and the mine (27 Dec, 06:04 to 07:16), by the logs
- lairs-rest: 182 pass, 7 FAIL (E1: 11 over the same lands, other terrors each time). Dens all pass.
  - Venom Jungle and Fallen Battlefield: the terror gives up at the 5 m wall and is then home and roams, so the block after it fails too. The kind known from E1 (perch4: ground that lets it by on neither side). Played twice more on F2 (`f2-perch.sh`).
  - Leviathan Coast's block test: **the check broke, not the game.** `HuntsTour.Perched` met a terror whose ground had gone to sleep in the middle (NullReferenceException, `h.Herd` is null; the log shows the lair waking a second time), its run ended and the game stood open for half an hour. Mend, checks only: after every wait in Perched, end with a LOOK when `h.Herd == null`. On the list for the pack after F2.
  - Cloudpiercer's block test not played: no terror while somebody looks, as on E1.
- acts-again: 29 pass, 1 FAIL (the stove, as on E1). The ore that failed once passes: chance.

## The slain tales and the pond (27 Dec, 07:16 to 07:33): F1 is judged
- Slain tales, all 16 lands: 110 pass, 0 exceptions, as many as on E1; every line that waited for a slain terror passes. 2 FAIL, E1's own two (generalStands/night, stairBreaker/landing: told while the terror lives, and both pass in the stories round). Kunlun's yard with its terror slain: 2 pass, 0 wrong.
- The pond (`look/pond.jpg`, seen by me): the white loop is there with the old water too, line for line. **Old, not from F1.** A shelf in the pond's bed gives the foam of a shore in deep water. For prep-code, small: foam only where the ground comes out of the water.
- **F1's verdict: nothing new is wrong with it.** Open and known: the camera too near in small rooms (F2 has the turn), the pool's 7 degrees, the stove. Costs in quiet were measured at the start and showed nothing.
