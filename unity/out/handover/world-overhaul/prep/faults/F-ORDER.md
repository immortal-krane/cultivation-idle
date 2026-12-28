# F, part 2: the next pack of small things, on paper (prep-code, 2026-12-26)

21 patches in `prep/faults/`, put on in this order. Part A of `FRESH-EYES.md` comes first, then the faults known since E1, then rows of `pack`.
**Proven:** they go on in this order, game, editor and pack compile with all in, each comes out alone (but the first, see below) and all out gives today's files (`together.cjs`).
**Not proven:** nothing was run in the game, no shader was compiled (that tool cannot), no picture was seen. "Read" means from the code.
**One FAIL is meant:** `checks-f` holds the list the other checks put themselves in, so it cannot come out while they stay. Take it out last.
**The pack is a full data build** (about 26 minutes): shaders are changed. No kit and no land is built again. No new words for the player, so no `.words.md`.
Checks below are `lastlands -only <name>` unless another mode is named. Every check needs a save that has a mount and may hunt; made-up ones only.

| # | Patch | What the player sees, and the cause | Check | Look at |
|---|---|---|---|---|
| 0 | `checks-f` | Nothing: only the list of new checks | | |
| 1 | `heels-quiet` | "Not with a beast at your heels" stood on the screen through a whole fight. The sounds and the key hint asked every frame, and asking also said it (read, sure) | `heels` | any fight |
| 2 | `wet-coat` | Rain wets everything in the open, dry under a roof. The coordinator's note is half right: stone and tile materials did darken (Weather.cs, Wetten), wood, cloth and the shared kit sheet did not. One coat over the picture, within 29 m; `-nowetcoat` | `coat`: with and without, in the open and under a roof; cost | coat, coat-without |
| 3 | `rain-thin` | Finer, shorter streaks of uneven width, more of them, fainter near the lens. Dust and sand too. The haze behind is not in it. `-oldrain` | `rain`; cost | rain-rain, rain-violent-rain, rain-violent-dust |
| 4 | `map-edge` | The map ends in a ragged ink edge, and comes to the middle when all of it is seen. Names and help lines had their paper already. `-oldmap` | `map`: "(new) seen whole, the map lies in the middle" | map-whole |
| 5 | `one-red` | One red button, where the hand is: the mouse takes it along (read, sure). `-twored` | `red` | shop, missions, home with the mouse |
| 6 | `blow-ink` | The ring before a blow is brushed ink, as wide and as long as before. A blow's number stands large at the beast; one's own loss is larger. `-oldring` | `struck` | struck; the ring in the `hunts` pictures, on grass, snow and at night |
| 7 | `mount-keeps-out` | The tiger in the teahouse. The game, not the check: with no room by the door, a last resort set it down right beside them, indoors (read, likely; `Rig.cs`). It also was never asked whether "beside them" at a door is through it. If there is no room it now stays where it was and can be called | `out`: at every small house near the gate, and set down inside four | the teahouse |
| 8 | `few-motes` | A third as many motes, half as bright, unless one sits. `-oldmotes` | `motes` | motes |
| 9 | `smoke-own` | Each chimney's smoke leans a little its own way. `-oldsmoke` | `smoke` (for the eye) | smoke |
| 10 | `bark-whole` | "The camera in a trunk": it is not. The window through leaves cut the bark open too (read). Bark stays whole; `-cutbark` is the old way | `bark` | bark-whole, bark-cut |
| 11 | `cushion-wait` | The man on his cushion got up while the player stood in his way and waited there. He now stays seated till it is free (read, likely) | `rooms`: "nobody stands on their own seat and waits" | lake pagoda, 20:00 |
| 12 | `camera-high` | Too near in `shopPoorB` and the lofts: with a wall at the back the view goes up and looks down on them; `-nohigh`. May not cure every room | `rooms`: the old "hidden" lines | shopPoorB, wtLoftHouse, wtDustTallHouse, crossTower 2, countryStore |
| 13 | `thunder` | In a storm one soft light, at least 25 s apart, and a roll after it. No light with the calm camera, indoors or below; `-nothunder` | `thunder` | thunder-before, thunder-light; **the owner's ear** |
| 14 | `water-answers` | Smooth glitter far off, foam and rings where a fall lands, a sea that is high in storm and flat at dawn. Boats and wading as before; `-water 0`, `-water 1,0,0` | `water`; cost | water-fall, -dawn, -storm, -glitter, each -without |
| 15 | `air-bits` | Leaves fall under trees, crowns drip after rain, sparks over a worked forge; `-noairbits` | `air`; cost | air-leaves, air-drips, air-sparks |
| 16 | `lair-after` | No small birds or butterflies by a living terror's lair; a small cairn there once it is slain; `-nolairs` | `lair` | lair-stones |
| 17 | `map-wash` | Lands never walked are paler on the map | `map`: "(new) lands never walked are paler" | map-whole |
| 18 | `soul-scraps` | Pale scraps rise by three old stones of the soul valley at night; `-noscraps` | `scraps` | scraps-inwardCircle and two more |
| 19 | `low-mist` | More mist at dawn, dusk and night in the soul valley, the fens and the jungle; `-nolandmist` | `mist` | mist-soulValley and two more, each -without |
| 20 | `reef-fish` | Shoals off the Isles and the Coast, now and then one leaps; `-nofish` | `fish`; cost | fish-thousandIsles, fish-leviathanCoast |

**Read first in the game's log:** any shader error for `WetCoat`, `BlowRing`, `Smoke`, `Fall`, `Water`, `Map`, `Snowy`; nothing else. If one fails, take that patch out; each stands alone.
**If time runs over:** `wet-coat`, `rain-thin`, `water-answers`, `air-bits` and `reef-fish` measure themselves with and without. The limit is 0.1 ms each at the forest edge.
`unity/out/handover/map/preview/Preview.cs` holds the map's lines a second time and does not have the ragged edge.

## Switches
| Patch | Without it, or as before |
|---|---|
| wet-coat | `-nowetcoat` |
| rain-thin, map-edge, one-red, blow-ink, few-motes, smoke-own | `-oldrain`, `-oldmap`, `-twored`, `-oldring` (the ring only), `-oldmotes`, `-oldsmoke` |
| bark-whole, camera-high | `-cutbark`, `-nohigh` |
| thunder, water-answers, air-bits, lair-after | `-nothunder`, `-water 0`, `-noairbits`, `-nolairs` |
| soul-scraps, low-mist, reef-fish | `-noscraps`, `-nolandmist`, `-nofish` |
| checks-f, heels-quiet, mount-keeps-out, cushion-wait, map-wash | none: take the patch off with `git apply -R` |

**If `WetCoat.shader` does not compile, or the coat costs more than 0.1 ms:** take `wet-coat` off (`git apply -R`) and pack without it; nothing else needs it, and rain looks as today. It covers the whole picture while anything is wet, so it is the likeliest to be too dear. Measure it once by the still pool too, whose second camera draws it again.

**Reviewed** by cleanup-1-4 on 26 December; ten faults found, all mended here. Marks on the built map lie as near as 338 m to its side, so the torn edge ends at 310 m.

