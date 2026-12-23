# People and creature models

Written 2026-12-22. By reading only: nothing was made, opened in Unity or Blender, or changed. Sizes and clips were measured from the files.
**How looks were judged:** from pictures already on this PC. "Looked at closely": the 23 Steam townsfolk standing, the two players, and 21 creatures.
Everybody else was seen only as a small, dark picture; "small picture only" below means no verdict. **Nobody was seen moving**: every word on movement comes from the code or an older record.
Sheets: `unity/out/models/*.jpg` (this PC only, not in git).

## In short

- 161 people and creature files: 2 players, 36 cast, 20 townsfolk, 4 children, 77 monsters, 22 companion beasts.
- The people and monsters are nearly all 10,000 to 13,000 triangles and 3 to 6 MB; the players are 40,000. Size is not the trouble.
- **Few bodies for many people.** About 9,900 people stand in the 16 lands (sum of the last build reports) and share 20 bodies, each in three tints.
- **50 of 77 monsters have no bones.** One shader bends them. 11 of the 16 terrors are among them.
- **The Yeti Elder has bones but no strike.** It holds only walk, run and stand, and the fight asks for `Heavy`, `Attack` or `Cast` (`Beast.cs:59`), so its blow should land with no swing. Read in code, not seen.
- The game already owns some calm animals nobody uses as such: water buffalo, ram, crane, rabbit, tortoise. They only live on hunting grounds, or not in Steam at all.
- The master files hold `Push`, `Kneel` and `Dance` for all townsfolk, but `person-far.mjs` leaves them out of the Steam copies. They cost nothing to bring back (pushing a cart, kneeling at a shrine).

## Players (`art/models/`)

| Model | Used | Bones | Clips | MB | Triangles | Looks |
| --- | --- | --- | --- | --- | --- | --- |
| player-male | the player | 67 | 42 | 4.91 | 40,000 | Good. The owner's own; never alter a keyframe |
| player-female | the player | 67 | 42 | 5.21 | 40,000 | Good. Same |

Missing: a guard and parry block pose (they borrow a sword idle and an attack), a sword-riding pose, a riding pose.
A draft swappable-clothes player (`art/modular/cultivators-v2`) was behind the ones in the game and never used. The owner had it removed on 2026-12-22.

## Townsfolk (`art/models/townsfolk`, `children`; Steam copies in `Assets/Models/people`)

All have 24 bones (disciples and boys 55), 3.7 to 5.6 MB, 11,500 to 12,900 triangles.
Clips in Steam for grown-ups: Crouch, Lift, Run, Sit, SitTalk, Stand, Stroll, Talk, Use, Wait, Walk, Meditate. Disciples add 21 sword clips. Children: Run, Stand, Walk only.

| Model | Used for | Looks and notes |
| --- | --- | --- |
| townsman, townswoman | every town and village | Good. The most repeated faces |
| farmer | fields everywhere; also the herbalist traveller | Good. Summer clothes in every land |
| porter | goods, mines, roads; also the duellist traveller | Good. Bare arms, in the snow too |
| fisherman | waterside | Good. Bare legs |
| washerwoman, stallholder, merchant, scholar, host, teaMaster, auctioneer | shops, markets, wells | Good |
| oldMan, oldWoman | towns; oldWoman is also **every woman who heads a sect** and the tea seller | Good, overused |
| monk | mountain villages, sects | Good |
| guard | gates, patrols | Good armour. Guards stand in the plain `Stand` clip: no guard pose |
| discipleMale, discipleFemale | all disciples, and **every sect elder without a face of their own** | Good, heavily overused |
| sectElder | **every man who heads a sect** | Good, overused |
| childBoy, youthMale | children at play, youths | **Weak.** Both are discipleMale scaled down and recoloured, with a grown man's face |
| childGirl, youthFemale | the same | One body for both; fair |
| child | nowhere in Steam | Older child, not used |

## Cast (`art/models/cast`)

36 files, 24 bones, 14 clips (Crouch, Dance, Kneel, Lift, Push, Run, Sit, SitTalk, Stand, Stroll, Talk, Use, Wait, Walk), 4.0 to 5.4 MB. Small pictures only.

