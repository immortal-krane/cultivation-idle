# Fights, flying and movement: the plan

Written on paper 2026-12-22 by prep-code, from today's code. The audits of 18 December are partly out of date, so where they disagree with this sheet, this sheet was read later. Frame costs are estimates until measured.

**Where it stands, 24 December 2026.** Release 1 is in the game and its check passed. Releases 3, 4 and 5 are drafted as patches and compile, but **nobody has run them or seen them in the game**: see "Releases 3 to 5 as drafted" at the end. Release 2 is words only, for the owner to read (`fights-and-movement/words-terrors.md`). Release 6 waits for the owner's answers (`fights-and-movement/for-the-owner.md`). "What is missing" below is as it was on 22 December.

Order: the owner put life in the world first, so this comes after it. Nothing here changes damage, rewards, pacing or the save. Anything that would is a question for the owner, near the end.

## The short answer
- The rules of a fight are sound, and the free ways out of it are closed. What is missing is **feel**: a hit does not look like a hit, and nearly every beast draws back the same way.
- When a terror falls, two of the sixteen lands say so. The other fourteen show nothing.
- Flying looks good and moves well, but it starts, dives and lands plainly.
- On foot, one goes from standing to a full run in a single frame.
- Your mount never comes to you, and nothing on the screen says why you cannot ride.

## What already works (read in the code; "checked" means a check in the packaged game passed)
| Thing | State |
| --- | --- |
| Flying off or ducking into a cave mid-fight | Refused, with a line that says why. Checked |
| A page opened over a beast's blow | The blow waits and is not begun again. Checked |
| Safe perches | A beast that cannot reach you for 3 seconds goes home and heals |
| Warning before a blow | A ring on the ground that fills, and a growl. Checked |
| A burst without enough qi | Refused at once, in words. Checked |
| Terrors appearing | Never in plain sight: they walk home from out of view. Checked |
| Waking a ground through a cliff or from the air | Height counts as distance, and nothing wakes for a flyer. Checked |
| Being driven off with no arrival place in the land | Still open: they stay where they fell. No land without one is known |
| Flight camera, banking, trail, wind sound, calm setting | In |
| Mount set down at doors and stairs, and beside you when you land | In |

## What is missing
**Fights**
1. A hit shows only a small lean, a sound and a number at the head of the screen. The beast is not pushed away from the blow, nothing flies off it, and the picture does not answer.
2. A wound does not say where it came from. With four beasts round you, that matters.
3. The 61 beasts and terrors without bones all draw back alike: 15 degrees up, a little back. A snake, a boar and a ghost should not.
4. A long beast that leans back sinks its tail into the ground. By the numbers: 15 degrees over 8 m is about 1 m at the tail, and 2 m for the largest.
5. Beasts walk through each other. Four wolves can stand in one spot.
6. Every kind has the same speed, wind-up and reach. That is a rule of the game, so it is question 1.
7. **A terror's page promises a habit that the hand fight does not have.** At the lair the page says, for example, "Every 12s it hardens for 4s". The habits live only in the website's idle fight (`tickHabit` in `combat.ts`). `terror.ts` never calls them. Question 2.
8. A terror has one move. A second needs a clip for the five with bones. For the eleven without, code can do it, but it changes the fight: question 1.

**After a terror falls**
- The save holds it: `wilds.terrors[land].slain`. The game can already ask for it (`lair|terror_<land>`, used by the side stories).
- Roads: half the ambushes, on both the map and the website. Nothing shows it on the road.
- Words: Battlefield and Cloudpiercer have a line for afterwards. The Fens' bride stops appearing. The rest have nothing.

**People and beasts at night** (second look, finding 6)
- Cause, read: at night the light in the shade is about a fortieth of white, and dark cloth or fur gives back about a twelfth of that. Snow gives back most of it, so it stays bright beside them.

**Walking and camera**
- No easing into or out of a run.
- Along a slanting bank one stops instead of sliding, because the step is only tried along two fixed directions (`Ashore`).
- One ray straight up decides "indoors", so a beam or a branch pulls the camera in.
- The camera does nothing in a fight: a great beast can fill it.

**Flying**
- The audit said a cliff stops a flyer dead. Unity's own mover slides along it. What is true: the speed into the cliff is kept, so they stick and the sword stays tilted. To be looked at in the game.
- The sword grows underfoot with no moment of its own; no dive; no dust or ripple on landing.
- The standing pose turned sideways stands in for a riding clip.
- F costs nothing and asks no realm. Question 3.

