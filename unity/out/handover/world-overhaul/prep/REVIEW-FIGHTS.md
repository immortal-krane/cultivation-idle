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
