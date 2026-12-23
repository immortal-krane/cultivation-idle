# Cheap wins from the brief check: plan and drafts

2026-12-22, lands-6-8. On paper only: four patches here, **none applied, compiled or seen**. Code and one shader; each needs a pack and no land rebuilt. Nothing touches the save, rewards, pacing of the game, or a file another session has claimed.

## What was asked, and what was found

| Asked | Already there? | Here |
| --- | --- | --- |
| Smoke from chimneys | No | `roof-smoke.patch` |
| Steam over hot springs | The card for it exists (`Steam.shader`, `FoothillsMarket.cs`); I did not check which springs have one | nothing |
| Footprints in snow and sand | **Built** (`Marks.cs`, `Marks.shader`, commit `2014b606`): boots and the beast's paws in snow, wet sand, dry sand and mud. They last a minute, and show on the High setting only | nothing. The brief check's rows on this are out of date |
| Lights in the Fens that answer | Only at the Lantern Bridge (`Wonders.cs`) | `fen-lights.patch` |
| The tomb shows only at noon | No: its door is always bare | `noon-tomb.patch` |
| A boat seen to leave | No: the picture fades at once | `boat-leaves.patch` |

Left alone: water that stirs (prep-code), people and animals (living-world).

## The four

**1. Smoke over the roofs** (new `Hearths.cs`, `Smoke.shader`). Homes cook at dawn, noon and evening, each a little off the others and a third of them not at all; in Frostpeak a low fire is kept in all day. Inns, teahouses and Ember's restaurant smoke while open; the two kilns and four smelters always. Only the restaurant, kilns and smelters have chimneys, so a home's smoke comes out under its ridge, as it did in old houses. Homes that cannot be entered do not smoke, nor do rich houses. The Furnace Palace is not done.

**2. Lights in the Fens** (new `FenLights.cs`). After dark, up to seven pale lights over open water. They keep off a walker, go out for a runner, and to one who stands still they come nearer one by one, to 9 m. Out in a fight, on a boat, underground, and within 140 m of the Lantern Bridge.

**3. The tomb at noon** (new `NoonTomb.cs`). Sand lies in the doorway and runs down in the 18 s before 11:30, then comes back after 13:00.
- **Nobody can be shut in or out.** The door is a shut slab with no room behind it. The sand has no collider, and sinks away from anyone standing in the doorway.
- **Nothing is lost.** The find, the terror and its fight never ask about the sand. The side story *noonTomb* asks for 11:30 to 13:00, and the sand is right down for all of it.

**4. A boat that leaves** (`Ferry.cs`). A small sailing boat lies by each landing that has clear water. On the use key: a blink, the player is aboard, three seconds of sail, then today's fade and journey.
- About 4 s longer each crossing. The use key cuts it short after half a second.
- **Nobody is stranded.** Where no clear berth is found there is no boat and the crossing is today's. If the boat vanishes, the journey goes on. The player's body is switched off while aboard and given back by the same `Teleport` that sets them down today. The save takes no position while sailing, as now.
- No boatman and no wake.

## Cost of a frame (worked out, not measured)

| Patch | Drawing | Processor |
| --- | --- | --- |
| Smoke | 1 draw, 224 soft squares; none when nothing burns | the doors gone through every 0.9 s; Azure's and Ember's tiles looked through once as they load |
| Fens | up to 7 small draws and 1 light without shadow, Fens at night only | up to 7 short rays a frame |
| Tomb | 1 draw, 84 triangles, within 170 m; up to 3 bursts of dust for 18 s | next to nothing |
| Boat | 1 draw per landing within 110 m, plus its shadow | a search for a berth as a landing comes near, one distance each 0.6 s until one is found, 32 tries at most; under 700 rays in its worst frame: **the likeliest hitch, measure it** |

## Putting them on

`git apply` from the repo root, any order: no two share a file. On a throwaway index of HEAD all four go on and come off again and leave it as it was, also after `insides-great` and `living-world/1-people-mind`. They fit today's working tree too. They bring their own `.meta` files. Put them on one at a time, console clean after each; look for `Smoke.shader` by name.

## Checks, in the packaged game

1. **Smoke:** Frostpeak town and Cloudrest at 7:00, 14:00 and 18:00; one kiln, one smelter, the restaurant. It must rise from the ridge or chimney, not beside it, lean with the wind, and not flicker at the edge of sight. Hipped and round roofs are the ones to doubt.
2. **Fens at 21:00 by water:** walk at the lights, run, then stand still 30 s. None on land, in a tree or over a deck; none by the Lantern Bridge; none by day or in another land.
3. **Tomb at 10:00, 11:15, 12:00, 13:10 and 21:00:** doorway filled, running, bare, returning, filled, **the sand on the door's side**, with no gap or floating edge and the sand's colour right. Stand in the doorway through 13:00 and walk out. Find the place at 10:00. Start the terror at 21:00. Finish *noonTomb* at noon.
4. **Boats, all ten landings, both ways:** the boat sits in water and clear of piers and junks; list the landings with none. Cross once without a key, once cut short, once with the mount, once opening the menu while sailing. At the other side: walking, fighting and the use key all work. Close the game in mid-sail and open it again: one stands at the landing.
5. **Frame time** with each on and off, in Cloudrest at 18:00 and at Pearlhaven's piers (`-nosmoke` turns the smoke off).

## For whoever reviews

- Smoke starts 0.6 m under the top of the building's nearest model. A tall ridge ornament would put it too high.
- **Mended after `REVIEW-CHEAP-WINS.md`:** the tomb's sand now takes its place and direction from the model `tombMouth` itself. It took them from where one stands, and I had called that right. It was wrong: the last build moved that place 180 degrees round (`mirageSands-report.txt`, line 334), so the sand would have lain on the tomb's back. If no such model stands there, there is no sand and one warning in the log.
- Also mended: the sand reaches the lintel; the boat's berth is looked for along the middle too, one distance at a time.
- In `Ferry.cs`, look hardest at `Leave`: the player's `CharacterController` is off from boarding until `Teleport`.