## Left out, and why
- **Bare upper floors round the stairs in shops:** needs kit pieces. For `structures`.
- **Written, then dropped to keep the set small:** thicker tea steam (L1544), snow ripples (L1949.1), coloured smoke at the alchemist (L3182), the mount looking at beasts (L3597). Prep-code can write them again quickly.
- **Fresh eyes 4, the rest:** small print inside the button and the furnace's half-empty row change many pages; better with pictures at hand.
- **Fresh eyes 5:** the beast's name twice (prompt and plate).
- **Fresh eyes 10, Hua Lian:** needs a level, dry spot by a rock, measured in the built land. Not guessed. It is the game: the spot in `Folk.cs` is a flat wood.
- **Haze behind the rain;** petals by plum and peach (the wilds do not say which tree it is).
- **Sword trail by element:** the engine does not say the element. **Wheel ruts:** the paint does not know a road's direction.
- **Mud and moss, the star-fall stone, paw prints, the Breathing Isle from afar, plumes off ridges, the sweeper and tea seller, more travellers once a terror is slain, town gates at night:** larger than a small patch or a land's builder.
- Anything with new words, motion clips or an open question for the owner.

## After F1: two patches for the next pack (26 December)
F1 has all 21. These two go on the code that has them in, in this order, and each comes off alone.

| Patch | What it mends | Check |
|---|---|---|
| `bark-mend` | One sign in `Snowy.shader` was the wrong way round. Twisted trees' bark was still cut to rags (seen in F1's picture `bark-whole`), and trees of one piece (banyan, bamboo, the palms, tall and huangshan pine, jungle giant) no longer opened their crown before the player (read, not seen). Bark apart from its leaves now stays whole, a tree of one piece opens as it did before F1. `-cutbark` is still the old way | `bark`; and by eye, stand behind a banyan or huangshan pine: the crown opens |
| `checks-g` | Checks only. `lair`: the eye looks at the place, then away, and the stones must come only then. `mist`: a second picture, `mist-open-…`, from over the lowest site away from the town; it prints which site and how high (`mist-<land>` is now taken there too, so it is not to be compared with F1's). `rooms`: a room that is too near now also prints how far the view had gone up and down | `lair`, `mist`, `rooms` |

`Snowy.shader` changes, so it is a full data build again.

**Left:**
- **Bark of the green pines and round-leaf trees** is still cut. Bark and leaves have the same numbers there. It needs one word in the plants' builder, `FoothillsPlants.cs`, `Snowy()`: stir 0.05 only where the material's name does not start with "Bark" (it also stops the trunk swaying), and the five `Bark_NormalTree` materials made anew. That is the land builders' (steam-lore). `bark-mend` then does the rest.
- **`camera-high`** changed nothing in shopPoorB (-100 E, -130 N) and countryStore (-47 E, -647 N): 0.2 s too near, as before. No second try until `rooms` has printed what the view did there; if it never went up, the patch is not worth keeping.
- **`low-mist`**: judge it by `mist-open-…`. If nobody sees a difference there either, take it off.
- lands-13-16's own mend of the water check (looking out to sea) is read and right.

## After F1's second round: two more (26 December)
`checks-g` is on already (2202fdef). `bark-mend`, `camera-turn` and `mist-out` wait for the next pack, in that order; each comes off alone.

| Patch | What it does | Check |
|---|---|---|
| `camera-turn` | F1's room check: in shopPoorB the view was already going up (12 to 32 degrees) while it was too near, in countryStore already coming down (13). So it knew what to do, but too late: it looked ahead to where they walk, not to where they turn. It now also looks along the way they will be turned 0.3 s on. Only as they walk: standing and looking about, the view acts as in F1. `-noturn` leaves it out. Likely, not proven | `rooms -only shopPoorB,countryStore`: F1 failed 33 of 46. The same run with `-nohigh` once, to know what going up is worth. New line: "looking about on the spot" (it is missing if no room had space for it). **Cost, once:** the worst single picture in a small room while turning towards a wall, not the average (up to about 50 looks in one picture); if too dear, `Over` steps by 10 degrees instead of 7 |
| `mist-out` | Takes `low-mist` and its check off again: with and without look the same, over open land too. It could be made thicker, but that is a matter of taste for the owner, not a small mend | none; the mist is as in E1 |

**When `camera-turn` and `camera-high` go:** if about 33 of 46 still fail with both on, both come off, and the two houses need more room from their builder.

**Behind a trunk** (lands-13-16, F1, six kinds of tree, 18 looks): the player was in view every time. A low crown between the camera and the player is still untried; `plumBlossom` with the camera high is the likeliest place.

## Bushes and buttons: two more (27 December)
On top of `bark-mend`, `camera-turn` and `mist-out`, in this order; each comes off alone. Compiled together and one by one (all pass); the window's own file also compiled as a shader by itself. `Snowy.shader` as a whole and everything in the game: not tried.

| Patch | What it does | Check |
|---|---|---|
| `whole-bush` | The window through leaves no longer cuts a bush open. One that would hide the player or their foe from the knees up draws in to its foot over a quarter of a metre and is gone, outline and all; one that stands aside or low stays whole, more often than before. Its shadow stays, as a cut tree's does. Decided in the shader, for bushes only, from the bush's own place: nothing on the processor, no cost expected. The six bush materials say so with one number (`_ClearCoatMask` 2), and the plants' builder writes the same (one line in `FoothillsPlants.cs`). `-cutbush` is the old way | `lastlands -only bush -shots`: a bush before the player gone, beside and low whole, and the old way in the same run (it must be cut in at least one). It also reads every bush material, wild and in the town. Ferns, reeds and flowers are still cut |
| `button-room` | A button is as tall as its words need, 8 over and 8 under them; those in a row are as tall as the tallest. Small print 20 instead of 17, and it changes colour with the name when the button is red. A page wider than the screen is drawn smaller too (with the largest letters the 1300 wide pages ran out at both sides) | `lastlands -only buttons -shots`: every button of a made page, the furnace, the forge and the Daos, usual and largest letters; it prints the page's height and the smallest letters at 1280x720. The made page should fail on F1's code. Worked out, not seen: the longest furnace page about 860 of 1048, so no shrinking at the usual size; about three quarters with the largest letters. It needs a cultivator who has a furnace or a forge, or it fails. By eye: the map with a gamepad, whose filter buttons are 8 wider so their words stay on one line |

`bush Leaves_TwistedTree.mat` has an older change in the checkout that nobody has committed; the patch goes on over it. Commit that file whole.

**Reviewed** by cleanup-1-4 on 27 December; four faults found, all mended here.

## downpour.patch (lands-13-16, 27 Dec, goes last, after button-room; cleared by cleanup-1-4 once the start option is asked only once, which is done)
Violent rain and dust storms read as such in a still picture: longer, brighter streaks and twice as many (the same mesh once more, half a box aside). Light and ordinary stay as in F1. Weather.cs and the rain part of LastLandsTour only, no shader. `-softrain` leaves it out. Played in the trial copy of F1: 5 pass, 0 exceptions, cost not measurable (5.7 against 5.6 ms). Check: `lastlands -only rain -shots`.

## For the pack after F2: a check that tried nothing fails (27 December)
`tried-nothing.patch`, on today's files, alone. List: `unity/out/overhaul/f2/NEXT-PACK.md`. Compiled outside Unity, not run in the game.
- `rooms`: one FAIL for each name after `-only` that no door has which came in; first line "0 wrong, 2 doors tried" (was "0 wrong"). Also `-speed`, which threw on no door.
- `lastlands`: one FAIL for each part name there is none of (before, only when none at all matched).
- `sites`, `acts`, `stories`, `weather`, `stir`, `views`, `proof`: a FAIL when what was asked for is not there. `lairs-check.py` refuses an unknown `--only` and takes its old report away.
- `under`: a FAIL when no place under the ground was there; first line "0 wrong, 12 places tried".
- `story-check.py` with `-only` and no land starts only the lands that have such a story (it started all sixteen).
- Looked at and right already: `wonders`, `birds`, `sway`, `road`, `hunts -lair`, `keep`, `fights`, `herds`. `folk` takes no list.

**Reviewed** by cleanup-1-4 on 27 December; its points are mended here.

## For the pack after F2: the lairs, and small print under a button's name (27 December)
On today's files, after `tried-nothing`, in this order; each comes off alone. Compiled outside Unity, not run in the game.

| Patch | What it does | Check |
|---|---|---|
| `ground-stays` | Game. A hunting ground or lair was let go on one look (0.4 s) that found nothing near, even in plain sight. Now three looks in a row, and never while any of it is seen. A terror already met counts as there until the engine says otherwise. A player could meet it at Leviathan Coast only, towards the Tide Flats, with the terror not fighting (read): its lair is measured from a point 90 m out at sea. Not in a fight on foot, in any land. The log says why a ground is let go | `lairs-check.py --lairs leviathanCoast`; in the next border run, one look at the old land's herd, which now stays while it is watched |
| `lair-check-ends` | Check only. An error in `hunts` is a FAIL that says where, and the game closes; 20 minutes at the most. If the ground sleeps under the block test it says so and stops. At the wall the check looks for open ground itself, 12 ways round: giving up where a side is open is a FAIL; where none is, a LOOK, and the give-up rule is held to (3 s, whole again, hunts again with the wall gone) | `lairs-check.py --only perch`: `venomJungle,fallenBattlefield,leviathanCoast`. On an "open" FAIL, look at the wall picture for something between the beast and the wall's end first |
| `tail-room` | A button's small print ran about 6 into the tails of its name (measured on F2's picture). Space between them 1 to 11, over and under 8 to 11: with small print about 65 tall (was 54), one-line buttons as before. The check measures the drawn letters | `lastlands -only buttons -shots`; should fail on F2's code. By eye, the `-large` pictures: the longest page is drawn at about 83%. If too small, 9 and 9 |

