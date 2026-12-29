# The overhaul's patches for the last pack (prep-code)

Made on the tip of `steam-lore` (e7aea01e), 28 December 2026. They go on in the order of their numbers; `git apply` from the root of the project.
**Proven:** each goes on after the one before it, and with all fourteen in, game, editor and pack compile outside Unity with 0 errors (28 December; a copy broken on purpose was caught). **Not yet:** run in the game, shaders compiled by Unity.
**None of them needs a land, a room or the kit built again.**
The first fourteen were made for main's G3. Twelve are unchanged. `over-01` keeps this branch's two sound bars ("Volume of everything", "Wind, water and birds"). `over-05` also covers the lines that this branch's map card has more (MapScreen.Marks.cs, MapScreen.Places.cs).
What each one shows, its check and its pictures: main's `unity/out/handover/world-overhaul/prep/faults/F-ORDER.md`.

| Patch | Rows | Files | As before | Look at |
| --- | --- | --- | --- | --- |
| `over-01-i-settings` | L3630 | LastLandsTour.Settings.cs, Menus.cs | `-onelist` | `lastlands -only settings -shots`: large letters are large, two buttons side by side |
| `over-02-i-checks` | | LastLandsTour.Below.cs, LastLandsTour.Bow.cs, LastLandsTour.Divers.cs (checks only) | | |
| `over-03-j-foe-plate` | L3645 | HuntHud.cs, LastLandsTour.FoePlate.cs | `-tightplate` | `-only foeplate -shots`; the plate steps down when the line under the name grows |
| `over-04-j-order` | | LastLandsTour.SecondAct.cs, LastLandsTour.cs (checks only) | | |
| `over-05-map-card-line` | L3638 | Hud.cs, MapScreen.Marks.cs, MapScreen.Places.cs, MapScreen.cs, MapTour.cs | `-faint` | `map-check.py -pad -shots`: card-*; a place with many lines and a list of signs (new on this branch) |
| `over-06-h-ground` | L2456, L1881 | CracksHow.cs, Paint.cs, Banks.hlsl, Cracks.hlsl, GroundTerrain.shader | `-nopaint edge`, `-nopaint cracks` | the Isles' wet beach edge without squares; Ember's ground split into plates |
| `over-07-h-angry-wood` | L2855.1 | DayLight.cs, LastLandsTour.Wood.cs, Weather.cs | `-palewood` | `-only wood -shots`, also at 23:00: can the beast be made out? |
| `over-08-h-lanterns` | L1415 | Sway.shader, Sway.cs, SwayTour.cs | `-oldsway` | `-savecheck sway -shots`, once more with `-only frostpeak` |
| `over-09-h-clouds` | L2728, L1961, L2124 | SkyCloud.shader, LastLandsTour.Clouds.cs, LastLandsTour.Plumes.cs, SkyClouds.cs | `-nolowbanks`, `-noplumes` | `-only clouds,plumes -shots`: low cloud at dawn, snow off crests, sand off dunes |
| `over-10-h-petals` | L4164 | AirBits.cs, LastLandsTour.AirBits.cs, Wilds.cs | `-nopetals` | `-only air -shots`: air-petals |
| `over-11-h-sky-well` | L2752 | WellShaft.shader, LastLandsTour.SkyWell.cs, Wonders.cs | `-flatwell` | `-only skywell -shots` |
| `over-12-h-door-view` | L3064, L3549, L0905 | FollowCamera.cs, Hunts.cs, Walker.cs | `-straight` | the doors check on wtLoftHouse, wtDustTallHouse, crossTower: does the turn feel like a jolt? Then leave it out |
| `over-13-h-mine-cut` | L2976 | Underground.cs, Cave.shader | `-onecut` | the caverns' check `-shots` |
| `over-14-h-checks` | L1162, L1163, L3239, L4402 | ActsTour.cs, LastLandsTour.Answer.cs, LastLandsTour.Dusk.cs |  | `-only dusk-round` (20 min), `-only dusk-far`, `-only answer`, the acts check |

**The first round of checks** for these fourteen is drafted in main's `unity/out/overhaul/g3/` (`TURN.md`, `play.sh`), by lands-13-16. Its paths point at a pack `World-g3` that will not be made: turn them to the expansion's pack.
**In one long last-lands run** the sword stayed drawn after `atnothing`, and the bell, the jars and the motes failed for it. `over-04-j-order` puts the sword away between the parts and says a LOOK naming the part that left it drawn.