**Mount and companions**
- The mount stays where it was left. Past 4 m the game refuses, and the reason goes only to the test log.
- No companions in the Steam world: the code is used only in the old town scene, and it walks through walls.

## The releases, in order
All are pack only unless it says otherwise. Each ends with a check and something the owner can look at.

### Release 1: blows one can feel, and people one can see at night (in the game)
- **Player sees:** the blade stops for a blink as it bites; the beast is pushed the way it was struck, and light flies off the wound; a burst or a telling blow does it harder. A wound shows which side it came from, and says "from behind" when it did. Snakes rear, boars lower their heads, cats crouch, birds rise, spirits swell, scorpions lift. At night, robes and fur can be made out.
- **Script:** `Hunts`, `HuntHud`, `Beast`, `Figure`, `FollowCamera`, `DayLight`, one new file, two shaders and their shared part.
- **Cost:** one more draw while light flies off a blow; a few sums a pixel on people and beasts. Guess: under 0.1 ms.
- **Clips or models:** none.
- **Unchanged:** wind-up, reach, speed, damage, how often one can strike. The camera's nudge is off in the calm setting.

### Release 2: a land remembers its terror
- **Player sees:** in each of the other fourteen lands, one line from the townspeople and one at the empty lair, once the terror is dead; the lair no longer hums with danger. All from what the save already holds, and gone again in the next life, as the rules have it.
- **Script:** beats in `Stories.Book.cs` with `needs = "lair|terror_<land>"`. The words are new, so **the owner reads them first**. None of the main story.
- **Cost:** none to speak of.
- **Later, with a land's next rebuild:** a small marker at the lair (a cairn, a mended ferry post) shown only when the terror is dead. More travellers on the road by day belongs to life in the world.

### Release 3: walking and the camera
- **Player sees:** a run that gathers in about an eighth of a second and stops in less; sliding along a river bank; a camera that no longer jumps in under a branch; in a fight it stands a little further back from a great beast.
- **Script:** `Walker`, `Rig` (one place), `FollowCamera`.
- **Cost:** two more rays a frame. Guess: under 0.02 ms.
- **Watch:** the walk checks time how far one goes. A run of 0.12 s to full speed costs about 0.4 m each start, and the step aside must keep its full 4.5 m, so it is left out of the easing.

### Release 4: flying
- **Player sees:** the sword leaves the hip in a sweep of light before it takes them up; a dive that gathers speed and a climb that spends it; a sword that turns along a cliff instead of leaning into it; a ring of dust or ripples on landing; slowing by itself low over a town.
- **Script:** `Walker` (flight part), `SwordFlight`, `Trail`, `FollowCamera`, `Soundscape`.
- **Cost:** one burst drawn at take-off and landing.
- **Clip from the owner:** one standing "sword ride" pose with its sway. It works without.
- **Watch:** the ground must arrive in time. The dive keeps to today's fastest speed, 30 m/s.

### Release 5: the mount comes when called
- **Player sees:** the ride key, with the mount out of reach, calls it. It walks up from behind if the way is clear, or is simply there once out of sight. The screen says why one cannot ride at a door. It looks about, grazes and lies down while it waits.
- **Script:** `Mount`, `Rig`, the road-finding that `Herd` already has. The grazing is shared with the living-world session (`BeastMotion`).
- **Clip or model:** lying down needs a model with bones. Without one it only lowers itself.

### Release 6: kinds that fight differently (only if question 1 is a yes)
- **Player sees:** a boar that charges from 8 m and can be sidestepped; wolves that circle and come two at a time; a snake that strikes fast and short; a spirit that drifts through its own blow; a croc that waits. Beasts keep apart. Each terror gets a second move, and its habit if question 2 is a yes.
- **Script:** a table of ways to fight, read by `Herd`; the ring already draws whatever reach it is given.
- **Cost:** a distance check between at most five beasts.
- **Clips:** a second blow for Red Ledger, the Hollow Swordsman, the Thirst That Walks, the Bride and the Stair-Breaker.
- **Why last:** it changes how hard a fight is. It needs a measured before and after, by hand and by the balance report.

### Release 7: companions at your side
- After the mount's road-finding has proved itself. Which companions, and whether they fight, is the owner's to say.

