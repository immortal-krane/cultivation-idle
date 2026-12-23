# The piers and the failing stories: causes and drafts (2026-12-22)
By the lands 9 to 12 session, from code, logs and the built ground files. **Nothing here is compiled, dry-run, built or seen in the game.** All three patches pass `git apply --check` together.

## 1. Tidewatch Pier fails its check. Cause: read
- The place to stand is written at the height of the ground: -1.5 m, the sea's bed, not the planks 1.5 m over the water (`leviathanCoast/Heart.unity`; `PutSites` in `FoothillsSites.cs`).
- `set-down-dry` (in since `67836a68`) refuses a sea bed under more than 1.15 m of water. So the game looks round and takes the shallows, 35 m off.
- **The earlier passes were false.** The check allows 1.2 m of height, so a pass at -1.5 m was somebody standing on the bed under the pier. The new rule is right; the written height is wrong.
- **Same fault waiting in Ghostlight Fens, for its next pack (read):** the Sunken Shrine (-2.3 m) and the Pool of Lights (-2.0 m). Suggested in its plan, with the patch below: shrine `"stand": 4.6, "floor": 0.8`; pool `"floor": 0.25`. The Bridge of Lanterns (-1.5 m) and the shrine's reliquary want a look too.
- **Mend: `stand-on-planks.patch`** (`FoothillsSites.cs`, `LandPlaces.cs`): a plan may give a kept place a `"floor"`, metres over the water. Lands without the word are unchanged.
- **Proof:** the Coast's kept places 0 wrong, and a picture with the planks underfoot.

## 2. Nobody can walk onto the piers. Cause: measured on the built ground, not seen
- Along each pier's own line, all 12 piers and quays of the Coast and the Isles end 5 to 26 m short of ground as high as their planks. The water between is 1.4 to 2.6 m deep; a walker stops at 1.15 m and steps up 0.3 m.
- **So a player on foot is stopped in the shallows. They do not fall.** Flying over and landing works (faults check, Pearl Quay).
- The boats' piers are among them: on foot one cannot reach the boat at the shore end, and whoever arrives by boat cannot walk ashore.
- Not measured: a way on from the side, or something built there that the plan does not name. Look at one pier in the game first.
- The ground file was read by its bytes; eight known heights came out within 0.5 m.
- **Mend: `pier-landings.patch`** (plans of the Coast and the Isles, both copies): a short boardwalk onto each of the 12, white stone at Pearl Quay; and Tidewatch's `"floor"`. Worked out with the boardwalk builder's own height rule: steepest 22%, no step over 0.2 m. After a review (`REVIEW-FINAL-ROUND.md`) the boards at the 11 wooden piers lie 2 cm under the planks they overlap, so that they do not flicker. The wreck and the divers' houses are left to flyers, as the owner chose.
- **Proof:** a dry run with no kept place moved, then in the game: walk from the shore onto Tidewatch Pier, Pearl Quay and one boat's pier, and off again.

## 3. "The Unpainted Boards", `bare`: a fault of the game. Cause: read
The words are offered within 8 m of the quay's middle. The shore is 21 m off and the way is cut by water 2.6 m deep. Mended by `pier-landings`. The check now also has 9 s to walk to a place, not 6: the quay is 13 m off, which 6 s barely covers. (`stories-check-reach`)

## 4. "Touch the Nose for Luck", `night`: a fault of the check. Cause: read
Offered within 14 m of the wreck; the check only walks, and the water stops it. The wreck is for flyers, and nothing in the story's rule asks for feet on the ground. **Mend: `stories-check-reach.patch`** (`StoryTour.cs`): the check flies there, for this step only. That a flyer is offered it is a guess until that runs.

## 5. "The Tamer Who Came South": a fault of the check. Cause: read
It needs the egg box found in the Southern Wilds. The check looks for the box only in the land it is in, finds none and goes on, so Lan Ruoxi rightly says nothing. **Mend: the same patch:** it goes to the Wilds, searches the box and comes back. That the story then plays is a guess until that runs.

## What has to be rebuilt
| Draft | Needs |
| --- | --- |
| `stand-on-planks` + `pier-landings` | **Leviathan Coast rebuilt**; the Isles are in the round already; then a pack |
| `stories-check-reach` | compile and pack |

**To ride along with the Coast**, drafted by another session (`55e3d3ff`): `seat-view`, then `coast-plan` (Stoneshelf's road, the green land, the seat facing trees), and `coast-backbone` (the bones, needs `--set coast`). They fit together with these patches, tried on copies. Without a draft: the jar in the jaw bone, lotus on dry sand, the tree and fern on Tidewatch's quay, the view point behind a tree. Low lanterns are a fault of many lands: leave them.

## Also: the divers' walks stop short of their decks
By the plan's numbers, 2.5 m at the house and 3.5 m at the boat house. Draft: `divers-walk.patch`, after `pier-landings`. Not tried; see `../insides/plans-9-12.md`.
