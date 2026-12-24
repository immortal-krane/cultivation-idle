# The eight crafts of the second layer

For whoever writes the lands. They work exactly as clay, bees, brewing, bamboo, boats and beasts do (`../night/ENGINE.md` 2 and 3, `../night/CRAFTS-FIELDS.md`). The rules are in `src/data/steamCrafts.ts`, the things in `src/data/steamGoods.ts`. No bench stands anywhere yet, and all names and lines are drafts until the owner has read them.

## How to give a land one

- **The teacher**, on the person: `works: [{ is: 'craft', craft: 'paper', teaches: true, when: [did('<their task>')], says: '...' }]`. Without `says` the craft's own word is told (below). A task can take them on instead: `gives: { craft: 'paper' }`.
- **A bench alone**, on a thing or another person: the same without `teaches`. `pieces: [...]` narrows it, and names only what is made in the hand.
- **The raw thing**: `works: [{ is: 'raw', raw: 'mothSilk' }]`. Three in a day of the walk, once a day wherever it is had. Each of the new ones belongs in one land.
- **What is fired** (K in the tables: glass and bells) comes out of a kiln, one to three of a kind together, in two hours of the world's clock. Such a kiln must say what goes into it, or it is a potter's:
  - glass: `{ is: 'leave', kind: 'kiln', as: 'furnace', what: ['glass.beads', 'glass.vial', 'glass.cup', 'glass.chimney', 'glass.pane'], label: 'See to the furnace' }`
  - bells: `{ is: 'leave', kind: 'kiln', as: 'pit', what: ['bells.bronze', 'bells.small', 'bells.copper', 'bells.furnace', 'bells.wok', 'bells.incense'], label: 'See to the casting pit' }`
  - A place without one leaves its pupils without those pieces. Somebody has one firing at a time, over all kilns.
- **Asks**: `{ craft: 'tea', rank: 3 }`, `{ made: 'tea.first' }`, `{ owns: 'moth_bell' }`. A contest can be measured by a craft: `by: { craft: 'tea' }`.
- Hand takes six different pieces, Trusted Hand nine. In every craft but paper that is every piece there is of the ranks before, so the goods from elsewhere named below are needed on the way.
- There are no deeds in these eight, so no task has to hand out a `piece`. If a land wants one, it has to be added to `steamCrafts.ts` first.

## What shows, and what limits it

- Three different pieces a rank, as before. Each craft has one piece more that only a Trusted Hand may make. The rank stands on the bench, on the button and under "What your hands know".
- **Tools.** Each raw thing has a tool, made at another craft. Whoever has it in the ring brings one more of it in a day, and the button says so. It is not used up, and a second is no help. The humming clay has none.
- **Small comforts** (lamps, charms, incense, the almanac, the tincture): used from the ring, one at a time, ten minutes, the two masterpieces twenty. None does more than the plainest furniture. Teas are meals, with the strength of the low wines.
- Everything else goes into another piece, or is a thing the game has already, with the use it has there.
- Money: tests hold that a raw thing brings no more here than in the old six, that nothing bought is worth making to sell, that all fourteen together stay under the plainest hour of Forging, and that no chain leads back to what it began with.
- There are no new pictures. The things have a sign from the font, as clay and honey have.

| Raw | Item | Tool, and whose |
| --- | --- | --- |
| `blueClay` | `blue_clay` | `diggers_lamp`, lamps |
| `thinCane` | `thin_cane` | `bone_knife`, bone |
| `lakeReed` | `lake_reed` | `stone_sickle`, stone |
| `mountainPlum` | `mountain_plum` | `picking_apron`, weaving |
| `pineResin` | `pine_resin` | `resin_cup`, glass |
| `mothSilk` new | `soul_moth_silk` | `moth_bell`, bells |
| `cloudThread` new | `cloud_thread` | `thread_comb`, bone |
| `glassSand` new | `glass_sand` | `silk_sieve`, weaving |
| `shelfStone` new | `shelf_stone` | `cutters_lens`, glass |
| `teaLeaf` new | `tea_leaf` | `paper_umbrella`, paper |
| `whaleBone` new | `whale_bone` | `tide_lamp`, lamps |
| `bellTin` new | `bell_tin` | `panning_dish`, stone |

## The crafts

