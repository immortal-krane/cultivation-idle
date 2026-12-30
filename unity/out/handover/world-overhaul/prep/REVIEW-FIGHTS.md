# Review of the drafts for fights and movement

## Release 1: how a blow feels (`634a497e`, four patches), 2026-12-22

By `cleanup-1-4`, by reading only: the patches, the code they touch, and the sizes in all 93 monster prefabs. `check.py` run again: nothing wrong. **Nothing was compiled or seen.**

**Verdict: sound. Mend 1 to 4 before it goes in; the rest is small.** I found nothing that should fail to compile, and nothing that touches damage, reach, rewards or the save.

### Mend first
1. **The great ones drop in one frame when they strike.** `Strike()` sets `wind = -1` and `lunge = 0`, so the drawn-back pose is gone at once. Today that is a turn of 15 degrees. Now it is also the raise. From the prefabs: the Frostpeak terror stands 1.36 m higher when it rears and falls that far in one frame, the frost wyrm 1.05 m, the tusker 0.51 m, the dune wurm 0.47 m. Birds lose a third of their height, spirits a fifth. `Still()` does the same when a beast is stunned. Mend: keep the last drawn-back pose and let it fade over about 0.1 s while the lunge begins.
2. **The four that stand upright float.** `Tip` raises a beast as if it stood on the ends of its length. That is right for a snake, and near enough for four legs. `cliffApe`, `fallenGeneral`, `walkingElder` and `terror_fallenBattlefield` have their feet under their middle: they rise 0.17 to 0.35 m off the ground. Mend: no raise, or a small part of it, for `Manner.Stamp`.
3. **A burst or an art right after a hit can be refused for up to 0.07 s longer.** They wait for `!fig.Busy`, and the stop makes the clip end later by as long as it lasts. The press is not kept, so one in that moment is lost. Cuts are not touched (`IsCut`). So "no change to timing" is nearly true, not quite. Mend: play the rest of the clip a little faster until the stop is made up.
4. **The stop can fall on the wrong motion.** The engine answers a moment later, on another thread. Whoever has stepped aside by then has `swing == null`, which `Bite` takes as free, and the step aside is frozen in the middle. Mend: stop only while `TargetClip` is still the clip of the blow that met.

### Small
5. **"From behind" is lost when tempered skin takes part of the blow:** the next line writes over it. Put the side into that line too.
6. **The stain can stay on the screen.** It fades only in `HuntHud.Show`, and `Hunts.Update` returns before that while nobody is `Living`. Fade it in an `Update` of its own.

### Your questions
1. **`Figure.Halt`:** no blow, flinch or death can wait on it. `Once` and `BeginLoop` end it, and it runs out by itself; while the game stands still, it waits with everything else. A swing is not dropped, since `TargetClip` does not change.
2. **`body.localPosition` with bones:** nothing else sets it. In all 32 prefabs with bones it is zero, so `Gives` moves it from the right place.
3. **`Tip`:** see 1 and 2. For four legs the raise is 0.02 to 0.5 m, on the end that is down. The limit on the tipping never comes into play for any of the 61.
4. **`HuntHud.Mark`:** right. It takes no clicks, lies behind the plate, and its canvas is under the rest. Left and right are the right way round.
5. **`_Night`:** `DayLight` is there wherever the world is, and there is no other scene with people. Without it the value is nothing, as today. In the editor it stays after a night is stopped: set it to nothing in the `OnDestroy` part that puts the materials back.
6. **The check:** see below.

### The check: what could pass untried
- **The stop is measured by `Halted`, a flag, not by the blade.** Whether a mixer at speed 0 really holds the clips under it is the one thing in patch 1 that paper cannot prove. Look at `Through(clip)` from frame to frame: it must stand still.
- Nothing presses the burst or an art after a hit (3), or steps aside after one (4), or looks at the frame where the strike begins (1). For 1: the most the body moves from one frame to the next.
- Its low point is only the ends of the length, so an upright one that floats passes (2). Look at how high the middle is too.
- **`Kinds` stands on a live ground** for a minute or more without fighting back, and beasts attack within 10 m. A driven-off player stands elsewhere, and the pictures have other animals in them. Take `Lands` and `windup` first, then do this part away from the ground.
- Fewer than 4 blows, or no hit at all, gives LOOK and not FAIL: read those lines before calling it passed.

### Other drafts
- `living-world/1-people-mind.patch` shares no file with these. It asks whether a cut is being played (`Busy`, `TargetClip`): the stop does it no harm.
- The other unapplied drafts that touch `Beast.cs` or `Hunts.cs` are still to come (life in the world, release 4). These four go first; the two plans already say so.

**Not judged from paper:** whether the stop feels like weight, whether people glow at night, and the frame time.

## Release 1 read again, mended (`43ed8def`, `aacccd3b`), 2026-12-22