**Not known:** why Leviathan Coast's ground slept in F1's test. The player was not hit, not driven off, 278 m from the Tide Flats. The new log lines ("nothing near to stay awake for", "is let go") should say it.
**Left for a decision (balance):** a hit starts a beast's three seconds of giving up afresh, so from a rock one can probably go on cutting it unharmed (read). Mend proposed: a hit no longer does so while it chases.

**Reviewed** by cleanup-1-4 on 27 December; its points are mended here.

## For the pack after F2: fish in their water, and three cases of travel (27 December, prep-6-8)
After `tail-room`, in this order; each comes off alone. All six compiled together outside Unity (game, editor, pack), and with each one taken out. Not run in the game.

| Patch | What it does | Check |
|---|---|---|
| `swimmers-in-water` | Game. The reef shark, the golden carp king and the leviathan hung in the air over sand and grass: a ground's middle lies 12 m or more from any water, and a swimmer was let stand on dry land. Now such a beast looks once for the nearest water that covers it (the king within 60 m of its place, the others within the ground) and lives there. Somebody on foot must be able to come to it (ground under 1 m of water at the most, 6 m from its side), and most of the 5 m round it must be water. It comes, roams and is set down only where there is water. While its land is not in yet it waits. Where there is no such water it stays where it was, and the log says so. `-dryfish` puts the old way back | `lastlands -only swimmers`: water under each as it comes and roams, then waded up to: noticed, and struck at. Once more with `-dryfish`: it must FAIL. Then `sites` pictures of coralShallows, willowWeirKing, drowningReachKing; read "[Hunts] water for a" in the log: how far, how deep, or "none that one can come to within". Then one fight with each king: it must still come out to the player and go home |
| `travel-cases` | Check only. `journey-check.py -cases`: from a seat by the array (seat let go, paid once), a herb gathered after the journey, home by road (paid once, nothing more sold on the way), then the game is closed, the save's clock put back six hours, and opened again: arrived, and nothing more paid. The price is read from the save's own ledger, not from the purse. `JourneyTour.Cases.cs` and `LastLandsTour.Swimmers.cs` have no .meta yet: commit those Unity makes | `python unity/out/handover/journey/journey-check.py -cases`, about four minutes (a guess). Settles L1257, L1258, L1261 |

**Look out for:** a king moved to water up to 60 m from its place is also what the ground's radius (20 m) is measured from, so it could give up sooner for a player who stands at the old place.
**Not reviewed yet.**

## For the pack after F2: out of reach, surf in a marsh, faint words (27 December, prep-code)
After `tail-room`, before or after the two above. The last two come off alone; `hits-no-renew` stands on `lair-check-ends`, so take it off before that one. Compiled outside Unity; that does not compile the shader. Not run in the game.

| Patch | What it does | Check | Old way |
|---|---|---|---|
| `hits-no-renew` | Game, **changes fights**: asked for by the coordinator on 27 December, who tells the owner. A hit no longer starts a beast's three seconds again while its last look found no way to them, so it goes home after about 3.5 s although it is being hit. Its wounds close at once, and again at each blow from where it still cannot come. With a way, a hit clears the count as before. While it is stunned the count stands still, so stuns (arts only) make it longer | `lairs-check.py --only perch`, the "(hits)" lines; the last of them is the old way, which must differ | `-hitsrenew` |
| `marsh-no-surf` | Look only. The foam loop in the pond at 7942 E, -6432 N was the sea's surf: Reedmere's marsh stands at the sea's height and was not marked still. No surf and no white tops inside that marsh; its banks' edge and the coast 50 m outside it as before | **First** the build log for "Shader error in 'AscendantDao/Water'". Then `lastlands -only pond -shots`: pond with and without; the two pond-coast pictures must have the same surf | `-marshsurf` |
| `words-dark-enough` | Look only. The grey words on every page are darker (48,40,33 for 85,73,60); buttons that are off and the map's signs keep the old ink. A soft dark ground under the line of keys. Worked out, not measured: villages 5.5 to 5.8, card 4.6, foot line 10.6 on F1's sand and 4.8 on snow | The map, fight and moves pictures again, laid out as in f1, and `f1/contrast.mjs` run on them: all three 4.5 or more. A foot line on snow (Frostpeak) measured the same way. By eye: on `map-open`, are places only heard of told from visited ones (if not, italics for the unvisited)? And an empty name box: does its hint look like typed words? | `-faint` |

**Reviewed** by cleanup-1-4 on 27 December; its points are mended here.

## For the pack after F2: the camera in small rooms (27 December, prep-code)
Reviewed by cleanup-1-4 on 27 December: `camera-plain` and `map-pad` clear. `camera-ahead` had one must (a doorstep counted as a steep climb): mended in another way than asked, and cleared by cleanup-1-4, 27 December. Compiled outside Unity with all thirteen, 0 errors. They go after `words-dark-enough`, in this order; `checks-mended` stays last. `camera-ahead` stands on `camera-plain` and on `tried-nothing`, so those two do not come out alone.

| Patch | What it does | Check | Old way |
|---|---|---|---|
| `camera-plain` | Takes `camera-turn` and `camera-high` out again, with the "looking about on the spot" line of `rooms` | `rooms -each`: back to about F1's 10 fails (F2 had 17) | none: it is the old way |
| `camera-ahead` | (1) By steps to a door the view also reckons with the climb: on the granary's steps (countryStore) the eaves are half a metre nearer a moment later; only where two looks running went up, so a doorstep does not count. (2) It looks ahead at a shop's door too; the awning hangs low there. (3) Nearer than 1.3 m it backs off at 4 m/s, 2 in the calm setting, not in the old slow ease. `rooms` also says how often the cultivator went from the picture, and has a LOOK line for the stairs and the way out, never a FAIL | `rooms -only shopPoorB,countryStore`, all 46 doors, in that order: with, `-lateview`, `-lateview`, with. `rooms -each` once each way. New: `rooms -past -only shopPoorB` once each way: along a row of shops under the awnings, how often the view comes down. A FAIL there for a row under three is the town, not the camera: then `-only shop`, every kind of shop | `-lateview` |
| `map-pad` | Check only (asked by lands-13-16). A pretended gamepad opens the map with its View button; the five filter buttons must have its names, on one line each, on the screen and clear of each other, at the usual and the largest letters. The text size kept on this PC is not touched | `-savecheck map -pad -shots`, **hands off the mouse** (one that moves turns the names back to keys, and the D-pad line then fails on a right game): 5 PASS; pictures `map-pad-usual`, `map-pad-largest` | leave out `-pad` |

