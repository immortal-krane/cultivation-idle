# A second look at lands 9 to 12

Written 2026-12-22 by a session that built none of them. I looked at every picture at full size, wrote my list down and sent it before opening the maker's list.

- **Pictures, 178, all from the first round:** Leviathan Coast 49, Soul Valley 36, Venom Jungle 37, Thousand Isles 32, in
  `unity/out/batch-leviathanCoast-soulValley-venomJungle-thousandIsles-views-<land>/`, and 24 of the hidden finds in `unity/out/overhaul/n12a/finds/`.
- **Nothing was run or changed.** No game, Unity, Blender, build or test. A still picture cannot show movement, sound or feel, so none is claimed.
- Names below are picture names in the land's own folder. "Read" means I read the cause in the code, the plan or a report. "Guess" means I did not.
- **Weight:** *spoils* the place, *noticeable*, or *small*. **New** means it is in neither the maker's own list nor the records. **Agent** means only the maker's sub-agents had also written it down, and it was still to be weighed.
- **Cost:** *land* = that land built again, *kit* = models built again in Blender, *pack* = only a new pack.

## The short answer
The four lands each have a look of their own now, and the houses do most of that work. Pearlhaven, Lantern Rest, Nineleaf Camp and Tidewatch are good.
What spoils them is a few landmark models that break up close to, a find nobody can see, and things standing before the place one came for.
Most of the worst already have a mend drafted. The largest thing with no mend is the plum blossom, because it is all over Soul Valley.

## The stories and the named people, looked at 2026-12-22, evening
From the 15:52 pack: `storycheck/n12a/` (26 of 27 pictures) and `folkcheck/` (the 16 made at 16:55). Looking and reading only, nothing run. Story names are short: `barefoot-end` is `venomJungle/story-barefoot-end.png`.

**The short answer.** The words are good and most scenes carry them. What weakens them is that the thing the words speak of often can't be seen at that moment.

**Ranked**
1. **The Mother Tree is still torn, and it is the end of a story. Spoils. Known, mended in `efdabe68`, not in this pack.** `barefoot-end`: grey boards in sheets under "She gives to those who come on foot." Look at this one first in the next pack.
2. **Poor houses in five lands will stay dark at night even with `poor-windows`. Noticeable. New; read in the code, not seen in a picture.** Soul Valley, the Coast, the Isles, the Fallen Battlefield and the Fens.
   - *Cause:* the list of windows that glow (`WindowGlow`, `KitStreet.cs` line 181) knows the name `kitBars`. A land whose houses have a `wood` colour names them `hmBars` and the colour instead (`homes.py`, line 80). The five sheets in `art/models/steam/kit/sets/` hold such a name; Soul Valley's finished light picture shows only the `kitBars` window lit.
   - *Fix:* let the list also take `hmBars\w+`, treat it as `kitBars`, and give the light pictures a new name (now `Glow2`) so the old ones are not used again. *Cost:* land, for each of the five, then pack.
3. **The player stands in front of the find as its last words show. Noticeable. New.** `hunterBack-end`, `diversPearl-end`, `wentDeep-end`, `cutYourOwn-end`: "She is still holding it", and one sees the player's back. *Fix:* swing the camera to one side for a closing line, or end the walk a step to the side. *Cost:* pack. It may be partly how the check places the player.
4. **The words name what the seat does not show. Noticeable.** `countStones-circle`: twelve stones are described, and the view is an empty meadow. New. `beforeStorm-wait`: "A clear sky. Out on the black sand, something bronze catches the light", with a grey sky, and trees where the sand should be; the same wood as finding 4 of the Coast below. *Fix:* turn the seat or move it; for the Coast, a `clear`. *Cost:* land; the words alone, pack.
5. **"No beast, no saddle", with the tiger standing beside the seat. Noticeable. New.** `barefoot-seat`. *Fix:* send the beast off for that beat, or say only "no saddle". Pack.
6. **The Pool Without a Reflection is a black lid. Noticeable. The flat disc is settled; this part is new.** `moonPool-look`: the words say the water is clear, but it is solid black, the player stands on or in it, and their shadow falls across it. *Fix:* no shadow on it, and stop the player at the rim. Pack, if it is only the shader and the step.
7. **The lowest tide is still waist deep. Noticeable. New.** `lowestTide-low`: a fine night scene, but "The water is down" is said with the sea at the player's waist, and the lintel it speaks of is behind the words. A thick white band of foam lies across the front (drafted). *Fix:* stand the player on the bar, or drop the sea further. *Cost:* read the beat first.
8. **The hollow tree has no hollow in sight. Small. New.** `grandchildren-tree`: smooth root and bark, and nothing moving in it. From another side it may show.
9. **The sea lies on the sand in cut squares. Small. Known (square steps).** `diversPearl-end`: thin sheets of water with straight sides, close to the camera.
10. **The jungle's roots cut across the view. Small. New.** `folk-tuobaYe`: a great flat root goes through the tiger.
11. **The tiger's tail dips into sloping ground and its tip lies loose. Small. New.** `cutYourOwn-steps`, `unpaintedBoards-dusk`; also in lands 6 to 8.

