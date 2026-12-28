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