- **In Steam (22):** anQiyue, baiLuoxue, duZhanhun, fengXiao, gengWuyou, guWenshu, heiYao, huaLian, lanRuoxi, linTian, luoQingtian, meiQingshan, muChengfeng, qiaoWanqing, qinMuyao, shangYinniang, shenYue, tuobaYe, weiZhaoyan, xueWuhen, yanHongluan, yunQingxuan.
- **Made but not in Steam (14):** baiShou, baiYunxiu, chengYuanzhi, guYan, jiangWanyin, lanFeiyu, luoJiyuan, moQingyu, shiTiezhu, suMeiyue, tangShuang, xiaoLinglong, xueMochi, yeLingxi. Whether any should stand in the walk is a question for the story, not a model to make.
- No face of their own: the sect heads and elders, and the six day travellers (tea seller, lost child, painter, duellist, pilgrim, herbalist).

## Companion beasts (`art/models/beasts`)

22 files, no bones, no clips, 2.6 to 4.5 MB, 6,200 to 12,700 triangles. Drawn as young ones.
azureDragon, baize, bloodJiao, boneWyvern, chaosHundun, chaosQiongqi, chaosTaotie, chaosTaowu, cloudFox, emberSalamander, frostSerpent, guWorm, ironTortoise, jadeRabbit, kunPeng, lanternMoth, moonToad, netherHound, qilin, thunderRoc, vermilionPhoenix, yinYangKoi.

- Only chaosQiongqi (**the one mount, marked in the code as a stand-in**) and cloudFox are in the Steam project. The rest are website only.
- yinYangKoi lies flat like two fish on a plate. chaosHundun has no face, as in the legend. The qilin looks good and would make a better mount than a tiger.

## Monsters (`art/models/monsters`, all 77 in Steam)

Each terror is its land's lord drawn 1.3 times larger. "Bent" means no bones: the shader sways the whole body.
Monsters with bones have Walk, Run, Stand, Attack, Heavy, Cast, Flinch, Die, Die2, Roar, except the yeti.

