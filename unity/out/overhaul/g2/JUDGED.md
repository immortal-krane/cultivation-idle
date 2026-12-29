# G2, first round judged (28 December, 15:13 to 15:46): sound

`F:/AscendantDao-packs/World-g2`, 25 runs, 0 exceptions. **Nothing has to come out. Nothing has to be mended before it goes to the owner.** Beside the expansion's Unity, so no time counts.

| Patch | Verdict, by whom |
| --- | --- |
| mine by the map | Works: from the mine to Willowmere, in the light, on the ground. The check still says FAIL by itself: it most likely takes its "how far one sees" while down there (8000 m is the usual), and once its key M was lost |
| second-act | Works for the two secrets that a new cultivator has in the Foothills; seen. The other nine not tried |
| page-open | The line stands, but close on "Text size"; seen |
| settings page | Stays whole at any text size: `Hud.Fit` (Hud.cs:221) draws a page that is too tall smaller. **I first wrote here that it leaves the screen; that was wrong**, I had reckoned it without reading that code. What is true, by the code: with so many lines, large letters gain next to nothing on this page. Mend ready for the next pack: `prep/faults/i-settings.patch`. Large text itself not seen in the game |
| known-keys, bare-screen | Work, seen; nothing left on the cleared picture |
| harbour-bell, bell-lines | Work; the first line seen, second and third not. The sound is for the owner's ear |
| seat-ground | Fits at both seats asked, and at three more seen by chance |
| look-into-jars | 3 of 3. One place reads "barrel" with jars before one's eyes: the barrel stands out of the picture |
| g1-bow | Works: two men in straw hats crouch and rise at the very end of the quay (`look/bow.jpg`), behind the great pearl. The check looks from before the pearl and measures too late: its own FAIL |
| g1-divers | Two dive, down to 4.3 m, none at night. The FAIL of 21 degrees in one frame is the check's, says its author: it waited half a second for a picture and took that for one frame. Mended in `i-checks.patch`, not run yet |
| g1-loosestone | 4 of 4 lands, can be pushed, comes home |
| g1-walkers | No jump, nobody stands still, three lands |
| g1-starfloor | The ring is seen at last, and good |
| reef-water, shore-edge | The harbour has its turquoise back; reefs keep their colours. The thin line is there and does not read as the old ring; the Fens' edge stays a little jagged |
| ruts-grass, drifts-seen | No grass on the beach; ridges in the snow are seen in the open, faint by the stele |
| lawns | 3 of 3, also at Azure |
| low bush | 94%, known |
| foam-isles | 0.4%, from 44 m up: too far off to count |

Old ways (`-onepress`, `-nojars`): FAIL, as they must.

# This PC's half of the usual round (15:47 to 18:28)

The expansion's Unity worked beside it for at least part of the time. 0 exceptions in every log.

| Run | Result |
| --- | --- |
| last lands in one piece, 96 minutes | 251 PASS, 17 FAIL, none of them the game's by what is known (below) |
| hunts | 29 PASS; Spirit Rabbit keeps its distance: FAIL since pack D1 |
| den | 11 PASS |
| lairs, 16 lands | 15 lands without a FAIL; Foothills: 1 ring of 26 took 0.88 s where 0.55 is meant; played twice more, 37 rings, all right (`ring.log`). Most likely a hitch beside other work; cause not proven |

Not tried by the lairs' check: Cloudpiercer's terror was not at its lair in the second half (so no perch), Frostpeak's ground is too steep for the block.

The 17 fails of the long run:

- **bell (2), jars, most likely motes:** the sword was still drawn. The part `atnothing` draws it and never puts it away, and with a drawn sword nobody is offered a bell or a jar: that is meant. Found by prep-code; shown by `lost.sh`: of the groups played before the bell only the one with `atnothing` failed. Mend: `j-order.patch`.
- **secondact (4):** the check `below` had travelled to Willowmere by map; the picture says "You have not made the journey". Alone it passes.
- **below:** the check's (8000 m is the usual distance), mended in `i-checks.patch`.
- **older than G2:** pool, wood (2), bush, bystanders' show, clever, dusk's traveller.
- **fallenstar:** none fell in two minutes. It is drawn by chance and passed on G1; not looked into further.

Pictures: about 390 seen small by a sub-agent; seen by me: its surest findings. One small fault, older than G2: over a beast its name and the line below lie on each other when that line has two rows (`huntscheck-den/hunts-noon.png`). Mend: `j-foe-plate.patch`, being read.

**The five single costs (28 Dec, 22:45 to 22:50, quiet PC: no Unity, no other game, the writing sessions still; `cost.log`, 0 exceptions):**

| Thing | Cost | Whole frame there |
| --- | --- | --- |
| coral (coral-above) | 0.04 ms | 2.7 ms |
| ruts (Willowmere, four views) | -0.01 to 0.03 ms: nothing to measure | 3.7 to 3.8 ms |
| lawns (lawns-air) | 0.01 ms: nothing to measure | 4.3 ms |
| drifts (drifts-stele, two views) | 0.19 and 0.21 ms | 3.2 and 3.3 ms |
| jars (market-west, three times each way) | 6.1, 6.2, 6.0 with; 6.1, 5.7, 6.1 without: about 0.1 ms, less than the runs differ among themselves | 6.1 ms |

None is a reason to take anything out. The drifts are the dearest.

The second PC's half is in, see the end.

# The second PC's half (28 December, 22:00, to 29 December, 04:17; its lines read and judged by me, its pictures by its own helper)

**G2 is sound on both PCs. Nothing has to come out.** Rows in `Reference/Second-PC-checks.md` of the notes; the logs lie on that PC.

| Run | Pass / fail | Verdict |
| --- | --- | --- |
| Willowmere's shelters, again, twice | 7 / 0, 7 / 0 | the two misses (1.8 and 2.0 m) did not come back: chance |
| herd-dust, birds, sizes, long | 10, 9, 96, 4 / 0 | clean. `long`: two hours, nothing thrown, a picture takes 1.00 times as long in the middle one at the end; least memory free 20.2 GB. `sizes` missed the mount at two window sizes the first time, alone it is clean |
| next-willow | 12 / 2 | both known (`gone_willowmere`) |
| roads: soulwillow, soulazure, soularch, frostazure, frosttown, frostred | 24 / 0 | played by hand. My play.sh had left out the road's name; e3's has no such line |
| herd-wilds, twice | 17 / 1 | **the check's fault, not the game's**, below |

**"A hunter crept up 0 times" in the Southern Wilds**, word for word on F1, F2 and G2. By the code: a hunter goes for nothing heavier than itself (`Herd.Hunted`, Herd.Life.cs). In the run whose list I have (F2) the grounds hold a shadow tiger with ancient tuskers, and a walking elder with a white stag. The check picks a ground by the kinds' ways alone and does not ask whether the one may hunt the other (HerdLifeTour.cs, `hunted`), so it waits for what cannot come. Elsewhere the same check passes (Foothills, F1: crept 6 times, rushed 2). Not proven by the two weights themselves. Mend, check code only: ask `Hunted` when choosing, and say LOOK if no pair fits.

**In `unity/Builds/World` since 29 December, 12:20:** G2, all 214 files equal to `F:/AscendantDao-packs/World-g2` (`World-g2.sha256`). F2 lies whole in `F:/AscendantDao-packs/World-f2`.
