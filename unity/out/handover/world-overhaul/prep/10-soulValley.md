# 10 Valley of Wailing Souls: prepared on paper, 2026-12-21

Plan to use: `prep/plans/soulValley.json`. Views: `prep/views/soulValley.txt`, 27.
**Nothing was built, dry run or seen in the game.** Marks: **seen** = in a picture, **read** = from a report or code, **unproven** = needs the build.

Do first: apply `shared-homes.patch` and `border-country.patch`, then make and install `homesSoul` in full. The plan names that set; without it the build stops.

## Faults
Pictures: `batch-thousandIsles-…-frostpeak-views-soulValley/`, 2026-12-18 08:12. The land was rebuilt later (report 12-19 07:58), so look again first.

| Seen in | Fault | In the plan |
| --- | --- | --- |
| plumbank | neon green, yellow thatch, bamboo: a piece of Azure | duller green inside a wide in-between patch, trodden ground, `homesSoul`, planted bamboo off |
| to-willowmere | bare green lawn at the border | arch, halt, softer green |
| lampfold | log cabins, tall green firs, bright fields | `homesSoul`, ash ground; planted firs become dead trees |
| gorgeHead | straw roofs and small firs on violet ground | `homesSoul`, grey jade dust |
| wide, town, inwardCircle, lastWord | pale pink cherries among the plums | planted cherries become plums; wild ones **not cured**, see below |
| lastWord, ruinedYamen, inwardCircle | bright green ferns and flowers on dead ground | roadside ones go (`wayside: "dry"`); wild ones **not cured** |
| street, town | Lantern Rest is rows of like houses | cottages take the set, lamps and jars on open ground |
| stillPool | the pool is a flat dark disc | **not cured**: model, see below |
| to-frostpeak | snow meets grass on one line | arch, halt, and the `border` fade. The fade turns the ground's colour; whether it also softens the snow line is unproven |
| emptyArmoury | the camera is inside a dead tree | a new view point; the hall itself has not been seen |

No picture of the Azure border, the Nine Star halls or the thirteenth stone: they have not been seen by me.
Good, leave alone: violet ground, stone needles, the Circle, the great bridge, the stele.

## What the plan changes
- **Ground:** the main violet stays. Five patches: a wide blend, the green country, Plumbank, Gorgehead, Lampfold.
- **Trees:** plum and dead trees stay the land's look, so `blossom` is **not** set to 0: that would turn planted plums into willows. A swap list does the work. Frostpeak's tall and dark firs are still borrowed at its border, on purpose, so the two woods mix.
- **Houses:** `homesSoul` in four towns and the farms; Lantern Rest has `keep: "market"`.
- **Arches:** `soulGate` near each border: Azure (-1330, 1160 asked; the road is nearest at about -1327, 1189), Willowmere (-2214, 310), Frostpeak (-340, 2283). The three inner gates stay.
- **Border country:** a `border` entry (dead trees, plums, stones; ground fades over 160 m). Works only with `border-country.patch`.
- **Halts:** `haltAzure`, `haltWillow`, `haltFrost`, added last in `places`.
- **Lone places:** things round the Circle, Last Word, Empty Armour, the three pavilions and two Nine Star halls. The Circle's own ring is left clear.
- **Path** to the Circle's west pavilion: `grade` 0.22 (was 28%).

## House set draft
Read `art/blender/homes-soulValley/land.py`. Ash plaster, black timber, steep violet slate, pale lanterns, yellow charms. It fits. **Change nothing.** The plan's old `colours` list stays; none of its colours is one the set names, so I expect no double tint (unproven).

## Other recorded faults
- An old man crouches into a water vat (-2365 E, 806 N) and a guard into a woodpile (-1570 E, 1160 N). Both are in villages whose houses change; check again.
- Lifters brush barrels in Lantern Rest; session 15's wider gap should cure it.
- The Frostpeak road reads 25% at its steepest against a limit of 17% (report 12-19). Worth a look; not changed.

## Needs Blender or code, not in the plan
1. **Thirteenth stone:** still a stump prop, though it now stands outside the ring. Needs a hollow stone (PRIORITIES 13c).
2. **The Pool:** needs a mirror surface in `stillPool` that shows sky and stones and never the player. The words of the story do not wait for it.
3. **Wailing sound** near the stele: `Soundscape.cs`, no rebuild.
4. Wild cherry groves: the same `woods.grove` key as in sheet 9, set to plum here.

## Side stories
- Ready: `moonPool`, `lastWord`. The wailing sight is optional.
- Owner: whether the Nine Star halls get rooms. **My recommendation: not now**; the elders already talk.
- The seat named "among the plum trees" stands at -2392 E, 278 N now, not where the draft says. Stories go by name, so this is only a note.