**Set before the runs** (as cleanup-1-4 asked): single runs differ by about 6. `camera-ahead` stays only if both its runs at the 46 doors fail at fewer than both `-lateview` runs, and by more than 6 on average, and `rooms -each` with it is no more than 6 worse than with `-lateview` in the same pack. Look at any kind of room that fails only with it. Compare door by door too: how many pass only with it, how many only without. Judge shopPoorB and countryStore apart: they gain from different parts, and a gain in one alone is an answer too. It also comes off if on the way in the cultivator goes from the picture more often in both its runs than in both `-lateview` runs; the way out is only for looking at. If it comes off, and the two houses need more room from their builder.

**Where this comes from:** a replay outside the game of the walk in and the camera's sums, on the real models (one kind of room each, no neighbours, no people). It gave countryStore 0.25 s too near and 0.54 m (F2: 0.2 s, 0.6 m), the same with and without the turn, as in F2. With `camera-ahead`: 0.07 s; shopPoorB 0.20 s before, 0.03 s after. The rise began where 1.25 m was room enough and swung through narrower views: about 1.0 m in the ordinary houses.
**The replay over all buildings** (728 cases: every kind with one door, room 0, the ordinary ones at four heights). Way in, too near for over 0.15 s: old camera 34, turn and rise 33, `camera-ahead` 0. Under 1 m: 93, 167, 31. Gone from the picture: 68 times before, 4 after; the view came down 406 times both ways. No case is worse by more than 0.03 s on the way in, on stairs or on the way out, but on the way out the view comes down more often (319 before, 383 after) and they go from the picture 617 and 629 times.
**The climb:** the first draft bowed more than 16 degrees at 68 of 194 doors (before: 1). Averaged over the last five looks, as asked: 72. Two looks running: 1, and countryStore still 0.07 s.
**Not known:** the replay does not show F2's 0.4 s fails in ordinary houses (it gives about 1.0 m there, not under 0.9), so it is a guide and no proof. On stairs and the way out it shows the cultivator hidden often with every version (way out 339 of 728 before, 321 after; down a stair 129 of 138 both times); nobody has measured that in the game, hence the LOOK line. Great buildings, neighbours and people are not in it. Nothing was run in the game.

## For the pack after F2: wind, prints and craft halls (27 December, prep-code)
Cleared by cleanup-1-4 on 27 December after a second look. Compiled outside Unity with the 13 others, 0 errors; never run in the game. They go after `map-pad`, in this order; `checks-mended` stays last. No land has to be rebuilt.

| Patch | What it does | Check | Old way |
|---|---|---|---|
| `trees-bend` | Whole trees lean and swing with the gust: trunk, crown, shadow, depth and the flat far picture (to 300 m) alike. Snow lies where it would in no wind, so it does not run over a moving tree. Until now only leaf edges stirred by up to 5 cm, and eleven kinds made in one piece (big pines, palms, bamboo, banyan, plum) did not stir at all. How far is kept in 33 plant materials; `FoothillsPlants.cs` (a builder file) writes the same figures at a land's next build. Also a picture-list option `wind=0` to `1` | `views -views prep/views/g-look.txt -only film-`: calm against gale. **Frame times with and without `-stilltrees` in a wood** | `-stilltrees` (shadows and depth stand quite still with it, as before, so the difference is the whole cost) |
| `sand-prints` | Prints on Mirage's open dunes. They are painted with the grass layer in the colour of sand, and a print was only taken on the earth layer. Now also there, where the land's colour is sand's; none in the oasis but on its bare earth, as today | `views … -only sand-` | none |
| `desks-every` | Check only. `acts -every` tries every hall of each craft in the sect, not one of each. `acts-check.py -to <folder>` writes into a folder of its own and refuses one that has pictures, so an older pack's cannot be taken for new. Nothing is deleted | `acts-check.py -shots -every -only talismans -to <new folder>` (then study, armoury, refectory, each with its own) | leave `-every` out |

**If a land build has changed the plant materials** and the .mat parts of `trees-bend` no longer fit: `git apply --exclude='*.mat'` the patch, then `node prep/faults/trees-bend-mats.cjs`. Same figures.

**The picture list** `prep/views/g-look.txt`: 73 views, 400 pictures, for the ones that stood wrong in `f-look-2.txt`. Places are read from the built tiles. The `wind=` views need `trees-bend`.

**Found, nothing to mend in the game:**
- *The six craft places (TEST-RESULTS.md):* F2 did not miss them. The run picks one hall of each craft; those pictures were left in `out/actscheck` by packs of 17 to 25 December and copied along.
- *The Banner:* the films show another one, The Last Banner (near 1120 E, -3880 N), whose cloth is not meant to move. The Banner That Will Not Fall stands at 3916 E, -3770 N.
- *Cloudrest's training ground:* the plan leaves the arena open, with halls round it; no code puts anybody there at any hour. Drilling and sparring people belong to the sect (7 or 8 to 18 h). People there would be a new wish, for a land build.
- *Racks and traps:* Millrace has fish and net racks, no rice rack. Eelgrass has no eel trap; fish pens stand 300 m and more north of it.

**Proved:** all passes of the three changed shaders compile with Windows' own compiler (Direct3D 11, three sets of keywords). A tree's vertex work goes from 268 to 404 steps, a far picture's from 147 to 277; the pixel work is the same.
**Only a guess:** what that costs in frame time; how strong the sway and the prints look; whether a bird or a lantern on a tree comes visibly loose in a gale.

## For the pack after F2: the check mends (27 December, prep-6-8)
`checks-mended.patch`: checks only, nothing the player sees. It goes on last, after all the others above, and comes off alone. Compiled outside Unity with the nine others (game, editor, pack), and with it taken out. Never run in the game, so a new line may itself be wrong the first time: look at the picture and the place before believing a FAIL.

New parts of `lastlands` are in LastLandsTour.Dusk.cs, .Below.cs and .Dial.cs; StrokeShot.cs takes a picture of working hands from beside.