The number is the entry in `asked.json`. K: out of a kiln, not at the bench.

### Paper (`paper`)

- Teaches it: 101 Palewater, `soulValley:palewater`. Shan Yulan (`yulan`), who has the press house.
- Counts for: Talisman Crafting.
- Raw: `lakeReed`, the reed Willowmere has too. Big Jiang cuts it here: give the reed beds `{ is: 'raw', raw: 'lakeReed' }`.
- From elsewhere: Waxed paper wants beeswax (bees), and four pieces want waxed paper, a seal (stone) or a cord (weaving). Five of the first seven pieces need neither. The sixth, for Hand, needs beeswax.
- The teacher's word: "Cut it, beat it, float it, and then keep your hands off it. The last is the one that people cannot learn."

| Rank | Piece | Takes | Makes |
| --- | --- | --- | --- |
| 1 | `paper.sheet` | 2 `lake_reed` | 2 `talisman_paper` (Talisman Paper) |
| 1 | `paper.painting` | 1 `lake_reed` | 2 `xuan_sheet` (Xuan Painting Sheet) |
| 1 | `paper.wrap` | 1 `lake_reed` | 1 `tea_paper` (Tea Paper) |
| 1 | `paper.waxed` | 2 `lake_reed`, 1 `beeswax` | 2 `waxed_paper` (Waxed Paper) |
| 2 | `paper.pressed` | 2 `lake_reed`, 1 `spirit_wood`, 1 `spirit_grass` | 1 `pressed_paper` (Pressed Herb Paper) |
| 2 | `paper.charm` | 1 `talisman_paper`, 1 `spirit_ink` | 1 `paper_charm` (Paper Charm) |
| 2 | `paper.umbrella` | 2 `waxed_paper`, 1 `purple_bamboo` | 1 `paper_umbrella` (Paper Umbrella) |
| 3 | `paper.silk` | 3 `lake_reed`, 1 `spirit_thread` | 2 `cloud_silk_sheet` (Cloud Silk Sheet) |
| 3 | `paper.fan` | 2 `waxed_paper`, 2 `purple_bamboo`, 1 `iron_ore` | 1 `paper_war_fan` (Paper War Fan) |
| 3 | `paper.almanac` | 3 `talisman_paper`, 1 `spirit_ink`, 1 `seal_stone` | 1 `small_almanac` (Small Almanac) |
| 4 | `paper.nightCharm` | 2 `waxed_paper`, 2 `spirit_ink`, 1 `silk_cord` | 1 `night_charm` (Charm for the Whole Night) |

### Lamps (`lamps`)

- Teaches it: 90 Wickhouse, `soulValley:wickhouse`. Deng Supei (`supei`), the second sister, who draws the wicks. A second bench, without `teaches`: 115 The Lampwrights’ Quarter.
- Counts for: Puppetry.
- Raw: `mothSilk`, at 92 Mothfall only.
- From elsewhere: From Apprentice on it wants beeswax or waxed paper, later glass. Palewater is in the same land.
- The teacher's word: "Wick first. Then wax. Then you stop talking, because it smokes."

| Rank | Piece | Takes | Makes |
| --- | --- | --- | --- |
| 1 | `lamps.wick` | 1 `soul_moth_silk` | 1 `lamp_wick` (Lamp Wick) |
| 1 | `lamps.dip` | 1 `lamp_wick`, 1 `beast_meat` | 1 `tallow_dip` (Tallow Dip) |
| 1 | `lamps.water` | 1 `lamp_wick`, 1 `talisman_paper` | 1 `water_lamp` (Lamp for the Water) |
| 2 | `lamps.paper` | 1 `lamp_wick`, 1 `waxed_paper`, 1 `wooden_parts` | 1 `paper_lantern` (Paper Lantern) |
| 2 | `lamps.digger` | 1 `lamp_wick`, 3 `copper_ore`, 1 `beeswax` | 1 `diggers_lamp` (Digger’s Lamp) |
| 2 | `lamps.bow` | 1 `lamp_wick`, 1 `waxed_paper` | 1 `boat_lantern` (Bow Lantern) |
| 3 | `lamps.tide` | 1 `lamp_wick`, 1 `lamp_chimney`, 2 `copper_ore` | 1 `tide_lamp` (Tide Lamp) |
| 3 | `lamps.scented` | 1 `lamp_wick`, 1 `dew_lotus`, 1 `beeswax` | 1 `scented_lamp` (Scented Lamp) |
| 3 | `lamps.reading` | 2 `lamp_wick`, 1 `clear_pane` | 1 `reading_lamp` (Reading Lamp) |
| 4 | `lamps.long` | 2 `lamp_wick`, 1 `lamp_chimney`, 1 `spirit_jade` | 1 `long_night_lamp` (Lamp for the Long Night) |

