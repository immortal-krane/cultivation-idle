# The player's motions: what there is, what is missing, where to get it

Written on paper 2026-12-23 by the models session. Nothing was made, bought, downloaded or changed.
Order: 1 the motions there are, 2 what is missing, 3 the shopping list, 4 the first ten exactly, 5 the new bodies.

**What this rests on.** Read: the Steam scripts that move the player, and the patches waiting for them. Measured: every clip in `Assets/Models/player-male.gltf` and `player-female.gltf`, by working out where hands, feet and hips are through the clip. Looked at: 24 stills of 20 of the clips, and stills from older checks of the game.
**Not seen:** any motion moving. Blends, weight, sleeves, robes through legs, and hands on tools while moving still need a look in the game.

## The short answer

- Of the 42 clips, **30 are different and 12 are copies** under a second name (11 on the woman). The Steam game plays only **15 of the names** on the player.
- **The feet slide, and that is measured.** At a walk the ground passes 2.3 times faster than the feet. At a run the feet go 1.5 times faster than the ground. It shows every moment one moves.
- **Cultivating is a repair man's kneel.** The seat plays `Fixing_Kneeling`: one knee down, bent forward, hands at work. It is the heart of the game and has the wrong pose.
- One standing clip serves for standing, crafting on foot, riding and flying.
- With the sword drawn there is no stance, walk or run: the arm hangs as if empty.
- **The new bodies are ready for this.** They already have the same 67 bones, the same rest turns and all 42 clips.
- **The run can be mended with a motion we already have**, the townsfolk's.
- **Best free source:** Human Basic Motions FREE (Kevin Iglesias). **Best money spent:** the full set, $9 on sale, then sword riding at $16.99.
- **Nobody was found selling** the breakthrough or a proper seated meditation. The December seat covers the second.

## 1. Every motion there is

Sources: **M** = the owner's Mixamo sword clips, never altered. **Q** = Quaternius' library (free, CC0), put on by `retarget.py`. Male and female have the same names, and the same lengths unless two are given (male / female). All play in place.

### Played on the player in Steam

| Clip | Source | Seconds | Plays when | What is wrong |
| --- | --- | --- | --- | --- |
| Idle | Q `Idle_Loop` | 2.50 | standing, crafting on foot, riding, flying | Hands and head move at most 4 to 5 cm. Feet very wide apart. One clip for four jobs |
| Walk | Q `Walk_Loop` | 1.33 | 2.4 m/s | Feet go 1.05 m/s. **Slides 1.35 m/s** |
| Run | Q `Sprint_Loop` | 0.67 | 6.2 m/s | A sprint made for about 9.6 m/s. **Feet race 3.4 m/s too fast** |
| Kneel | Q `Fixing_Kneeling` | 5.20 | every cultivation seat; herbs, planting, kneading, star reading; losing a spar | Wrong pose for cultivating. It gets up at its end, so code rocks its middle to and fro |
| SwordCut1 (= Cut3) | M | 0.70 | first and third blow | Good. The four-blow chain is two cuts repeated |
| SwordCut2 (= Cut4) | M | 0.70 | second and fourth blow | Same |
| Heavy | Q `Sword_Attack` | 1.53 | the burst; also mining, chopping, hammering | One swing for a sword, a pick, an axe and a hammer. Not the owner's style of cut |
| Cast | Q `Spell_Simple_Shoot` | 0.50 | **every technique**, of every element | The hands travel 11 cm at most: the arm is already out, there is no gathering and no release |
| Attack | Q `Punch_Jab` | 0.87 | only if a cut is missing | Not normally seen |
| Dodge | Q `Roll` | 1.47 | step aside, at 2.3 times speed (0.64 s) | A roll over the ground in a long robe. The same for all directions; the words say "step aside" |
| Flinch | Q `Hit_Chest` | 0.33 | hurt | One for every side and every strength. Shoulders up by the ears in the still |
| SwordDraw | M | 1.50 | Q key | Good. The feet stand, so walking while drawing will slide |
| SwordSheathe | M | 1.27 / 1.67 | Q key | Same |

(That is 13 rows and 15 names, since the four cuts share two rows.)

### In the file, never played on the player in Steam

