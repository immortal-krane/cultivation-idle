# Known issues

One line each; the audit named holds the detail. "Seen today" means on the 2026-12-18 build with my own eyes.

## F1 and F2 (packs of 26 December 17:49 and 27 December 05:20)
**Mends ready on paper for the next pack** (`unity/out/overhaul/f2/NEXT-PACK.md`):
- F2 only: the two lines on a menu button touch, on every craft page.
- The camera comes too near for 0.2 to 0.5 s in small houses: 17 kinds of room on F2, 10 on F1, and one room of each divers' hut.
- A closed white loop of foam in a pond of the Southern Wilds (7942 E, -6432 N). Old.
- Some sharks and carp lie where there is no water to swim in. Old.

**Not mended:**
- The game crashed once on F1 (27 Dec 12:08, 0xc0000005 in `UnityPlayer.dll`, while Unity chose what to draw), right after the far jump from Soul Valley to the Leviathan Coast. Not again in 160 such jumps. Cause not found; the report is in `F:/AscendantDao-packs/f1-crash-27-dec`. Another crash than the one of 22 December.
- Frostmarch Hold: the ice meets the shore in square steps, plain to see on foot and from the air.
- Hard lines of foam follow stone blocks a little way out (Tidewatch Pier and others). Old, the water's own look in every land.
- Cloudpiercer, north: a thin green sliver of ground stands up beside a pillar's foot.
- The Banner That Will Not Fall: its four loose rags are not seen in the films, and nothing moves. Cause not looked for.
- Trees do not visibly sway, in calm or storm. No prints are seen in Mirage's sand; in snow they are.
- Nobody was at Cloudrest's training ground in 60 pictures.
- The giant trees are smooth brown until Venom Jungle and the Southern Wilds are built again.
- A dotted row of pinholes along some seams of the war camps' tents.
- Venom Jungle's terror sometimes finds no way round a wall and goes home. Old, chance.

## E1 and E1b (packs of 25 December 17:46 and 26 December 12:29)
- Thousand Isles, by the lair: a dark, square-edged ledge in the beach. Not mended; in the Isles' next build (`prep/d2/thousandIsles.md`).
- Lake pagoda: at dusk a man stands on a floor cushion. Several shops' upper floors are bare round the stairs. Both also on D1.
- The camera can end inside a tree trunk, which then looks cut open. Also on D1.
- The camera comes too near for 0.2 to 0.9 s in some small houses, two or three farmhouses among them.
- A terror whose way home is blocked waits where it is while one looks at it, and is at its place only once nobody does.
- No person with a lantern came on the Foothills' heights within a minute; in Frostpeak and Red Dust one did.
- One picture of 62 ms at Mirage's lamp in one run of three, not seen again.

## D1 (pack of 06:06, 25 December 2026)
The faults found are listed in `prep/D1-LIST.md`; all but the ones below are mended in the code for E1, not yet seen in a game.
**Open:**
- The Pool of Lights' kerb can be walked through in places until the Fens are built again: the kit is mended, the built land is not.
- Tidewatch's boats lie outside the Sea Gate until the Coast is built again: a bar of sand shuts the harbour.
- In Red Dust the far lantern will hardly ever be seen: there are too few heights.
- On a teahouse stool one leans far over the table.
- The stove bench is not laid down (since B3a).

## C1, the doors, C2 and the mends (pack C2b, 25 December 2026, 00:49)
**Closed by this pack:** a quick second press answered the next page unread; the use key pressed in a flinch did nothing; one slipped into a house at night behind its people; the mount stayed unseen after one got off by a wall; F twice in shallow water; no way back to shore from deep water; Ember's lava fall in zigzags; the shelter check's "under the ground".
**Open:**
- In the loft house, the tall houses (Red Dust, the Wilds), the country store, poor shop B and the cross tower the camera is so near for 0.2 to 0.6 s that one's own figure is not drawn. At the loft and tall houses it is the corner by the stove.
- Some people still walk through the waiting mount where the street is narrow (2 of 5 in Cloudrest). `round-the-mount-2` is for D1. Round the mount they may step off a quay for a moment.
- No animal will be seen drinking, though the code is in: no ground with water in reach has one that drinks. The check's hint "try -land willowmere" is wrong.
- The sun's glitter on the open sea, from some 250 m up, breaks into large squares; the same in C1 (`c2/water/wilds-south-high.png`).
- The use key can speak through a thin wall at a shop. Two people coming in together may stand 0.34 m apart in `resRichARoom1` and `sectHallSideRoom8` (read in the code, not seen).
- Places inside that cannot be reached: Azure 8 houses, Blackwind 14, the Coast 3, as before.

## Part C1 (2026-12-24, run c1, pack of 14:29; its checks still run, this list grows)
**Open:**
- **Far water is only half mended** (land mend 6 is in; better than before). Two spots are left, both from about 200 m up or more: a step in Willowmere's western lake (2833 W, 1335 S, looking west), and one long diagonal line in the sea off the north coast (10900 E, 3420 N) and off the Leviathan Coast (10462 E, 1565 N). From low down lakes and sea look right, and so do the Fens from 110 m. The cure is drafted for C2, not seen in the game: `prep/land-mends/8-far-water-edges.patch`. In C2 look at the same spots from the same heights, at noon and at dusk.
- The open sea outside the built lands does not take on evening colours, while each land's water does; a step may show at dusk from high up (read in the code, not seen).
- The shelter check says somebody is 0.93 m under the ground as they walk on. That is the check: its ray meets the bench's back rail while the sitter gets up. Nobody sinks.
- Pressing the use key at the very moment a beast hits does nothing: the flinch blocks drawing the sword, so one must press again. It was so before C1. It made the fight check fail one line on this pack (a second wolf struck just then); the check is to be repeated.