### Weaving (`weaving`)

- Teaches it: 171 The Qu Silk Court, `cloudpiercer:quSilkCourt`. Qu Suyin (`suyin`), who has the first loom. A second bench: 252 The Quiet Loom House.
- Counts for: Formations.
- Raw: `cloudThread`, at the Qu Silk Court only, best between `hours: [4, 8]`.
- From elsewhere: Nothing from another craft.
- The teacher's word: "If you hurry, it knows. Sit down, breathe out, and let the thread come to you. It has nowhere else to be."

| Rank | Piece | Takes | Makes |
| --- | --- | --- | --- |
| 1 | `weaving.skein` | 2 `cloud_thread` | 1 `cloud_skein` (Skein of Cloud Silk) |
| 1 | `weaving.thread` | 3 `cloud_thread` | 1 `spirit_thread` (Spirit Thread) |
| 1 | `weaving.cord` | 1 `cloud_thread` | 1 `silk_cord` (Silk Cord) |
| 2 | `weaving.sieve` | 1 `cloud_skein`, 1 `wooden_parts` | 1 `silk_sieve` (Silk Sieve) |
| 2 | `weaving.apron` | 2 `cloud_skein` | 1 `picking_apron` (Picking Apron) |
| 2 | `weaving.cushion` | 2 `cloud_skein`, 7 `spirit_rice` | 1 `furn_cushion` (Prayer cushion) |
| 3 | `weaving.ribbon` | 1 `cloud_skein`, 1 `spirit_ink` | 1 `wish_ribbon` (Ribbon to Burn) |
| 3 | `weaving.sail` | 3 `cloud_skein`, 2 `silk_cord` | 1 `boat_sail` (Small Sail) |
| 3 | `weaving.flags` | 2 `cloud_skein`, 1 `spirit_wood` | 2 `array_flag` (Array Flag) |
| 4 | `weaving.robe` | 8 `cloud_skein`, 12 `spirit_jade` | 1 `cloud_silk_robe` (Cloud Silk Robe) |

### Glass (`glass`)

- Teaches it: 418 The House of Unpoured Glass, `mirageSands:houseOfUnpouredGlass`. Brother Chengzi (`chengzi`), who grinds lenses.
- Counts for: Alchemy.
- Raw: `glassSand`, at 428 Glasswind only (`mirageSands:townGlasswind`, Sand Sifter Sai).
- From elsewhere: Only the fish tank wants pitch (boats). The monks melt and never pour: beads, vials and panes are cast in the sand, which leaves them their rule.
- The teacher's word: "It is sand that has been talked round. Do not look at the fire. Look at what the fire is looking at."

| Rank | Piece | Takes | Makes |
| --- | --- | --- | --- |
| 1 | `glass.beads` K | 1 `glass_sand` | 1 `glass_beads` (Glass Beads) |
| 1 | `glass.vial` K | 1 `glass_sand` | 1 `glass_vial` (Glass Vial) |
| 1 | `glass.cup` K | 2 `glass_sand` | 1 `resin_cup` (Resin Cup) |
| 2 | `glass.chimney` K | 2 `glass_sand` | 1 `lamp_chimney` (Lamp Chimney) |
| 2 | `glass.pane` K | 3 `glass_sand` | 1 `clear_pane` (Clear Pane) |
| 2 | `glass.lens` | 1 `clear_pane` | 1 `cutters_lens` (Cutter’s Lens) |
| 3 | `glass.drops` | 1 `glass_vial`, 1 `dew_lotus`, 1 `spirit_grass` | 2 `eye_drops` (Drops for the Eyes) |
| 3 | `glass.tincture` | 1 `glass_vial`, 2 `dew_lotus` | 1 `lotus_tincture` (Lotus Tincture) |
| 3 | `glass.tank` | 2 `clear_pane`, 2 `boat_pitch` | 1 `boat_tank` (Fish Tank for a Boat) |
| 4 | `glass.compass` | 2 `clear_pane`, 4 `copper_ingot` | 1 `bronze_compass` (Bronze Array Compass) |