## Questions for the owner, with my advice
1. **May different kinds of beast fight by different rules (speed, wind-up, reach, a charge)?** *Advice: yes, but keep each kind's damage over a minute as it is, and measure it before and after.*
2. **A terror's page tells of a habit that the fight by hand does not have. Add the habits to the hand fight, or take the words off the page in the Steam game?** *Advice: add them; the page is right about what makes a terror a terror. It makes those fights harder, so not before question 1 is settled. The words stay until then unless you want them gone.*
3. **Should flying be earned?** Today F lifts anyone, at any realm, for nothing. *Advice: yes, before release, at the realm where the story has cultivators fly; keep it free until the world is finished, because it is how we look round.*
4. **The fourteen lines for lands whose terror is dead:** may I draft them for you to read? *Advice: yes.*

## Who changes what
Agreed with the living-world session on 22 December:
- **Theirs:** beasts nobody is fighting. In `Herd.cs`: roaming, fleeing, resting. In `Beast.cs`: `Travel`, the grazing. All of `BeastMotion.cs`.
- **Mine:** from the moment a beast turns on the player. In `Herd.cs`: chase, wind-up, recovery. In `Beast.cs`: alert, wind-up, strike, flinch, fall. All of `Hunts.cs`, `HuntHud.cs`, `BlowRings.cs`, `FollowCamera.cs`.
- **Shared, ask first:** stepping, standing, going home, the list of modes, the numbers at the top.
- Mine are cut on the live files and go in first; its animals (its release 4, not drafted yet) are cut on top of mine.
- A beast that ever stalks the player ends by setting `Mode.Chase`, so a fight begins in one place. Its small birds and fireflies are a class of their own.
- It will ask for one call in `Wounded`, so the herd starts when one is struck. Nothing is added for it now.
- Its townspeople read `Hunts.Threatened`, `Figure.Busy` and `TargetClip`, and count `SwordCut*`, `SwordThrust`, `Heavy` and `Attack` as a cut. **Tell it before renaming one, changing what `Threatened` means or adding an attack clip.** Release 1 does none of these.

## Release 1 as it was drafted
Four patches in `fights-and-movement/`, put on in order, each after the last. **In the game since commit `e860453a`: do not apply again.** `-feel` passed there (`unity/out/overhaul/a5/feel.txt.log`), but one case was not tried: a wound taken in the middle of a step aside. Read by cleanup-1-4 (`REVIEW-FIGHTS.md`), and mended after it: see "Mended after the review" below.

| Patch | What it does |
| --- | --- |
| `1-feel-of-blows.patch` | The blade's stop (0.035 to 0.07 s), the picture's give (3 to 8 cm), light off the wound, and the stain and words for where a wound came from |
| `2-kinds-draw-back.patch` | Eight ways to draw back and strike, the beast pushed the way it was struck, a flash on the wound, no tail in the ground. New file `BeastManner.cs`. Needs patch 1 |
| `3-night-figures.patch` | A little light on people and beasts alone, by night, none by day or underground. Stands alone |
| `4-check.patch` | The check in the packaged game. Needs 1, 2 and 3 |

**Why a fight stays as hard as it was:** the stop comes after the blow has met, and the next cut ends it at once. A burst or an art waits for the end of the motion, so the rest of it goes quicker until the stop is made up. The game's clock is never slowed. When a blow comes and how far it reaches are in `Herd.cs` and the engine, which no patch touches.

**Beasts with bones** keep their clips. They get the push, the light and the stop, not the new ways of drawing back.

**On paper:** `python check.py`, a few seconds, finds nothing wrong. It takes the bodies' real sizes from the built prefabs.
- The patches go on in order, also after living-world's first, and all 61 have a way of their own.
- No end goes more than 0.31 m into the ground (1.29 m today by the same sum). No body leans further out than 1.00 m, where a blow reaches 2.30.
- No body comes down by more than 6% of its height in one frame as it strikes, at 60 frames a second. The upright ones leave the ground by 0.08 m at the most.
- After a stop the motion is where it would have been within 0.18 s of the hit, at any frame rate tried.
- At night a dark robe's shaded side is 3 times lighter and still far darker than lit snow.

**Mended after the review**
1. The drawn-back pose is let go over 0.15 s (a great beast a little longer) instead of dropped in one frame. Birds rise 25% of their height, not 35%, and spiders and scorpions 5%, not 8%.
2. The four upright ones are hardly raised.
3. The stop is made up, as above.
4. Only the motion of the blow that met is stopped, never a step aside or the next blow.
5. "From behind" is also in the tempered skin line, the stain fades by itself, and the night's light is cleared when play stops in the editor.