## Parts B3b and B3c (2026-12-24, run b3b, pack of 08:54)
**Closed by this pack:** one can enter the houses, halls, tents and huts of the last lands; an open door leaf no longer hides the player; Frostpeak's far mountain is a range and not parallel folds; the Fens' water village has boards to every house, the hall and the two far walks; the divers' drying house in the Isles was walked.
**Open:**
- The Ghostlight Fens from some 100 m up: near water turquoise, far water grey-blue, with a hard straight corner between them. The worst one left to see; the far-water mend (land mend 6) is for it. The Coast's open sea has fainter straight-edged patches.
- In tents, tall houses, reed huts and stores the camera is so near at the threshold that one's own figure is not drawn for a moment.
- One upstairs bed in the house type `resCommonG` cannot be reached (Soul Valley 3 houses, Cloudpiercer 5, the Coast 2, Frostpeak 5); one place in a Coast house (9886 E, 320 N) neither.
- The far sea ends in a straight slanting line in the north-east, seen from high up on the north coast.
- Frostpeak: stretched rock paint on steep banks (beside the pavilion of the falls, the town's left cliff, by the terraces).
- From high up Soul Valley and Cloudpiercer's north are nearly lost in haze.
- The thin sword seen from its edge still shows its line in dashes. `faults/blade-bare` is ready for the next pack.
- At 23:00 one can walk into some cottages that should be shut (Isles 8822 E, 1967 S; Soul Valley 1211 W, 2242 N); seven other homes keep one out. Likely, not proven: a door opens for whoever stands by it, and one slips in behind them.
- The winged tiger's tail sinks into the ground here and there; roadside tablets are blank on one side; in the Wilds a tablet stands before the antlered idol (`idol-dawn`).
- Seen by a sub-agent only, not proven: a slit of sky through the Battlefield's arches; blunt antlers at the Wilds' stump; roots, a slab and a lamp post clear of the ground in the Wilds (`country4`, `cord-st1`); a woman against a woodpile (Cloudpiercer, `country1`).

## Part B3a (2026-12-24, run b3a, pack of 04:33)
**Closed by this pack:** one can enter the Mother Tree, the Sun Pagoda, the Pearl Palace, the pirate hulk, the Furnace Palace, the Cinder Gates and the Buried Court; the tall dust houses' stairs can be climbed; the clerk in the ward bell towers can be reached.
**Open:**
- An open door leaf hides the player in long houses, cottages and other small houses, in every land. **Closed** by B3b (`DoorLeaves.cs`).
- In tall houses, granaries and perch houses the camera is so near by the stove that the player is not drawn for a moment.
- The divers' drying house in the Isles (8705 E, 2580 S) stands in water with no way to it on foot; one swims or flies. Its inside is sound (walked in B3b's pack).
- One bed upstairs in the house type `resCommonG` cannot be reached, in every land that has it.
- Saw-toothed banks where levelled ground drops away: the east pagoda in the Isles, the jungle road over the beach, below the houses by Ember's bridge.
- Ember, a lava fall on the west slope (`needles5`): its picture is smeared into zigzags.
- The Buried Court: broken columns stand against the two stone lions.
- Small: blank name boards on the Pearl Palace and the jungle sect hall; pier posts look like glass under water; brick edges glow at dusk; a found place's title lies across the player's head.

## Part B2 (2026-12-24, run b2, pack of 21:56 on the 23rd)
**Closed by this pack:** one can enter Cloudrest's towers, the Blood Moon halls, both mills, the pagodas, stilt houses and granaries; the mill's wheel stands in the water; the world goes on past its north and west edges; weather no longer travels along on a jump; fair-day clouds are not dark any more.
**Open:**
- Past Frostpeak's north edge, about 3400 E, a mountain at the map's edge is drawn straight out into long parallel folds (`LandBeyond.PastEdge`). Scenery only. **Closed** by B3b.
- Eight more seen by a second look (`prep/SECOND-LOOK-B2.md`): an open door leaf hides the player in small houses, and the lake pagoda shows its rooms through gaps under its roofs, are the worst.
- The three ward bell towers: one stops half a metre short of the clerk, at the stool. Mended with B3a.
- The cloud pagoda: one can ride to within 5.1 m of its door, no nearer.
- The rice terraces of Azure, Blackwind, Frostpeak and Kunlun: water in narrow strips with green banks. From the air they are wet, from standing height below them one sees grass and hardly any water. Least in Azure and Blackwind.
- Willowmere's western lake: a straight edge between near and far water, seen from 300 m up. Where the sea meets the new land in the far north-east the coast is a straight line too.
- Frostpeak, a steep dip beside the way at 3903 E, 2953 N: stretched ground paint.
- The rice reads as paddies from the air but as grass slopes on foot; Blackwind is weakest from both (second look, 25).
- The open sea in the south wears long upright smears from 250 m up, perhaps clouds mirrored and drawn out long (second look, 26).
- Heavy rain and storm from the air are nearly all flat grey.
- Blackwind, the blood tower at 2404 W, 3466 S: 2 to 3 m of nothing between its deck and both boardwalks.
- Cloudrest's east gate: the door of its guardroom stair opens on a strip of river bank, reached only by wading or flying. The quay to it (`GateLanding.cs`) is in the builder and comes with Azure's next build.
- The Foothills, the farmhouse at 1 W, 638 S: a short steep rise 4 m before its door stops one who rides. On foot one passes. For Azure's next build.
- Cloudrest, the house at 109 E, 69 S: two of its four places cannot be reached.
- Four of Cloudrest's wall and corner towers and the house at 238 E, 149 S stay shut, on purpose.

## Part B1 (2026-12-23, run b1, pack of 14:27)
**Closed by this pack:** one can enter the Tower of Six Roads, the Red Gate, the caravanserai, the customs house, the corner tower and Kilnrow's mine; the feet stand on the flying sword; the leaves of a tree let one see the fight; ores can be told apart, red ones on red rock too; chimney smoke can be seen.
**Open:**
- Fair-day clouds dark like smoke. Mended in the code, in no pack yet.
- Three tall dust houses in Red Dust whose stair cannot be climbed (`faults/tall-houses-dust`, with B3a). The same narrow house stands in other lands: 104 of them, and 9 shops (`faults/tall-houses`, B2 on).
- Every town gate: the pale stones of the arch stop in mid-wall with nothing under them; the name board over the arch is blank; thin white slivers where the parapet meets the side towers. Found by a sub-agent.
- The lantern inside the Red Gate stays grey at dusk; all other lanterns glow.
- The mines of Kilnrow and Ramstone are dark in places; the light at the mine mouths is grainy; the tall kiln's smoke rises beside its chimney.
- Snow over Red Dust's desert after a jump from Frostpeak: the old weather travels along (`weather-at-once`, B2).
- Cloudpiercer: beyond the peaks the world ends in a straight line (`3-land-beyond`, B2, is for that).
- In heavy rain from the air the land is nearly all flat grey.

## Part A5 (2026-12-23, run a5, pack of 08:25)
**Closed by this pack:** the thin black lines on bare ground; Gao Bai; the bare boards on Pearl Quay; the caravan's angular sand heaps; whether a blow is felt.
**Open:**
- In a wood the camera can end in the leaves of a tree or bush, which then hide the player and the beast through a whole fight (`a5/hunts-pics/hunts-burst.png`). Older than this pack; it depends on where one stands.
- Butterflies are plain close by, but still easy to miss from the usual camera.
- 25 sound cuts of the Park Service stay out of git until the owner agrees, so a pack made from a fresh checkout has not got them.