**The checks' own misses** (`stories.txt`): Coast 2 of 20, Jungle 1 of 15, Isles 2 of 14, Valley none of 15. Both of the Coast's follow from not being able to stand at Tidewatch's pier; `pier2/site-tidewatchPier.png` shows the player set down in the shallows beside it. A newer check lands a flyer on Pearl Quay's planks well, `faultscheck/faults-pier.png`.

**The people.** 15 of the 16 stand where one can meet them, clear of walls, each in clothes of their own; the sixteenth, Mo Gang, is in the note for lands 6 to 8. The best meetings: Shang Yinniang by the piers, Xuan Ji and Hua Mian at the Nine Star halls, Ba Tieshan before the hall of Myriad Beast Mountain. The three met on the Battlefield of Fallen Gods stand on one flat red from edge to edge, `folk-qiaoWanqing`, `folk-weiZhaoyan` (known for that land).

**Good:** the island that breathes, `islandBreathes-breath`, the best scene here, a turtle at first glance; thirteen stones, one with its back turned, `countStones-end`; the notes that stop in the middle of a line, `masterEdge-end`; the idol's bowl, empty at dawn and full at dusk, `venomGoes-dawn-0600-near`, `venomGoes-dusk-1900-near`; the boats at dusk, `unpaintedBoards-dusk`; the Weeping Stele, `lastWord-read`.

## The maker's own list: I agree
Found by both of us, each on our own:
- **Coast:** the backbone in separate pieces, `bones`; lotus on dry sand, `finds/coastChest-s`; the jar half in the jaw bone, `finds/coastUrn-s`.
- **Valley:** lime bushes, `circleWest`, `pool`, `b-frost`, `yamen`; Lampfold's firs, `lamp-st1`, `lamp-st2`; stones open at the top, `circle`, `finds/soulStones-s`.
- **Jungle:** the Mother Tree's torn boards, `mother`; the finds one cannot see, `jungleHollow`, `jungleBones`; the sunk jar, `jungleUrn`; Mistpen's lawn, `penA`.
- **Isles:** the tree before the palace, `stair`; the gap in the divers' boards, `divers-turn`; the sand fins, `eastPagoda`; the stepped shore, `finds/isleChest-s`.

**Where I correct my own message.** I gave `jungleHollow` and `jungleUrn` as faults with no mend. `finds-at-edge.patch` is written for them; it changes the builder, so the cost is still a land.
I thought the open stones might only be the camera. They are not: `leaning-stones.patch` gives the cause, faces turned inside out on a stone that leans. Kit.
`mother` is mended by `wide-models.patch`: kit and pack.

**Waiting in the working files, not yet built:** no bushes and no green firs in Soul Valley's plan, and a clear forecourt at the palace in the Isles' plan.

**Added later the same day, from the maker's message:** mends are now also written, not built, for the hidden nest, garden and pools (6), the palace forecourt (10) and Netmend's halt (11).
The Coast is not being built again this round, so its findings wait.

## The five fixes most worth doing, with no mend when I looked
| # | Fix | Why | Cost |
| --- | --- | --- | --- |
| 1 | The plum blossom (finding 1) | It is Soul Valley's own tree, and stands in most of its pictures | Kit |
| 2 | The leviathan's backbone (2) | The Coast's greatest sight hangs in pieces | Kit |
| 3 | Stoneshelf's road and slot (3) | One walks into the village at roof height | Land |
| 4 | Trees before the nest, the garden, the pools and the bones' seat (6, 4) | Four places one goes to for the view, with no view | Land (plan) |
| 5 | The gap in the divers' boards (9) | A walk over water with a hole at its turn | Land |

## Soul Valley

**1. The plum blossom is made of large cut lumps. Spoils, close to. Agent.**
`plum-st1`, `stele`, `green-edge2`, `b-willow`, `b-azure`, `country2`, `lastWord`.
- *Player notices:* from a street or a halt the flowers are big flat shards of pink paper. From far off the same trees are lovely.
- *Cause, guess:* the model has few, large blossom pieces, made to be seen from a distance.
- *Fix:* smaller and more blossom pieces on the near model only. *Cost:* kit. Watch the frame time: this is the land's commonest tree.

