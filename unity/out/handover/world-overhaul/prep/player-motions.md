# The player's motions: what there is, what to mend, what to add

Written on paper 2026-12-23 by the models session. Nothing was made, bought, downloaded or changed.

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

## 3. The first ten, exactly

**How to read the Mixamo words.** They are search words from memory, not checked on the site. The owner signs in, picks and downloads. Settings: FBX, without skin, 30 frames a second, no keyframe reduction, "In Place" ticked where offered.
**Meshy's price** (docs, read 2026-12-22): 10 credits a motion for the better kind, 3 for the quick kind. Each try costs. It moves a Meshy skeleton **without fingers**, so finger poses would have to be added. Use it only where Mixamo has nothing.

1. **Run.** Loop, in place, about 0.9 s, shoulders loose. Its feet must pass at 5 to 7 m/s.
   *Get it:* **already here.** The townsfolk run with Quaternius' `Jog_Fwd_Loop`: 0.92 s, feet at 5.4 m/s on their smaller body, which is about 6.9 on the player's. Played at 0.9 speed it fits 6.2. Free. The present sprint can be kept for a faster run later. *Or Mixamo:* "running", "slow run".
2. **Walk.** Loop, in place, about 1 s, upright, hands low. Feet at 1.6 to 2 m/s, so that it plays at 1.2 to 1.5 times for 2.4 m/s.
   *Get it:* Mixamo "walking", "brisk walk", "female walk". Stop-gap by code: play the present clip 1.7 times as fast at full walk (now it plays at 1). It still slides about 0.6 m/s, but no longer 1.35.
3. **Standing.** (a) Loop, 4 to 8 s: feet under the hips, one hand behind the back or both low, slow breath. (b) Once, 3 to 5 s, starting and ending in (a): looks about, or straightens a sleeve.
   *Get it:* Mixamo "breathing idle", "standing idle", "looking around". A hand behind the back can be set by code on top.
4. **Sitting to cultivate.** Three clips: down (2 to 3 s), stay (loop, 5 to 6 s, breath in the ribs, legs crossed, back straight, hands palm up on the knees, thumb and first finger touching), up (2 s). In place. The seat of the trousers must touch the ground.
   *Get it:* **already drafted for this game**: `art/modular/meshy-v1/cultivators-planted-sit-v3.blend`, made in December for both bodies, with sitting down, breathing and getting up. Its bones have the same names, plus two forearm bones, so it can be fitted. Free. Needs the owner's eye first. I doubt that Mixamo has a good one.
   *Until then:* the townsfolk have an upright kneel on the heels made by code (`unity/tools/person-poses.mjs`). It could be made for the player in the same way and is far better than the repair man.
5. **Sword in hand.** (a) Stance: **already there** (`SwordReady`), needs only to be played. (b) Walk and (c) run: loops, in place, the sword arm low and back, blade clear of the leg, feet as in 1 and 2.
   *Get it:* Mixamo "sword and shield walk", "sword and shield run", "great sword run". Or by code, free: legs from 1 and 2, right arm from the stance. Try the code way first.
6. **Arts.** One gathering and three releases, each once, feet planted. *Gather*, 0.4 s: hands draw in to the waist. *Palm*, 0.7 s: one palm driven forward, contact at 45% as the game now expects. *Sword fingers*, 0.7 s: two fingers together, point, contact at 45%. *Raise*, 1 s: both arms up for what falls from the sky, contact at 60%.
   By element: palm for fire, earth and wind; sword fingers for metal, lightning and sword arts; raise for water, ice and wood. The light and colour do the rest.
   *Get it:* Mixamo "standing 1H magic attack", "standing 2H magic attack", "standing 2H cast spell". Sword fingers are the palm clip with the fingers set by code. For thrusting arts, the owner's own `SwordThrust` is already in the file.
7. **Step aside.** Four clips (back, front, left, right), each once, 0.5 to 0.6 s, in place (the game moves the body 4.5 m), low and quick, up on the feet by 0.45 s.
   *Get it:* Mixamo "standing dodge backward", "standing dodge left" and so on. The roll can stay for tumbling clear when driven off.
8. **On the flying sword.** Loop, 4 to 6 s. Side on, knees soft, front foot along the blade, back foot across, one hand behind the back, a little sway. If it stands side on by itself, the code's 62 degree turn is taken off.
   *Get it:* Mixamo "skateboarding". Or by code from the new standing clip: bend the knees, set the feet, one arm back. Try the code way first.