| Command | What it tries | Ledger rows |
|---|---|---|
| `lastlands -only dusk -shots`, then a second start on the same save with `-only dusk-again` | Cloudrest from five to eight: nobody vanishes in plain view but at their own door. The clock from 12 to 23: all home within four minutes, none in a wall. 600 m away and back at half past six. One person followed home over a bridge (Azure, Isles) and up to a high door (Blackwind, Venom, Cloudpiercer). One traveller followed for half their round, a quarter of an hour at most. Then saved at half past six and opened again | L1151.2, L1158, L1159, L1162, L1163, L1164, L1165 |
| `lastlands -only below -shots`, then a second start with `-only below-again` | At a mine's mouth riding: not taken in, and what the screen says then. The map opened below, and a journey from there into the light. Saved below; opened again at the mouth, and down once more | L3023.1, L3023.2, L3023.3, L3023.7 |
| `lastlands -only dial -shots` | A marked place: the dial's pin against the true way, six ways round. A hidden place on the map before and after it is found | L2883, L3626 |
| `lastlands`, its lair part | Birds stand by the lair again once the terror is dead (90 s) | L3166 |
| `acts -shots` | The way out from the teahouse stove is the household's own path. The check pulls the rod itself, with a picture of the bite. How long something hides the hands, whether the feet are on the floor, how far one leans on a seat, and the stroke from beside | L2888, L3223, L3239, L3246, L3268, L3240 |
| `under -shots` | The stroke at the ore from beside | L3220 |
| `life -shots` | The keeper's hands at the goods, from beside | L1521 |
| `hunts -shots` | A picture a tenth of a second after a cut, a burst and an art told. Between two beasts the blow goes to the one ahead | L3450, L3449, L3455 |
| `lairs-check.py --lairs <land> --kings -shots` | Every king of that land's hunting grounds, fought once. A KING line each: seconds, presses, how often it struck, how it ended | L3442, L0047 |
| `stir` | Come on foot, told nothing: the water stirs before its terror is seen. Needs a save that has made the journey to that land | L1739 |
| `long` | At each stop a house, a talk and twenty seconds of a hunt. `-noliving` leaves them out, for numbers to set beside the old ones | L4461 |
| `road` | The camera is never under the ground | L3556 |
| `rooms` | After the clock's jump it waits until everybody has settled, a minute at most, before it measures | L3035 |

**Not reviewed yet.**

## For the pack after F3: what answers, and the screen (27 December, prep-code; groups 2 and 8 of `ledger/NOBODY-HAS.md`)

Base: main at `e6d62138`. They go on in this order, after living-world's nine (`beings` to `arts-at-nothing`). Compiled outside Unity: all twenty together, and these eleven also with each one taken out alone. **None was run or seen in the game, no cost was measured.** No save, reward, damage, price or pace. New words: `answers-and-screen.words.md`; the six patches that have some wait for the owner.
Every check is `-savecheck lastlands -only <part> -shots`; without its patch the part is not known, which is a FAIL. Pictures are `lastlands-<name>`.

| Patch | What it does | Part, pictures | To look for | Rows |
|---|---|---|---|---|
| `tail-room-2` | Two more between a button's name and its small print. F3 had 0.8 everywhere where 2 is asked; now about 2.8 | `buttons` (was there) | five FAIL gone | |
| `map-plate` | The paper under the map's heading and help was there, but only its fading edge lay under the words. Now it is full as far as they reach | `mapplate`, `mapplate-land` | the help line over a land's names; the filters above it | L3636 |
| `page-open` | The settings page says that time goes on behind it | `pageopen` | | L3647 |
| `known-keys` | The line of keys goes once each of its five keys was used three times; a controller's buttons count apart. "E ride" stays by the beast, for nothing else says it. Kept on the PC, not in the save. The other checks still see the whole line | `keyline`, `keyline-new`, `-known` | | L3646 |
| `bare-screen` | H clears the screen, H or Escape brings it back; so does a page, talk, work, a beast that turns on them, a journey or trouble with the save. On a controller no button is free: the settings page has it, B brings it back | `bare` | nothing at all left on the picture. "Found" lines are not seen while it is clear | L3649 |
| `harbour-bell` | The bell in the red tower at Pearlhaven can be rung, one stroke in seven seconds | `harbourbell`, `harbourbell-asked` | ring of light on the terrace. The sound: the owner's ear | L3349, L3838 |
| `isle-breathes` | The Island That Breathes goes 1.6 m from low to high, not 0.8. From up to 1.4 km a wide ring of foam and a breath of mist over it | `isle`, `isle-afar`, `isle-on` | **judge first:** the mist (smoke, or a breath?), and whether one stands in water at its lowest; at the top of a breath one is stopped on dry ground, about 0.45 m above the water: if that feels like a wall in the air, let them wade out and come up the slope as it sinks | L2493, L2495 |
| `star-floor` | A thin ring of nine lights turns slowly in the floor of the Nine Star Pavilion. Off: `-nostars` | `starfloor` | flicker against the gilt; too bright | L1225 |
| `seat-ground` | A quiet seat says what ground it stands on; it promises nothing | `seatground` | two lines, not three | L3404, L3412 |
| `look-into-jars` | One in four street jars, barrels and baskets: a line, once, no goods. Off: `-nojars` | `jars`, `jars-1` to `-3` | too many prompts in a market | L3260 |
| `second-clue` | Three flat stones, large to small, 12 m before a secret not found yet, pointing at it. Off: `-noclues` | `clue`, `clue-<secret>` | stones in grass too deep to be seen | L2906 |

**All eleven are CLEAR on paper (cleanup-1-4, 27 December).** **Mended after cleanup-1-4's reading (27 December).** `bare-screen`: Escape brings the screen back and opens no page; the use key and word of the save bring it back too; story lines wait; a fight's plates go with the rest. `isle-breathes`: a place on the island is kept as at rest, and one wades out only as far as is safe at its lowest. `look-into-jars`: not through a wall, and a second press does not call the beast. Small notes on `second-clue` and `seat-ground` are in. Compiled again after living-world's ten (with `second-act`), and with each taken out alone.
**To know:** while the save says "Not saved yet: trying again", H does nothing and says nothing. Once the line of keys has gone, nothing says that E calls the beast from afar or that F flies; the settings page brings the line back.

**Back to the ledger:** L3258 (gates shut at night: leaves the crowd, carts and mounts must pass, a job of its own), L1306 (plain pavilions: `sit-anywhere` gives them a seat; more needs an idea from the owner), L4270 (needs a list from play first), the bells of Westwind and the tide (their stories say nobody rings them), L2898 and L2909 (Folk: living-world).

## For the pack after F3: four more things that answer, and a line for the builder (27 December, prep-code)

They go on after the eleven above, in this order (`bell-lines` needs `harbour-bell`; the others stand alone). Compiled outside Unity: all together after living-world's ten and the eleven, and each taken out alone. **None was run or seen in the game, no cost was measured.** Nothing is saved, given or priced. **All five are CLEAR on paper (cleanup-1-4, 27 December).** They ask the lists of trees and wild stones, which are not solid from afar.

