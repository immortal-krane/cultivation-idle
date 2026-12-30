# The low mist for half the work

For World-e5, before `e5-night-mist`; made on 79144d91. `Shaders/Air.shader` (`LowMist`), `WatersNear.cs` (tells the shader the lowest and highest water near by), `LastLandsTour.LowMist.cs`. Not compiled, run or seen. No land build, nothing saved, no words. Off: `-nolowmist` takes the mist away as before.

**Why:** measured in World-e4 it cost 0.14 to 0.18 ms where 0.1 was allowed. Every point of the picture took ten samples and twenty patterns, the sky and dry land too.

- Only the part of a look between the lowest water near by and 2.5 m over the highest is walked. Most of the sky and the hills drop out at once.
- No patches are worked out where there is no water, and the small ones not beyond 50 m, where they are not seen.
- Eight samples where there were ten.

**By reckoning** (made-up river, pools, lake and dry land, eye at 2.4 and 6 m): 4.2 to 4.7 samples a point in place of 10, and 0 to 9 patterns in place of 20. Held against a reckoning with 400 samples the picture is about as near as it was: a little nearer in four of the six with water in sight, further off in two (pools and open lake from 2.4 m). **That is work, not time: only the card can say what it costs.**

**To play:** `-only lowmist -shots`. Two TIME lines now, `lowmist, marsh` and `lowmist, river`: both under 0.1 ms, or the mist stays off, and `e5-night-mist` with it. Compare `lowmist-river-0` with World-e4's: it should look the same. Look for a level line across the picture a little over the water, and for patches that jump while one walks.