9. **Herbs.** From standing: down on one knee (0.8 s); part, cut and lift (loop, 1.3 s, the cut at 0.50 s); up (0.8 s). Named `HerbCut`, `HerbPart` and `HerbLoosen`, as `Motions.cs` already waits for. A clip with the right name is played with no change to code.
   *Get it:* Mixamo "gathering", "pull plant", "dig and plant seeds".
10. **Breakthrough.** Seated, out of 4. *Strain*, 1.6 s (the game's own rush of air): back arches, fists close. *It holds*, 1.5 s: arms open and rise, head back, as the ring runs out. *It fails*, 1.2 s: folds forward, one hand to the ground.
   *Get it:* most likely nobody has it. By code from the seated pose, or Meshy: three motions, **30 credits for one try each**. Not before 4 is approved.

**Cost of the ten:** nothing, if Mixamo serves. At most 30 credits a round for the breakthrough.

**Repairs that need no new clip** (script only, for when the coordinator allows it): the stance when the sword is drawn; how fast the walk clip plays; the owner's `SwordRecover` after the last cut of a chain; `Talk` while in a conversation.
Tell the living-world session before a new attack clip goes in: its people count `SwordCut*`, `SwordThrust`, `Heavy` and `Attack` as a cut.

## 4. Getting them onto the new bodies

Read from the owner's model session's newest game files (2026-12-23 01:38, still being worked on): `art/blender/out/likeness/players/male/mortal/male-mortal.glb` and `female/mortal/female-mortal.glb`. I asked that session to confirm; no answer yet.

| | Today's players | New bodies |
| --- | --- | --- |
| Bones | 67 | the same 67 names, both sword sockets among them |
| Rest turns | | the same |
| Bone lengths and places | | different (the hips by 15 and 18 cm at rest) |
| Clips | 42 | the same 42 names |
| Triangles | 40,000 | about 110,000 |
| Size | 4.91 / 5.21 MB | 5.06 / 5.14 MB, of 6 allowed on the website |
| Bones for robe, hair, sleeves | none | none |
| Face | none | 10 shapes: blink, jaw, smile, frown, brows, mouth |

So **one clip can serve all four bodies, but the finished file cannot simply be copied across.** Every clip also keys the *place* of all 67 bones, and that would force one body's proportions on another. The way:

1. Keep each new clip once as a master: the raw download, in a folder that git ignores (the repository is public, and Mixamo's clips may be used in a game but not handed on as loose files).
2. Fit it to each body by turning the bones only, and scale the travel of the hips by leg length. `retarget.py --figure mixamo` does this. Give it that body's own file each time.
3. Check on each body: lowest foot against the floor, planted foot against speed, hand to sword at the draw, the two ends of a loop. `unity/out/models/clips.mjs` and `stride.mjs` measure most of it in seconds, without Blender or Unity.
4. Look at it moving in the game before calling it done.

**Four traps**
- **The website reads the same player files** (`art/models/player-male.glb`, `player-female.glb`). New motions for Steam must go in a copy for Steam alone, or the website's players change too. The copying step needs one line for that.
- **`Idle` is a measuring stick.** When models are copied to Unity, `player-surface.mjs` corrects the posture of every clip by the first frame of `Idle`. Swap `Idle` and all the others shift. Put the new standing clip under its own name (`Calm`) and let the game ask for it.
- **The same step knows the woman by her paint's name** (`Warrior2_matmat`). The new woman has other names, so she would get the man's sash width and sheathing moment. To be mended when the new bodies go in.
- **The boots' height** in `Walker.cs` is set for today's boots. Measure again on the new ones.

**Order:** new clips go on today's players first, in the Steam copy, and are tried there. When a new body replaces an old one, the same masters are fitted again. No clip is taken out until its replacement has been seen in the game. The `Sword*` clips keep every keyframe.

**On sources.** The owner's two Mixamo working files (`Swordsman-mixamo.blend`, `Swordswoman-mixamo.blend`) and the Quaternius library (`UAL1_Standard.glb`) were not found on this PC in the places searched (Downloads, `art/`, `art-tools`). They are probably on the laptop. The jog can be taken from the townsfolk without them.
**Character Creator** is not needed for any of this: its trial has few exports, and its rights for a game are not settled.

## For the owner

The ten are in part 3. One question is enough to begin: **the first three that need no download (the run, the sword stance, the seated cultivation), or a Mixamo session first?** Advice: those three first. They cost nothing, and they mend what is seen most.