## Part A of the next round (2026-12-23, run a1, pack of 06:27)
**Closed by this pack:** the Mother Tree is no longer drawn torn; the ten mines are each in their own land's rock.
**(Closed by the pack of 08:25.)** Gao Bai (Ember) could not be spoken to beside the furnace; on Pearl Quay the use key took the boat when the screen offered the bare boards.
**Open:**
- (Closed: butterflies. The larger ones are in A5's pack, and the owner said "Yes, keep them", 2026-12-23.)
- Red ore on red rock is hard to make out in the mines of Red Dust and Ember.
- Goldsteps (Thousand Isles) offers its boat in the middle of a field, with no pier or boat in sight.

## The last round, ten lands (2026-12-23, run n16a, pack of 01:46)
**Closed by this pack:** piers and quays can be stood on and walked onto; the noon tomb is good; the five Mirage borders blend.
**(Closed by the pack of 06:27, see above.) Seen, plain to see: Venom's Mother Tree is STILL drawn torn.** Sheets of stretched wood hang under her deck (`storycheck/n16a-venomJungle/venomJungle/story-barefoot-end.png`). The mended file of `efdabe68` did not cure it. Her nearest level holds 73,838 points, and just the parts past 65,535 (dark timber, lamps) are torn; the model has long numbers and the importer keeps them, and the joining at the pack shortens them: proven in the pack itself (`prep/faults/joined.cjs`), where hers is the only torn one of 3,151. `KitStreet.cs` now leaves so big a model out of the joining, and her saved tile is mended by hand. In no pack yet.
**Seen, small, mended only in drafts (`prep/`), in no pack:**
- (Closed by the pack of 08:25.) Thin black lines on the folds of bare ground.
- Saltferry's street lies about a metre lower than the houses on one side.
- Soul Valley: two smeared purple patches of rock paint at the Green Gate; the armoury ruin's side wall is one plain grey face.
- Thousand Isles: the lost diver lies on a hill (`faults/isles-halt-and-diver.patch`); Netmend's halt is cramped.
**Open, no mend in hand or not decided:**
- 16 landmarks and lairs where one stands straight behind them (`prep/REVIEW-CHEAP-WINS.md`, end; 13 are mended in `faults/stand-in-front.patch`).
- Cloudpiercer's terrace foot squeezes past a farmhouse corner (8488 E, 2557 N).
- Azure: 12 buildings wrong inside, five of Cloudrest's houses with doors nobody can reach.
- Venom: giant roots end in flat grey plates; the camp is dark at night.
- No room was found for some shelters and clearings: Isles 4, Soul's long bank, Coast 10, Ember 10, Cloudpiercer 5.
- Fine lines in the ice falls and the lava (`Ice.shader:58`, `Lava.shader:66`).
- Left out on purpose: lanterns on pier arms, the mill in the canal, granaries of the other six lands, story chains C2 and C3.
- Old camera points that look at nothing (`longestBridge`, `needles0`, `towerBeach`, `stoneshelf-slot`, `seatSand`, `seatScarlet`, `seatReeds`): the places are right, the points are not.
- Two stories can speak in the same moment, and the second line covers the first: Wei Zhaoyan's "You laid him down" is hidden at once by the line about the unrusted sword, for who has not heard that yet (`n16c-general`, seen by me).
**Not looked at:** whether plums in Willowmere and Azure look as before.

## Lands 9 to 12 (2026-12-22, run n12a, pack of 15:52)
**Mends written as drafts, NOT tried, NOT built** (plans of Soul Valley, Venom Jungle, Thousand Isles; `prep/faults/leaning-stones.patch`): 
- Venom: the Mother Tree drawn torn. Likely the pack joins models over 65,535 corners wrongly: `motherTree` has 73,838. Its mended file is in (`efdabe68`); proven only when a pack shows it whole. `cavernMine` is over the limit too: look at it.
- Venom: the gift in the Mother Tree is hidden and the Coiled Idol's jar is sunk in the step; trees stand before the nest, the garden, the pools and the bones.
- Soul: the Circle's stones look cut open (108 faces inside out; the mended model drawn whole in Blender); green bushes and firs on dead ground.
- Isles: a tree before the palace steps; Netmend's halt crowded.
**Open, no mend:**
- **Causes found, mends drafted, not tried (`prep/faults/piers-and-stories.md`).** Tidewatch Pier's place to stand is written on the sea bed; earlier passes were false.
- **On foot nobody can get onto any of the 12 piers and quays** of the Coast and the Isles, the boats' piers among them (measured on the built ground, not seen). Flyers can.
- "The Unpainted Boards" (look at the boards) and "Touch the Nose for Luck" (touch the figurehead) were not offered: the first is that water, the second only the check. "The Tamer Who Came South": the check too. Story chains C2 and C3 stay out until these pass.
- The divers' walk may have a gap at its corner: closer views are written (`unity/out/overhaul/n12/extra.txt`), not taken.
- Leviathan: the skeleton's back bones hang apart; Stoneshelf's road stands at the eaves; the land is green and flowery away from the shore; a seat faces trees; lotus on dry sand; a tree and a fern on Tidewatch's quay.
- Venom: red town gates at the borders, not reed; even lawns in the sect. Soul: plum blossom is cut lumps close up; the armoury is plain blocks.
- 4 of Venom's 404 people have no home near enough. Rooms are missing in Soul's scripture tower and in Venom's sect hall and dormitory.

## Lands 6 to 8 (2026-12-22, session 22, runs g6a and g6b, third build after them)
Closed, seen by me in the lands 9 to 12 pack (15:52):
- Snow on Frostpeak's reed roofs; the Cloudpiercer gate, the Buried Court's door and the Blank Stele stand open to view; the mossy crag over the sect's side hall is gone (`stray-crags`).
- A burst without qi: PASS, 4 of 4 in the faults check.
- Hidden finds seen and right, as they lie before a search: `frostHollow`, `frostCairn`, all three of Kunlun, `sandBones`, `sandChest`.
Better, not finished: a pine still hides one post of Kunlun's cliff gate; trees stand beside the Mirage border columns.
Did not work:
- **Rice terraces:** the water still ends in saw teeth from the air, the same as before at Hornfold and Ninewells. The sharper ground (`FoothillsBuilder.cs`) is not the cure. Cause found and a mend drafted, not built: `prep/faults/faults.md`, section 32. Drafts for Mirage and the list for Frostpeak and Kunlun: sections 33 and 34.
- **The Blank Stele's path has no marker stone.** One was set in Frostpeak, but the nearest to that path is 600 m off: no room was found there (`FoothillsPlaces.cs`). The stones of Kunlun (3) and Mirage (5) were not looked at.
Not proven:
- **`sandUrn` stands inside the Queen's Watcher.** It can be searched from outside and the story can be finished, but nobody sees an urn. `prep/faults/finds-at-edge.patch` is drafted by lands 13 to 16, not compiled or tried; Mirage gets it only when it is rebuilt.
- `frostUrn` lies in a dense wood and was not seen. Its check sets the player down there; nobody has walked to it. Its text says snow, and the ground there is bare.
- `shop-keepers`: the folk check passes (89), but no picture shows an open shop with its customers.
- The searched look of the hidden finds.
Still open, all three:
- Road banks: Seafoot's road and `b-sea` in Kunlun lie in a trench, Saltferry's street in a shallow one.
- Walks home with no way round something: one person in Frostpeak (4079 E, 2856 N), two in Kunlun (7089 E, 887 N; 7035 E, 836 N), two in Mirage (6632 E, -3820 N; 6496 E, -3909 N).
- Rock painting too large close up; thin black outlines; clothes near the skin's colour; summer clothes in the snow.
Still open, Frostpeak: ferns and green bushes in snow; the ice cave is plain blocks; a slight hollow under the falls pagoda's front corner; the Bell's path starts at a blank bank.
Still open, Kunlun: Ramstone and Hornfold look much alike; the Vows and the Lesson are the same hall; a stone lantern close inside the fallen sect's stair; nobody works in the quarry. Against 18 December four more places moved than the sheet names: `seatFalls` 10 m, `spot_kunlun_0` 261 m, `_3` 1,619 m, `_19` 2,021 m.
Still open, Mirage: Ninewells' lantern string hangs at camera height and hides the player's head; angular sand mounds at the buried caravan; sand columns at nine places; the caravan yard's red brick is too bright; no kiln or pots to be seen in Potters' Shade's street; the shore at `sandChest` is a one-metre staircase (`FoothillsGround.cs`, SeaWater, every flat coast); paving that ends in nothing at the arrival.
Found in lands 1 to 4 on the way: pier lanterns under their arms (`pier-lantern.patch`); a flat dark wall in the den (`cave-door.patch`); spikes in Azure's west fall and a gap in the east one; guards walk through the player's tiger; Willowmere's mill wheel over dry ground; blank gate name boards.

## Lands 1 to 4 (2026-12-22, session 21, run x1)
Closed this session:
- Borders between the four lands and their neighbours: trees, stones and small plants along them, the ground's colour changing over 100 m. Seen by me, before beside after.
- Azure: the path to Jade Mirror Lake is open (bamboo stood in it), and the landing by the east gate can be stepped onto. The landing's bank was never graded, because it lies inside the city's wall. Walked there and back in the game.
- Azure: two of three people with no way home now have one; 23 lanterns light the road from the north gate to the sect. Seen by me at night.
- Willowmere: the fisherman stands on the planks again. Seen by me. 57 rim yards worn to earth (count from the build).
- Blackwind: Reedmoor's lanes and yards are earth, not lawn. Seen by me.
- Red Dust: a keeper behind the counter in Kilnrow, Cinnabar Cut and Saltgate; the porter clear of his barrels. Seen by me, and the check.
- Walks touching a thing: 0 in all four (Azure had 7, Red Dust 1).
- A burst without qi does not swing: PASS on the lands 9 to 12 pack, after the check was mended in `3c3a390d`.
Still open:
- Azure: one old woman at -362 E, 1127 N (by the Spring Cave) has no way home; she leaves out of sight.
- Cloudrest: person 485 (a farmer, -194.8 E, -55.8 N) walks into a house's stone foot; person 416 sits 0.31 m off the ground. 5 of the 28 lanterns to the sect found no room.
- Reed Landing (Willowmere): one person walks into a house, as before.
- The Hermit's Empty Cave set the player down 4.5 m from its mouth once in three cave runs (first pack). Cause not found.
- The game crashed once in the first pack, 5 seconds after its start (0xc0000005 in `UnityPlayer.dll`). The same walk passed when run again, and nothing crashed on the final pack. Cause not found.
- Nobody has played it by hand or heard it: the growl before a blow is not proven, only its ring is seen.

## Ember Wastes (2026-12-22, session 20, run w1)
Closed this session:
- Thatched and ochre houses, red tile, lawn in the villages: all four are flat ash-grey earth houses on dry ground. Seen by me.
- Bright green at Cooling Ford, on the rainy road and round the Glass Crater: now dry olive or pale ash. Seen by me beside the first rebuild.
- Green pines at Emberhook: red maples and dead trees. Two pines still stand by the street. Seen by me.
- Bare sand round the Mirage and Isles arches, bare ground at the Widow's crater: stones, scrub and dead trees. Seen by me.
- Village shop counters without a keeper: a keeper stands at each of the three (Slagfoot, Cooling Ford, Saltash). Seen by me. Red Dust's shops need its next rebuild.
- Slagfoot's person who crouched into the cinder gate: ways home now treat an arch's legs as solid (`AtGate` in `FoothillsWays.cs`). Proven by the check.
Still open:
- Cinderforge: person 403 walks into `resCommonFOpen` at 5958 E, -553 N. Cause not found.
- 3 people brush one thing each: a merchant and a porter their own barrels, a washerwoman a lantern (as before).
- A red maple hides one leg of the rainy arch when you come from the south.
- Cooling Ford is still the greenest place in the land (dry olive, round-leaved trees among the maples).
- Rain shelters: 10, were 12. A roof is 68 m off on average (was 71), 440 m at most.
- One meeting place and five shelters stand somewhere else than before this session's work.
- Nobody has played it by hand or heard it. Not looked at: insides of the new houses, anything at walking speed.

## Every land (found 2026-12-22, older than session 20)
- CLOSED in session 21: seven save ids were used by two lands each. The save now keeps the land beside a shared name (`namesakes.patch`), and an old save is settled as it opens. 15 checks in the game, 0 failures.
- CLOSED in session 21: Greymane got stuck on his way home (6 of 12 runs on the pack of 12-21 23:26). His road was tried from one spot, but he was then set down up to 3 m from it, sometimes in a dead end behind his cave. He now starts on the very spot that was tried (`King` in `Herd.cs`). 6 den runs of 6 passed on the final pack.

## Red Dust Crossroads (2026-12-21, session 19, run v1)
Closed this session:
- Mapleford's green lawn and the pink blossom by it and Ochre Wells; Ochre Wells' green rim. Seen by me.
- Grey-tile houses in Kilnrow, Cinnabar Cut and Saltgate; no dust shop front (now 5). Seen by me.
- Thatched countryside farmsteads, miners' huts and cabins: 0 left (count from the build; four farms seen by me).
- 4 city market people walking into stalls and the awning: 0. 3 people with no way home: 0. Proven by the checks, not watched.
- No arch on the Ember border: built, with a small halt. Green pines on the Azure border road: some were the Foothills' own, some were lent across the border onto Red Dust's ground; the lent ones are gone.
Still open:
- One porter at 2325 E, -1055 N (Red Dust City) brushes his own barrels as he comes to them (was 0). Cause not found; the first guess was wrong.
- Border country: the roads to the Foothills and Frostpeak still run through green lawn; between the arches the ground is as before.
- No keeper was seen behind the three pictured shop counters (not checked whether one is due).
- Barns, sheds and granaries keep grey board roofs, the shrine pavilions blue-grey tile. The tall dust shop is still placed nowhere.
- 3 gather spots and 4 rain shelters moved (list in `TEST-RESULTS.md`).
- Some people now walk up to 706 m home.
- Customs strongroom box, Debtors' Well coin sound, tint seams, far trees as flat squares on the Ember road: untouched.
- Nobody has played it by hand or heard it; the new houses' insides are not seen.

## Red Dust Crossroads (2026-12-21, session 18, run u1; its open list is replaced by session 19 above)
Closed this session:
- Villages were lush green with farmhouses, cabins and miners' huts: all six now use `dustVillage` (flat earth houses, red earth ground, jars, carts, wells, red trees). Seen by Haiku and me; Mapleford and the Ochre Wells rim excepted, see below.
- Green pines, bamboo and banyan standing in the villages: swapped for red twisted, Huangshan pine and dead trees. Seen by me. Green pines are gone from inside the villages.
- Kilnrow's mine had no kept place, no yard: it is now "the Kilnrow diggings" (`redDust:mineKilnrow`) with its own mouth, yard and cavern. Caves check 28 PASS. Mouths and yards seen by me.
- Lore places bare (Debtors' Well, Milestone, Customs House, salt tower, caravan yards, carriers' shade, Caravan Banners): dressed and seen in pictures (not the well's sound).
- No wayside things, no arches at the borders: 166 dry wayside things; five red stone arches with a small halt at the Foothills, Frostpeak, Kunlun and Battlefield roads and before the marsh. Seen by Haiku and me.
Still open:
- Mapleford still sits on green lawn (its "dust" 0.5 loses to the green river look). Pink blossom trees still stand beside Mapleford and near Ochre Wells, although the commit title says none grow in the dust. Ochre Wells is green at its rim. Owner question.
- A few grey-tile kit houses remain in Kilnrow, Cinnabar Cut and Saltgate (most in Saltgate). No dust shop front was placed (0 ShopLow, 0 ShopTall). Owner question.
- Countryside farmsteads are still thatched farmhouses (farmHouse A to E 33, minerB 12, minerC 3 still stand in villages). Owner question.
- Border country is better only at the five arches; the ground between them is as before. The Ember border has no arch. Green pines still line the Azure border road (not checked which land they belong to).
- 4 city market people walk into stalls and the tea awning (teaAwning, stallL, stallC, stallO; same four as before).
- 3 people with no way home (a farmer at 1573 E, -624 N; porters at 2888 E, -932 N and 3886 E, -307 N); was 1. They leave out of sight.
- Customs strongroom box, Debtors' Well coin sound and tint seams untouched. Far trees as flat squares on the Ember road not looked at.
- 12 rain shelters moved in the dry run (not checked one by one).
- Caravan Rest's rest-low camera sits inside an oasis tree (view point).
- The kit build rewrote about 100 other kit .glb and preview .png files; not committed (noise).
- Not seen: single props close up, the dust houses' open interiors, the Ember border, anything at walking speed. Nobody has played it by hand or heard it.

## Blackwind Marsh (2026-12-21, session 17, run t1)
Closed this session:
- Rushlight and Cinnabar Ford read as green farm villages from the air: their lawn is now mud, rough olive grass and reeds. Seen by Haiku and me (rush-air, cinn-air), reeds by me only.
- Reedmoor's cottages are marsh houses now, its market buildings kept. Seen by Haiku and me.
- The clearing by the road faced into its own pavilion: turned 60 degrees, 0 walks cut short.
- Cinnabar Ford's goods lifter walking into the merchant hall: 0 people walk into something. Proven by the check, not pictured.
- Cherry and plum trees: none planted in this land any more. Pink trees far off on the horizon are taken to be the neighbours'.
- Hidden places over water: reeds and lotus stand round the Drowned Shrine, Oath Willow, Nine Serpents, Reed Shrine and Old Sunken-Eye's roof. The first four seen by Haiku and me; Sunken-Eye's roof not pictured.
- Pavilion on bare mud: reeds and willow round it now; the mud before its steps is still wide.
- Wayside benches: two seen by me, with people sitting on them.
- Islet foam outlines: only a thin broken wash line is left (seen by me; Haiku calls it a rim). Not changed this session; an earlier commit did it.
- Reed Shrine find fault: was already fixed at run time in session 9; the open line here was out of date.
Still open:
- Borders: the ground fades from green to Red Dust's red over a stretch, no hard band in the two border pictures taken. The other borders were not pictured, and the border country is still bare lawn with a path and a rest shelter.
- Reedmoor's own lawn is still bright green from the air (no mud there: it was not asked for).
- Eelgrass was not pictured this session (nothing meant to change there but its trees).
- The bog-iron mine: left out on purpose. The Blood Moon halls have no rooms yet; the owner said yes to them on 2026-12-22 (`OWNER-DECISIONS.md`).
- Nobody has played it by hand or heard it.

## Blackwind Marsh (2026-12-20, session 16, run s1)
Closed in session 16:
- Villages were the same white farmhouses as Azure: Rushlight, Cinnabar Ford and Eelgrass now use dark board and thatch marsh houses (`"style": "marshVillage"`). Seen by Haiku and me in street views.
- Reedmoor had nobody walking its streets: 32 walkers now. Seen by me (reed-st1, reed-st2).
- Eelgrass lookout trail ran into water colliders (2 roads cut short): 0 now; planks on dry ground carry no rail.
- Nine Serpents walk blocked by the stele itself: the walk now stops at the stele. Seen in stele-south.
- No wayside things: 101 placed; marker stones seen by Haiku and me.
- Marsh pavilion bare: lanterns, bench, jars, vat, willow and reeds. Seen by Haiku and me, day and night.

## Willowmere (2026-12-20, session 15, run r2)
Closed this session:
- Landing planks long for the canal: now 5 m (was 11 m); the fisherman waits at the planks' end, not over the water.
- Town edge mostly lawn: from the air the ground inside the ring canal now has dug field rows, orchard corners, stack yards and hedges (417 rows, 57 orchard trees, 527 hedge bushes). Seen by me in t-air.
- 7 people's walks touched goodsBarrels: now 0 (lifters stand further out).
- Hunt check lines not printing: cause found in the check, fixed; 24 PASS 0 FAIL in four runs (details in `SESSION-HANDOVER.md` session 15).
- Guards: the owner said keep the 14 guards (2026-12-20).
- Ferry hull: measured, 0.9 m into the bank, reads as grounded.
- Landing stone steps: seen by Haiku and me in r1 (s-steps2, s-steps4).
Still open:
- Fenced-yard lawns (view t-edge2) still read as plain grass; no sheds or paddies on the rim.
- r2's landing and fisherman were not pictured again; Haiku has not looked at r2's edge sheet.
- Wayside things: the bench picture is unclear (waystone seen by Haiku); I did not open the wayside sheet.
- Frame time on town streets up about 0.3 to 1.2 ms (owner to say if acceptable); mill wheel side and moved seats still owner questions.
- Nobody has played it by hand or heard it.
- Repo state: `FoothillsCity.cs` and `FoothillsLayout.cs` show as modified only by line endings (git diff is empty); they are not someone else's changes (the session 14 handover said they were).

## Willowmere (2026-12-20, session 14, run q2)
Session 14 closed or changed several of the session 13 lines below: more house styles (water-town family) and people in the streets (582 in the town) are done; the town-bridge riverside got a landing. Still open:
- Landing stone steps ("10 stone steps down to a slab at the water" is a builder report line): no picture shows them; nobody has seen them.
- Town edges are still mostly lawn with a fence and bamboo (view t-edge2); from the air there is still a lot of grass between houses.
- Landing planks are long for the canal: they reach most of the way across a ~15 m ring canal.
- 14 guards now patrol Willowmere, an open town (a side effect of street walkers; owner to say if wanted). Street walkers now apply to every open town with a kit district at its next rebuild.
- 7 people's walks touch goodsBarrels (was 6).
- Hunt check: the two lines "the art on the first key is cast, and waits" and "the heavy blow is paid for and waits its time" did not print in this session's runs (24 PASS in session 13, 22 PASS now); not explained. A third run (`q1/hunts3.txt`) printed both lines (23 PASS) but had 1 FAIL: the fight screen's foot line about Grey Foothill Wolf ("says what it is"). Not looked into.
- Frame time on town streets up about 0.3 to 1.2 ms (twice the people, more props); within budget. Owner to say if acceptable.
- Wayside things: no picture shows one (r-paddy, r-paddy2 show plain road and grass). Ferry hull not measured.
- Repo state: `FoothillsCity.cs` and `FoothillsLayout.cs` carry someone else's uncommitted changes and were not staged; kit .glb files other than wt* were rewritten by the kit build and not staged.

## Willowmere (2026-12-20, session 13, run p3)
- The town is still mostly one white house style, and from the air lawn dominates. More house styles are needed to reach standard (owner question: build more town kits in Blender?). Seen by Haiku and by me in the p2 pictures.
- Almost no people are visible in the street pictures (one merchant). Folk check passes (85 PASS), so this is about where people stand in the streets, not about them missing.
- No riverside dressing at the town bridge. No lane-lamp rule for an open town (the lamp rule is for a city's lanes).
- The sunken ferry hull may sit a little high on the bank. Haiku unsure; I think it reads as a wreck drawn up on the shore; not measured.
- Mill wheel: partly hidden from the north and south views (clear from the path view, back view and dawn). The mill is approached from its wheel side; owner has not said if that is right.
- Hidden places beyond the five dressed, people's day and side stories in Willowmere were checked only by the automatic checks, not reworked.
- No wayside picture in Willowmere (144 things counted by the build only). Nobody has played it by hand or heard any sound.
- CLOSED for Willowmere: "no way home". Homes 660 with a door, 0 with no way home. None of the old "14 people with no way home" lived in Willowmere. Rebuild 1 briefly made 1 (an old woman on a new wayside bench), fixed in rebuild 2 (the builder now takes out a bench sitter with no door of their own; 27 taken out in Willowmere; at Azure's next rebuild it would take out 2 of its 3 such sitters).

## Azure journey (2026-12-19, tenth session, runs k1 and k2)
- The trail from Mountain village to its lookout stops 0.7 m / 2.1 m short at a kit bridge (COL_30) at 622 E 673 N (new in k2; ROADS 4 cut short, k1 had 2). Cause not found; only the cave bamboo changed between k1 and k2. Walk it in the game.
- Lane l1 (198 E 10 N) runs beside a bare grass bank with nothing built on one side: a planning gap. Build along it or drop the lane.
- The 84 wayside things on Azure's country roads are counted by the build report only; none is clearly visible in any picture. c7-road is a bad view point (a house wall); c2 shows fields, not road.
- West fall (f1) seen only small.
- sect-gate frame time rose about 0.8 ms (3.9 to 4.6 / 4.8), measured twice. The new fall-thread shader (`Water.shader` Veil) is the likely cause, not proven. Within budget.
- Dark smudge on the lawn below the Hermit's cave: baked ground paint (`FoothillsBuilder.Paint`), left by decision.
- h5-in (inside the cave view) still has a bamboo crown at the right edge.
- Job 11 (island rise and fall) not started.

## Side stories (2026-12-19, seventh session)
- Fixed in run s9 (session 9): Who Trims the Lamp (the Reed Shrine is found by standing within 4 m of its builder stand, `Folk.cs` Reach; story ends) and Where the Venom Goes (the Tuoba Ye fault was the check, which now comes at him from four then eight sides). Red Dust's crowd beat passes now.
- Three town-crowd talk beats (First Bowl and What the Mill Grinds in Willowmere, Diver's Pearl in Thousand Isles) still cannot set up: even settled, nobody stands still within 60 m of where the beat is tried at 10:00. Likely the world (where those towns' crowds stand); next, print the crowd stages there.
- Update 2026-12-20 (session 13), First Bowl cause found, and it is the check's fault, not the game's. In run p1 (`unity/out/storycheck/p1/willowmere`) at the talk press person 20 was 11.4 m off, 0.1 m below, drawn, at Work, free for a word, nobody beside the walker, hour 10.0. The story check's walker steers in a straight line and is stopped short of the person, so it presses talk 11.4 m away. The person is not quiet and has not walked off. Fix written in `StoryTour.cs`: if the walker ends more than 2.2 m from the person it is set down 1.4 m beside them and steps up again. FIXED and proven: firstBowl/told PASS in run p2 (words after 1.1 s) and again in run p3. Willowmere in p1 was 0 wrong of 8 with firstBowl/told LOOK; in p3 0 wrong of 8. The line above is kept as history; the Diver's Pearl and Mill beats passed in run m1.
- The Seat in the Skull: its two seat beats wait on builder B. The fallenGod's head is a solid face (`fallen.py` `_face`), no hollow; a seat inside needs a remodelled head with an opening and an eye (kit rebuild + Fallen rebuild). Not started.
- Count the Stones: the 13th stone now stands 13 m out from the Inward Circle, facing out (`FoothillsSites.Secrets`), and the story ends. It is still the old stump/crate prop (`secretHollow`), not a hollow stone: needs a Blender prop.
- The rice bowl (riceMother) and venom bowl (coiledIdol) are not placed by eye (`Ahead`/`Side` in `Stories.cs` RiceBowl/VenomBowl); nobody has looked at them. The bell has not been heard.
- A story's lines and end note can show again in a later sitting (closed and reopened game) for 8 stories whose last beat is a seat, a talk or a look: cupStillWarm, huaLianRope, trimsLamp, glassRemembers, blankPlanks, seatInSkull, twoBanners, downTheWell. Within one sitting each beat shows once. Owner accepted no new save field.
- On Steam a hidden place can only be found while the save's map region is that land (`state.map.regionId`); nothing in Steam sets it when you walk into another land (checks set it by hand). Worth the owner's look.
- twoBanners-dusk picture looks more like day than evening (Haiku, unsure).

## Seen today
- Frostpeak `bellTemple` view in the checks points at a cliff (stale view, the bell moved). The bell itself is fine.
- `den-approach` view has a bridge rail in the lens (bad view point, not a world fault).
- Views at the Hanging Garden, Watcher's Tree and Frostpeak's longest bridge had to step back out of trees.
- Kunlun's First Step and others stand on bare ground with nothing round them. (The Debtors' Well was dressed in session 18.)
- The mill's wheel is on the wall away from the lane.
- The Island That Breathes does not move (static model).
- Ice bell: fixed (`3572a54f`), the ring is seen on the ice. With `-wonders` and the eye far off it takes the lake bed's height (124.9) until the ice tile loads; near it, 130.4.
- Shrine in the Reeds: the blink at waking is fixed in code (`15f6c261`: made afresh in one step); eight pictures from arrival were all lit, but the water's arrival inside them is not proven.
- Hanging Garden: has a flowering tree now (`15f6c261`), made of large flat-sided leaf masses: blocky beside the jungle's own trees, wants a proper model. Never seen whole in one picture. First Step's lights are larger.
- guWenshu: fixed in the check (`45dbb9d2`). It walked straight at a rail; it now tries the other sides and reaches him.
- Hunts check "a step aside" 2.3 m once: not reproduced. The check now measures the room behind the walker; on the first run after, only 3.9 m was clear behind them where the step wants up to 6. So the likely cause is ground behind the walker cutting the step short (inferred, not proven). The check now turns their back to open ground; limit unchanged.
- `Rig.Return` over a roof: fixed (`66752ce3`), seen at the mill. Ferries and open sea in a plain landing are still unchecked.
- A free camera in a views tour does not count as a walker afoot: beasts hold still, so a terror's walk home cannot be pictured that way.
- The sun-gold cuttings (Mirage Sands): fixed (`ba2f5071`). A neighbour's yard fence crossed the mine's way in; the cave check now walks in and out.
- A wonder that needs its building's turn (banner, gate, watcher's tree) waits until the building is loaded; the caravan's staves wait for the sand. Seen needed: with `-wonders` both woke before their land was in.
- The Watcher's stool, book and bow are placed by the log but have not been seen in a picture.
- The old "X found." map toast still shows with the new Discovered moment at landmarks (two "found" systems, `SECRETS.md` note 5).
- No Pillow on this PC: contact sheets are made in the editor (see `SESSION-HANDOVER.md`).
- A stone needle stands on the footpath to the Cliff Stair (Azure, about 762 E, 660 N), 20 m west of where the den's new path leaves it (`out/overhaul/afterA/p8views/stair-rock.png`). The walker in the game is stopped once and walks round. It was there before the rebuild. The crag rule should keep 5 m off any road; why it did not here is not found.
- **Cured 2026-12-22 (`fb6b1ee7`), 0 cut short:** Leviathan Coast: the trail from Saltgrass to its lookout is cut short at 10581 E, 1663 N in Unity's road check (the same two lines as before the rebuild; the collider is named "c").
- The Fens: 4 ways to places and 2 roads cut short, as before its rebuild. Not looked into. (Blackwind: 2 ways, 0 roads since session 16; see the top.)
- The hunts check can fail on the luck of its animals: with two wolves in the ground the test cultivator is driven off mid-check and three later lines fail. A rerun passed 24 of 24.
- The two terrors moved by `75fd635a` (Old Sunken-Eye to the bank, The Tide That Remembers to the beach) were seen at their stands but not fought.
- The kit's bridge and span models and their lists (`art/models/steam/kit/bridge_*.glb`, `sect*.glb`, `kit.json`, `art/blender/steamkit/bridges.json`, `sectspans.json`) are rewritten by every `chain.py before`. They show as changed in git; the changes are row order and binary noise, not design. Not committed.
- Thousand Isles, seen once in Unity's place check (pack of 23:22, gone on the next rebuild because the ore spots came out elsewhere): a village's melon cart standing in "the way to Spirit Jade" at 9628 E, -3159 N. Likely, not proven: `ClearWays` keeps whatever is within 3.5 m of either end of a way, and a roadside cart can be that near where a way leaves the road. A rule tried for it took nothing out and was taken back. Can come back on any rebuild of any land.
- Mirage Sands, Ninewells Oasis: a merchant (Lift) at 6615 E, -3835 N whose way home touches an open-fronted house (`resCommonGOpen`). New with the rebuild (people are dealt out afresh); not looked into.
- Mirage Sands, Glasswind: "the back street in Glasswind from 6027 E, -2278 N" is cut short at its first step by a street prop, 10 m from the mine. As before the rebuild.
- Greymane held up on his way home, once in three den-check runs since Azure was rebuilt (final pack, first run: 4 m in 25 s, left standing 30 m from his place, and the fight after it never touched him). The rerun passed. Not pictured; cause not found. It may be the ground round the den's new path (dead trees and boulders stand by it).

## From the audits (recheck on today's build before fixing)
- Combat: fleeing by flight or cave, wind-up reset by the menu, no qi check before a burst, safe perches, no wind-up
  warning, terrors pop in between 45 and 70 m and wake through ridges (`COMBAT-AUDIT.md`).
- Greymane's den: has its own path now (`4df8bcb2`).
- People off the map: fixed (`e9f0e770`), and the Azure sect's 24 have doors (`4df8bcb2`). 14 real people in six lands still
  have no way home; each is named with the reason in `NPC-ROUTES-AUDIT.md`.
- The seven places with nowhere to stand: fixed (`75fd635a`), each seen. The Spring Cave path was never 89% (the report
  measured the river bed; it is 27% on its bridge). Still: six lands have no mine or cavern; Frostpeak bell path 45%
  (`FEATURE-INVENTORY.md`).
- 48 secrets share five props; four sit inside big landmark models; 13 places are found from too far off
  (`SECRETS.md`).
- 14 rivals of four sects have no place to stand and are never drawn (`NPCS.md`).
- Red Dust's second mine: fixed in session 18 (`redDust:mineKilnrow`). Venom Jungle diggings and Southern Wilds amber pits have nothing
  underground (`CAVES-AUDIT.md`).
- Visual: floating squares on the Red Dust to Ember border, a bridge into Cinderforge's wall, floating summit slabs at
  Cloudpiercer, maroon smears on fields, hard tint seams at borders (`VISUAL-AUDIT.md`; mostly older pictures, two of
  its verdicts were already disproved today).

## Tooling
- `graphify` is not installed on the main PC.
- The Unity link answers on the `UnityMCP` server name, not `unityMCP`, after a script reload.
- `BuildPlayer.World()` through the link returns an empty failure but the pack runs: wait for the `[Build]` line.
- Editing `Assets/Resources/HandBits.shader` makes the next pack a full data rebuild (26 minutes, not 80 s).
- `world-overhaul/waitpack.sh` (`mark` before the pack, plain after) gives up after 6 minutes and then prints only the "made from" line: that is not a finished pack.
- `game.sh` always adds its own fresh `-account` and `-testcultivator`; to run on a made save (`extras/terror-save.py`), launch the exe directly with `-account <folder>/acc`.
- A views file's `hour=` seemed to take effect one view late in `job7a`.

## From the benchmark journey (2026-12-19, seen in pictures on the pack of `ba2f5071`)
- Session 9 views (run s9): f3-seat now opens (seat prompt, fall partly behind a pine, usable). h2-mouth is still inside pine leaves and the new h2b-mouth shows rock and slope with no mouth: the Hermit's cave mouth is still unseen (two tries failed; needs a printed map of trees round 253 E 684 N first). The night country road is readable (n3b-road, seen by me). n3-road not opened.
- Twin Falls are slopes of white water, not falls (`JOURNEY-AUDIT.md` Part 3 has the cause and the rule waiting).
- Nothing lives on the Cloud Stream by Cloudrest's east wall: no boat, landing, steps or people. (Fixed in run j2: people seen by day, see Journey batch 1 below.)
- The Hermit's Empty Cave is in plain sight of its path; there is no passage behind any fall.
- Greymane's den stands on bare lawn: no tracks or traces.
- Open roads have no light at night between the town and the sect.
- `spans.py work` gives the same report as the real build for everything up to the kept places, so it can prove a ground or way change in 70 s. A change that moves the first kept place (the seat by Twin Falls) deals out all the later ones afresh.

## 2026-12-19 (session 6)
- Twin Falls: jagged torn spikes of ground at the east fall's wall beside the stream (seen by me).
- West fall: the lower sheet reads as a flat white rectangle (seen by me).
- East fall: no good view from below; the journey views stand above the lip (seen by me).
- Seat by Twin Falls: a pine stands in front of it, bench not visible in f3-seat (seen by Haiku only).
- Cliff Stair path is still 28%, over the 25% limit (as before, not worse).
- Riverside landing: the four people (fishers, porter, washerwoman) are built but not seen anywhere. Likely cause, not verified: no path laid to the landing, and the homes pass took them out. (Fixed in run j2: people seen by day, see Journey batch 1 below.)
- The house beside the landing (241 E, -93 N) stands on an exposed grey plinth hanging over the bank (seen by me). (Left as is by judgement, session 8.)
- Fish rack, barrels and lantern at the landing not seen by me (Haiku saw barrels).
- View points still bad (seen by Haiku only): s4-north on a green tiled roof (fail), c3-road against a village wall and roof (unsure), d2-stair does not show the den.
- Hunts check "the foot of the screen says what it is" failed once for the wolf, passed on a rerun.
- 3 people with no way home: oldMan and townswoman at -886 E 1142 N, townswoman at -786 E 943 N.

## Journey batch 1 (2026-12-19, eighth session, run j2)
- Twin Falls: a large torn green spike of ground at the east fall's lip (f2-east). Cause: the named-fall carving in `FoothillsGround.cs` near 716 E 640 N, west bank of the east fall. Needs a land rebuild and a pack.
- Twin Falls: the lower sheet of both falls is a flat white sheet with a chevron pattern (water look, not worked on).
- View f3-seat: camera inside a tree's leaves. View h2-mouth (Hermit's cave): blocked by a tree trunk, so the mouth is unseen. View n3-road shows no road, so the country road at night is unjudged.
- A dark smudge on the lawn below the Hermit's cave (h1, h3), cause unknown.
- Greymane's den: still a wide plain lawn round it.
- The landing is empty at night, by its people's hours (not a fault).
- Not heard, not played by hand: every look is a still picture.
- Azure, outside the east gate: a straight step of about 1.5 m runs up the hill in the road's line (285 to 300 E, 2 N). Seen on 27 December, older than that day's build (measured the same in the copy from before). The gate's road ends there on the hill. The mend is written, not built: `prep/faults/east-gate.patch`. The road does not end there: it turns north under the gate's tower.
- Blackwind: the shrine's offering jar (`marshUrn`) still cannot be seen from where one searches, 28 m off. The mend of 27 December does not reach it: the shrine stands in open water and gives no floor. Its own mend is written, not built: `prep/faults/shrine-jar.patch`.