| Model | Land | Moves by | Clips | MB | Triangles | Looks |
| --- | --- | --- | --- | --- | --- | --- |
| spiritRabbit | Azure Dragon Foothills | bent: legs | 0 | 3.78 | 11119 | small picture only |
| greyWolf | Azure Dragon Foothills | bent: legs | 0 | 3.1 | 9952 | **Weak.** Loose fur pieces on mane and tail, patchy dark paint |
| greenSerpent | Azure Dragon Foothills | bent: slither | 0 | 3.19 | 10499 | small picture only |
| ironbackBoar | Azure Dragon Foothills | bent: legs | 0 | 3.91 | 10425 | small picture only |
| rogueCultivator | Azure Dragon Foothills | bones | 10 | 4.23 | 10119 | small picture only |
| moonshadowWolfKing (also the terror) | Azure Dragon Foothills | bent: legs | 0 | 4.33 | 10543 | Good to look at; stands stiff in play |
| paddyCrab | Willowmere Plains | bent: legs | 0 | 3.77 | 11391 | small picture only |
| willowGoose | Willowmere Plains | bent: legs | 0 | 3.98 | 11618 | Good, but always honking with wings up |
| waterBuffalo | Willowmere Plains | bent: legs | 0 | 3.71 | 11584 | Good; calm enough to graze |
| walkingScarecrow | Willowmere Plains | bones | 10 | 6.17 | 11266 | small picture only |
| goldenCarpKing (also the terror) | Willowmere Plains | bent: slither | 0 | 4.78 | 11567 | small picture only |
| marshToad | Blackwind Marsh | bent: legs | 0 | 3.73 | 10662 | small picture only |
| blackwindPython | Blackwind Marsh | bent: slither | 0 | 3.72 | 11021 | small picture only |
| corpseSpider | Blackwind Marsh | bent: legs | 0 | 3.83 | 10225 | small picture only |
| bloodMoonDisciple | Blackwind Marsh | bones | 10 | 3.99 | 9218 | small picture only |
| blackwaterCrocKing (also the terror) | Blackwind Marsh | bent: legs | 0 | 4.43 | 12966 | small picture only |
| emberScorpion | Ember Wastes | bent: legs | 0 | 4.0 | 10894 | small picture only |
| flameWisp | Ember Wastes | bent: floats | 0 | 3.88 | 8552 | small picture only |
| scorchGolem | Ember Wastes | bones | 10 | 4.18 | 10386 | small picture only |
| ashenCultivator | Ember Wastes | bones | 10 | 4.42 | 10226 | small picture only |
| salamanderKing (also the terror) | Ember Wastes | bent: legs | 0 | 1.73 | 12686 | Good |
| frostWolf | Frostpeak | bent: legs | 0 | 3.91 | 9924 | Good shape and paint |
| thunderEagle | Frostpeak | bent: wings | 0 | 4.41 | 10719 | small picture only |
| iceWraith | Frostpeak | bent: floats | 0 | 3.89 | 10715 | small picture only |
| yetiElder | Frostpeak | bones | 3 | 5.27 | 9907 | **Weak.** Flat loose fur pieces. **Has bones but only walk, run and stand: no strike, no fall** |
| frostWyrm (also the terror) | Frostpeak | bent: slither | 0 | 4.02 | 12232 | small picture only |
| tideSerpent | Leviathan Coast | bent: slither | 0 | 3.46 | 9562 | small picture only |
| demonicElder | Leviathan Coast | bones | 10 | 3.96 | 9711 | Good |
| abyssalLeviathan (also the terror) | Leviathan Coast | bent: slither | 0 | 4.46 | 12070 | small picture only |
| wailingGhost | Valley of Weeping Souls | bent: floats | 0 | 3.57 | 9318 | small picture only |
| soulMoth | Valley of Weeping Souls | bent: wings | 0 | 3.88 | 8426 | small picture only |
| hollowArmor | Valley of Weeping Souls | bones | 10 | 4.64 | 9761 | small picture only |
| ghostKing (also the terror) | Valley of Weeping Souls | bent: floats | 0 | 4.0 | 12099 | small picture only |
| venomFrog | Venom Jungle | bent: legs | 0 | 3.48 | 11081 | small picture only |
| guCentipede | Venom Jungle | bent: slither | 0 | 4.08 | 10066 | small picture only |
| jungleShaman | Venom Jungle | bones | 10 | 4.57 | 10537 | small picture only |
| venomMother (also the terror) | Venom Jungle | bent: legs | 0 | 4.24 | 12126 | Good |
| revenantSoldier | Fallen Battlefield | bones | 10 | 4.58 | 8904 | small picture only |
| godbloodWraith | Fallen Battlefield | bent: floats | 0 | 3.3 | 10700 | small picture only |
| fallenGeneral (also the terror) | Fallen Battlefield | bent: legs | 0 | 4.15 | 12528 | Fine to look at, but a **man with no bones**, and a terror |
| godCorpse | Fallen Battlefield | bones | 10 | 5.14 | 11095 | small picture only |
| dustJackal | Red Dust road | bent: legs | 0 | 4.26 | 11702 | small picture only |
| roadBandit | Red Dust road | bones | 10 | 5.11 | 12487 | small picture only |
| sandViper | Red Dust road | bent: slither | 0 | 3.57 | 11533 | small picture only |
| counterfeitImmortal | Red Dust road | bones | 10 | 4.94 | 12651 | small picture only |
| banditCaptain | Red Dust road | bones | 10 | 5.18 | 11945 | small picture only |
| tollKing (also the terror) | Red Dust road | bones | 10 | 4.71 | 12171 | small picture only |
| stonehornRam | Kunlun | bent: legs | 0 | 4.24 | 11626 | Good |
| ruinSentinel | Kunlun | bones | 10 | 4.99 | 12219 | small picture only |
| highlandVulture | Kunlun | bent: wings | 0 | 3.96 | 11745 | small picture only |
| unquietDisciple | Kunlun | bones | 10 | 4.69 | 10578 | small picture only |
| brokenSwordPatriarch (also the terror) | Kunlun | bones | 10 | 5.26 | 12420 | small picture only |
| glassScorpion | Mirage Sands | bent: legs | 0 | 4.16 | 11543 | **Weak.** Legs like hairs, reads as a loaf |
| mirageFox | Mirage Sands | bent: legs | 0 | 4.07 | 11569 | small picture only |
| duneWurm | Mirage Sands | bent: slither | 0 | 3.73 | 11567 | Good; moves as a coil |
| tombGuardian | Mirage Sands | bones | 10 | 5.09 | 11987 | small picture only |
| sandQueen (also the terror) | Mirage Sands | bones | 10 | 5.19 | 12727 | small picture only |
| coralCrab | Thousand Isles | bent: legs | 0 | 4.39 | 11454 | small picture only |
| reefShark | Thousand Isles | bent: slither | 0 | 3.56 | 10861 | small picture only |
| pearlDiver | Thousand Isles | bones | 10 | 4.81 | 10912 | small picture only |
| islePirate | Thousand Isles | bones | 10 | 5.07 | 10798 | small picture only |
| isleTurtle (also the terror) | Thousand Isles | bent: legs | 0 | 5.02 | 11323 | small picture only |
| fenLight | Ghostlight Fens | bent: floats | 0 | 4.28 | 11547 | Flat as a card from the side |
| mireLeech | Ghostlight Fens | bent: slither | 0 | 3.32 | 11585 | **Weak.** A standing tube, does not read as a leech |
| bogCorpse | Ghostlight Fens | bones | 10 | 5.19 | 12603 | small picture only |
| paleBride | Ghostlight Fens | bones | 10 | 5.13 | 12532 | small picture only |
| lanternKeeper (also the terror) | Ghostlight Fens | bones | 10 | 6.07 | 10474 | small picture only |
| cloudCrane | Cloudpiercer | bent: wings | 0 | 3.98 | 11723 | Good, always dancing with wings up |
| snowLeopard | Cloudpiercer | bent: legs | 0 | 3.94 | 11641 | Good |
| failedAscendant | Cloudpiercer | bones | 10 | 5.22 | 12011 | small picture only |
| cliffApe | Cloudpiercer | bent: legs | 0 | 4.08 | 11736 | small picture only |
| stairGatekeeper (also the terror) | Cloudpiercer | bones | 10 | 4.92 | 12576 | Good |
| ancientTusker | Southern Wilds | bent: legs | 0 | 3.74 | 11542 | small picture only |
| canopyWeaver | Southern Wilds | bent: legs | 0 | 3.63 | 11534 | Fair |
| shadowTiger | Southern Wilds | bent: legs | 0 | 3.83 | 11266 | Good (white, though named for shadow) |
| walkingElder | Southern Wilds | bent: legs | 0 | 4.41 | 11145 | small picture only |
| whiteStag (also the terror) | Southern Wilds | bent: legs | 0 | 4.76 | 10778 | small picture only |