**Cleared, by reading.** All four things to mend are mended, and both small ones. `check.py` run again: nothing wrong.

- The drawn-back pose fades over 0.15 s or a little more, also at a stun and a death. By the check's sums a body now comes down by 5.6% of its height in one frame at the most.
- The four upright ones leave the ground by 0.08 m at the most.
- After a stop the clip runs up to 1.75 times as fast until it has caught up, so a burst or an art is held up no longer than before. A new motion ends that too.
- Only the blow that met is stopped, never a step aside.
- The check now asks the clip itself whether it stood still, tries a step aside and a burst after a hit, and looks at the bodies away from the hunting ground.

**Still only the game can say:** whether it compiles, whether a mixer at speed 0 holds its clips, and how it feels. Read every LOOK line, above all the one that says no answer came in the middle of a step aside: then that was not tried.

**The two spots asked about afterwards:**
- `Figure.Update` against the graph: right. A blow meets in `Hunts.LateUpdate`, after the clips have moved, so the stop begins with the next `Update` and every frame of it is counted. It would lose one frame only if `Halt` were ever called from an `Update` that runs after the figure's own. Say so beside `Halt`.
- `Free` and `Aside`: both measure what they say. `Aside` can end without having tried anything; its LOOK line says so, and must be read.

## Releases 3 to 5: walking, flying, the mount (`43c42f71`), 2026-12-24

By `cleanup-1-4`, by reading: the three patches put on a copy of today's files, in order, and everything in the game's code that times a walk or a flight, calls the mount or asks for a roof. The mount's way to a moving player was worked out in numbers. **Nothing was compiled or run by me.**

| Patch | Verdict |
| --- | --- |
| `5-walking-and-camera` | **Cleared.** One small mend is worth making (6) |
| `6-flying` | **Cleared** |
| `7-mount-called` | **Not yet: mend 1 to 5 first.** 5 and 6 do not need it |

### Mend first, all in 7
1. **It never reaches a player who walks on.** Under 10 m it goes 4.5 m/s, under 6 m 2.4. A walk is 2.4, a run 6.2. Worked out on open level ground:

   | They | Called from | What comes of it |
   | --- | --- | --- |
   | stand | 18 m | there in 3.0 s |
   | walk on | 18 m | never nearer than 6.0 m, set down anew 6 times, gives up after 25 s |
   | run on | 18 m | never nearer than 10.0 m, set down anew 4 times, gives up |
   | walk on | 8 m | the same as from 18 |

   Then the screen says "can find no way to you here" with the animal right behind them. Give it their own speed and some 1.5 m/s more, and do not call it stuck while they are what moves away. The check only calls it standing still: let it walk, and run, once each.
2. **It can vanish in plain sight behind a trunk or a post.** `Seen` looks at two points, one above the other, in the middle of the animal. One upright thing before that line hides both, while head and tail are in view on either side. Beyond 24 m one such look is enough to move it. In a wood that will happen. Ask at both ends too, 1.2 m before and behind, and count it as seen if any of them is. The check has no post: put one up between the eye and the animal.
3. **It can still be a way out of a fight.** `Pinned` is asked only when it is called. Call first and let the beast come after: it walks up, or is set down behind them, in the middle of the fight, and they ride off at 11 m/s. While `Threatened` it should not come. End the call then, and say why.
4. **It follows into houses and caves.** `ToggleMount` asks for a roof, `Come` never does.
   - Called before a door and then gone in: its feeler is 0.44 m thick, so it passes a door of 1.1 m.
   - Called and then gone into a mine: they are set down far off, so it is over 24 m away and out of sight, and `Behind` looks for a place in the gallery. Within 4 m `ToggleMount` does not ask for a roof, so they could then ride in there.
   - End the call when `follow.indoors` or `Underground.Now`, and do not let it walk into a `NoRide`.
