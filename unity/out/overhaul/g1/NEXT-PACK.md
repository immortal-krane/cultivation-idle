# The pack after F3 (call it G1), ready on paper

By cleanup-1-4, 27 December, about midnight. **On paper only.** On a throwaway copy of main at `148520b7` all 38 drafts below go on in this order with no conflict, and compile together outside Unity: game 0 errors, editor 0, packed game 0. The same copy without them passes, a copy broken on purpose fails. **Not proven:** nothing was run in the game, no picture seen, no cost measured. The shaders were compiled only by their author, outside Unity. No draft touches a file that has open edits today.

Nothing starts before F3 is judged. If F3 takes one of its own patches off again (`camera-ahead`, `trees-bend`), try this order once more.

**One question for the coordinator first: does the expansion (`steam-lore`) go into main before this pack?** If yes, skip the land builds in part 2: the merge builds those lands anyway, and doing both builds them twice.

## 1. Left out

**Waiting for the owner's yes to their words** (`prep/faults/*.words.md`):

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

After a yes they go on at the end, in this order. Tried: all eight go on after the 38. Each can also go on by itself, but `bell-lines` only with `harbour-bell`.

**Waiting for something else:**
- `room-life`, `land-mines-sights`: with the kit build of the tenth part (`KIT-D2.md`), not read by me yet. `mother-hidden-room`, `lived-houses`: `steam-lore` only.
- `fire-bowls` and the camp's brazier: with the Battlefield's plan and a kit build.
- All plans in `prep/d2`: they stand on the expansion and on `land-stands`, which does not fit main.
- `shark-by-the-lagoon`, `swimmers-way-round`, `shark-by-the-boardwalk`: in the row below because they fit and compile, but they do nothing until the Isles are built. `shark-further` is for the Isles of `steam-lore`.
- `land-mends/9-goldsteps-boat`: with the Isles.

## 2. Lands to build first

**Four lands, once each, if the expansion does not come first.** By F3's clock about 10 minutes a land, 8 for the join and 25 for the checks: some 75 minutes of Unity. These patches throw no dice before the houses stand, so no house or door may move.

| Land | Why | After the build |
| --- | --- | --- |
| Azure Foothills | `east-gate`: the step in the hill goes, a trodden way leads from the gate to the road | "a step in the ground evened out at 297 E, 2 N"; walk it on foot and mounted |
| Blackwind Marsh | `shrine-jar`: the offering jar stands 28 m from where one searches | "its model stands at the end of the walk"; the `sites` picture of `marshUrn` |
| Willowmere | `carp-by-the-river`: Old Whiskers hangs over grass (failed on F3) | "went from ... to the bank at"; `-only swimmers` |
| Cloudpiercer | a house stands in the stele's foot. One line in its plan, `stairFoot` to `[8470, 3045]`. **No patch is written** | "come to from" without "90 degrees round"; `site-stairFoot` |

Willowmere and Cloudpiercer also get what F3's six lands have: finds where one searches, no earth through shelter floors, up to four more shelters.

**The other twelve wait, so that each is built once:**

| Land | Waits for |
| --- | --- |
| Red Dust | its new banners (`--set redland`), which need the land built. Until then earth shows in 9 of its 12 shelters: the strongest case for a fifth land if that kit build is far off |
| Ember Wastes, Frostpeak | their plans. Until then earth shows in two or more shelters each |
| Kunlun, Leviathan Coast | their plans. Their finds can be seen well enough today |
| Soul Valley, Ghostlight Fens | their plans; nothing small of main's own waits |
| Thousand Isles | the expansion's Isles, where the shark still has no spot; the Goldsteps boat |
| Mirage Sands | built today. Two wells cut by a fence, with the next build |
| Venom Jungle | built today. The Frog Pools, and the room under the Mother Tree |
| Southern Wilds, Fallen Battlefield | built today; their plans |

**After the lands and before the pack,** or people and ruts lie beside a moved road. Each again with `--check`:

    node unity/tools/town-roads.mjs
    node unity/tools/road-lines.mjs
    node unity/tools/shelter-roads.mjs
    node unity/tools/exact-overlaps.mjs