### Stone and jade (`stone`)

- Teaches it: 408 Stoneshelf, `leviathanCoast:townStoneshelf`. Jade Cutter Mrs Yan (`yu`). Second benches: 162 Coldforge (Jade Cutter Ouyang, `ying`), 308 Ramstone Camp.
- Counts for: Mining.
- Raw: `shelfStone`, at Stoneshelf only.
- From elsewhere: The crab pot wants thin cane, the lantern a wick, the pendant a cord. For Hand all six of the first two ranks are needed.
- The teacher's word: "Wet it first. Dry, they all say that they are jade. Then find the line, and do not argue with it."

| Rank | Piece | Takes | Makes |
| --- | --- | --- | --- |
| 1 | `stone.dish` | 2 `shelf_stone` | 1 `panning_dish` (Panning Dish) |
| 1 | `stone.sickle` | 2 `shelf_stone`, 1 `spirit_wood` | 1 `stone_sickle` (Stone Sickle) |
| 1 | `stone.seal` | 1 `shelf_stone` | 1 `seal_stone` (Seal) |
| 2 | `stone.crabPot` | 1 `shelf_stone`, 2 `thin_cane` | 1 `crab_pot` (Crab Pot) |
| 2 | `stone.refining` | 3 `shelf_stone`, 2 `iron_ore` | 1 `refining_stone` (Refining Stone) |
| 2 | `stone.lantern` | 4 `shelf_stone`, 1 `lamp_wick`, 1 `spirit_jade` | 1 `furn_lantern` (Floor lantern) |
| 3 | `stone.parts` | 4 `shelf_stone`, 1 `spirit_jade` | 2 `jade_parts` (Jade-Core Spare Part) |
| 3 | `stone.flag` | 5 `shelf_stone`, 1 `spirit_jade`, 1 `array_flag` | 1 `jade_array_flag` (Jade Array Flag) |
| 3 | `stone.pendant` | 5 `shelf_stone`, 3 `spirit_jade`, 1 `silk_cord` | 1 `jade_pendant` (Calm Jade Pendant) |
| 4 | `stone.bed` | 8 `shelf_stone`, 9 `spirit_jade`, 2 `cloud_skein` | 1 `furn_bed` (Stone bed) |

### Tea (`tea`)

- Teaches it: 373 Leeward, `emberWastes:leeward`. Qu Jing (`jing`), grower.
- Counts for: Herb Gathering.
- Raw: `teaLeaf`, at Leeward only.
- From elsewhere: For Hand all six of the first two ranks are needed, so tea paper (paper) and pale honey (bees) as well.
- The teacher's word: "Pick it, let it lie, roll it, fire it. All in one day, and quietly. The leaf has had a long morning too."

| Rank | Piece | Takes | Makes |
| --- | --- | --- | --- |
| 1 | `tea.plain` | 2 `tea_leaf` | 1 `plain_tea` (Plain Tea) |
| 1 | `tea.rice` | 1 `tea_leaf`, 1 `spirit_rice` | 1 `rice_tea` (Rice Tea) |
| 1 | `tea.feed` | 1 `tea_leaf`, 1 `spirit_rice` | 1 `beast_feed` (Beast Feed) |
| 2 | `tea.cake` | 3 `tea_leaf`, 1 `tea_paper` | 1 `tea_cake` (Pressed Tea Cake) |
| 2 | `tea.lotus` | 2 `tea_leaf`, 1 `dew_lotus` | 1 `lotus_tea` (Lotus Tea) |
| 2 | `tea.honey` | 1 `tea_leaf`, 1 `pale_honey` | 1 `honey_tea` (Honey Tea) |
| 3 | `tea.whisked` | 1 `tea_cake` | 2 `whisked_tea` (Whisked Tea) |
| 3 | `tea.night` | 1 `tea_cake`, 1 `dew_lotus` | 2 `night_tea` (Night Tea) |
| 3 | `tea.first` | 4 `tea_leaf` | 1 `first_leaf_tea` (First Leaf) |
| 4 | `tea.enlightenment` | 6 `tea_leaf`, 2 `jade_ginseng`, 3 `frost_orchid` | 1 `dao_enlightenment_tea` (Dao Enlightenment Tea) |

