# The rest of the land faults: the plan

Written 2026-12-14, after the flooded buildings were fixed ([lands-audit/FLOOD-FIXES.md](lands-audit/FLOOD-FIXES.md)).
**Stages 1 to 7 are built (2026-12-14, released the same day); stage 8, the owner's walk, is left.** It covers what `npm run lands` listed in the website's sixteen
lands: 31 invisible walls, 4 blocked ways, 10 floating pieces and 273 walk-through spots. They come from about
55 models and places, so most are fixed once a model, not once a building.

The rules in [LANDS-AUDIT-PLAN.md](LANDS-AUDIT-PLAN.md) stand: everything players know stays where it is, no
land gets slower, and each fixed fault goes into the normal tests so it cannot come back.

## Order

| Stage | What | Clears | Size | Needs the owner first? |
| --- | --- | --- | --- | --- |
| 1 | Invisible walls: **done** | 31 | small | no |
| 2 | Blocked ways and floating pieces: **done** | 14, and the hanging boulders | small | no |
| 3 | Walk-through: the five commonest houses: **done** | 180 | medium | no |
| 4 | Walk-through: the other 28 models: **done** | 92 | medium | no |
| 5 | Forest trunks and rocks: **done** | not counted | medium | no |
| 6 | The camera at town gates: **done** | not counted | medium | no |
| 7 | What the audit did not look at: **done** | 37 pieces drawn by code, and herds, camera, outlines | medium | no |
| 8 | The owner's walk: **first five ready to walk** | unknown | one sitting a group | the owner walks |

## 1. Invisible walls (31): done

You stopped up to 9 m from anything drawn, because the solid shape was as wide as the model's widest part, high
up, and not its foot.

| Model | Where | How many |
| --- | --- | --- |
| Rock spires, two models | Valley of Wailing Souls 12, Cloudpiercer 8 | 20 |
| Palace towers | Blackwind Marsh | 4 |
| Sea stacks, the leviathan's skull | Leviathan Coast | 3 |
| Sinkhole, giant hand, cauldron, Kunlun's rear gatehouse | Blackwind, Battlefield, Ember, Kunlun | 4 |

**Built:** each of the ten models now has the shape of its foot (`FOOT` in `site.ts`), and Kunlun's rear gate can
be walked through. Between the hand's fingers and the skull's teeth is too narrow for a person, so those stay
shut. The sinkhole keeps its rim and its shut middle; only its empty corners opened.

**Checked:** the checker finds 0 left; a test fails if one returns; no door, spot, landmark, secret, hunting
ground or building moved; 576 walks up to these models and back, and nobody was caught; the Valley's frame
times are the same.

## 2. Blocked ways (4) and floating pieces (10): done