| Patch | What it does | Part, pictures | To look for | Rows |
|---|---|---|---|---|
| `loose-stone` | A round stone behind three kinds of quiet seat (the stone needles, Kunlun's quarry, the high passes). Walk into it and it rolls, 4 m from its place at the most; no key, no word. Out of sight it lies at home again. It finds its own open ground, so no land is built again | `loosestone-<land>` (four), `loosestone-pushed` | **judge first:** does it look like a boulder; does the walker's step look right while pushing; does it roll or bump on its nine lumps | L3278 |
| `lone-flower` | One pale flower on burnt rock by the seat over the fire (Ember Wastes). It opens for whoever stands still within 3 m for a few breaths, shuts when they go, keeps a little light at night | `loneflower-shut`, `-open`, `-far`, `-night` | is it on bare rock, and alone (that land has many wild flowers); petals through one another; seen at all from the seat | L3380 |
| `fallen-star` | On about one clear night in three, a star falls 40 to 80 m before whoever is on foot in the wild; a glowing stone lies there till morning. Off: `-nostarfall` | `fallenstar-falls`, `-near`, `-far` | the streak against the sky and through trees; the light on the grass, grass through the stone (which is not solid); the thud: the owner's ear | L3184 |
| `bell-lines` | Three small lines, one for each of the first three strokes of the harbour bell. **Waits for the owner** | `harbourbell` (was there) | | L3351 |
| `exact-tells` | Builder only, for the next land build: the report says "STANDS IN: ..." when an exact place is put down in a footprint, a wall or a road's middle line. Moves nothing. For steam-lore take `exact-tells.steam-lore.patch` | a land's report | it knows only what stood there before the place; `unity/tools/exact-overlaps.mjs` sees the whole built land | |

## For the pack after F3: ground, rock and water paint (27 December, lands-6-8; group 1 of `ledger/NOBODY-HAS.md`)

Base: main at `43906993`. They go on in this order, after prep-code's eleven or before them: none of the other drafts touches these files. No land is built again, no save, reward, price or word. Drawings before (left) and after (right): `paint-drawings.jpg`, made outside Unity from the shader code itself on made-up ground. **None was run or seen in the game, and no cost was measured.**

Compiled outside Unity: the game's code (editor and pack) and `GroundTerrain`, `Water`, `Crag`, `FarLand` and `Grass` with URP's real files, 0 errors, all ten on. In the pack's build log look first for "Shader error".

`Paint.cs` has one switch for each: `-nopaint ruts,stone` (or `all`) is the old way; `-paint test:ruts` draws each view with and without it and says PASS or FAIL; `-paintcost ruts` times it by turns. Places: `prep/views/h-paint.txt`. If one is not liked, take its name out of `Names` in `Paint.cs`: then it is off, and nothing else has to come out.

| Patch | Name | What the player sees | Judge first | Ground shader, instructions (2455 before) | Rows |
|---|---|---|---|---|---|
| `paint-switches` | | nothing: the switches and the check | | 2455 | |
| `stone-shape` | stone | Stones on steep rock are under twice as tall as broad, not five times; the hammered look is weaker | cobbles, or a cliff? Caves and far cliffs change too | 2469 | L1329 |
| `road-ruts` | ruts | Two wheel ruts on cart roads (238 roads, 153 km), grass between them, a ragged edge; none where roads meet | on a bend: do they follow the road? Does the fade at 50 to 78 m show? | 3091 | L1302, L2128 (ruts) |
| `wet-banks` | banks | Rivers and lakes get the dark wet edge the sea has; rocks in the sea are wet as high as waves splash | a wet patch away from any water, at a fall above all (`banks-fall`); a crag inland whose foot stands under about 1 m is wet too | 3140 | L1385 |
| `mud-belt` | mud | Dark wet mud up to about 0.8 m above marsh water: both fens; weaker in Venom, the Wilds and Willowmere, there not at the sea | grass blades standing in it; in the two fens all low ground under about 0.8 m is muddy, near water or not: is some green left? No line may follow the water some 9 m out; mud on the outer side of a dyke is at the river's height | 3444 | L1336 (mud) |
| `shade-moss` | moss | Moss on rock that looks north and in its cracks, in green lands only | too green? | 3780 | L1336 (moss) |
| `thin-foam` | foam | No white ring round every rock and islet; surf comes in stretches and is thinner | does a beach still have surf? | water: 2400 to 2568 | L1392 |
| `coral-colours` | coral | The sea over the Isles' reefs is clear to some metres, so coral keeps its colours | the edge of the clear water, from the air | water: 2587 | L2466 |
| `lawn-patches` | lawns | Green grass has drier and deeper patches of 5 to 30 m; blades, ground and far land alike | spots as on a cow? | 3973 | L1298, L1322 |
| `snow-drifts` | drifts | Low wind ridges and fine ripples in snow, up to 85 m off | shimmer when one runs | 4724 | L1949.1 |

**Cost.** Most of what is added is skipped where it does not apply, but the ground shader grows to nearly twice its length, and lawns are worked out on every green point and every blade. So measure `lawns` first, at the forest edge, then `drifts` in snow. What is over 0.1 ms alone goes off by its name. In the game's own time: ruts work through at most 32 stretches of road a frame, and only after each 16 m; the water's heights 8 rows a frame, after each 32 m or when a tile of water comes or goes; no garbage by reading, not measured. `-paintcost` turns only the shader's part: for the rest compare a run with `-nopaint ruts,banks`.

**Leaning on each other.** All need `paint-switches`. `mud-belt` needs `wet-banks`; with `-nopaint banks` mud is only at water of the sea's height. Do not leave one out of the row: several write beside each other in `GroundTerrain.shader`, so without `road-ruts`, for one, three later ones no longer apply. Take its name out of `Names` instead.

**`RoadLines.bytes`** is made by `node unity/tools/road-lines.mjs` from what each land's build wrote. After a build that moves a road run it again (`--check` says whether the file is old), or the ruts lie beside the road.

**Only a guess:** where the four moss views have bare rock; one PASS of the four is enough.

**Back to the ledger:** L2374 (haze and shafts of light: tried in F1, not seen; no paint), L2752 (the cloud well's depth: a model of its own), and all that needs a land built (`ledger/MAIN-NEXT-LAND-BUILDS.md`, end).

**Reviewed by cleanup-1-4 on 27 December, all ten clear.** `wet-banks` had two faults, mended (true heights instead of heights told from the eye; what the map knows of rivers fades out at 55 to 90 m from the eye, mud with it); `mud-belt` is clear. A third, a dry ring 8 to 10 m from the fens' water, is mended too: the map tells known from unknown.

## After G1's first checks (28 December): six mends for the next pack

Each stands alone, in any order, on main as G1 was packed (scripts at `6cdefec3`). No new words, no new cost worth naming except the lawns in Azure and Willowmere, which now cost there what they cost in other lands. Compiled together outside Unity; the shader's functions compiled by themselves. Nothing was run in the game.

| Patch | What was wrong | What it does | What to see |
| --- | --- | --- | --- |
| `g1-divers` | The bed by the house lies 14 to 17 m down and only 9 m counted | Deeper water counts; they turn 4.2 m down in open water. The check stands on the deck at its real height, beside the divers' gap in the rail for the pictures, and says so if it cannot | `-only divers`: 2 in the water, 1 on the deck, none at night |
| `g1-bow` | The search for the deck began at the sea bed's height, under the deck | It begins from the deck's height | `-only bow`: two free places at the end of the quay |
| `g1-loosestone` | The stone lay south of every seat; the check went 0 m away | It lies behind the seat by the seat's own direction. The check goes 85 m off on ground it has found, or to the land's gate, and fails if it did not get 78 m away | "degrees off the way one looks": about 84 to 180. The stone has moved, so look again whether it lies in 4 of 4 lands |
| `g1-lawns` (after `lawn-patches`) | Azure and Willowmere have no grass colour of their own, so ground, blades and far land all left the lawns out | They get them by the Foothills' own green, all three alike. `-nopaint lawns` gives the old picture | `lawns-air`, `-feet`, `-far` and `lawns-willow` change; ground and blades alike |

The Soul Valley keeps 0.0%: its grass is purple (`5d5568`), and the lawns are for green grass only. Take `lawns-soul` off the list of places that must change.
Steam-lore has no `lawn-patches` yet: there `g1-lawns` goes on after it.

Two more, the same day (`g1-walkers`, `g1-starfloor`), compiled together with the four above, not run in the game:

- **`g1-walkers`, the hop at bends.** All eleven roads were walked by numbers, both ways, 0.7, 1.2 and 1.6 m beside the middle: today 3201 hops, the largest 3.1 m (Frostpeak); with the patch none, and no step over 0.028 m at 60 frames a second. The road's direction is now taken over 4 m to each side of a place, and nobody walks faster on the outside of a bend.
- **`g1-walkers`, the one who stood for good.** Two faults together: a walker close before the player chose the side by their lane, so they could go across before the player's feet; and the test for room counted the player as something solid, so once nearer than some 0.6 m there was no room on any side. By numbers on an open road: 447 of 6363 meetings never ended, with the patch none. It fits the picture from the Leviathan Coast; it was not seen happening. They now pass on the side they are on. Beside a wall and closer than a step they still stand and look.
- **Its check** stands on the road itself (it stood 34 m straight on, among the trees), and where nobody is left to watch it goes before the next one, three times at most. Who stands still fails as before. The walker with no way on by Willowmere's mill is not looked into: they stop and go once nobody looks, as meant.
- **`g1-starfloor`** is only the check: at ten in the morning up to the hall's door, in, then the ring; at the end to the land's gate, and it says whether it got away.

### The paint, after it was judged (28 December): four mends

Each stands alone and goes on after the paint patches of 27 December, in any order. Only shaders change. The changed functions were compiled by themselves, together with `g1-lawns` (a copy with a mistake in it did fail); the whole shaders need Unity. Foam and snow were drawn by numbers beside G1's; nothing was run in the game. Each keeps its switch: `-nopaint coral`, `foam`, `ruts`, `drifts` give the picture without the paint.

| Patch | What was wrong | What it does | What to see |
| --- | --- | --- | --- |
| `g1-reef-water` | The clear water lay over the whole sea of the Isles | It is kept to the eight reefs, with a ragged edge; every coral lies inside. The harbour lies some 470 m from the nearest and keeps its turquoise | `coralno-pearl` turquoise as with `-nopaint coral`; `coral-above` and `-dusk` as in G1. `coral-wide`: no pale clouds far from coral |
| `g1-shore-edge` | On many stretches there was no foam at all, so the bed's corners showed | A thin pale line all along the very edge; the rest as thin and broken as in G1 | `foam-pearl`, `foam-fens`, `foam-azure` |
| `g1-ruts-grass` | The grass between the tracks was not wet when all else was, and grew on sand | A fifth weaker, half as strong in full rain, none on the pale beaches of the Isles, the Mirage Sands and the Southern Wilds. Inland in the Mirage Sands and on Kunlun a little may still grow | `ruts-willow-rain`, `ruts-pearl`, `ruts-mirage` |
| `g1-drifts-seen` | The ridges were too low and too few to be seen | Higher, more of them, more shade behind them, seen to 100 m instead of 85 | `drifts-pine`, `drifts-open`. If one still cannot see them, take `drifts` out of `Names` |

Cost, not measured: `-paintcost coral` at `coral-above` and `-paintcost ruts` at `ruts-willow`; the others do the same work as before.
Not mended: over a reef the lighthouse's foot still shows as tall see-through blocks under water, and on Leviathan Coast's dark sand grass may still grow between tracks.
`views/h-paint.txt` has the better views. `drifts-stele` stands on a road, so little of it changes.

### The mine's check (`g1-mine-map`, 28 December)

Only a check. It waits 0.3 s before Enter on the map. What spoiled all the later parts in G1 was not only the mine: the map itself stayed open over them (`lastlands-bush-before.png` shows it, hence "0 dots"). Now every map is closed after that part, and between any two parts all pages are closed and whoever is down in a mine is set before its mouth. After the last part nothing is touched, so `-only below` still leaves its save below for `below-again`. If someone does not come up it says FAIL. Stands alone; compiled together with the six mends above, not run in the game.
What to see: `-only below,bush`: "from the mine to Willowmere by the map, in the light and on the ground", then the bush lines with more than 2000 dots.

## The next pack: G1 and nineteen patches (28 December)

The owner said yes to numbers 1 to 35 of `ledger/TO-READ.md` on 28 December, so the eight drafts with words may go in. Every word on the screen was compared with that list: all 35 are the same, letter for letter, each at its own secret, seat or thing, and no other new words are shown. (Number 3 names the key the player has set for Back: Escape, or a controller's button.)

**The order,** on main as G1 was packed. None needed mending to go on; `g1-divers` had its night check behind a `//` and so switched off, found by cleanup-1-4 and mended by lands-13-16 before the pack. Tried on a copy of main of 28 December and compiled outside Unity (game, editor, pack): all nineteen together, and each taken out alone with the others in, 0 errors; with all out again the files are those of today, byte for byte; a copy with a mistake in it did fail. **None was run or seen in the game.**

1. The checks' and people's mends: `g1-divers`, `g1-bow`, `g1-loosestone`, `g1-lawns`, `g1-walkers`, `g1-starfloor`
2. The paint: `g1-reef-water`, `g1-shore-edge`, `g1-ruts-grass`, `g1-drifts-seen`
3. The mine's check: `g1-mine-map`
4. The words: `second-act`, `page-open`, `known-keys`, `bare-screen`, `harbour-bell`, `seat-ground`, `look-into-jars`, `bell-lines` (only after `harbour-bell`; if that comes out, take this out first)

In the build log look first for "Shader error": the whole shaders of group 2 (and `g1-lawns`) were never compiled, only their changed functions.

**Checks to play,** each `-savecheck lastlands -only <part> -shots`:

| Part | What must be so | Look at |
| --- | --- | --- |
| `below,bush` | from the mine to Willowmere by the map; then more than 2000 dots at each bush | first of all: the long run leans on it |
| `below`, then a second start with `below-again` | they stand at the mouth, and can go down again | |
| `divers`, `bow`, `loosestone`, `walkers`, `starfloor` | see the tables above | the loose stone in 4 of 4 lands; the ring of stars, never seen yet |
| `pageopen` | the settings page has its line | does the line fit at the largest letters |
| `keyline` | the line of keys goes once each key is known, and the button has three choices | |
| `bare` | H clears, H and Escape bring back | nothing at all left on the picture |
| `harbourbell` | one stroke for a press; a line at each of the first three | the ring of light; the sound is for the owner's ear |
| `seatground` | the line fits the ground | two lines at a seat, not three |
| `jars` | one in four, a line, no goods | too many prompts in a market? |
| `secondact` | **with a throwaway save: it finds secrets for good.** Eleven ask, do, and are found | kneeling beside the thing, not in it; does the long kneel read as digging |

A part's name that is not known is a FAIL, so a patch that was forgotten shows itself. The old ways, which must FAIL: `secondact` with `-onepress`, `jars` with `-nojars`.
Besides: `FolkTour` and `StoryTour` once, for they press once more where a secret asks for it; and the paint by `views/h-paint.txt`: once with `-paint test:<name> -only <name>-` for coral, foam, ruts, drifts and lawns, then the whole list plain and with `-nopaint all`. `coralno-pearl` is not run with `-paint test`.
Times: `-paintcost coral` at `coral-above`, `-paintcost ruts` at `ruts-willow`, `-paintcost lawns` at `lawns-air`; a market street with and without `-nojars`.

## Drafted for the pack after the next: ten patches

They go on after the nineteen, in this order, and each comes out alone. No new words for the player, no change of saves, rewards, damage or pace.
**Proven:** all twenty-nine go on together and the game's scripts compile outside Unity, 0 errors, and so with each of the ten left out; a mistake put in on purpose was caught. The new shader functions compile by themselves (ground, sway, cave, well).
**Not proven:** none was ever run and no picture was seen. The shaders have only been read as whole files; Unity has to compile them. Every number of colour, width and size is a first guess for the eye.

| Patch | Rows | What the player sees | The old way | Check and picture |
| --- | --- | --- | --- | --- |
| `map-card-line` | F-map | The quiet lines on the map's card at 22 instead of 20, but only below text size 1.1. A card taller than the screen is drawn smaller, as pages are, today's card on a very wide screen too | `-faint` | `map-check.py -pad -shots`: the card is whole at the usual letters, the largest, and the largest on a very wide screen; `card-*`. The first quiet line measures 4.5 or more in `map-go` |
| `h-ground` | L2456, L1881 | The Isles' wet beach edge without squares. Ember's level ground split into plates, wide cracks and fine ones, not on roads | `-nopaint edge`, `-nopaint cracks` | `-paint test:edge` at `isle-sand-120`, `-paint test:cracks` at the Ember views; `-paintcost` both |
| `h-angry-wood` | L2855.1 | About Antler-Crown the day itself goes darker, not only the sky; the night, dark already, stays as it is | `-palewood` | `-only wood -shots`: `wood-into`, `wood-into-after`; at 23:00 `wood-into-night` and `wood-angry-night`: can the beast be made out? |
| `h-lanterns` | L1415 | In a storm lanterns and banners go further over; market pennants flutter; the snow lands' lanterns swing and keep their snow | `-oldsway` | `-savecheck sway -shots`, once more with `-only frostpeak`: `2-*-storm` |
| `h-clouds` | L2728, L1961, L2124 | About dawn and dusk many low heaps on the sea of cloud. Snow blown off far crests, sand off far dunes, in wind only | `-nolowbanks`, `-noplumes` | `-only clouds,plumes -shots`: `clouds-down-dawn`, `plumes-*`, each `-without`; both time themselves, and say how many puffs and crests there were against the most there is room for |
| `h-petals` | L4164 | Under a plum or a peach in blossom small pale petals fall instead of leaves | `-nopetals` | `-only air -shots`: `air-petals` |
| `h-sky-well` | L2752 | The well has a shaft: walls that darken and draw together, and the noon sky far down | `-flatwell` | `-only skywell -shots`: from the side and from above, by day and by night |
| `h-door-view` | L3064, L3549, L0905 | Where no stoop of the view gives room at a door, it looks past the jamb, 42 degrees at most, and comes back. Neither their way nor the aim of a blow or a dodge is bent | `-straight` | the doors check on wtLoftHouse, wtDustTallHouse and crossTower, both ways |
| `h-mine-cut` | L2976 | Mines break in beds, columns or slabs by their land; the Foothills and the others keep their blocks | `-onecut` | the caverns' check `-shots`; its line says which |
| `h-checks` | L1162, L1163, L3239, L4402 | nothing | | `-only dusk-round` (some 20 min), `-only dusk-far`, the acts check's lines on the feet, `-only answer`: over 250 ms fails, but within three frames it is a LOOK, for then the computer was slow |

**Look at first:** `h-door-view` (does the turn feel like a jolt? If so leave it out: five small old doors are not worth it) and `h-angry-wood` (can the fight still be read, by day and at 23:00?).
**What they may not settle.** L2456: if squares are still seen with `edge` on, they come from the ground's own map, and that is a land's build. L3064 and L3549: if the five doors still fail, only larger houses help, a kit's build. L2976: this is another face of rock; the six mines keep one tunnel, whose shape is a model. L1415: a pennant has five corners a side, so it swings more than it ripples.
**The size of a card, and why not the colour:** the first line measured 3.9 to 1 on `f3-play/map-pics/map-go.png`; the colour gives about 10, and the thin letters lose it at their edges. Lines at 22 on the same card measure 6.0 in ink, about 5.3 in this colour.
**Read by cleanup-1-4 on 28 December,** who found five things that had to be mended, one of which would have left every mine without rock (`_Cut` was used in Cave.shader and never declared). All are mended, and read again: clear on paper, 28 December (the last changes in `h-checks` were not read again). Not run, whole shaders not compiled by Unity, no picture seen. After Unity has opened with these, look for "Shader error" in the log first: Sway, Cave, GroundTerrain, SkyCloud, WellShaft.

## Mends for G2's first round: `i-settings`, `i-checks` (28 December)

They are made on main as it stands with the nineteen in, and go on before the ten above, in this order; each comes out alone.
**The settings page did not leave the screen.** `Hud.Fit` has drawn every page that is too tall smaller since 15 December. What was wrong is that large letters gained next to nothing on that page.

- **`i-settings`** (Menus.cs): buttons of the settings and of the keys stand two by two, a slider beside its name, and there is air under the line. By reckoning 160% text is then drawn some 130 to 140% of the usual size there. `-onelist` is the old page. No new words. Check: `-only settings -shots`, three pages at 100, 125 and 160%: whole on the screen, 1.2 times the usual letters at 160%, down to the last button by keys, and every button reached by one key or another. It changes only the page's measure, never the text size that is kept. Pictures `settings-*`, `settings-leave-*`, `keys-*`: does any button's text break into two lines? By hand: does the bar jump when "Text size" is dragged with the mouse?
- **`i-checks`**: `divers`: the 21.3 degrees were the check's own. It waited half a second for a picture and counted the turn meanwhile as one frame; at up to some 45 degrees a second that is about 22. The divers are unchanged. `below`: how far one sees is taken outside, and M is pressed once more where nothing opened (told as LOOK). `bow`: measured from the start of a bow, seen from beside the pearl.

**Proven:** they compile outside Unity, 0 errors, together with the ten and with each of the twelve left out. **Not proven:** never run, no picture seen. Read by cleanup-1-4 and clear on paper, 28 December, with the two mends they asked for (bars as long as before, and a check that also tries left and right).

## A mend for the fight's plate and one for the long run: `j-foe-plate`, `j-order` (28 December)

They go on after `i-checks` and before the ten; each comes out alone.

- **`j-foe-plate`** (HuntHud.cs): the line under a beast's name may have two or three rows. The plate then grows downward by them, its upper edge stays, and the bar and the last blow's number go down with it. With one row every measure is today's. The hardened shell's words are longer than the venom's and by reckoning need three rows in all. `-tightplate` is the old way. No new words. Check: `-only foeplate -shots`, one, two and three rows at 100, 125 and 160%: the letters themselves are measured, not their boxes; with `-tightplate` it must say FAIL. It makes a plate of its own and never touches the kept text size. Pictures `foeplate-*`, and the real thing in `hunts-check.py -den -shots`, `hunts-noon`. Look at: the bar steps down as the second row comes, and up again as it goes; is that disturbing in a fight? With three rows at 160% the number of a blow is held lower, at 56% of the height, so over a tall beast it may stand on its body (`foeplate-160-3`, and a real lair). Known and left: the title of a place found just while a terror's words are up runs some 16 to 41 into the plate.
- **`j-order`** (LastLandsTour.cs, .SecondAct.cs), checks only:
  - `below` and `below-again` go last: after the journey by the map the save counts them in Willowmere. `secondact` says LOOK for a land the save does not count them in and tries nothing there; it still says FAIL when they are counted in one and no secret there asks for anything.
  - **The sword is put away between two parts.** A LOOK names the part that left it drawn: `atnothing` always will, any other name is worth a look. `atnothing` draws it and leaves it drawn. It is in their hand in the long run's `lastlands-harbourbell-asked.png`, and not in the one taken alone. With it drawn the bell and the jars do not ask and no motes come (Wonders.cs and Peek.cs, `Free`; QiSigns.cs, `still`). That explains all three failures of the long run on G2; `motes` did not fail for the land.
  - Not explained: in `lost-fish` the bell was offered, and the press did nothing.

**Proven:** they compile outside Unity, 0 errors, with the two `i-` patches and each of the four left out, and all fourteen together. **Not proven:** never run, no picture seen. Read by cleanup-1-4 on 28 December: `j-foe-plate` is clear on paper; the two mends they asked for in `j-order` are in, and not read again yet.