| Clips | Source | Seconds | Note |
| --- | --- | --- | --- |
| SwordReady | male Q `Sword_Idle`; female the owner's own | 1.67 / 7.57 | **The stance the drawn sword lacks. It is already there** |
| SwordGuard, SwordGuardEnd | Q `Sword_Idle` | 1.67 | One clip twice, and the man's stance too. No blocking pose. Steam has no guard key |
| SwordParry, SwordRiposte | copies of Heavy | 1.53 | Not a parry |
| SwordThrust | M | 1.57 | The owner's own. Free to use for a thrusting art |
| SwordRecover1 to 4 | M | 0.80 to 0.93 | Two clips. Steam skips them, so a cut ends in a blend straight to standing |
| SwordDrawCut | M | 2.37 | A draw that cuts. Unused |
| SwordMoon, MoonSlant | M | 2.50 / 2.60 | One clip twice |
| SwordMoonDrawn, MoonSlantDrawn | M | 1.63 / 1.73 | One clip twice |
| SwordPlum | M | 4.77 | Five cuts in a row |
| SwordFlowing | M | 4.57 / 4.63 | Five cuts in a row |
| SwordMyriad | M | 8.57 / 8.63 | Ten cuts in a row |
| JumpAir, JumpLand | Q | 2.50, 1.27 | Steam has no jump. JumpLand could serve a landing from the sword |
| Swim, Tread | Q | 1.33, 3.33 | Steam refuses water over the chest |
| Talk, Lift | Q | 2.93, 0.83 | Talking to someone leaves the player in Idle |
| Stand | copy of Idle | 2.50 | |
| Slash2, Slash3 | Q punches | 1.00, 0.87 | Slash3 is a copy of Attack |

### Moved by code alone

- **The work of the hands.** Of the 31 work strokes in `Motions.cs`, 28 have no clip of their own: code leads the arms and bends the back, over Idle or Kneel. The hand is led to the tool, so in the stills it is on it. But hips, legs and head take no part, and nobody shifts their weight. The other three (mine, chop, hammer) borrow Heavy.
- **Riding.** Idle, with code placing hips, legs and hands on the saddle. Looks right in the stills. Getting on and off is a slide through the air, with no leg swung over.
- **Flying.** Idle, turned 62 degrees side on, tilted by code. No bent knees, no arms for balance.
- **Turning, starting, stopping.** None. The body turns like a post, and goes from standing to a full run in one frame. `fights-and-movement.md`, release 3, plans the easing.
- **Falling.** None: the walk or idle goes on in the air.

## 2. What is missing, by how often a player sees it

| # | Motion | Today | Seen |
| --- | --- | --- | --- |
| 1 | Run that fits its speed | slides | every minute |
| 2 | Walk that fits its speed | slides | every minute |
| 3 | A calm standing pose, and a second one now and then | wide, nearly frozen | every minute |
| 4 | Sit down to cultivate, stay, get up | wrong pose | every session, for long |
| 5 | Sword in hand: stand, walk, run | none | every fight |
| 6 | Arts: gather and release | one stiff arm | every fight |
| 7 | A quick step aside, four ways | a roll | every fight |
| 8 | Standing on the flying sword | Idle turned | every journey |
| 9 | Herbs by hand | arms only | often |
| 10 | Breakthrough | **nothing: the body just stands** | rare, but the greatest moment there is |
| 11 | Start, stop, turn on the spot | none | every minute, but small once the easing is in |
| 12 | Hurt from the front, the back, and hard | one | every fight |
| 13 | A heavy sword blow of the owner's own style | borrowed | every fight |
| 14 | Mine, chop, hammer, each its own | borrowed | often |
| 15 | Talking, and a bow with fist in palm | none | often |
| 16 | Body cultivation (horse stance, slow fists) and Soul (seated, finger seal) | same kneel as Qi | often on those roads |
| 17 | Fishing, fire, cauldron, writing | arms only | often |
| 18 | Getting on and off a mount | slides | often |
| 19 | Leaping on and off the sword | none | every journey |
| 20 | Stairs | walk; the feet do not find the steps | in towns and sects. Code (feet to the ground), not a clip |
| 21 | Taking a pill, eating, drinking tea | none | sometimes |
| 22 | Falling, driven off | none | sometimes |
| 23 | Guard and parry | none, and no key | only if the owner wants guarding in Steam |
| 24 | Jump, swim | clips there, the game has neither | only if the owner wants them |

**Other weapons.** The items have ten kinds: straight sword, sabre, spear, staff, bow, fists, fan, zither, writing brush, painting brush. Steam always shows the straight sword and its cuts. Nine more sets of motions is a big job and needs nine weapon models first. Advice: finish the sword; then fists (no model needed), then spear.

**Poor ones, and the row that replaces each:** Idle 3, Walk 2, Run 1, Kneel 4, Heavy 13 and 14, Cast 6, Dodge 7, Flinch 12, SwordParry and SwordRiposte 23.

## 3. The shopping list

Read on the shops' own pages on 2026-12-23, without signing in. Prices in US dollars before tax; sales will end. **No video was watched**, so how good a motion looks is not judged here. The owner's page to tick from has the same list: `unity/out/models/motions.html` (on this PC only).