The first two come with `town-walkers` and `road-ruts`, so put those on first. If the merge brings other lands, all four are run then.

## 3. The order

Put them on the files with `git apply`, not with `--cached`; one commit each. All are in `prep/faults/`. No draft here needs a kit build.

**A. Builder, before the lands are built**

| # | Draft | Needs |
| --- | --- | --- |
| 1 | `exact-tells` | any land build: its report then says "STANDS IN" |
| 2 | `shrine-jar` | Blackwind built |
| 3 | `east-gate` | Azure built |
| 4 | `carp-by-the-river` | Willowmere built |
| 5 to 7 | `shark-by-the-lagoon`, `swimmers-way-round`, `shark-by-the-boardwalk` | the Isles built; after 4, in this order |

**B. The game.** The check is `-savecheck lastlands -only <part> -shots` unless another is named. With the old-way switch a check must FAIL.

| # | Draft | Check | Old way |
| --- | --- | --- | --- |
| 8 | `beings` | none, helpers. Needed by 9 to 11, 13 and 15 to 20 | |
| 9 | `pens` | `pens` | `-emptypens` |
| 10 | `town-walkers` | `walkers` | `-nowalkers` |
| 11 | `divers-at-work` | `divers` | `-nodivers` |
| 12 | `guards-way-round` | `-savecheck life`, lines (trades) | `-notrades` |
| 13 | `herd-apart` | `apart`, then `-savecheck hunts` | `-throughherd` |
| 14 | `draws-larger` | `-savecheck hunts` | none |
| 15 | `dawn-bow` | `bow` | `-nobow` |
| 16 | `arts-at-nothing` | `atnothing` | `-artsatnothing` |
| 17 | `bystanders` | `bystanders` | `-nobystanders` |
| 18 | `own-things` | `belongings` | `-nothings` |
| 19 | `dark-back` | `darkback` | `-noback` |
| 20 | `clever-beast` | `clever`, on High | `-noclever` |
| 21 | `tail-room-2` | `buttons` (five FAIL on F3) | none |
| 22 | `map-plate` | `mapplate` | none |
| 23 | `isle-breathes` | `isle` | none |
| 24 | `star-floor` | `starfloor` | `-nostars` |
| 25 | `second-clue` | `clue` | `-noclues` |
| 26 | `loose-stone` | `loosestone` | none |
| 27 | `lone-flower` | `loneflower` | none |
| 28 | `fallen-star` | `fallenstar` | `-nostarfall` |

**C. Paint.** First look for "Shader error" in the build log. The check is `-savecheck views -views <h-paint.txt> -paint test:<name> -only <name>-`; the old way is `-nopaint <name>`, or `all`. If one is not liked, take its name out of `Names` in `Paint.cs`; do not take the patch out of the row.

| # | Draft | Name |
| --- | --- | --- |
| 29 | `paint-switches` | needed by all the rest |
| 30 | `stone-shape` | stone |
| 31 | `road-ruts` | ruts |
| 32 | `wet-banks` | banks |
| 33 | `mud-belt` | mud; needs 32 |
| 34 | `shade-moss` | moss |
| 35 | `thin-foam` | foam |
| 36 | `coral-colours` | coral |
| 37 | `lawn-patches` | lawns |
| 38 | `snow-drifts` | drifts |

Then `node unity/tools/sync-shared.mjs --fresh` and the pack, into a new folder. It is a full data build, because shaders change.

**When `steam-lore` meets these by hand:** `guards-way-round`, one line of `bystanders`, two of `own-things`. For 1 take `exact-tells.steam-lore.patch`; 2 and 3 are there already.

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
- After the lands: `sites` of `marshUrn` and `stairFoot`; the east gate (`f3/look-a.txt`, `look-b.txt`); `swimmers`.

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

1. F3 is judged, and the coordinator has answered the question at the top.
2. Somebody writes the one line for Cloudpiercer.
3. The owner has read the eight drafts' words, or they stay out.
4. The checks run on made-up saves only. `clue` and `darkback` say LOOK where the save has nothing to show; read those lines too.