### Bone carving (`bone`)

- Teaches it: 405 Ribstead, `leviathanCoast:townRibstead`. Bone Carver Gui Ya (`gu`).
- Counts for: Enchanting.
- Raw: `whaleBone`, at Ribstead only.
- From elsewhere: Nothing from another craft.
- The teacher's word: "It was somebody, so mind your manners. Go with the grain, and nothing will break that was not going to."

| Rank | Piece | Takes | Makes |
| --- | --- | --- | --- |
| 1 | `bone.knife` | 2 `whale_bone` | 1 `bone_knife` (Bone Knife) |
| 1 | `bone.broth` | 2 `whale_bone` | 1 `whale_broth` (Whale Broth) |
| 1 | `bone.feed` | 1 `whale_bone`, 1 `spirit_rice` | 1 `beast_feed` (Beast Feed) |
| 2 | `bone.comb` | 3 `whale_bone` | 1 `thread_comb` (Thread Comb) |
| 2 | `bone.arrows` | 2 `whale_bone`, 1 `ironwood` | 3 `ironwood_arrow` (Ironwood Arrow) |
| 2 | `bone.oracle` | 2 `whale_bone`, 1 `spirit_ink` | 1 `oracle_bone` (Bone to Ask) |
| 3 | `bone.amber` | 1 `whale_bone`, 1 `dew_lotus` | 1 `grey_amber` (Grey Amber Incense) |
| 3 | `bone.knuckles` | 3 `whale_bone`, 3 `iron_ore` | 1 `iron_knuckles` (Iron Knuckles) |
| 3 | `bone.brush` | 5 `whale_bone`, 10 `wolf_pelt` | 1 `wolf_hair_brush` (Wolf-Hair Talisman Brush) |
| 4 | `bone.bow` | 5 `whale_bone`, 8 `boar_tusk`, 4 `ironwood` | 1 `horn_recurve_bow` (Horn Recurve Bow) |

### Bells (`bells`)

- Teaches it: 156 The Bell Quarter, `frostpeak:thunderBells`. Mistress Jin Zhongmei (`zhong`), bell founder.
- Counts for: Artifact Forging.
- Raw: `bellTin`, at the Bell Quarter only.
- From elsewhere: For Hand all six of the first two ranks are needed, so the moth bell as well, which wants a silk cord (weaving) and glass beads (glass).
- The teacher's word: "Any fool can do the bronze. You and I are here for the hole in the middle. Pass me the tongs."

| Rank | Piece | Takes | Makes |
| --- | --- | --- | --- |
| 1 | `bells.bronze` K | 1 `bell_tin`, 3 `copper_ore` | 1 `bell_bronze` (Bell Bronze) |
| 1 | `bells.small` K | 2 `bell_tin`, 1 `copper_ore` | 2 `little_bell` (Little Bell) |
| 1 | `bells.clapper` | 1 `bell_tin`, 1 `iron_ore` | 1 `bell_clapper` (Clapper) |
| 2 | `bells.moth` | 1 `little_bell`, 1 `silk_cord`, 1 `glass_beads` | 1 `moth_bell` (Moth Bell) |
| 2 | `bells.copper` K | 2 `bell_tin`, 4 `copper_ore` | 1 `copper_ingot` (Spirit Copper Ingot) |
| 2 | `bells.parts` | 2 `bell_tin`, 1 `iron_ore` | 2 `iron_parts` (Iron Spare Part) |
| 3 | `bells.furnace` K | 6 `bell_bronze`, 3 `iron_ore` | 1 `bronze_furnace` (Bronze Pill Furnace) |
| 3 | `bells.wok` K | 3 `bell_tin`, 9 `iron_ore` | 1 `iron_wok` (Iron Spirit Wok) |
| 3 | `bells.hammer` | 1 `bell_clapper`, 1 `bell_tin`, 6 `iron_ore`, 1 `spirit_wood` | 1 `iron_hammer` (Iron Forging Hammer) |
| 4 | `bells.incense` K | 6 `bell_bronze`, 21 `copper_ingot` | 1 `furn_incense` (Incense burner) |