**Verdict**
- **One free source covers most:** Human Basic Motions FREE. It has a walk made for 2 m/s and a sprint for 6 m/s (the game: 2.4 and 6.2), standing, turns, falling and talk, for man and woman, and `retarget.py --rig iglesias` already reads its skeleton. Those speeds are for its own figure, so measure again on ours.
- **Worth paying for, in this order:** the full Human Basic Motions ($9), sword riding ($16.99), finger seals ($4.99): together **$30.98**. Then the crafts ($20). Then Wudang Sword ($69.99), if the video pleases the owner. All five: **$120.97**.
- **Has to be made:** the breakthrough, Soul cultivation's seat with a seal, stairs, mounting, brush, fan and zither.
- **Not advised:** the $65 RPG bundle for two of its parts; Wushu Mocap Pack ($119.99 for 11 clips); Yoga MoCap 01 (standing poses only); Sit Mocap Collection ($9.99, Unreal only, rated 2 of 5); ActorCore for anything that also goes on the website.

### Every motion, and where it comes from

| # | Motion | Verdict | Best source | Second choice |
| --- | --- | --- | --- | --- |
| 1 | Run that fits its speed | **already here** | The townsfolk's jog | Human Basic Motions FREE (sprint 6 m/s) |
| 2 | Walk that fits its speed | **free** | Human Basic Motions FREE (walk 2 m/s) | Mixamo "brisk walk" |
| 3 | Calm standing, and a second one | **free** | Human Basic Motions FREE | Mixamo "breathing idle" |
| 4 | Sit to cultivate, stay, get up | **already here** | The December seat | Human Basic Motions, full (sits on the ground; legs not described) |
| 5 | Sword in hand: stand, walk, run | **already here** | Stance is here; walk and run by code | Wudang Sword; Mixamo "sword and shield walk" |
| 6 | Arts: gather and release | **free** | Human Spellcasting FREE | Kuji-in seals for the gathering ($4.99) |
| 7 | Quick step aside, four ways | **free** | Mixamo "standing dodge" | Wudang Sword has four |
| 8 | Standing on the flying sword | **pay** | Gliding & Aerial ($16.99) | By code from the new standing clip |
| 9 | Herbs by hand | **free** | Quaternius 2 (farming) | RPG Action (gathering, 13) |
| 10 | Breakthrough | **make** | You on video, then code | Meshy text to motion, 10 credits a try |
| 11 | Start, stop, turn on the spot | **free** | Human Basic Motions FREE (turns); start and stop by easing in code |  |
| 12 | Hurt: front, back, hard | **pay** | Human Basic Motions, full (knocked down, stunned, pain) | Wudang Sword (four sides) |
| 13 | A heavy sword blow | **already here** | Your own SwordThrust, or a cut out of SwordMyriad | Wudang Sword; Quaternius 2 |
| 14 | Mine, chop, hammer | **pay** | RPG Action ($20) | Mixamo "mining", "hammering" |
| 15 | Talk, and the fist-in-palm bow | **already here** | Talk is here; bow from the December file | Human Basic Motions, full ("Reverence") |
| 16 | Body and Soul cultivation | **free** | Body: Qi Gong FREE02. Soul: the December seat | Kuji-in seals; tai chi in the 47-clip library |
| 17 | Fishing, fire, cauldron, writing | **free** | Quaternius 2 (fishing); the rest by code | RPG Action (fishing 8, crafting 36) |
| 18 | Getting on and off a mount | **make** | By code | Horse Animset Pro, if it has them |
| 19 | Leap on and off the sword | **pay** | Gliding & Aerial (standing to sword, sword to standing) |  |
| 20 | Stairs | **make** | By code: feet find the step |  |
| 21 | Pill, eating, tea | **pay** | Human Basic Motions, full (eat, drink) | Meshy "Sit_and_Drink", "Stand_and_Drink" |
| 22 | Falling, driven off | **free** | Human Basic Motions FREE (falling) | The full one adds knocked down |
| 23 | Guard and parry | **pay** | Wudang Sword (6 guards) | Mixamo "sword and shield block" |
| 24 | Jump, swim | **already here** | Clips are in the players already |  |
|  | Staff | **pay** | Gunshu Vol. 2 ($25) | BoStaff AnimSet ($24.99 on sale), called thin on staff blows by a buyer |
|  | Fists | **pay** | Kung-Fu Vol. 1 ($35) | Meshy "Kung_Fu_Punch" and others |
|  | Spear | **pay** | Oriental Spear ($69.99) | Spear in the 47-clip library |
|  | Sabre | **pay** | 47-clip library ($59.99, Unreal only) | Dao Sword Combat ($59.99, Unreal only) |
|  | Bow | **pay** | RPG Animations: Bow (inside the $65 bundle) | Mixamo or Meshy archery |
|  | Fan | **make** | By video or code |  |
|  | Zither | **make** | By video or code |  |
|  | The two brushes | **make** | By video or code |  |

