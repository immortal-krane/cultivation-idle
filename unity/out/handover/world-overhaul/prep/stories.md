# stories.patch

19 side stories for lands 5 to 12, typed into `Assets/Scripts/Game/Stories.Book.cs` (31 before, 50 after). Written on paper
2026-12-21. It compiles in a copy. **Nothing is applied or played.** Checked by reading: ids, seat names, directions and distances
against the code, the plans and each land's last report. `QUEST-DRAFTS.md` is unchanged.

Order: with the other three, see `small-fixes.md`. It touches one file nobody else's patch touches, so it can go in alone.

## In as drafted (6)

`yearlyMeasuring`, `teaHundredPills` (Ember), `sagesBreath` (Frostpeak), `swordsHum` (Kunlun), `beforeStorm` (Leviathan),
`grandchildren` (Venom).

## In with a fix (13)

Several drafts gave a reach of 3 to 8 m. A read, a look or a step is measured from the **middle** of the thing, and the
place one stands is often farther out than that, so those lines could never have shown.

| Story | Changed | Why |
| --- | --- | --- |
| `cutTheirOwn` | reach 4 to 25 m | one stands 23.5 m from the crater's middle |
| `bellRingsOnce` | "the snow stops" out; the bell is tilted in the lake, crown up | that beat needs a sky with no snow; the model is not "mouth up" |
| `wentRound` | tracks go "north and east" | the bones are north-east |
| `bellPutDown` | "half sunk, wet, and cold" to "three men high, and no clapper in it" | the model hangs dry in an arch. The website's lore says half sunk |
| `noonTomb` | the shadows no longer point to the tomb; noon "pulls" that way | by `DayHours.cs`, noon shadows fall north-north-west; the tomb is west and a little south. The tomb is also always drawn, so "they say" you would not find it later |
| `sameWell` | "in between" to "along the shore, south-east of here" | where the chest is, from Saltferry |
| `facesOasis` | reach 4 to 13 m; no wheel ruts; the last line names no far view | one stands 11.5 m off; no ruts are modelled; the seat sees 56 m |
| `hunterBack` | "a dark shape" to a place far off | the bones are 865 m from the seat |
| `lowestTide` | reach 8 to 32 m; gate "south" of the black sand | one stands on the shore, 28 m off; the gate is south-east of the bones |
| `moonPool` | reach 4 to 10 m; dusk is at the pool, not the seat; lines name no sky or star | one stands 8 m off; the seat is 1.1 km from the pool; the drawn water shows nothing. The lines also fit a real mirror later |
| `lastWord` | reach 3 to 7 m | one stands 6 m off |
| `wentDeep` | seat "above the pens", "past the pens" | the bones are north-east, 3 km from the drafted seat to the south-west |
| `islandBreathes` | seat "across from the island" | the drafted seat does not face it. **The new seat is only in `prep/plans/thousandIsles.json`**: until that plan is built, the last beat cannot show |

## Left out

| What | Why |
| --- | --- |
| `lookUp`, `touchNose` | `lookUp` waits on a model (a garden in a tree). `touchNose` is typed since, in `stories-models.patch` |
| `unpaintedBoards` | the quay has no bare boards to look at. Its 6 m reach is also too short: one stands 21 m off |
| Chains C1 to C4 | as asked |
| Lands 13 to 16 | not in this task |

## Not proven

- That it compiles.
- `yearlyMeasuring`: that the giant and the town can both be seen from the pass seat.
- `sagesBreath` (fog), `swordsHum` (hum), `bellPutDown` and `bellRingsOnce` (a note heard): words only, or whatever the place's
  own sight already does. No new sound or sight is added.
- `bellRingsOnce`: the bell's standing place is 64 m off on the shore. By the code, being there finds it. Try it.
- `midnight` in `noonTomb`: the moon's shadows do fall another way than noon's (read, not seen).
- Seats, bones and chests can move when a land is rebuilt from its new plan. Look again at the numbers above then: in
  the new report, "is come to from" gives the standing place.

## How to check after a build

1. Play each land with the story tour (`-stories`), then `python unity/out/handover/stories/story-check.py <run> <land>`.
   Beats added: Ember 10, Frostpeak 6, Kunlun 8, Mirage 10, Leviathan 9, Soul Valley 8, Venom 6, Isles 3. All should
   PASS; LOOK on a townsperson's line means nobody was free, so run again.
2. By hand, the ones whose reach changed: stand where the place is found and see that the key is offered (`glass`,
   `lintel`, `low`, `look`, `read`).
3. The 31 old stories must still pass. Their lines are not changed.
