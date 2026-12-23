# Review of the drafts for life in the world

## 1. People who run from rain and danger (`65df9c49`, `living-world/1-people-mind.patch`), 2026-12-22

By `cleanup-1-4`, by reading only: the patch, the code it touches or is read by, and the people of the built lands (`Built/*/Heart.unity`). `git apply --check` passes on `b3b5e097`. **Nothing was compiled or run.**

**Verdict: sound, and the plan stands. Mend 1 to 3 before it is applied; 4 to 6 are small.** I found nothing that should fail to compile.

### Mend first
1. **People come out of doors again into a fight that is still on.** `Scare` goes through `live` and takes only `Work` and `Back`, so nobody at home has their fright renewed. It ends 45 to 90 s after it was last renewed, while they were still out; `Due` is then true and they set out. `Scare` passes over `Out` as well, so they stroll through the fight to their place and only then take fright again. A terror can take minutes. Mend: while there is danger (`alarm`), nobody within its reach is `Due`: measure from their place and from their door, for `Stage.Home` as well. Those already `Out` could stop, or turn back.
2. **Some run right past the danger.** The rule "nobody runs towards it" is only in `Walk` for `working`. Whoever is on the way home (`Back`) is not held, nor is anybody who stood still and sets off. Measured on the built lands: for somebody standing 5 m from you, about 1 direction in 10 puts you within 1.5 m of their way home. So most cuts among a group may send somebody through your sword's reach. Mend it, for example by letting those whose way passes you stand and watch; or take the sentence out of the plan.
3. **`LifeTour` can fail by chance on jumps that are not the patch's.** A stride instead of a jump is given only to those in a hurry. Somebody who walks calmly keeps their step aside (`l.side`, up to 0.95 m) round a corner, and it swings over in one frame. That is today's fault, but the check allows only 0.35 m and a little, and you stand in the middle of them. The same happens where a runner drops to a walk 5 m from the door while still catching up. Mend: use the `MoveTowards` line for everybody. It mends the old fault too.

### Small
4. **Walkers whose round leads towards you stand still for as long as the danger lasts.** With a long fight, or a sword swung again and again, that is not a moment but minutes, facing you. After a few seconds let them go on, or go back along their round.
5. **Two keepers flee.** The hosts at the doors of a teahouse or an inn are `Act.Wait`, not `Keep` (`FoothillsPeople.cs:244`): one in Azure, one in Ember. The plan says that keepers stay. Add `host` and `teaMaster` to those who stay.
6. **A turning can be missed.** Between being startled and `heedFrom` (up to 0.8 s) `Turn` is held back but the walker walks on, up to 1 m; the turning for home is now only 0.4 m long. Whoever passes it then does a whole round more. Hold `Turn` back only while `Heeding`.

### The check: what it would not notice
- That people come out during a fight (1) or run past you (2). It makes one cut and never has a beast. Two more cuts at 40 and 80 s, and a look at who is `Out` meanwhile, would show 1.
- "Went" counts whoever has set off. That they reach their door is only seen later, by "out again".
- The rain part may count somebody still running from the cut: it goes on when 8 of 10 are out again. Wait until nobody is `Frightened`.
- **60% home or on the way after 25 s is safe enough:** I worked it out for the busiest spot of all 15 lands from the phases in the files, and it comes to 76 to 100%. The lowest is Mirage Sands. In 10 of the 15 spots no keeper or guard stands still within 9 m, so that line will say LOOK; Azure has 8.

### Looked at and sound
- **Rounds:** walkers get round to the turning before the fright is over in 95 to 99 of 100 cases.
- **Clips:** every figure has `Run`, `Walk` and `Stand`, the children too.
- **Ways home** begin where the person stands, in every land. A few are very long, up to 889 m (1 to 5% of a land's people have more than 150 m): those are away for five to ten minutes and more, as they are in rain today.
- **"About a minute" is nearer two:** by the numbers the middle person is back at their place after about 100 s.
- **Household:** `Called` and `kept` follow `Due`, so whoever is kept in by a fright sits down inside and goes out after it. **Doorway.AnyoneAt** is unchanged, in `insides-great.patch` as well.
- **Folk and Stories:** `Beside` and `Free` still find those who stay. After a cut in a street there may be only keepers to talk to for a minute or two. `StoryTour` calls `SettleAll`, which clears a fright.
- **The weather check** counts who is abroad after 90 s; running only makes that surer.
- **Chopping and mining** use the clip `Heavy`, but with the sword put away: they frighten nobody.

### Other drafts
No other draft touches `Crowd.cs` or `SaveCheck.cs`, so this one may go in at any point. `insides-great.patch` changes `Doorway.cs` and `Household.cs`, which only read the crowd: run the folk check once with both in.

### The plan
- Nothing in it goes against `OWNER-DECISIONS.md`. Question 1 (small birds made by code) must be asked: by point 6 there, creatures are the owner's to make or to order.
- **Not judged from paper:** whether feet slide, how it looks when a whole street runs, and the frame time.

## 2. Patch 1 read again, mended (`c2cfc31f`), 2026-12-22

**Cleared, by reading.** All six points are mended. Never compiled or run.

- **`Back(Live)`:** the sums are right. Leg `L` on the way out is leg `n - 2 - L` on the way home, and what is left of it is the new `along`: they turn on the very spot. The side they had stepped to is turned over too.
- **`Held`:** right up to the end of the way home; past the last point it looks at nothing. Somebody already beside you who is going away is let go. Nobody can flicker between held and running while you stand still.
- **The alarm between two cuts:** a cut is seen four times a second and lasts 3 s; the check waits 0.4 s after each. It lapses only if one motion stays `Busy` for some 2.5 s without being a cut. If the check ever says that somebody went out, look there first.
- **Turning for home at the start of a round** (`along < 0.4`): a runner covers 0.34 m at most in a frame, so it cannot be stepped over.

**Still only the game can say:** feet, how a running street looks, the frame time.
