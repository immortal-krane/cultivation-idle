# What the check round of 28 December found, and what became of it

Rows W13 to W17. Made by `node docs/world-plan/improve/tools/wrongs.mjs 74 <land>…`, which leaves out what today's own checks say at the same spot. Main's checks of today cut no walk short in any of these lands.

## Ways of today that are blocked (first)

| Where | What stands there | Mend |
| --- | --- | --- |
| Frostpeak, the path to the bell keepers' hall, 4100/2901 | a field's fence | the fence rule |
| Frostpeak, the way to the plot by Pinewatch, 1754/2397 | a field's fence | the fence rule |
| Marsh, the ways to Ironwood and Blood Maple, 274/-2477 | a field's fence | the fence rule |
| Ember, the way to the seat by the cool river, 4810/65 | a tent of the Ashen Wanderers' camp at the ford | mended in data: the camp stands at 4833/56, turned |
| Battlefield, the jungle road, way back, 2939/-4345 | the ground | open |
| Marsh, the walk to the Drowned Shrine, -2294/-3629 | the offering jar on its last metre | to look at: one is meant to reach it from the boards before it |

## New ways

| Where | What | Mend |
| --- | --- | --- |
| Cloudpiercer, the track to the Sunken Stream (6461/2615, 6465/2634); Ember, the lane to Warm Snow Hermitage (7488/-516, 7481/-504) | a field's fence | the fence rule |
| Ember, the lane to the Elders' Court, 6340/-1647 | it began in the court of the Hundred Pills | mended in the layout: it leaves the Herb Terraces' lane at 6358/-1650 |
| Ember, Twin Basin Baths: eleven lanes between its flights of steps | where lane and steps meet | open, to measure |
| Ember, the lane to the Throat, 6626/-201 | the ground | open |
| Marsh, moonIsland's walk over the two old boardwalks, -2540/-3299; Moon Piles' walk, -2712/-3268; the lane to the Ropers' Shrine, -1850/-3331 | rails, a house | open |
| Frostpeak: Nine Hundredth Step -251/1954, Unreturned Swords 1174/1546, Elder's Larder 4208/2006, Blue Throat 5755/2992, Foot of the Nine Hundred 3580/1979, Novices' Court 3965/2636 | lane ends, steps, a bridge, a road's own model | open |
| Cloudpiercer: Lowcloud Landing 10721/2582, Sunken Stream 6457/2170 | the ground | open |
| Kunlun: the Struck Table 5199/1039, 5219/1021, 5222/1019; the Brine Spring 9224/785 | steps and ground | open |

The Fens: nothing at all.

## Border

Kunlun and Ember, 48 cm at one corner, 6912/11, in the ground of the Warm Snow Hermitage, which stands on the border. Main has 1 cm at the most. Open.

## Not checked yet

Coast, Sands, Isles, Red Dust, Soul Valley, Wilds, Venom, Willowmere. Rooms that are called wrong: 30 buildings in the Marsh, 6 in Ember, 4 in Cloudpiercer, 2 in Frostpeak, 1 each in Azure and Kunlun; not compared with today yet, main keeps no list by land.

## Seen in main's pictures of F1 to F3 (from prep-6-8, 28 December)

Not looked at in the expansion's lands yet. Pictures in main's `unity/out/overhaul/`. In the next build of: Ember, Marsh and Cloudpiercer come first.

| Land | What | Picture | State |
| --- | --- | --- | --- |
| Ember, the moat | a red bush, a green bush and a dead tree hang over the lava | f3-play/again/ember-moat-north2.png | open, with the next build |
| Marsh, Eelgrass (L1702) | fish pens, no eel trap by the water | | open, with the next build |
| Cloudpiercer, near 1240 in the picture's right side | a cliff ends in a straight upright cut | f3-play/g-rest/cloud-clear-240.png, -320, -420 | open, with the next build |
| Willowmere, Paddyford (L1624) | paddies lie apart, no dykes to walk between them | f3-play/g-rest/willow-paddy-air.png | open |
| Willowmere, Millrace (L1618) | fish and net racks, no rice rack | | open |
| Venom, the frog pools (L2351) | the four pools lie 24 to 80 m from the place's middle | f1/sites/site-frogPools.png | open |
| Isles (L2456) | squares on the wet spit, squared brown edges on the beach; land or shader not known | f3-play/sand/isle-sand-120.png, -300 | open; perhaps the same as the Isles' dark blue patch (seaSquares) |

The silent mill's wheel (L1603) stays in the water as the owner said on 22 December.

## From ex-shared (28 December)

| Where | What | State |
| --- | --- | --- |
| Isles, the Oyster Racks | they lie 4 m from the water | open; see whether they float in the built land |
| Frostpeak, Nine Hundredth Step and Blue Throat; Ember, the Throat | the short ways, as in the table of new ways above | open |
| Coast, Tidewatch | a boatyard is among the proposed houses now (75 in all); it waits for the owner like the others, and my question to the owner about 73 houses did not name it | waits |
| Merge | main had 126 commits that steam-lore has not | after main's nineteen patches, before the first pack |

## Added on 28 December, 13:35

- Two more cut lanes (from ex-lands-2): the Leech Doctors, 7287/-5249, way back; the Man Who Owes a Boat, 10577/1667. Open.
- **Soul Valley wants one more build**: the three moving hedges of the star garden are no longer part of the land's own model. Until then they would stand there twice.
- The animals, crowds, lights and boats of `patches/lands-a-*`, `lands-b-d-animals-lights-sounds` and `lands-c-*` are in the layouts and the game's data, and so is the bell at Ropewater. Not seen in Unity.
- Marsh: `wtMarshHouseA` -1532/-2531 and `hmFensHouseA` -4211/-4343 have level ground at the door in the layout. The tower stairs: `patches/room-check-top-landing.patch`, not in yet.
- Waiting for the pack after main is merged: `patches/friendly-bout-client.patch` with `friendly-bout-moon-duel.patch`, both or neither.
