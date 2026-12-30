# The mist on the water for less than half the work, and its night check mended

For the pack after World-e5; made on 11ce03cc. `Shaders/Air.shader` (`LowMist`), `LastLandsTour.LowMist.cs`. **Not compiled, run or seen.** No land build, nothing saved, no words. Both mists stay off by default (`-lowmist`, `-nightmist`).

**Why:** World-e5, measured twice in quiet: 0.12 and 0.14 ms on the river, where 0.1 is allowed. In the marsh about 0.04. By night nothing was timed.

## The river

- Every look over water took eight samples, however short it was. Now they lie at set distances (5, 15, 30, 50 and 75 m on) and the last one at the end of the look: two or three for most, seven at the most.
- Nothing is worked out nearer than the mist begins (3 m by day, 8 m by night).
- It looks as thick and lies in the same patches as before.

**By reckoning** (a made-up river across and one along, pools and a lake, eye at 2.4 and 6 m): 53 to 60% fewer samples by day, 53 to 75% by night; about a third needed to go. Held against 400 samples the picture is a little less exact than now (mean error 0.014 to 0.024 where it was 0.007 to 0.022, by day). **That is work, not time: only the card can say.**

## The night check

"No water within 260 m" at Lantern Rest was true. **There is no water there but a garden pond behind the houses, 7 by 5 m** (`improve/LAYOUT-FIXES.md` says so too). A longer search would only have left the town. The mist needs tens of metres of water to be seen: over that pond it would be about 2% strong, so it was not tried there.

- `soulriver` takes its place: the Soul Valley's own river where it comes nearest to Lantern Rest, about 550 m from it. The check looks for a dry bank.
- Both night places are timed now, `soulriver` and `bridge`.

**So the owner's mist at Lantern Rest is not there and does not come with this patch.** It would need something of its own on the pond. That is a question for the owner.

## To play

`-only lowmist -shots`, in quiet, two rounds. Four TIME lines: `lowmist, marsh`, `lowmist, river`, `lowmist by night, soulriver`, `lowmist by night, bridge`. All under 0.1 ms, or that mist stays off.

**Look at** `lowmist-river-0` beside World-e5's: it should look the same. Look for rings or level lines on the water, and for patches that jump while one walks. In `lowmist-night-soulriver` and `-played`: is the edge as easy to see as in `-without`?