**To prove it, once Unity is free**
1. Apply the four in order, `drycompile.sh`, then the pack. The files as they lie on this PC go on, and so do git's own copies (`git show HEAD:<patch> | git apply`). A fresh Windows checkout gives them other line endings, and those were refused when tried. No land is rebuilt. Unity makes no new material: the new light is one number for the whole picture.
2. `python unity/out/handover/hunts/hunts-check.py -den -feel -shots`. A guess: 8 to 11 minutes. The 61 bodies are looked at by the land's arrival place, where nothing hunts. PASS or FAIL: every kind moves, keeps its feet, stays inside its reach, does not float and does not drop in one frame; blows meet as far apart with the new things on as off (within 0.04 s); a burst can follow as soon (within 0.025 s); the clip itself stands still, asked of the clip and not of a flag; a step aside is never stopped; the give and the calm setting; the night's light at noon and at half past eleven. **Read the LOOK lines too:** they name what was not tried.
3. Again, unchanged: `hunts-check.py`, `-den` and `-perch`.
4. **Pictures:** each of the eight ways, drawn back and striking; noon and night. Look for robes that glow, a blade that seems to stick, a beast that floats when it rears.
5. By eye, as no check covers it: whether the stop feels like weight or like a stutter. If it stutters, the two numbers in `Hunts.Bite` are the only ones to change.

**White at night:** white robes and pale beasts get the same light, so their shaded side is brighter than snow in shade (0.073 against 0.025) and well under lit snow (0.190). If they glow in the pictures, lower `NightEye` in `DayLight.cs`.

## Releases 3 to 5 as drafted
Three patches, cut on the live files of 24 December. **Not applied, not run, not seen.** All three cleared by cleanup-1-4, by reading (`REVIEW-FIGHTS.md`, the end). They go on in this order, together or stopping after any one: 5, then 6, then 7. Each needs the ones before it. Pack only: no land is rebuilt, and nothing in the save, damage or rewards changes.

| Patch | What it does |
| --- | --- |
| `5-walking-and-camera.patch` | A run gathers in about 0.13 s and runs out in 0.08; a gallop in 0.45 and 0.18. Along a bank they turn with it. A roof counts only with cover on three sides, held 0.15 s. Before a beast well over a person's size the view stands up to 3 m further back, going by the greatest that fights within 12 m, not in the calm setting. Makes the check, `MoveTour.cs` |
| `6-flying.patch` | The sword comes from the hip in its own light, 0.32 s, before it lifts them. A dive gathers speed up to 30 m/s, a climb spends it. A cliff takes only the speed into it. Dust, snow or ripples where they land. Up to 4 parts in 10 slower, low over a busy town |
| `7-mount-called.patch` | The use key calls a mount that is over 4 m off. It walks; if that is too far or shut, it is set down behind them once nobody sees it. It goes a little faster than they do, so it catches up with somebody walking or running on. It goes round people and doors. After 25 s it gives up and says so. A fight, a house or a mine ends the call. The screen says why one cannot ride. Left 20 s, it lets itself down |

**Never eased:** whatever leads them (a step in a fight, the step aside, a craft, the checks), so the step aside keeps its full 4.5 m.

**Fits with the others:** player-motions and living-world's drafts are already in the live files, and these are cut on top of them. Patch 7 changes a few lines of `BeastMotion.cs`, which is living-world's: ask it first. `home-and-sound/home-2-unity.patch` also changes `Rig.cs`. It already no longer fits the live files, without these, so whoever remakes it does so after these are in.

**Not in it:** grazing while it waits, a real lying down (needs bones), a riding pose of its own.

**To prove it, once Unity is free**
1. Apply the three in order, compile, pack.
2. `bash unity/out/handover/game.sh <out>/moves -savecheck moves -shots`, a guess of 6 to 8 minutes. Every line PASS, or LOOK for what could not be tried there. If the bank is a LOOK, start it by a lake: otherwise sliding along one is not proven.
3. The same with `-plainmoves` into another folder: everything as it was before. **Each line marked (new) must say FAIL**, or the check sees nothing.
4. Again, unchanged: `gaits`, `fly`, `rooms` over the shops and teahouses too (what counts as a roof has changed: watch for "does not know it is indoors"), `hunts-check.py` (its step aside).
5. By eye, as no check covers it: whether the start of a run feels like weight or like lag; the sword's sweep from the hip; the dust; slowing over a full street; the mount's walk round things.
