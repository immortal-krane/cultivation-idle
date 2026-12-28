# The seven lands from Frostpeak to the Thousand Isles: what is still the expansion's

Written on 28 December 2026, after `lands-b-d-animals-lights-sounds.patch`. No diff this time, since the layouts are being worked on.
Nothing here was run through the layout tool.

## One row to paste

The bell that is poured at Verdigris Cut hangs at Ropewater and makes no sound (E210.2e, E210.r1). In `venomJungle.json`, at `ropewater`:

```json
"voices": [{"of": "bell", "spot": "bellPost", "up": 2, "pitch": 1.3, "every": [40, 90], "while": "bell"}]
```

`bell` is the change that comes once it is poured (`venomJungle:verdigrisCut.bell`). The bench at the Cut is too far off for it to be heard there.

## To be made by the generator

`src/steam/tasks/lands/frostpeak.ts`: `redSnow.deep`, `.jar` and `.lens` go in snow now as well (E143.3). `spots/shipped.ts` still has the old
weather until `ship-spots.mjs` runs. `gate.test.ts` (“what ships is what they said yes to”) is red until then. The difference it
prints is `ribsAlight` at the Withered Bone Gate, which is another land's; no word of the red snow has changed, only its weather.

## Wants code, smallest first

| Row | What | An idea |
| --- | --- | --- |
| E135.2 | Lowthaw's pond is open water in summer (`pondOpen`, wants `pondWater`, which the kit has not got) | `waters` at 3934.6/674.8 that takes `while`, and so needs no model |
| E215.r1 | Rings in the puddle at `hundredDrips`, the late drop out of step | `StirredWater` stirred at `drop1` and so on |
| E143.1a | Red on the snow at `redSnow`: marks `pink`, `rose`, `wine`, `deepest`, each redder than the one before | a flat stain laid by code, 5 to 9 o'clock |
| E363.1a | One vent of `emberVents` spits, the one that `spitFlag` shows | the smoke of `Flues.cs`, a short burst |
| E423.r1 | The water under the sand runs along its channel | the surface of `CaveWater.cs` moves one way |
| E420.r1, E442.r1 | Sand that carries one down; wind that pushes in the jump | a slow push while the course runs, off with the calm setting |
| E432.r1 | Shadows that go to and fro on the sheet while the play runs | flat dark shapes by code, no picture |
| E443.r1 | Some hundred birds on the ledges that rise together | one mesh, as `motes` are |

## Wants ground or pieces

- E130.2c: a flat rest with a seat half way up the Nine Hundred Steps, on the ledge of the second cliff stair.
- E159.1: Rod Terrace at 4314/3034 has no steps that hold. It is reached only by whoever flies.
- E219.1: Glowing Rain has light on wet nights and nothing by day: two fallen trunks along `longLog` and `splitTrunk`, and caps. The kit has neither.
- E441.1: the Lashed Market lacks 21 of its 41 boardwalk pieces.
- E372.2b, E146.1, E169.2, E367.1: lanes cut short, all in `FAULTS.md`.
- E430.1d: a green bed by the last furrow of Green Edge once the judgment with Ninewells is done: the kit has `vegBed`. It wants a place in the layout by `edge` first, and then one change in the second layer (`when`: `mirageSands:townGreenEdge.tenth`), which ex-lands-2 adds once the place is there.

## By land, for the one more build that each of the four gets

Frostpeak, Cloudpiercer and Ember have their own note, `lands-b-d-before-the-build.md`. The first patch is taken as applied.

- **Venom Jungle:** the `voices` row at Ropewater (above). Glowing Rain's trunks and caps (E219.1), if the kit gets them.
- **Leviathan Coast:** the Mended Junk's inside has two spots and 10 square metres of floor, and wants its compartments (E394.1a, the builder of
  the insides). The drowned street wants a named spot on its lowest floor, then a row of `waters` with `inside` and `swim` (E400.r1).
- **Mirage Sands:** a place for the `vegBed` at Green Edge (E430.1d). A spot for the `longBoat` in the Water Under the Sand (E423.r1). One bed
  in the Cool Cellar's caravanserai has no way from the door (E421.1).
- **Thousand Isles:** the 21 missing pieces of boardwalk at the Lashed Market (E441.1). One spot on the lowest floor of the cavern of E444, then a tide
  in step with `lung.in` (E444.r1). The nine flooded rooms of the Pearl Stair are not built (E445.r1): build them, or let them stay told.

## The beach of the House Under the Pines (E397.1e, E397.r1)

`lands-d-coast-beach-of-five.patch` against `scripts/spots-layout/leviathanCoast.json`. The marks `shore`, `beach`, `oars`, `out` and `still` lay beside the houses at 76 m,
and `lastPine` 12 m from the door. They go to the open sea:
- `lastPine` 9568/-345, `shore` 9604/-404, the other four at 9602/-411, facing 113, on nearly flat sand. Water deep enough for `shared-launch-swell.patch` begins 20 m out.
- A boat (`lakeBoat`) lies at 9597/-402 once "Back to the water" is done: `boatOfFive` in `more/leviathanCoast.ts`. Apply the patch before the Coast is laid out, or the tool
  sets the boat down beside the houses.
- The inlet at 9340/730 is 500 m nearer, but it is a pond of about 60 m. The open sea is 965 m on foot, falling gently (measured on the dry run of 24 December).
- Tried with the tool on a copy, 28 December, this place only: clean, 0 WRONG lines, and nothing else of the place moves. Whether a pine stands at `lastPine` is not known.
