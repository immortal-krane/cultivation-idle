# A lamp that is not there gives no light (World-e8)

- **Files:** `Changed.cs`, `DayLight.cs`, `PondLife.cs`. No land build. Not compiled, not seen.
- **What is new:** the real lights and the moths ask whether the thing a lamp belongs to is shown. High Loosetop's bridges are dark on every night but the one of the lamps; the stops of the Ashen Wanderers are dark where the camp is not. It works in every land and for whatever comes and goes.
- **Frame time:** asked five times a second, and only of lamps near enough to be lit. Nothing is asked of a land where nothing is hidden. Where the paper hangs is worked out once for each thing.
- **Look at:** `views-e7-rest.txt`: campRidge-22, campFord-22; High Loosetop at dusk on a common day (no glow on the bridges) and with `-wallday 2027-08-08` (lamps and glow).
- **Known:** a lamp that always stands within half a metre of a hidden one goes dark with it.
- **Off:** `-lampsalways`.