5. **It runs through people.** `Shut` leaves out layer 2, and that is where the townspeople are. Their own few steps aside had the same gap, but this is up to 7 m/s down a street. Let them count in `Shut` (not its own shape, nor the player's). `Told()` would not notice: it counts only standing in somebody.

### Small
6. **(Patch 5) The view can pump before a king and its pack.** `StandOff` goes by the nearest beast. As a common one and the king take turns at being nearest, the view goes out and in. Take the greatest that fights within the 12 m, and leave the window through the leaves on the nearest.
7. **(Patch 7) Lying down costs more than standing.** While `settled` is over 0, `Stride` moves every point and works out all normals in each frame, in view or not, for as long as it waits. At rest nothing of it changes: run it only while `settled` moves.
8. **(Patch 7) The use key now always does something.** Pressed a step too early before a person or a chest, it calls the mount. I would keep it, but it belongs in the list for the owner.

### Your three questions
1. **Timed walks and flights: I found none that should fail.**
   - Step aside and the steps in a fight are led by `steerTo`, and so are `gaits`, `rooms`, the borders and the test tile. `Gathered` lets all of those through at once. After a step aside with the key still held, the speed is cut to a run's. Good.
   - `SaveCheck`'s fly: 0.7 s after F they are up. Its climb begins over the town, so "high" comes out lower than before. It is only written down; do not compare it with older runs.
   - `FaultTour`: 0.08 s of lift instead of 0.4, then down. From 8 m up both of its cases still hold.
   - `RoomTour` and the ride to a door: led, and the mount stands 1.5 m off.
   - **One to look at:** `rooms` fails when the camera "does not know it is indoors". With `Roofed`, somebody at the corner of a room open on two sides is outdoors. The great halls go by `Doorway.Hall` and are safe. Run `rooms` over the shops and teahouses, not one house only.
2. **Out of a fight: yes, by 3. In sight: yes, by 2. In a wall: no.** `Fits` looks at body, wings, both ends, water and people, and `Open` keeps it on their side of a wall.
3. **The check: it can fail.** I went through every (new) line with `-plainmoves`: each says FAIL, for the reason it should. Two notes. The bank is a LOOK in both runs if there is no slanting bank within 230 m, and then nothing is proven. And its comment promises a call from behind a wall, which is not there. Not tried at all: 1 to 5 above.

### Flying, by numbers
After 3.5 s: a dive 19 m/s from 12, a climb 7.8, a fast climb 19.5 from 30. Never over 30 along the ground. A cliff keeps the speed along its face. "By about a third at most" is right.

### The texts for the owner
- **`words-terrors.md`: nothing wrong found.** Held against the tales and lairs in `src/data/terrors.ts`. None of it is the main story. The three older lines that need `unless` are the right three. One to look at when it goes in: "New moon tonight" is said at any hour and under any moon the sky shows.
- **`for-the-owner.md`, three things to put right:**
  - **Question 3 is answered in part.** The owner decided on 23 December that flight is to be earned (`Decisions.md`). What is left is at which realm, and from when.
  - **Question 2 says "before question 1",** the plan says "not before question 1 is settled". My run list has the plan's order too. Choose one; the owner should not read both.
  - "It will not come in the middle of a fight" is true only after 3.

### The mount again (`813bbac6`), 2026-12-24
Compared with the draft I had read: only `BeastMotion.cs` and the check changed. Patches 5 and 6 still go on before it. By reading only.
- **7 is mended, rightly.** `settled` comes to rest at exactly 0 or 1, so the legs are worked out while it sinks or rises and then no more. A point of a leg that also belongs to the head or wings is placed from the model as made, plus its paw, so it cannot creep.
- **The check's second look at the paws,** five seconds on, is right. Under `-plainmoves` the line still fails, as it should.
- **1 to 5 are still open.** `Mount.cs` is the same, line for line; this draft and my review crossed. **Verdict: still not cleared.**

### The five mends (`a7b1b0cb`), 2026-12-24
By reading, line against line with the draft before, and the catching up worked out again by me. Not compiled or run by me.
**Verdict: all three patches are cleared for C1.** The game's code needs nothing more. Three lines of the check want a mend before the pack, or they mislead (below).

- **Catching up: right.** Called from 18 m it is with a walker after 5.2 s and with a runner after 9.9, the same at 30, 60 and 144 frames a second. "Stuck" goes by its own steps, so being walked away from no longer counts.
- **Seen: right.** Ten points. Where it errs it errs towards "seen", which only makes it walk.
- **Fight, roof, mine, great hall: right.** It stops at once under a roof, and a gate one walks through does not end the call.
- **People and doors: right.** Its own shape and the player's are left out, and it can walk out of a door's place it was left in. Where doors face each other over a narrow lane it may not get through; there one cannot ride either.
- **`StandOff`: right.** The greatest within 12 m, the window still on the nearest.
- **`for-the-owner.md`:** all put right.

**The check, to mend before the pack**
1. **"(new) it asks the hunt whether a beast is on them" says PASS under `-plainmoves` too:** `Rig` sets `pressed` either way. By the rule of the plain run that reads as a blind check. Take "(new)" off that line.
2. **The running case leaves the way that was tested.** It starts at 7 m of 24 and is caught after some 23 m more, at about 31. A wall or a bank there gives a false FAIL. Started at 5 m it is caught at about 21.
3. **The post stands 30 m off, also past the 24.** If a house or a rise hides the animal there, moving it is right, yet the check says "GONE while in the picture", for it asks only about the picture's frame. Before the post goes up, look whether the line from the eye to both ends is free, and say LOOK if not.

**Not proven by the check:** a real beast coming after a real call. Try it once by hand: call, walk into a hunting ground, and see the call end.

**The check's three lines are mended (`6045795f`)** and compared: nothing else changed. Patches 5, 6 and 7 are cleared as of that commit, to go on in that order.