## What is missing

| Wanted | Where it would be seen | Asked for in | Way to make it |
| --- | --- | --- | --- |
| Buffalo in the paddies, ducks and geese on the canals | Willowmere above all | `BRIEF-CHECK.md` | Buffalo: the model exists. Ducks, a calm goose: Meshy |
| Caravan beasts (camel, pack ox) | Red Dust, Mirage Sands | same; `OWNER-DECISIONS.md` 17 said "later" | Meshy |
| Gulls | Leviathan Coast, Thousand Isles | same | Meshy, or code if the owner allows tiny birds by code (`living-world.md` question 1) |
| Frog, cat, thieving monkey | small secrets | `living-world.md` | moonToad exists; the rest Meshy, later |
| Hammering, sweeping, pouring tea, playing music, striking a bell, bowing | every town | `ANIMATIONS-NEEDED.md` | Mixamo clips fitted to the 24-bone townsfolk |
| Guard's pose, player's block | gates; fights | same | Mixamo |
| Lying hurt, limping | the hurt traveller | `living-world.md` | Mixamo |
| Second blow for the five terrors with bones | Red Ledger, Hollow Swordsman, Thirst That Walks, Bride, Stair-Breaker | `fights-and-movement.md` | Mixamo. It changes the fight, so it waits for that paper's question 1 |
| Winter clothes | Frostpeak, Cloudpiercer | the owner's brief | New bodies |
| Real children | every village | seen here | New bodies |