**1a. Smaller things.**
- `yamen`: a tree stands before the front. Land. New.
- `armoury`: plain stepped blocks; no roof or door in view. Noticeable. Agent. The maker reads it as a ruin, and it may be meant so; then it needs broken edges to say it. Kit.
- `quietCairn`, `lastWord`: partly hidden by a dead tree or a branch. Small.
- `green-edge`, `green-edge2`: a thin dark line across the road, and a grey smear where its edge drops. `green-gate-back`: two violet smudges by the gate's foot. Small. Agent. *Guess:* the strip hung along each border (`faults.md`, section 21) for the first.
- `gorge-st1`: a straw-roofed store, where the sheet asks for no straw roofs. Small. Agent.

## Leviathan Coast

**2. The backbone hangs in pieces. Spoils. Known to the maker.** `bones`; far better from the air, `bones-air`.
- *Player notices:* from the beach the back bones float in a row with sky between them, joined to nothing. *Fix:* bring them together, or join them with ribs and sinew. *Cost:* kit.

**3. Stoneshelf's road and its slot. Spoils the way in. The slot was known on paper; the buried house: Agent.** `stone-st1`, `stoneshelf-slot`.
- *Player notices:* the road runs so high that the left house is buried to its eaves. The slot to the lookout is a raw ditch, with roots and a boulder sticking out of its sides.
- *Cause:* the slot, read: 38 m long and up to 5.4 m deep (`regions/09-leviathanCoast.md`). The road, guess: held up to its slope while the plot beside it stays low.
- *Fix:* lay the sides back, as `mounds` did on two roads in the jungle, and level the first plots with the road. *Cost:* land.

**4. The seat that faces the bones faces a wood. Noticeable. Agent.** `seat-bones`.
- *Fix:* a `clear` between the seat and the beach. *Cost:* land (plan).

**5. The Coast still reads as a summer meadow. Noticeable. New for the ferns and flowers; the maker's agents also found it too green.**
`salt-trail`, `halt-ferry`, `pagoda`, `seaPavilion`, `country2`, `wide`, `finds/coastBones-ne`.
- *Player notices:* green lawn, ferns and flowers right up to the shore. The sheet asks for dull salt grass, and for roadsides without flowers.
- *Cause, part read:* `woods.bare` 0.2 keeps flowers off bare sand only, so all the grass keeps them, and the plan's border names bushes and plants too.
- *Fix:* fewer flowers and ferns over the whole land, and a greyer grass. Soul Valley's new `"bushes": 0` may serve here. *Cost:* land.

**5a. Smaller things.**
- Tarred boards look navy blue, `rib-st1`, `salt-st2`. In the Valley too, `gorge-st1`. Agent. A browner black. Kit.
- The roof stones show from the air as rows of white dots, `rib-air`, `gull-air`, `stone-air`. New. A darker stone. Kit.
- `slip`: the tent is a blank sheet. Small. New.

## Venom Jungle

**6. The thing one came to see is hidden. Noticeable. Agent.** `nest`, `garden`, `pools`.
- The sheet asks for exactly these to be clear, and the plan has thinner clearings before two of them already. *Part of it may be the view point:* these views stand at a worked-out spot. Check on foot before moving trees. *Cost:* land (plan).
- `finds/jungleBones-s` stood 40 m off, so whether the remains themselves are hidden is not known. It needs a new view first.

**7. The border gates are red town gates. Noticeable. Agent.** `b-battle`, `b-battle-back`, `b-mirage`, `b-mirage-back`, `b-war-east`, `b-war-west`.
- *Cause, read:* it is the right model. `reedGate` in `mire.py` is drawn as "a red memorial gate under black tiles", made for Blackwind, with a board for the depth of the flood.
- *Fix:* a gate of its own for the jungle: bamboo posts, a thatched top, creepers. Changing `reedGate` itself would change Blackwind and the Fens. *Cost:* kit, then land for the new name.

**8. Smaller things.**
- Wide plain lawn at `sectHall`, `idol`, `penA`, `hollow`: a park more than a deep jungle. Noticeable. Agent. Darker ground and more low growth. Land.
- `sectHall`: the name board is blank. Agent. Kit.
- Giant trees' roots end in flat grey plates, `cut-pens`, `country1`, `b-mirage`. The maker saw them hang clear on slopes. Kit.
- Few houses in the camp stand on stilts, though the sheet asks for it, `camp-st1`, `camp-st2`. They look good as they are. I would leave them. Agent.
- `b-battle-back`: the road's edge by the sea ends in sharp slabs, much like the fins at `eastPagoda` in the Isles. Agent. Land.
- `hollow`: a plain brown stump with a small dim door. Small. New.