- **Blackwind:** the lane from the square to the lantern bridge ran through a stall and a hut. It now bends round them.
- **Red Dust (116, 38), counted twice:** a rock stood in the road. It moved 4.5 m east, beside the stone tower.
- **Ember Wastes (52, 0):** not a fault. The street ends at the town wall's tower. The checker now knows a street may end at a building.
- **Floating:** the ground is levelled under anything small that hung over a slope by more than 0.45 m (woodpile,
  barrels, two Willowmere fields, Kunlun's ruins). Levelling a ruin beside the granary put its ladder back on the ground too.
  The banners and the bridge ends stand on road banks, so they got a stone footing.
- **Hanging boulders:** the 20 rock spires stand 2.2 m deeper and the two sea stacks 1.2 m, so the boulders lie on the
  ground or break the water.

**Checked:** 0 left; two new tests fail if either returns; apart from the one rock nothing moved; 1,128 walks up to
these pieces and back with nobody caught; both roads walked both ways; Kunlun's frame times are the same.

## 3. Walk-through: the five commonest houses (180 of 272): done

You stand inside a porch, steps or a stone base that reaches 1 to 2 m past what stops you.

| Model | Spots | Lands |
| --- | --- | --- |
| Earth house | 73 | 4 |
| Apothecary | 31 | 15 |
| Fisher hut | 27 | 4 |
| Wine shop | 26 | 14 |
| Snow lodge | 23 | 3 |

It was more than porches: these models are drawn up to 1.7 m wider than their plots, so you walked into the walls.

**Built:** each of the five is solid where its walls, stone base, porch and steps stand (`FOOT` in `site.ts`), and grows
with its plot. A low front step you could step over stays open. Two lanes were bent round a corner they now met: Cloudrest's towards
Red Dust, and Blackwind's wine lane. No house moved.

**Checked:** 180 spots cleared, 92 left, nothing new; a test fails if one returns; every door, person, townsfolk
route, spot and secret is clear; 2,396 walks up to these houses and back with nobody caught; Red Dust's frame times
are the same.

## 4. Walk-through: the rest (92): done

Twenty-eight models. The commonest: market stalls 12, gates 10, bamboo houses 9, stilt huts 8, lanterns 6,
halls 6, auction houses 5, and 12 great trees. Then towers, pagodas and great halls, one or two each.

**Built:** each is solid where it stands (`FOOT` in `site.ts`). You still walk through a gate, but not its pillars;
past a lantern, but not its post; under a great tree, but not through its trunk, roots or hanging roots.

**Changed to make room:** two banyans in the Southern Wilds turned where they stand (8 and 24 degrees), so no root
hangs in a lane; two of Cloudrest's lanes start up to 2 m over, clear of a stall and a lantern; the village
stallholders stand a metre further out. No building moved.

**The camera:** it comes in when something solid is behind you. It now ignores thin posts, or it would jump at every lantern.

**Checked:** all 92 cleared, nothing new, so the checker finds no fault in any land; tests fail if one returns;
19,714 walks with nobody caught; Southern Wilds frame times the same.

## 5. Forest trunks and rocks: done

**Built in all sixteen lands and your own sect**, after a trial in the Southern Wilds: every trunk stops you, and
every stone or boulder over 0.6 m tall, 236 to 952 a land. You slide round them, and a roll goes round too.
Undergrowth, roots, low stones and a pine's skirts do not stop you. The camera ignores them, as trees already fade
out of its way. The code is `src/world3d/forest.ts`.

**Changed to make room:** one willow in Willowmere stood in the north path, and now stands 4 m west of it. Nothing
grows on the middle of a hidden place.

**Checked:** 2,873 walks in the Southern Wilds and 14,033 over all seventeen, nobody caught; every door, find, person, hidden
place and waystone reached before is reached now; frame times the same with it on and off (Azure Foothills, Ember Wastes,
Southern Wilds). Tests cover every land.

**Not changed:** monsters, followers and townsfolk still pass through trunks. So do you through a gathering tree.

## 6. The camera at town gates: done

In Blackwind, Ghostlight, Kunlun and the Southern Wilds the gate's roof hides half the view as you walk in,
and trees often come between the camera and you.

**The gate was drawn too small.** When the gates were enlarged, the village arch's place and its solid posts grew
and its drawing did not: you walked through the posts you saw and bumped into nothing 1.2 m outside them. It is now
drawn at its size (posts where you stop, beam 5 m up), in these four and the Venom Jungle, and the camera passes
under it. No camera change was needed, beyond ignoring its thin posts. The bigger gates elsewhere were looked at
in three lands and already frame the view.

**The trees.** Trees already faded, but by a ball at crown height, which a willow's hanging strands and a fir's low
boughs never touched. Each tree now fades by its own measured shape (`shapeOf` in `clearView.ts`), a bare tree by
its trunk, and the standing stones of the seven rocky lands fade too.

**Checked:** with a tree put behind you 60 times a land, the view was blocked 114 times in 240 in these four lands
before and 5 after (Southern Wilds 13 to 2, Blackwind 40 to 1, Ghostlight 37 to 0, Kunlun 24 to 2). Working it out
costs the same per frame (0.04 ms for 900 trees, timed on its own). 435 land tests, the browser test for a fading
tree and the land checker pass.

**Still in the way now and then:** big flowers, bridges and the sides of hills. Looking steeply down, a roof or a
gate over you still hides you.

## 7. What the audit did not look at: done

**Pieces drawn by code** (the checker now tests them too; it found 37 rows):
- Six ruins were waded through. You now stand on their floors, and climb the Cloud-Washing Steps by their steps.
- The fallen god's ribs stopped you in the empty middle of each arch and not at its feet. Now the reverse.
- Two steles, two statues, Venom's serpent sign, the gallery rails and all hidden places are solid where they stand.
- Walls that met a hillside ran into it and stopped you from inside the hill (Red Dust's toll yard up to 6.6 m).
  They now climb it, in four lands.

**Herds.** Beasts stood in walls and trunks (a fifth of the time in Blackwind) and got stuck behind them. They now
go round: none stands in one, and 98% of chases reach you. The Blackwater Crocodile King and the Sand Queen are too broad for a few gaps.

**The camera.** With your back to a wall it sat inside the building in 24,053 of 31,314 tries; now in none. It comes
over your eyes, and you are not drawn while it is that close. It ignores knee-high things.

**Outlines under water.** The mirrored water was left out of the ink's depth, so the ink drew round your legs. Fixed.

**The map, and the tour.** Every land was looked at from above beside its built plan: nothing is out of place. Four
views each of the square and the landmarks, 256 pictures, found nothing new.

**Checked:** the checker finds nothing in any land; 1,027 land tests and 5 browser tests pass; all 3,248 doors, spots,
landmarks, secrets, grounds, hidden places and pieces stand where they did; frame times the same with the water fix
on and off (Leviathan Coast, Thousand Isles).

**Left as it is:** sword graves and hanging vines are thin, and you pass between them. Leviathan's two piers start
under the sand bank. Followers and townsfolk still pass through trunks. Only Azure Foothills has paved streets.

## 8. The owner's walk

After stages 1 to 4, so the known faults are not noted twice. One land at a time with its report and pictures
open. Each note gets a number, then a fix sheet, as for the flooded buildings.

## When each stage is done

1. The checker's count for that fault reaches 0, or what is left is named with its reason.
2. A normal test fails if the fault returns.
3. Before and after: no door, spot, landmark, secret, hunting ground or building has moved.
4. Pictures of the fixed places, looked at.
5. Frame time before and after, in the land that changed most.

## Questions for the owner

1. **Should tree trunks and big rocks stop you?** Answered 2026-12-14: yes, in every land (stage 5).
2. **Your walk:** answered 2026-12-14: the first five lands together ([the walk sheet](lands-audit/OWNER-WALK-1.md)).
3. **Building footprints change how close you can stand.** Some players may have a favourite spot on a porch.
   Answered 2026-12-14: solid porches (stage 3).

## Planned elsewhere

- Speed: the walk's first-seconds stutter, hitches, catch-up and pages, in [PERFORMANCE-PLAN.md](PERFORMANCE-PLAN.md).
- Balance suggestions from players: [PLAYER-REPORTS-2026-12-14.md](PLAYER-REPORTS-2026-12-14.md).
- Animated cultivators and replacement icons: [CULTIVATORS-AND-ARTWORK-PLAN.md](CULTIVATORS-AND-ARTWORK-PLAN.md).
