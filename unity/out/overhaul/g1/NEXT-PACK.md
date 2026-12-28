# The pack after F3 (G1), ready on paper

By cleanup-1-4, 28 December. **A game-only pack: 31 drafts, no land and no kit is built.** About 40 minutes of main's Unity, in a gap of the expansion's, once F3 is judged.

**On paper only.** On a throwaway copy of main at `28231a37` the 31 go on in this order with no conflict, and compile together outside Unity: game 0 errors, editor 0, packed game 0. A copy broken on purpose fails. **Not proven:** nothing was run in the game, no picture seen, no cost measured. The shaders were compiled only by their author, outside Unity. No draft touched a file with open edits when this was tried.

**Decided by the coordinator, 28 December:** `steam-lore` does not go into main before G1, because its saves 171 and 172 must be live on the website first, and the owner ships that at the very end. Main builds no lands for G1 either: the lands players get in the end are the expansion's.

If F3 takes one of its own patches off again (`camera-ahead`, `trees-bend`), try this order once more.

## 1. Left out

**Waiting for the owner's yes to their words** (they read `ledger/TO-READ.md`; the full words are in `prep/faults/*.words.md`):

| Draft | What waits |
| --- | --- |
| `second-act` | eleven short lines beside the use key |
| `page-open` | one line on the settings page |
| `known-keys` | a button on the settings page |
| `bare-screen` | two button names |
| `harbour-bell` | "Ring the bell" |
| `seat-ground` | six lines at quiet seats |
| `look-into-jars` | three prompts, ten lines |
| `bell-lines` | three lines; needs `harbour-bell` |

After a yes they go on at the end, in this order. Tried with the builder patches in as well: all eight go on and compile. Each can also go on by itself, but `bell-lines` only with `harbour-bell`.

**Waiting for something else:**
- `room-life`, `land-mines-sights`: with the kit build of the tenth part (`KIT-D2.md`), not read by me yet. `mother-hidden-room`, `lived-houses`: `steam-lore` only.
- `fire-bowls` and the camp's brazier: with the Battlefield's plan and a kit build.
- All plans in `prep/d2`: with the expansion.

## 2. The lands stay as they are in main

**None of the 31 needs a new land build.** No draft changes the builder or a land's plan, and every place, yard and seat they name is in main's plans or builder today. `loose-stone` finds its own ground, and `pens` its own animals. So none is left out for this.

The two files made from the built roads fit today's lands. Tried on 28 December against main's reports: `TownRoads.txt` PASS, `RoadLines.bytes` PASS. Run both again right before the pack:

    node unity/tools/town-roads.mjs --check
    node unity/tools/road-lines.mjs --check

If one says FAIL, a land was built since: run it without `--check`.

**Known faults of main's lands, no news in G1.** They stay until the expansion's lands come:

| What a check or picture shows | Land |
| --- | --- |
| Old Whiskers hangs over grass: `-only swimmers` FAILs | Willowmere |
| a house stands in the stele's foot: `site-stairFoot` | Cloudpiercer |
| the offering jar stands 28 m from where one searches: `marshUrn` | Blackwind Marsh |
| the step in the ground before the east gate | Azure Foothills |

Also known: earth shows through some shelter floors, above all in Red Dust (9 of 12), and the reef shark has no water in reach (Thousand Isles).

### With the expansion's lands

Looked up on 28 December, in the branch and in its working folder:

| Patch or line | On `steam-lore` | Still to do |
| --- | --- | --- |
| `shrine-jar` | in; Blackwind is built with it, its report names the jar at the end of the walk | the picture of `marshUrn` |
| `east-gate` | in (`GateLanding.cs`) | Azure was last built before it: build again |
| `carp-by-the-river` | in | Willowmere was last built before it: build again |
| `shark-by-the-lagoon`, `swimmers-way-round`, `shark-by-the-boardwalk`, `shark-further` | in | the Isles are built with them and still say "NO GROUND ... 0 spots would do". The shark needs a new idea, not a build |
| `exact-tells` | not in yet; the expansion puts it on once the Fens are built | read "STANDS IN" in the reports after that |
| the stele, `stairFoot` to `[8470, 3045]` | in the plan (working folder) | build Cloudpiercer |
| wells cut by a fence, Mirage | the expansion's Mirage has other fences: five wells are cut (1, 2, 4, 6, 7), so main's two new spots do not help. It has written a mend that leaves out field fence inside a place's own ground, in every land; not tried | `exact-overlaps.mjs --all` after the next Mirage build |
| a haystack in the bell temple's foot, 4130 E, 2955 N | on the expansion's list | look after Frostpeak's build |

## 3. The order

Put them on the files with `git apply`, not with `--cached`; one commit each. All are in `prep/faults/`.

**A. The game.** The check is `-savecheck lastlands -only <part> -shots` unless another is named. With the old-way switch a check must FAIL.

| # | Draft | Check | Old way |
| --- | --- | --- | --- |
| 1 | `beings` | none, helpers. Needed by 2 to 4, 6 and 8 to 13 | |
| 2 | `pens` | `pens` | `-emptypens` |
| 3 | `town-walkers` | `walkers` | `-nowalkers` |
| 4 | `divers-at-work` | `divers` | `-nodivers` |
| 5 | `guards-way-round` | `-savecheck life`, lines (trades) | `-notrades` |
| 6 | `herd-apart` | `apart`, then `-savecheck hunts` | `-throughherd` |
| 7 | `draws-larger` | `-savecheck hunts` | none |
| 8 | `dawn-bow` | `bow` | `-nobow` |
| 9 | `arts-at-nothing` | `atnothing` | `-artsatnothing` |
| 10 | `bystanders` | `bystanders` | `-nobystanders` |
| 11 | `own-things` | `belongings` | `-nothings` |
| 12 | `dark-back` | `darkback` | `-noback` |
| 13 | `clever-beast` | `clever`, on High | `-noclever` |
| 14 | `tail-room-2` | `buttons` (five FAIL on F3) | none |
| 15 | `map-plate` | `mapplate` | none |
| 16 | `isle-breathes` | `isle` | none |
| 17 | `star-floor` | `starfloor` | `-nostars` |
| 18 | `second-clue` | `clue` | `-noclues` |
| 19 | `loose-stone` | `loosestone` | none |
| 20 | `lone-flower` | `loneflower` | none |
| 21 | `fallen-star` | `fallenstar` | `-nostarfall` |

**B. Paint.** First look for "Shader error" in the build log. The check is `-savecheck views -views <h-paint.txt> -paint test:<name> -only <name>-`; the old way is `-nopaint <name>`, or `all`. If one is not liked, take its name out of `Names` in `Paint.cs`; do not take the patch out of the row.

| # | Draft | Name |
| --- | --- | --- |
| 22 | `paint-switches` | needed by all the rest |
| 23 | `stone-shape` | stone |
| 24 | `road-ruts` | ruts |
| 25 | `wet-banks` | banks |
| 26 | `mud-belt` | mud; needs 25 |
| 27 | `shade-moss` | moss |
| 28 | `thin-foam` | foam |
| 29 | `coral-colours` | coral |
| 30 | `lawn-patches` | lawns |
| 31 | `snow-drifts` | drifts |

Then `node unity/tools/sync-shared.mjs --fresh` and the pack, into a new folder. It is a full data build, because shaders change.

**When `steam-lore` meets these by hand:** `guards-way-round`, one line of `bystanders`, two of `own-things`.

## 4. All pictures in one list

**Judge these first; each may cost a draft its place:**