## Thousand Isles

**9. The divers' boards have a gap at the turn. Spoils that walk. Known to the maker.** `divers-turn`.
- *Cause, guess:* two straight walks meet at 8690 E, -2512 N with no corner piece, as the stone walks of lands 6 to 8 did. *Cost:* land.

**10. The palace forecourt. Noticeable, beyond the tree. New.** `stair`.
- The paving stops short and leaves striped lawn before the steps. The waiting mend takes the tree away; look again whether its lane also covers the lawn. *Cost:* land, the same build.

**11. The halt at Netmend is crammed. Noticeable. Agent.** `halt-net`.
- The sheet warned of it: a house stands 6 m off. The player stands against the notice board, with the fish rack and people round it. *Fix:* fewer pieces, or move the halt along the road. *Cost:* land (plan).

**12. Smaller things.**
- The arches are grey-brown brick; the sheet asks for pale stone. `arch-west`, `arch-ring`. Agent. Kit.
- A bush stands in the arch, `arch-east`. New. Land.
- Brown board sheds among the white houses, `gold-st2`, `ring-st2`. Small. Agent.
- The island reads as a turtle from `isle-near` and `seat-breath`, but its shell is one smooth green mound. A few shell plates would settle it. Small. New. Kit.
- `coral-seat` does **not** show the turtle island, though the sheet asks for it. My message to the maker said it did; I looked again and was wrong. View point. Agent.

## In more than one land
- **Lanterns too large and too low.** They fill the view at head height: Coast `town-net`, `salt-st1`, `stone-st2`; Valley `arrive`, `lantern-night`, `gorge-st2`; Isles `town-palace`. Noticeable. Known from lands 6 to 8.
- **Square steps along the shore,** Coast `finds/coastChest-ne`, Isles `finds/isleBones-s`, `finds/isleChest-s`. Small. Known from Mirage.
- **Blank boards and stones** wherever there should be writing. Small. Signs are in the records already.
- **"You have not made the journey"** still shows at places one stands at, `pools`, `finds/isleChest-s`. Known and drafted (`finds-on-foot.patch`).

## The hidden finds
| Find | Verdict |
| --- | --- |
| `isleChest`, `isleUrn`, `isleBones` | Very good. Coral and shells round them |
| `soulCairn`, `soulUrn` | Very good, clear from both sides |
| `coastBones` | Clear, but it lies on plain grass, not on a shore |
| `coastUrn` | A fine idea. The jar is partly inside the jaw bone, whose hinge ends are open and ragged |
| `coastChest` | Good, but for the lotus on dry sand |
| `soulStones` | The box shows from the south only. The stones are open at the top; mend drafted |
| `jungleUrn` | Sunk in the idol's step, though it can be opened; mend drafted |
| `jungleHollow` | **Never seen:** it is inside the great trunk; mend drafted |
| `jungleBones` | **Can't be judged:** the first view is inside a tree, the others too far off |

## What looks good
- **Coast:** Tidewatch and its harbour (`town-air`, `quay`), the bones from the air (`bones-air`).
- **Valley:** Lantern Rest, best at night (`lantern-night`), the soul gates, the ring of stones (`circle`) but for the open tops.
- **Jungle:** Nineleaf Camp by day and night (`camp-st1`, `camp-night`), the river houses (`fern-quay`), the old war road's halt (`war-halt`).
- **Isles:** Pearlhaven by day and night (`town-pearl`, `town-night`), the harbour bell (`bell`), the view from `coral-seat`: a lighthouse, sea stacks and far hills. The best of the four lands.
- **Log cabins** are gone from the villages of all four, and the pink cherries with them, but for one far across the water in `b-battle`.

## Could not be judged
- **View points to move:** Coast `towerBeach` (behind a tree); Jungle `cut-pens`, `cut-mirage-back`, `jungleBones`; Isles `arch-east` (far off), `isle-from-lotus-seat` (the island is a low far hump).
- **Not pictured at all:** a lighthouse close by, the wreck's bow, the insides of halls and caves, rain, and whether the island moves.
- **Many lone-place views** stand at a point worked out from the building's front, not on a path. They show the place, not how one comes to it.

## Left out on purpose
- **Settled:** the still pool's flat disc, the hanging garden without a garden in a tree, the wreck reached only by flying, no jade cutting.
- **Drafted already:** dark barred windows (`poor-windows`), a tree hiding an arch (`arch-trees`), shopkeepers, caves, the thick white foam (water shader, all lands).
