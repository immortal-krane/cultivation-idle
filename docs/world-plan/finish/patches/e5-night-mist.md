# Low mist through clear nights in the two lands of lanterns

For World-e5, **after `e5-cheaper-mist`** (made anew on 79144d91). `DayLight.cs` (`Mist`, `Update`, `Apply`), `Shaders/Air.shader` (`LowMist`), `LastLandsTour.LowMist.cs`. Not compiled, run or seen. No land build, nothing saved, no words. Off: `-nonightmist` (sunrise and misty days stay as they are); `-nolowmist` takes all of it.

**Asked for by the owner:** mist after dark at Lantern Rest by the water, and in patches at the Bridge of Lanterns.

- In the Soul Valley and the Ghostlight Fens it rises as the dark comes and lies on the water till morning, at half the strength of a misty day (sunrise: three quarters). Cloud thins it. It comes and goes over ten seconds at the border.
- It is the same mist: in drifting patches, under a metre deep, only on water and a little over its bank. Paths, steps and faces above that are outside it, and lanterns stand over it.
- By night it begins 8 m from the eye and is whole at 26 m (by day 3 and 16 m), so that the edge one walks along stays clear.

**It goes in only if the cost holds.** `-only lowmist -shots`: World-e4 measured 0.14 to 0.18 ms, which is too much. All three TIME lines (`lowmist, marsh`, `lowmist, river`, `lowmist by night`) must now show under 0.1 ms between with and without. Over that: leave this patch out. It costs nothing new by day, and by night the same pass as at sunrise.

**Look at** `lowmist-night-rest`, `-bridge`, each `-played` and `-without`: lanterns, steps, the bridge's end, the bank and any drop must be as easy to see as without. If not, `NightMist` in `DayLight.cs` from 0.5 to 0.35. With `-nonightmist` the check must say FAIL at both places. A line LOOK "no water within 260 m" means the place was not tried, which is no pass.