### The sources, best first

**Already here**

| Source | Price | Format, skeleton | Man or woman | Rights | For motions | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| The townsfolk's jog, as the run | free | In the game already | one for both | Quaternius (CC0) | 1 | Fits the running speed at 0.9 of its own pace. |
| The sword stance in your own file | free | In the players already | both | Quaternius (CC0) | 5 | SwordReady. It only needs to be played. |
| The seated cultivation from December | free | Blender, same bone names | both | Yours | 4, 16 | cultivators-planted-sit-v3: sits down, breathes, gets up. Needs your eye first. The bow is in its sister file, core-movement-v3. |

**Free to download**

| Source | Price | Format, skeleton | Man or woman | Rights | For motions | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| [Human Basic Motions FREE (Kevin Iglesias)](https://assetstore.unity.com/packages/3d/animations/human-basic-motions-free-154271) | free | FBX, humanoid. Walk and turns: see note. Run and sprint: root motion and in place | male and female | Unity Asset Store | 1, 2, 3, 11, 15, 22, 24 | 118 files. Best single free source: walk made for 2 m/s, run 4, sprint 6; the game moves at 2.4 and 6.2. Our fitting script already reads this skeleton. The page does not say the free walk comes in place. |
| [Human Spellcasting FREE (Kevin Iglesias)](https://assetstore.unity.com/packages/3d/animations/human-spellcasting-animations-free-326043) | free | FBX, humanoid | male and female | Unity Asset Store | 6, 12 | 90 files: start casting, hold, end, five releases, one hurt. |
| [Qi Gong FREE02 (Motion Cast)](https://assetstore.unity.com/packages/3d/animations/qi-gong-animations-motion-cast-free02-330183) | free | FBX, on the spot | performed by one woman | Unity Asset Store | 16 | 22 slow standing exercises, 18 of them loop. Real Chinese movement, right for Body cultivation. |
| [Universal Animation Library 2 (Quaternius)](https://quaternius.itch.io/universal-animation-library-2) | free | FBX and GLB, humanoid | one for both | Quaternius (CC0) | 9, 13, 17 | Farming, fishing, armed combos. Free part is about 70% of 130+; all of it $14.99. The clip names are not on the page, so look in its viewer. The only rights that also suit the website without doubt. |
| [A Mixamo session](https://www.mixamo.com) | free | FBX, in place where offered; same bone names as our players | fits to the figure you upload | Mixamo (Adobe) | 5, 7, 8, 9, 14, 23 | Needs your sign-in, so I have seen no clip there. Search words: "standing dodge backward", "standing dodge left", "sword and shield walk", "sword and shield run", "sword and shield block", "gathering", "pull plant", "skateboarding", "mining", "hammering". |

**Worth paying for**

| Source | Price | Format, skeleton | Man or woman | Rights | For motions | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| [Human Basic Motions, full (Kevin Iglesias)](https://assetstore.unity.com/packages/3d/animations/human-basic-motions-157744) | $9 on sale (was $18) | FBX, humanoid, root motion and in place | male and female | Unity Asset Store | 1, 2, 3, 4, 9, 11, 12, 15, 21, 22, 24 | 516 files. Adds to the free one: eat, drink, take from the ground, sit on the ground, knocked down and up, stunned, a bow ("Reverence"), many talks. Best value of all. |
| [Gliding & Aerial Traversal, with sword riding (Raise Creation)](https://www.fab.com/listings/f4b377e0-2e46-48d2-98ea-6d37f910c273) | $16.99 | FBX and Unreal | one for both | Fab Standard | 8, 19 | About 15 sword-riding clips: stand still, cruise, lean left and right, speed up, hand behind the back, from standing onto the sword and off again. Nobody has rated it yet. |
| [Kuji-in Hand Signs](https://www.fab.com/listings/a0457a75-c5bc-491d-9d4c-4318c0655b36) | $4.99 | FBX, Unity and Unreal | one for both | Fab, marked "no AI" | 6, 16 | Nine finger seals, each with start, hold and end. Japanese in origin, but the fingers are the hard part. For gathering an art, and for Soul cultivation. |
| [RPG Animations: Action & Dead Pose](https://assetstore.unity.com/packages/3d/animations/rpg-animations-action-dead-pose-309183) | $20 | FBX, humanoid, root motion and in place | one for both | RPG Animations (same shop) | 9, 14, 17 | 247 clips: fishing 8, chopping 16, mining 4, hammer 10, gathering 13, planting 6, crafting 36. The one pack that covers the crafts. A free sample exists: RPG_Animations_Pack_FREE. |
| [Wudang Sword AnimSet (WeMakeTheGame)](https://www.fab.com/listings/401023f6-b4f9-4b5b-8c17-f46856c8cbf2) | $69.99 | Unity and Unreal; many clips carry root motion | one for both | Fab, marked "no AI" | 5, 7, 12, 13, 23 | The best Chinese straight sword set I found: 12 blows, 6 combos, walk and run eight ways with the sword, 4 dodges, guard, hurt from four sides, falls. Your own cuts stay; this fills in around them. |
| [Horse Animset Pro](https://assetstore.unity.com/packages/3d/characters/animals/horse-animset-pro-riding-system-79902) | $37.49 on sale (was $74.99) | Unity, humanoid | one for both | Unity Asset Store | 18 | 132 rider clips, but a whole riding system comes with it that we would not use. The page does not list getting on and off by name: ask first. Dear for two motions. |

**Only if the game gets more weapons**

| Source | Price | Format, skeleton | Man or woman | Rights | For motions | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| [Staff: Gunshu Vol. 2 (Motion Cast)](https://assetstore.unity.com/packages/3d/animations/gunshu-animations-motion-cast-27-vol-2-360906) | $25 | FBX | performed by one woman | Unity Asset Store | staff | 61 clips: real Chinese competition staff, 49 blows and combos, walks and dashes. |
| [Fists: Kung-Fu Vol. 1 (Motion Cast)](https://assetstore.unity.com/packages/3d/animations/kung-fu-animations-motion-cast-06-vol-1-223826) | $35 | FBX | one performer | Unity Asset Store | fists | 43 moves, 144 clips: punches, kicks, dodges, holds. No blocks; a buyer says the standing clip does not loop cleanly. |
| [Spear: Oriental Spear AnimSet (WeMakeTheGame)](https://www.fab.com/listings/9c688d38-9c53-483d-abe2-d6dd877d5a97) | $69.99 | Unity and Unreal, root motion and in place | one for both | Fab, marked "no AI" | spear | 88 clips, rated 4.8 by six. Drawn for a large monster-man, so watch the video. |
| [Sabre, spear, fists: Chinese Martial Arts Library, 47 clips](https://www.fab.com/listings/905f3530-40b0-4bee-b44d-2cdeafadae2b) | $59.99 | Unreal only, root motion | one for both | Fab Standard | sabre, spear, fists, 16 | Captured from a professional wushu performer: broadsword, spear, phoenix sabre, Shaolin fist, tai chi. The truest Chinese forms. But long forms (10 to 90 s) to be cut up, and Unreal has to be installed to get them out. |
| [Sabre: Dao Sword Combat, 53 clips](https://www.fab.com/listings/32f63f9d-4316-47ed-ba89-9f945db4180d) | $59.99 | Unreal only | one for both | Fab Standard | sabre | Blows and stances only, no walking. Same trouble with Unreal. |

**Has to be made**

| Source | Price | Format, skeleton | Man or woman | Rights | For motions | What it is |
| --- | --- | --- | --- | --- | --- | --- |
| Breakthrough: strain, it holds, it fails | to make | by code in Blender, from the seat | both | Yours | 10 | The greatest moment there is, and nobody sells it. Best way: you act it seated before a phone, a video tool gives the rough motion, code cleans it. |
| Soul cultivation: seated, with a finger seal | to make | by code | both | Yours | 16 | The December seat with the hands from the seals. |
| Small ones: stairs, brush strokes, tending the cauldron, taking a pill | to make | by code | both | Yours | 17, 20, 21 | The hands are led by code already. These need hips, legs and head added. |
| Fan, zither and the two brushes | to make | by video or code | both | Yours | fan, zither, brushes | One search each for fan and zither found nothing. Later, if at all. |

### What each licence lets us do

| Licence | In the Steam game | On the free website | On the public GitHub | Credit | AI rule |
| --- | --- | --- | --- | --- | --- |
| [Quaternius (CC0)](https://quaternius.itch.io/universal-animation-library-2) | Yes | Yes | Allowed | No | None |
| [Mixamo (Adobe)](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) | Yes, royalty free | Not clear | No: raw files may not be given out | No | Not for training AI |
| [Unity Asset Store](https://unity.com/legal/as-terms) | Yes, built into the game | Doubtful: players must not be able to lift them out | No | None asked for | Not for training AI, nor as input to AI programs |
| [RPG Animations (same shop)](https://assetstore.unity.com/packages/3d/animations/rpg-animations-pack-282348) | Yes | Doubtful, as above | No | None asked for | Its page plainly allows Claude and Codex for fitting the clips to your own game; no training |
| [Fab Standard](https://www.fab.com/eula) | Yes, any engine | Doubtful: not on their own | No; a private one is fine | No | These listings carry no "no AI" mark |
| [Fab, marked "no AI"](https://forums.unrealengine.com/t/noai-content-inputs-or-training-inputs/2838630) | Yes, any engine | Doubtful, as above | No; a private one is fine | No | Not for training AI. Epic says tools that only work on the file itself are normally outside the ban |
| [ActorCore and Reallusion](https://www.reallusion.com/Content/EULA/EULA.htm) | Yes, packed so nobody can take it out | No, as the site is now: its files can be opened | No | Keep the maker's name in the file | Not for training AI |
| [Meshy](https://help.meshy.ai/en/articles/9992001-can-i-use-my-generated-assets-for-commercial-projects) | Yes on a paid plan, and yours | Yes on a paid plan | Yes on a paid plan | Only on the free plan | It is AI itself. Steam has a form for declaring AI content: check it |

**On packs in Unreal format only:** Fab allows them in any engine, but Unreal itself (free, very large) must be installed once to get FBX files out. `retarget.py --rig manny` then fits them. Fab's downloads marked "Unity and Unreal" do not have this trouble.

### Meshy, and motion from video

- **Meshy's library** ([list](https://docs.meshy.ai/api/animation-library), read in full): 3 credits an action, plus 5 to rig a figure first. Names that fit: `Sit_Cross_Legged` (362), `Sit_Cross_Legged_on_Floor` (363), `Formal_Bow` (41), `Kung_Fu_Punch` (96), `Charged_Spell_Cast` (125), `Sword_Parry` (147), `Stand_Dodge` (156), `Collect_Object` (284), `Stand_and_Drink` (342), `Sit_and_Drink` (343), `Side_jumps_in_horse_stance` (379), `Climb_Stairs` (441), `Spear_Walk` (560), `Archery_Shot` (224). No meditation, no sword flight, no breakthrough. No fingers. Second choice to everything above.
- **Meshy text to motion:** 10 credits a try, or 3 for the quick kind. **Meshy video to motion:** 5 credits a second.
- **[QuickMagic](https://www.quickmagic.ai/pricing):** free plan takes 30 s videos and gives FBX; paid from $11.90 a month (paid by the year) also gives the Mixamo skeleton, and it follows hands. Its page says the right to sell depends on the plan and points to an agreement I did not read.
- **[Rokoko Vision](https://www.rokoko.com/products/vision):** free for 30 s a month, FBX or BVH. Terms for selling not confirmed.
- **[Reallusion Video Mocap](https://digitalproduction.com/2025/11/03/video-mocap-reallusions-ai-gets-moving.md):** about $2.50 a clip (a news report of November 2025). It fits Character Creator.
- **For the breakthrough:** the owner or a friend acts it, seated, before a phone, whole body in view. Use only a film we made ourselves: a clip from a drama is somebody else's performance.

### The two rules that matter most

1. **Bought or Mixamo clips never go on GitHub.** The repository is public. `unity/AscendantDaoSteam/Assets/Models/` is ignored by git, but **`art/models/` is not**, and the finished player files live there. So the new motions need a Steam copy in an ignored folder, both as raw files and once fitted.
2. **The website is a different case from Steam.** It sends the player's .glb openly, so anyone can take the clips out. The Asset Store and Reallusion say clips must be built in so that they cannot be lifted out. Until a maker says yes, only CC0 (Quaternius) and our own go on the website.

**Already so today, for the owner to know:** `art/models/player-male.glb` and `player-female.glb` hold the Mixamo sword clips and are on the public GitHub and the website, inside finished figures. Adobe forbids giving out raw animation files. Whether a finished figure on a website counts was asked on [Adobe's own forum](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400) and I saw no clear answer from Adobe there. Nothing was changed.

### What could not be confirmed

- **Mixamo:** no clip seen, since it needs a sign-in. Its FAQ confirms games and royalty free. The rules on raw files, credit and AI training come from a post on Adobe's forum, not from the FAQ.
- **Fab:** the short summary of the licence was read, not the full text. What "no AI" covers comes from an Epic answer on their forum (13 October 2026).
- **Rokoko:** its page says 263 free motions may be used commercially, but wants an email address and shows no list, so none is matched to a motion. Its full terms would not open.
- **ActorCore:** its shop would not load without a browser session, so no single motion or price is given. Its [free samples on Fab](https://www.fab.com/listings/4776b9fa-7776-4f1c-be4f-39dea70d4bfc) (Unreal only) have relaxed walks and a spell for man and woman. The licence was read.
- **Meshy:** its help pages speak of "models" and "assets". They do not name motions.
- **Superhive** refused to open.
- **Man or woman:** "one for both" means the page names no separate versions.

## 4. The first ten, exactly

**How to read the Mixamo words.** They are search words from memory, not checked on the site. The owner signs in, picks and downloads. Settings: FBX, without skin, 30 frames a second, no keyframe reduction, "In Place" ticked where offered.
**Meshy's price** (docs, read 2026-12-22): 10 credits a motion for the better kind, 3 for the quick kind. Each try costs. It moves a Meshy skeleton **without fingers**, so finger poses would have to be added. Use it only where Mixamo has nothing.

1. **Run.** Loop, in place, about 0.9 s, shoulders loose. Its feet must pass at 5 to 7 m/s.
   *Get it:* **already here.** The townsfolk run with Quaternius' `Jog_Fwd_Loop`: 0.92 s, feet at 5.4 m/s on their smaller body, which is about 6.9 on the player's. Played at 0.9 speed it fits 6.2. Free. The present sprint can be kept for a faster run later. *Or Mixamo:* "running", "slow run".
2. **Walk.** Loop, in place, about 1 s, upright, hands low. Feet at 1.6 to 2 m/s, so that it plays at 1.2 to 1.5 times for 2.4 m/s.
   *Get it:* Human Basic Motions FREE, made for 2 m/s, man and woman. Or Mixamo "walking", "brisk walk", "female walk". Stop-gap by code: play the present clip 1.7 times as fast at full walk (now it plays at 1). It still slides about 0.6 m/s, but no longer 1.35.
3. **Standing.** (a) Loop, 4 to 8 s: feet under the hips, one hand behind the back or both low, slow breath. (b) Once, 3 to 5 s, starting and ending in (a): looks about, or straightens a sleeve.
   *Get it:* Human Basic Motions FREE. Or Mixamo "breathing idle", "standing idle", "looking around". A hand behind the back can be set by code on top.
4. **Sitting to cultivate.** Three clips: down (2 to 3 s), stay (loop, 5 to 6 s, breath in the ribs, legs crossed, back straight, hands palm up on the knees, thumb and first finger touching), up (2 s). In place. The seat of the trousers must touch the ground.
   *Get it:* **already drafted for this game**: `art/modular/meshy-v1/cultivators-planted-sit-v3.blend`, made in December for both bodies, with sitting down, breathing and getting up. Its bones have the same names, plus two forearm bones, so it can be fitted. Free. Needs the owner's eye first. I doubt that Mixamo has a good one.
   *Until then:* the townsfolk have an upright kneel on the heels made by code (`unity/tools/person-poses.mjs`). It could be made for the player in the same way and is far better than the repair man.
5. **Sword in hand.** (a) Stance: **already there** (`SwordReady`), needs only to be played. (b) Walk and (c) run: loops, in place, the sword arm low and back, blade clear of the leg, feet as in 1 and 2.
   *Get it:* Mixamo "sword and shield walk", "sword and shield run", "great sword run". Or by code, free: legs from 1 and 2, right arm from the stance. Try the code way first.
6. **Arts.** One gathering and three releases, each once, feet planted. *Gather*, 0.4 s: hands draw in to the waist. *Palm*, 0.7 s: one palm driven forward, contact at 45% as the game now expects. *Sword fingers*, 0.7 s: two fingers together, point, contact at 45%. *Raise*, 1 s: both arms up for what falls from the sky, contact at 60%.
   By element: palm for fire, earth and wind; sword fingers for metal, lightning and sword arts; raise for water, ice and wood. The light and colour do the rest.
   *Get it:* Human Spellcasting FREE; finger seals from Kuji-in ($4.99). Or Mixamo "standing 1H magic attack", "standing 2H magic attack", "standing 2H cast spell". Sword fingers are the palm clip with the fingers set by code. For thrusting arts, the owner's own `SwordThrust` is already in the file.
7. **Step aside.** Four clips (back, front, left, right), each once, 0.5 to 0.6 s, in place (the game moves the body 4.5 m), low and quick, up on the feet by 0.45 s.
   *Get it:* Mixamo "standing dodge backward", "standing dodge left" and so on. The roll can stay for tumbling clear when driven off.
8. **On the flying sword.** Loop, 4 to 6 s. Side on, knees soft, front foot along the blade, back foot across, one hand behind the back, a little sway. If it stands side on by itself, the code's 62 degree turn is taken off.
   *Get it:* the sword-riding clips in Gliding & Aerial ($16.99): standing, cruising, leaning, a hand behind the back, on and off. Or by code from the new standing clip: bend the knees, set the feet, one arm back. If the owner does not want to pay, the code way is enough.
9. **Herbs.** From standing: down on one knee (0.8 s); part, cut and lift (loop, 1.3 s, the cut at 0.50 s); up (0.8 s). Named `HerbCut`, `HerbPart` and `HerbLoosen`, as `Motions.cs` already waits for. A clip with the right name is played with no change to code.
   *Get it:* Quaternius 2 (farming), or RPG Action ($20, 13 gathering clips), or Mixamo "gathering", "pull plant", "dig and plant seeds".
10. **Breakthrough.** Seated, out of 4. *Strain*, 1.6 s (the game's own rush of air): back arches, fists close. *It holds*, 1.5 s: arms open and rise, head back, as the ring runs out. *It fails*, 1.2 s: folds forward, one hand to the ground.
   *Get it:* most likely nobody has it. By code from the seated pose, or Meshy: three motions, **30 credits for one try each**. Not before 4 is approved.

**Cost of the ten:** nothing, if the free ones serve; $30.98 with the three small packs. At most 30 credits a round for the breakthrough.

**Repairs that need no new clip** (script only, for when the coordinator allows it): the stance when the sword is drawn; how fast the walk clip plays; the owner's `SwordRecover` after the last cut of a chain; `Talk` while in a conversation.
Tell the living-world session before a new attack clip goes in: its people count `SwordCut*`, `SwordThrust`, `Heavy` and `Attack` as a cut.

## 5. Getting them onto the new bodies

Read from the owner's model session's newest game files (2026-12-23 02:03): `art/blender/out/likeness/players/male/mortal/male-mortal.glb` and `female/mortal/female-mortal.glb`. That session has confirmed the table. **They are drafts: the owner has not approved them**, and they have not been in Unity or held a sword. Plan motions against `<sex>-mortal-game.blend`; the detailed `<sex>-mortal.blend` rests in another pose and has no sword sockets.

| | Today's players | New bodies |
| --- | --- | --- |
| Bones | 67 | the same 67 names, both sword sockets among them |
| Rest turns | | the same |
| Bone lengths and places | | different (the hips by 15 and 18 cm at rest) |
| Clips | 42 | the same 42 names |
| Triangles | 40,000 | about 118,000 (man) |
| Size | 4.91 / 5.21 MB | 4.72 / 4.91 MB, of 6 allowed on the website |
| Bones for robe, hair, sleeves | none | none |
| Face | none | 10 shapes: blink, jaw, smile, frown, brows, mouth |

So **one clip can serve all four bodies, but the finished file cannot simply be copied across.** Every clip also keys the *place* of all 67 bones, and that would force one body's proportions on another. The way:

1. Keep each new clip once as a master: the raw download, in a folder that git ignores (the repository is public, and Mixamo's clips may be used in a game but not handed on as loose files).
2. Fit it to each body by turning the bones only, and scale the travel of the hips by leg length. `retarget.py --figure mixamo` does this. Give it that body's own file each time.
3. Check on each body: lowest foot against the floor, planted foot against speed, hand to sword at the draw, the two ends of a loop. `unity/out/models/clips.mjs` and `stride.mjs` measure most of it in seconds, without Blender or Unity.
4. Look at it moving in the game before calling it done.

**Six traps**
- **The website reads the same player files** (`art/models/player-male.glb`, `player-female.glb`). New motions for Steam must go in a copy for Steam alone, or the website's players change too. The copying step needs one line for that.
- **`Idle` is a measuring stick.** When models are copied to Unity, `player-surface.mjs` corrects the posture of every clip by the first frame of `Idle`. Swap `Idle` and all the others shift. Put the new standing clip under its own name (`Calm`) and let the game ask for it.
- **The same step knows the woman by her paint's name** (`Warrior2_matmat`). The new woman has other names, so she would get the man's sash width and sheathing moment. To be mended when the new bodies go in.
- **The boots' height** in `Walker.cs` is set for today's boots. Measure again on the new ones.
- **The skirt stretches between the legs** at the back when the new bodies kneel or stand wide. This touches the seat, herbs, the flying sword, riding and the horse stance. Try each of those on the new body before calling it done. Nobody has yet sat one cross-legged.
- **Blender's own export thins the clips**, up to 23 degrees off in fast ones (`Slash2`, `Dodge`). Compare after every export: `art/blender/likeness/clips.mjs` does it, and `pack.mjs` beside it copies clips key for key, with the step between the two hip heights.

**Order:** new clips go on today's players first, in the Steam copy, and are tried there. When a new body replaces an old one, the same masters are fitted again. No clip is taken out until its replacement has been seen in the game. The `Sword*` clips keep every keyframe.

**On sources.** The owner's two Mixamo working files (`Swordsman-mixamo.blend`, `Swordswoman-mixamo.blend`) and the Quaternius library (`UAL1_Standard.glb`) were not found on this PC in the places searched (Downloads, `art/`, `art-tools`). They are probably on the laptop. The jog can be taken from the townsfolk without them.
**Character Creator** is not needed for any of this: its trial has few exports, and its rights for a game are not settled.

## For the owner

The ten are in part 4, the shopping list in part 3. Tick what you want on the page `unity/out/models/motions.html`. One question is enough to begin: **may the three that need no download (the run, the sword stance, the seat) go in first?** Advice: yes. They cost nothing and mend what is seen most. Then the free Human Basic Motions, to see the walk on our own bodies before any money is spent.
