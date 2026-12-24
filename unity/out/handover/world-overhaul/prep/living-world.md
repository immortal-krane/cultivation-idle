# Life in the world: the plan (2026-12-22)
Part 7 of the brief, with small things from Part 10. Read from the code as it stands at `bed2816f`; nothing here has been seen in the game. **Release 1 is drafted (`living-world/1-people-mind.patch`), not applied, and not compiled:** Unity was in use. `git apply --check` passes. It was read by a second session (`REVIEW-LIVING-WORLD.md`), and all six of its findings are mended.

## What already works
- **People:** hours, walks to work and home through their own door, meals and beds indoors, stalls that shut, talk in pairs, children's games, drill and sparring at the sects. Named people keep hours or wander.
- **Weather:** idle people with a home go in when it pours, at a walking pace.
- **Animals at the hunting grounds:** they roam, graze for long spells, shy ones flee at 7 m, others warn before they charge, and go home after.

## What is missing
- Nobody minds a fight, a drawn sword or somebody landing from the sky. In the rain nobody hurries.
- There are no small creatures at all: no birds, fireflies or butterflies (the website's walk has the last two).
- Animals do not drink, do not start when one beside them is struck, do not stalk and are the same by night.
- Nothing happens on the roads.

## The releases, in order
What players see most often comes first. None of them changes the save, a reward, or how many animals a ground holds. "Pack" means compile and pack, with no land rebuilt.

| # | What the player sees | Where | Script | Cost a frame | Needs | From the owner |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | People run home from a downpour. A sword cut in the street, or a beast that follows you in, sends those with a home behind their doors, and back at their places about two minutes later; keepers and guards stay and watch. Heads turn when you draw a sword, take off or land | Every town and village | `Crowd.cs` | Next to nothing: one loop over at most 90 drawn people, 4 times a second | Pack | Nothing |
| 2 | Fireflies at dusk, butterflies by day, with the website's own rules for where and when; none in rain or barren lands | Meadows, water, gardens | New, starts itself as `Wonders.cs` does | 1 or 2 draws, one mesh each | Pack | Nothing |
| 3 | Small birds pecking on the ground that burst up as you come near, and come back later | Squares, fields, shores | `Birds.cs`, `BirdShape.cs` | 1 draw for all, 24 birds at most | Pack | Nothing: allowed 2026-12-23 |
| 4 | Animals go to drink; the herd starts when one is struck; hunters creep up on grazers and give up; some sleep at night | Hunting grounds | `Herd.cs` | None to speak of: 4 animals | Pack | Nothing |
| 5 | People on the road wait out a storm in the roadside shelters | Roads, 5 to 12 shelters a land (none in the Thousand Isles) | `Crowd.cs` | None | Pack | Nothing |
| 6 | Meetings on the road, at most one in a game day and never during a fight, a story or work: two disciples sparring, then a master travelling with a pupil | Roads | New | 2 or 3 people | Pack | Words to be read by the owner |
| 7 | An injured traveller; a caravan in trouble; a herd crossing the land | Roads | As 6 | Up to 8 bodies | Pack; the caravan perhaps a rebuild | A lying or limping clip (question 3) |
| 8 | Small secrets: a frog on the same stone in every rain; a disciple who practises one move badly and gets better | One place each | `Wonders.cs` | None | Pack | Frog model; a cat or a thieving monkey would need models too |

Notes for whoever builds them:
- **Release 2:** leave out the website's ghostlights in Ghostlight Fens. The lands 6 to 8 session is drafting pale lights over the water there (`FenLights.cs`, `prep/cheap-wins/`).
- **Release 4:** a stalk must never kill, and the engine's numbers (4 animals, their reach, their blows) stay. The hunts check expects exactly 4.
- **Release 6:** disciples and elders already have the clips. A meeting pays nothing. Without a save field it forgets who was met when the game closes.
- **Fights and townsfolk rarely meet.** Most grounds lie 52 to 220 m from a road and beasts turn back at 38 m. Release 1 will mostly be seen by a sword cut in the street, a drawn sword, landing, and rain.

## Release 1: what the patch does
- **Rain:** the same people as now go in, at a run (3.4 m a second). The old and slow walk briskly. The last 5 m are walked, so the door has time to open.
- **Fright:** a cut frightens within 9 m, a fight with a beast within 24 m. Each gives a start, then goes home. The fright ends 45 to 90 s after the danger does. While it lasts nobody comes out near it, those on their way to work turn back, and whoever's way leads within 4 m of you stands and waits.
- **Who stays:** keepers, hosts at teahouse and inn doors, guards, monks, disciples, elders, travellers on long roads, those on benches with no home. Drill and meditation go on.
- **Looking:** most of those standing or strolling within 12 m of a drawn sword, or 18 m of a landing, look for 2 to 5 s.
- **No new animation:** every townsperson has a running clip. I measured how far its feet carry each of them and slowed it to match; whether the feet slide must be judged in the game.
- Two old faults go with it: somebody turning for home from a round could jump up to 2 m, and one who had stepped aside for you could jump sideways at a corner.

### To prove it, once Unity is free
1. Apply, then `drycompile.sh`, then the pack.
2. The new check: `bash unity/out/handover/game.sh life -savecheck life -shots`, 6 to 10 minutes (an estimate). It stands in the busiest spot near ten in the morning. PASS or FAIL: heads turn for the sword and nobody flees it; a cut sends people home at 2.3 to 3.8 m a second; keepers and guards stay; nobody jumps or vanishes in view; in 110 s of cuts nobody comes out into it or runs close by; they come out again; rain makes them run. It also writes the frame time before and during.
3. Again: `-savecheck weather`, `folk`, `stories`, `hunts`. They stand among the same people.
4. **Pictures** (the check takes them): before; sword drawn; 1, 3 and 6 s after the cut; after; rain. Look for sliding feet, people running through each other, somebody stuck facing you.
5. By hand, as no check covers it: land among people, and lead a beast to a road.

## Release 2: fireflies and butterflies (drafted, `living-world/2-fireflies-butterflies.patch`)
Not applied, not compiled, not seen. It stands alone: it touches no script but one line of `SaveCheck.cs`, and applies with or without release 1.
- **The player sees:** by day up to 14 butterflies looping over the grass; from dusk up to 60 fireflies, each blinking in its own time. They drift aside when walked into. Half as many on Lighter.
- **Where:** open grass within 26 m, never on roads, roofs, snow or water. The round each flies is looked at too: grass at its four corners, nothing standing in it, and they follow the slope. In a dense wood a firefly far off may still pass through a trunk, as the game makes only the nearest 48 solid. None in Ember, Battlefield, Soul Valley, Frostpeak, Mirage or Cloudpiercer, and none in rain, snow or a gale: the website's rule.
- **Different from the website:** butterflies are a third of its size (about 15 cm across), as this world is drawn to real measure. They will show within about 15 m only. Petals, leaves and pollen are left out for now.
- **Cost (reckoned, not measured):** one draw for each kind, moved by the graphics card; one ray at most 20 times a second while places are being filled, then none. The check measures it.
- **Before it goes in:** tell the owner, with a picture. Their yes of 2026-12-23 was for small birds only.
- **They are not animals to hunt:** nothing is caught, paid or saved. No sound of their own; the crickets the game has already belong to the night.
- **Check:** `bash unity/out/handover/game.sh smalllife -savecheck smalllife -shots`, 4 to 8 minutes (an estimate): butterflies at noon, fireflies at ten at night, nothing standing in the round they fly and no slope over it, none in rain, none in the barren lands, that the shader runs, and the frame time with and without.
- **Pictures** (the check takes them): noon and night, each with and without them from the same spot. If the two are alike, nothing is drawn, whatever the counts say. Take Red Dust too, whose red ground counts as grass (leave the land out if it looks wrong), and the Fens at night beside `fen-lights`, whose lights must stay the special ones. Look for: butterflies that read as butterflies and not scraps of paper, fireflies that are not a swarm, any sunk in a slope. By hand: walk through them and see them give way.

## Seen better (drafted, `living-world/2b-seen-better.patch`, for A5)
Not applied, not compiled. Releases 1 to 3 are in the pack of 2026-12-23; this mends what its pictures showed (`unity/out/overhaul/a1/smalllife`, `birds`). It goes on before or after `3b-bird-wings`.
- **Butterflies:** 14 were there, but none can be made out. Reckoned from the picture, one is about 7 points wide of 1600, and its dark rim takes the colour out of it, so against the grass it is lost. Now: 22 cm across instead of 15 (the website has 40), between 2.5 and 10 m off instead of 3.5 and 15, and far off the rim is no longer dark. Reckoned: about 14 points wide, and more of them in view.
- **The small dark thing by the tiger's hind foot is not ours:** it is the tip of the tiger's own tail, seen through the grass. It is striped red and black, moves from picture to picture, and is still there when the small life is switched off.
- **Birds:** the pecking ones in the picture are doves, 9 to 11 points long, their backs about as light as the sand. Doves, sparrows and larks are now darker. Doves stay at 30 cm, the most the owner was told; the chance in their size could make them 32 cm, and now cannot. Sparrows are 19 cm instead of 15, larks 20 instead of 17. The other kinds have not been seen yet.
- **Near pictures:** `smalllife-1-noon-near-1` to `-3` from 3.4 m, `birds-2-pecking-near` from 2 m. Judge the butterflies in `1-noon` too: that is how a player sees them.
- **Frame time:** by day 4.53 ms with them and 3.78 without, by night 4.39 and 3.98; birds 4.73 and 4.62. The small life was always measured with them first, so part of that may be the order. The check now measures with, without, and with again.
- **With the ink in the same pack:** this changes the picture only in meadows and where birds stand. Judge the ink elsewhere, or take this out of the pack.

## Smoke that can be seen (drafted, `living-world/smoke-seen.patch`)
Fault 9 of `SECOND-LOOK-A1-A5.md`. Not applied, not compiled, not seen in the game. It changes `Hearths.cs` and `Smoke.shader` only, leans on nothing else, and comes out alone. No other waiting patch changes those two files.
- **Why it was not seen, from the nine pictures and the code:**
  - From above, the smoke was elsewhere. Only the 16 burning houses nearest the camera smoke, all round it. At 7 and 18 those are the homes below and behind it. At 14, no mealtime, only inns and teahouses burn: that fits the two smudges being the only ones.
  - Each puff was thin (a fifth solid at best) and one flat pale tone: at dusk that is the tone of the walls and the rock, over snow the tone of the snow.
  - Distance is not the reason: it fades from 190 to 240 m, and stays so.
  - Frostpeak's houses have stone chimneys, and the smoke came out beside them.
- **Now:** the 48 nearest that burn (24 on Lighter); 24 puffs in a line instead of 14, about 40% wider and twice as solid near the roof; lumps in them, a bright side to the sun and a grey one away from it. It climbs 11 m instead of 9 and is gone at the top. Kilns and smelters stay dark: a little wider, hardly thicker. In Frostpeak and on the Coast it comes out of the chimneys (their places measured on the models).
- **Unchanged:** the hours, which houses burn, and rain: it did not stop for rain before and does not now.
- **Cost:** still one draw. At most 1,152 soft squares instead of 224, and more work in each. Not measured: the pictures twice, the second time with `-nosmoke`, give it.
- **What was tried:** `living-world/smoke-drawn.jpg`, old left and new right, drawn from the shader's sums over our own pictures: Cloudrest at noon and dusk, Frostpeak at 7 and dusk. **It is a drawing, not the game:** the light's strength and the places of the smoke in it are guessed. The old smoke in it comes out as faint as in the game.
- **Pictures:** `prep/views/smoke.txt`. Look for: smoke that reads as smoke from the street, clean sky, no hard line where a puff meets a roof (it was too faint to show one before), smoke from the chimneys and not beside them, one kiln. If there is too much of it, lower `0.8` in the shader's last line of `Vert`; if it costs too much, lower `Most` in `Hearths.cs` and `MOST` in the shader together.

## Release 3: small birds (drafted, `living-world/3-small-birds.patch`)
Not applied, not compiled, not seen. It stands alone and applies with or without releases 1 and 2. No Blender: the shape is written in code.
- **The player sees:** flocks of 3 to 8 that peck, look about and hop in market squares, earth streets, lanes, yards and fields, on bare ground first and on grass only where there is none. They let you near if you stand still (about 2 m), are off at 5 m when you walk and at 9 m when you run, and leave for a fight, for rain and at dusk. After about 40 to 60 s another flock comes down. Townsfolk who walk through them only make them flutter aside.
- **Kinds, by colour and size, none over 30 cm:** sparrow, dove, wagtail, jackdaw, lark, snow finch, sandpiper, parakeet, mynah, one or two to a land; none in Ember. Wagtails and sandpipers keep near water. Crows, gulls and magpies are left out as not small.
- **Cap:** 3 flocks of 8 (2 on Lighter), within about 60 m.
- **Not on paving:** the city's stone paving is a sheet over the ground with nothing solid, and birds would sink into it, so they keep off it, off garden paths and out of rice water. The packed game joins those meshes, so they cannot be read there: inside the box round each piece, birds refuse ground whose paint is more than 0.6 earth. That costs the strip of a market square that lies in an avenue's box. The pieces are known by name: whoever renames "Paving", "Garden paths", "Fields and fences" or "Water ..." has to change `Birds.cs` too.
- **A proof of that rule, in the editor:** `-executeMethod AscendantDao.EditorTools.BirdsPaving.Run` holds it against the real sheets of every land that is built. It opens no scene and changes nothing. Result in `unity/out/birds-paving.txt`. Run it once after the patch is in, before the check below.
- **Walls:** each bird tries its own way before it flies; one with no way goes straight up.
- **Not prey:** no name over them, nothing can strike them, nothing is paid or saved.
- **An owner's model later:** the shape is only in `BirdShape.cs`. A model must fill the same lists: each point with wings spread and folded, its part and its colour.
- **Cost (reckoned, not measured):** one draw of about 2,500 points, a few rays a second. The check measures it.
- **Sound:** `Birds.Here.Bursts` goes up by one when a flock goes up, for dusk and rain too, so a sound must ask how far off it is; `BurstAt` and `BurstKind` say where and which.
- **Wings, a line of its own:** `living-world/3b-bird-wings.patch` plays `birds.up` as a flock within 30 m goes up. It goes on after `3-small-birds.patch` and `home-and-sound/sound-2-actions.patch`, and does not compile without them. It is silent while there is no recording.
- **Check:** `bash unity/out/handover/game.sh birds -savecheck birds -shots`, 6 to 12 minutes (an estimate): the shader runs, they stand on open ground, come back after a fast flight, are off before you reach them, come back, and stay away by night and in rain; frame time with and without. With `-only <land>` it does the same in another land; in Ember it only looks that there are none.
- **Pictures** (the check takes them): two of them pecking from 8 m, two of the burst, and the same view with and without them. If those two are alike, nothing is drawn. Take Azure, Frostpeak, the Coast and the Jungle, for the kinds. Look for: birds that read as birds, feet on the ground, no bird flying through a wall. They throw no shadow, which may make them seem to float.

## Release 5: people wait out a storm in the shelters (drafted 2026-12-24, `living-world/5-shelter-from-the-storm.patch`, for C1; cleared by cleanup-1-4 as of `d3ea3ecb`)
Cut on the live files with fights 5, 6 and 7 on them. Nothing here has been seen in the game.

**What the plan had wrong:** it took for granted that people pass the shelters. By the built lands' own reports only the Foothills have travellers (17), and none of their road goes by a shelter. So the patch brings the people too: **one to three at each of the 161 shelters**, walking up to 112 m of road each way by day (about 5:30 to 21:00). They have no home, reward or story, and are drawn from the crowd's own pool under its cap. They come after everybody else in the land's list, so nobody's number changes.

- **When it pours** (rain or dust storm) they run for the shelter at 3.4 m a second, turning round if it lies behind them. Two stand and talk by turns, one sits on the bench. 2 to 14 s after it has passed they walk on. Whoever arrives by an array, or loads a save, in the rain finds them there already. One can speak to those on their feet.
- **The road** is not kept in a built land. `unity/tools/shelter-roads.mjs` takes it from what each land's build wrote down and makes `Resources/ShelterRoads.txt` (129 KB). **Run it again after any land is built, before the pack;** `--check` says whether it is still right. A shelter whose road does not fit the list simply has nobody.
- **Every step is tried on the ground** before anybody is seen: dry, no step over a metre, nothing in the way. Where no way leads in, they walk on in the rain.
- **Cost a frame, reckoned and not measured:** at most three more people drawn near a shelter. Once for each shelter you come near, its road is tried in 5 to 10 parts, a quarter of a second apart, some 250 rays and touches each: perhaps half a millisecond apiece.
- **Check:** `-savecheck shelter -shots` (6 to 10 minutes, a guess), also with `-land redDust`; then with `-stayout`, where every line marked (new) must say FAIL. Then `life`, `weather`, `folk`, `stories`.
- **To look at:** feet on the step, the sitter's height on the bench, heads and the lantern, people turning round at the end of their stretch.

## Release 4: how animals live (drafted 2026-12-24, `living-world/4-animals.patch`, for C2; cleared by cleanup-1-4 as of `c6410442`)
Cut on the same files; it goes on with or without release 5. Fights 6, if it comes, goes in first and this is cut again. Nothing here has been seen in the game.

- **Drink:** a ground looks once, in 16 directions, for a bank inside its 20 m. Where there is one, animals walk down and put their heads to it, most in the morning and evening. The world builder keeps a ground's middle 12 m from water, so **many grounds will have none**; the check lists them.
- **Creep up:** a prowler goes low towards a grazer no bigger than itself, rushes from 5.5 m for 1.2 s and gives up. The grazer is the faster of the two and the rush stops 2.4 m short. No wound exists in this code.
- **Start:** when one is struck or falls, the shy ones within 28 m run for 2 or 3 s and the others look round. Each starts once and not again for 10 s, however many blows fall, and nobody starts at a miss. **This is the one thing a hunter will notice in a hunt:** the shy ones already ran from 7 m, now they also run when their neighbour is hit.
- **Sleep:** from 21 to 5 some lie down, grazers mostly. They have no leg bones, so the body sinks between the legs.
- **A fight still begins in one place,** at the top of `Mode.Roam`, before any of this is looked at. A sleeper wakes from the same distance and takes the same 0.8 s. No new mode; always four animals; kings, people and terrors take no part. Nothing in `Hunts.cs` is touched.
- One line in `SoundBeasts.cs` keeps sleepers and creepers quiet.
- **Cost a frame, reckoned and not measured:** as a walking animal today. One look for water (at most 14 rays) five times a second for the first 3 s at a ground; finding the way to one bank, at most 30 steps in a frame and not again for 3 s.
- **Check:** `-savecheck herdlife -shots` (8 to 15 minutes, a guess), and `-land willowmere` for water; then with `-dullherd`, where the lines marked (new) must say FAIL. Then the four `hunts` runs. If "the shy ones near it ran N times" fails by one, run it again first: one from further off may have wandered near during the eight seconds.
- **To look at:** whether a sleeper looks asleep or sunk, and whether the crouch reads as creeping.

## Questions for the owner
1. **May small birds be made by code?** Answered 2026-12-23: "Yes, make them". Small birds only, no other creature.
2. **Should people run from a sword swung in the street?** I recommend yes: it passes in about two minutes and shuts no shop. If not, one line comes out and only real fights frighten them.
3. **Later, when you like:** a lying or limping clip for the injured traveller, a frog, a cat and a monkey, and the sounds of birds taking off. Nothing before release 7 waits for these.
4. **Should people remember that you helped them?** That needs a new field in the save. I recommend leaving it until the meetings have been played.