## Suggested order

Meshy prices read on its price page on 2026-12-22: model with paint 15 (t2.5, what this project uses) or 30 (7.5); bones 5; each motion 3.
Meshy says it can put bones in four-legged animals at the same price; this project has never tried it.
The balance was not checked. The last number the owner gave was 5,512 on 2026-12-17.

| # | Model | Way | Credits, one try |
| --- | --- | --- | --- |
| 1 | Grey Wolf remade with bones and five motions, from the owner's own picture `art/monsters/greyWolf.png` | Meshy | 35 |
| 1b | If that works: Greymane the same way | Meshy | 35 |
| 2 | Work motions and the two guard poses | the owner picks clips on Mixamo, code fits them | 0 |
| 3 | Duck 15, gull 15, calm goose 15; buffalo reused | Meshy, moved in code | 45 |
| 4 | Camel with bones and three motions | Meshy | 29 |
| 5 | Three winter townsfolk (man, woman, porter), sharing today's motions | Meshy, 20 each | 60 |
| 6 | Fallen General remade with bones; he takes the monsters' own motions | Meshy | 20 |
| 7 | The yeti's strike, flinch and fall, copied from the other monsters with bones | Blender by code | 0 |

Total 224 for one try each; allow about 350 with retries. A remake is tried beside the old model, which stays until the owner chooses.

**Character Creator 5:** not advised for these. It is a 30-day trial with few exports, the licence for a game is not confirmed, and its realistic people would not sit beside the painted ones. It could serve later for faces, once the licence is settled.
**Licences:** Mixamo clips may be used in games, but not handed out as loose files, and this repository is public: settle where the raw clips are kept first. Meshy ownership depends on the owner's plan. Check both before shipping.

## Not checked

Movement of any model, the cast and most monsters up close, the Meshy balance, and whether Meshy's four-legged bones suit this wolf.

## Size limits for the Steam game (advice, 2026-12-23)
The owner asked for these to be passed on. They are the coordinator's advice, not measured. They change nothing already baked, and the verdict on the two Mortal players is still the owner's.
Steam sets no limit on a model's file. The 6 MB limit is the website's alone.

| | Triangles, nearest level | Textures | Materials | File |
| --- | --- | --- | --- | --- |
| Player | 60,000 to 80,000, not past 100,000 (today 40,000) | body 4096, hair and face 2048; colour, normal and roughness, one set for each material | 2 to 4, 5 at most (today 1) | 20 to 50 MB, about 100 at most |
| Townsfolk, common monsters | 10,000 to 30,000: many show at once | | | |
| Great bosses | up to 80,000 | | | |

- **Bones:** players keep the same 67 bones, names and order, so that today's motions and new ones carry over.
- **Further off:** three lower levels, at about 50%, 20% and 5% of the triangles.
- **Many players together:** the owner is thinking of multiplayer. A crowd mostly shows the lower levels, so plan them well, and share materials and texture sheets where possible.
- **The website** gets its own smaller copy, under 6 MB. Never cut the Steam one down for it.

**Checked against the files:** both of today's players have 67 bones and 40,000 triangles.
**By sums, not measured:** the file's size says little about the graphics memory. One 4096 texture takes about 22 MB there (compressed, with its smaller copies), a 2048 one a quarter of that. A player with a 4096 body and 2048 hair and face, three textures each, comes to about 100 MB. Twenty players who share the sheets cost that once; twenty with sheets of their own, some 2 GB. So sharing matters more than the triangles.

**The two Mortal players against this** (read from `<who>-mortal.glb`, 2026-12-23): about 117,500 triangles each, so past the 100,000. The clothes are 61,000 of them, the body 28,000, the hair 23,000, eyes and brows 5,000. Five materials, just inside. The same 67 bones, in the same order. 4.7 and 4.9 MB, as they were packed for the website's limit too. Whether to thin the clothes or let the limit give way is for after the owner's verdict.