| Picture | The question |
| --- | --- |
| `divers-breath`, `-over`, `-below` | a diver, or a doll? If a doll, leave it out |
| `bow-down`, `-up` | a bow, or picking something up? |
| `darkback-<land>` (4), the Coast first | does it read as a living thing? |
| `isle`, `isle-afar`, `isle-on` | is the mist smoke or a breath? Does one stand in water at its lowest? Does the edge feel like a wall at its highest? |
| `loosestone-<land>` (4), `-pushed` | a boulder? Does it roll, or bump? |
| `lawns-air`, `-feet`, `-far` | spots as on a cow? Blades and ground alike? |
| `clever-track-1` to `-3`, `-watches`, `-goes` | are the prints seen at all? Does the tiger pop up or vanish? |

**The rest** (`lastlands-` stands before each name):
- People: `pens-<land>-feed`, `-lie`, `-near`; `walkers-<land>`, `-past`; `bystanders-show`, `-show-bout`, `-pills`, `-pills-puff`, `-pills-scolded`, `-shrine`, `-road`; `belongings-<who>`.
- Beasts and arts: `apart-<ground>-one`, `-two`; `atnothing`.
- Things: `starfloor`; `clue-<secret>`; `loneflower-shut`, `-open`, `-far`, `-night`; `fallenstar-falls`, `-near`, `-far`.
- Screen: `buttons` with `-large`; `mapplate`, `mapplate-land`.
- From other checks: `life-guards-meet`, `life-guards-after`; `hunts-kind-Rear-back`, `-Gape-back`, `-Lift-back`, `-Stamp-back`.
- Paint, all of `prep/views/h-paint.txt`, once plain and once with `-nopaint all`. Look hardest at `mud-fens` and `mud-fens-2` (is some green left?), `banks-fall`, the outer side of a dyke in Willowmere, and `drifts` while running (shimmer).

For the owner's ear: the thud of the falling star.

## 5. Costs: one quiet window, groups first

The limit is 0.1 ms for each draft alone, at the forest edge, and no garbage each frame. Do it the way of `f1/f2-cost.sh` (it waits for quiet and holds other runs), with G1 in place of F2.

**Step 1, the groups.** A new list of places: the 29 of `n16/frames.txt`, `edge-woods` of `d1/edge.txt`, and `drifts-stele`, `mud-fens` and `banks-willow` of `h-paint.txt` (the 29 have no snow and no river bank). Four ways by turns, three times each, one cold run thrown away. That is 13 runs; F2's took just under 4 minutes each, so about 50 minutes.

| Way | Compared with G1 it tells |
| --- | --- |
| G1 as it is | |
| G1 with `-nopaint all` | all paint |
| G1 with `-emptypens -nowalkers -nodivers -nobow -nobystanders -nothings -noback -noclever -nostars -noclues -nostarfall` | all people, beasts and things while nothing of them is near |
| F3 | everything, the paint's bigger shaders too: `-nopaint` does not show what their mere size costs |

**Step 2, same window, what the groups cannot see.**
- `lastlands -only pens,walkers,divers,bow,bystanders,belongings,clever`: each prints a TIME line of its own scene, with, without, with again.
- `views -paintcost lawns,drifts` at `edge-woods` and `drifts-stele`. These two are the likeliest to be dear.

**Step 3, only if a group is over 0.1 ms:** `-paintcost` with all nine names, or that group with one switch at a time. What is over alone goes off by its name, and the coordinator is told.

**No cost line of their own:** `herd-apart`, `dark-back`, `isle-breathes`, `star-floor`, `second-clue`, `loose-stone`, `lone-flower`, `fallen-star`. By reading they do little and only near by. Of these `herd-apart` is the one to time, at a full hunting ground with and without `-throughherd`. **Garbage each frame is measured by none of them.**

## 6. Before anybody starts

1. F3 is judged, and the expansion's Unity is closed or in a gap.
2. The two road files say PASS (part 2).
3. The owner has read the eight drafts' words, or they stay out.
4. The checks run on made-up saves only. `clue` and `darkback` say LOOK where the save has nothing to show; read those lines too.
