# Play all 16 lands: a guide for the owner

**Play the build in `unity\Builds\World-n16`,** packed on 23 December at 01:46. It is the checked one, with all 16 lands. The start commands below open it for you. Do not use `unity\Builds\World`: it is being replaced. Your older copy, `World-owner-2026-12-22`, is untouched.

**What the checks say:** 658 kept places stand where they should, 46 walks between lands and through towns are clear both ways, and every step of the side stories in the eleven lands checked can be played. No errors were logged. **What no check can say is whether it is good.** Nobody has played this build by hand or heard it. That is what this guide is for.

Skip what you like. "Too quiet" or "feels slow" is a full answer.

## 1. What only you can judge

If you do only a few things, do these, from the top.

| | What | Where in this guide |
| --- | --- | --- |
| 1 | **The General and the Stair-Breaker.** Can you find each lair on foot, and is the fight good? The checks won both with a far too strong person, so they prove nothing about either | Section 5 |
| 2 | **Greymane, with you on a high perch.** Does he come, give up, and go home healed? In the check he never came | Section 5 |
| 3 | **Everything you hear.** Nobody has heard one sound of this game's new ones | Section 6 |
| 4 | **How it feels in the hand:** walking, running, flying, the camera, the weight of a blow | Everywhere |
| 5 | **Whether each land has a mood of its own,** and whether you would want to stay | Section 4 |

☐ I did 1 ☐ 2 ☐ 3 ☐ 4 ☐ 5

## 2. Start it safely

**Your "xiao feng" save is not touched.** The game reads and writes its save only in the folder named after `-account`. The commands below always name `unity\out\playtest`, which holds made-up people. Do not start the game by double-clicking: that opens the normal folder. **Never use a copy of a website save here.**

**One game at a time.** The automatic checks and your play spoil each other. If the start command says the game is already running, try again later. If you are told that checks are about to run, close the game first.

Paste this once into a PowerShell window, and keep that window open. It starts nothing yet. If you pasted an earlier version, paste this one over it: the old one starts the old copy.

```powershell
function Play-Steam([ValidateSet('traveller','beginner','fighter','general','stairbreaker')][string]$Who = 'traveller', [string[]]$More = @(), [switch]$Easy) {
    $repo = "$env:USERPROFILE\Project\cultivation-idle"; $name = $Who; if ($Easy) { $name = "$Who-easy" }; $save = "$repo\unity\out\playtest\$name"
    $game = "$repo\unity\Builds\World-n16"; $tools = "$repo\unity\out\handover"
    if (-not (Test-Path "$game\AscendantDao.exe")) { Write-Warning "The checked game is missing: $game. Not started. Tell the coordinator."; return }
    if (Get-Process AscendantDao -ErrorAction SilentlyContinue) { Write-Warning 'The game is already running. The automatic checks may be using it. Not started. Try again later, or ask the coordinator.'; return }
    if ($Who -ne 'traveller' -and -not (Test-Path "$save\acc\slot0.json")) {
        New-Item -ItemType Directory -Force "$save\acc" | Out-Null
        $engine = "$game\AscendantDao_Data\StreamingAssets\engine\engine.js"; $new = "$save\new.json"
        $land = @{ general = 'fallenBattlefield'; stairbreaker = 'cloudpiercer' }[$Who]; $realm = 5; $stage = 9; if ($Easy) { $realm = 6; $stage = 0 }
        if ($land) { node "$tools\extras\lair-save.cjs" $engine $new $land $realm $stage } elseif ($Who -eq 'fighter') { node "$tools\extras\terror-save.cjs" $engine $new strong } else { node "$tools\hunts\newborn.cjs" $engine $new }
        if ($LASTEXITCODE -ne 0 -or -not (Test-Path $new)) { Write-Warning 'The made-up save could not be made. Not started.'; return }
        [IO.File]::WriteAllText("$save\acc\slot0.json", '{"stamp":"2026-12-04T09:00:00.000123+00:00","slot":0,"data":' + [IO.File]::ReadAllText($new) + '}')
    }
    New-Item -ItemType Directory -Force "$save\acc" | Out-Null
    $start = @('-account', "$save\acc", '-testcultivator', '-logFile', "$save\log.txt", '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0') + $More
    Start-Process "$game\AscendantDao.exe" -ArgumentList $start
}
```

Then start one of these people. Each carries on where you left them.

| Command | Who | For |
| --- | --- | --- |
| `Play-Steam` | Lan Wuxie (test): strong, rich, every land open | the routes and the sounds |
| `Play-Steam beginner` | "Check", very young | a fair fight with a wolf |
| `Play-Steam fighter` | "Check", stronger | Greymane |
| `Play-Steam general` | "Check", in the Fallen Battlefield | the General |
| `Play-Steam stairbreaker` | "Check", in Cloudpiercer | the Stair-Breaker |

The top left should show that name. To stop: Esc, then quit. Volume, keys and other settings are shared with your normal game.

## 3. Controls

| Do | Keyboard, mouse | Controller |
| --- | --- | --- |
| Walk, run, look, zoom | WASD, hold Shift, mouse, wheel | left stick, press it, right stick, RB / LB |
| Use, talk, go in, ride | E | A |
| Sword out or away | Q | Y |
| Strike, heavy blow | left mouse, right mouse | RT, LT |
| Step aside in a fight | Space | X |
| The four arts | 1 2 3 4 | D-pad left, down, right, press right stick |
| Map, cultivation, settings | M, Tab, F10 | View, Menu, D-pad up |
| Back | Esc | B |
| **Fly, for testing only** | F up, F again to land; Space higher, C lower, Shift fast | none |
| **Make time run, for testing only** | hold T: one second is about one hour | none |

**Getting about.** Open the map (M), click a land or its town, press Enter: you are there at once. For a village or landmark, click it and press F to put it on the compass (top right), close the map, then fly. Fast flight covers 1 km in about half a minute. You cannot fly out of a fight, and nothing is found while you fly: land first.

## 4. Sixteen routes, about 10 minutes each

"From the start" means from where the map sets you down in the land's main town. Other distances are from the place named just before. You are far stronger than what you fight here, so stand still first and let it strike you.

**In every land, look for:** do walking and running feel right, does the camera behave, do people move like people? **Listen for:** footsteps on each kind of ground, water, wind, the town. **Always wrong:** getting stuck, falling through, floating things, people walking through walls, a hard line where two lands meet, a stutter you notice.

**Known everywhere, no need to report:** thin black lines on the folds of bare ground. Some lanterns hang too large and low. The water's edge shows square steps in places. Some signs are blank. Some big rocks look coarse close up. The ten mines outside Azure all look alike inside. In the six early lands (1 to 4, 6 and 7) the raised granaries are still shut.

**Land 1, Azure Foothills**
1. Walk Cloudrest City for two minutes: streets, a shop, an inn.
2. Go 250 m east-south-east to the landing by the east gate. Walk down to the water, onto the planks and back.
3. Put the sect on the compass, fly there, walk in through its gate and up.
4. Do Greymane and the wolves in section 5.

Known: one farmer in the west of Cloudrest walks into the foot of a house. Five of Cloudrest's houses cannot be entered. Twin Falls look rough.

☐ good ☐ something wrong: ______________________________

**Land 2, Willowmere**
1. Walk the canal streets. Do the houses differ enough? Do the yards look used?
2. Go 240 m south to the landing by the south bridge: stone steps, planks, boats, a fisherman.
3. Go 300 m north-east to the mill, for its sound. The wheel moves into the water in a later build.
4. Walk the road back towards Azure and watch the ground change.

Known: one person at Reed Landing walks into a house.

☐ good ☐ something wrong: ______________________________

**Land 3, Blackwind Marsh**
1. Walk Reedmoor Landing. It should feel like a marsh town: dark boards, mud, reeds, people about.
2. Fly to Rushlight or Cinnabar Ford. Look from the air, then walk. Wrong: green farm lawn.
3. Walk a boardwalk to its end. Wrong: a rail or plank that stops you.
4. Go 560 m east of the start to the Toad Shallows and fight in shallow water.

☐ good ☐ something wrong: ______________________________

**Land 4, Red Dust Crossroads**
1. Walk Red Dust City's market. Do the porters and stall people brush their own goods?
2. Go 340 m west-south-west of the start to the Debtors' Well, for its sound.
3. Fly to Mapleford and walk it: a dry river village with red maples. Wrong: green lawn or pink blossom.
4. Go to the Toll Fort, 690 m east of the start, and fight people instead of beasts.

Known: the street at Caravan Rest does not lie level with its houses.

☐ good ☐ something wrong: ______________________________

**Land 5, Ember Wastes** (built again)
1. Walk Cinderforge City. Find the restaurant and sit down in it: a keeper, a cook, guests.
2. Go 190 m south-east of the start to the Ash Colossus: does it feel huge from its foot?
3. Go 720 m north of the start to the Furnace of the First Pill, by day and after dark. Does the fire look like fire?
4. Fly 1.3 km east of the start to the Glass Crater and walk its edge.
5. Fly 1.2 km south-south-west of the start to the Salamander Vents and fight there.

Listen for: fire and hot ground. By the record this land once sounded like Azure.

☐ good ☐ something wrong: ______________________________

**Land 6, Frostpeak Range**
1. Walk the streets of Frostmarch Hold, then the stone walk over the ice to the pavilion, 130 m south-south-east. Does anything stop you?
2. Go 220 m north-north-east of the start to the Bell of Frostpeak. Is the steep path right, or tiring? **Strike the bell: stand under it and press E.**
3. Fly 930 m east to Warmwater, or 1.3 km west to Coldforge. Each should feel like its own cold village.
4. Fly 1.5 km west to the Wolf Pass and fight there. The Frozen Sage is 120 m further, west-north-west.

Known: ferns and green bushes in the snow, summer clothes in the cold, plain blocks in the ice cave, fine lines in the ice falls.

☐ good ☐ something wrong: ______________________________

**Land 7, Kunlun Highlands**
1. Walk Ramstone Camp. Then go 320 m east-south-east to the quarry and its crane.
2. Fly 560 m east-north-east of the start to the Sword-Planted Cliff and look at it from its foot.
3. Fly 890 m east of the start to the Gate of the Fallen Sect. Go up its great stair and walk the ruins. The Westwind Bell is 150 m north-west of the gate. Fight in the Broken Halls, just behind the gate.
4. Fly 1.2 km west of the start to Hornfold and walk it.

Known: Ramstone and Hornfold look much alike. Nobody works in the quarry. The road out of Seafoot runs in an earth trench. The water on Hornfold's rice steps ends in saw teeth.

☐ good ☐ something wrong: ______________________________

**Land 8, Mirage Sands** (built again)
1. Walk Ninewells Oasis by day and after dark. Then take the stone walk over the lake to the Sun Pagoda, 180 m north of the start.
2. Go 300 m north-west of the start to Palm Gate and walk its market.
3. Fly 920 m north-north-west of the start to the Buried Court. Is the front as grand as it should be? Fight there.
4. Fly 1.3 km north-north-east of the start to the Dead King's Sundial, or 1.2 km north-east to the Queen's Watcher, a giant statue in the sand.
5. Look at the open sand from the air. Does it feel like a desert?

Known: a string of lanterns in Ninewells hides your head. Saltferry's street lies about a metre below the houses on one side. Hard sand heaps at the buried caravan. The urn at the Queen's Watcher can be searched, but perhaps not seen.

☐ good ☐ something wrong: ______________________________

**Land 9, Leviathan Coast** (built again)
1. Walk Tidewatch Harbour and its quay. Is it a working harbour?
2. **On foot,** walk out onto Tidewatch Pier, 35 m east-south-east of the start, and back. Then try a small fishing pier.
3. Fly 960 m east-north-east of the start to the Great Jaw, at the south end of the leviathan's bones. Look from the air, then from the sand: do they feel huge?
4. Fight at the Tide Flats, 380 m north of the jaw. The Tide Bell is 150 m south-east of there.
5. Fly 530 m west-north-west of the start to Stoneshelf and walk in by its road.

Known: lotus lies on dry sand; a tree and a fern stand on the quay.

☐ good ☐ something wrong: ______________________________

**Land 10, Valley of Wailing Souls** (built again)
1. Walk Lantern Rest by day, then hold T until dark and walk it again. Is it sad and beautiful, or only dark?
2. Go 300 m north-west of the start to the Circle That Faces Inward, a ring of standing stones. The Pool Without a Reflection is 450 m south-south-west of it.
3. Fly 1 km east-north-east of the start to Gorgehead and walk it.
4. Fight at the Weeping Hollow, 750 m north of the start.
5. Fly 1.2 km south of the start to Plumbank and walk among the plum trees, far off and close by.

Known: two purple smears of paint on the rock at the Green Gate. One side of the armoury ruin is a plain grey wall. The pool is a flat black disc.

☐ good ☐ something wrong: ______________________________

**Land 11, Venom Jungle** (built again)
1. Walk Nineleaf Camp. Do the palm roofs and trodden earth feel like a jungle camp?
2. Go 470 m south-west of the start to the Mother Tree. Is she as great as she should be, apart from the fault below?
3. Fly 570 m north-west of her to the Coiled Idol. The Frog Pools are 350 m south-west of the idol: fight there.
4. Fly to Fernwater, by the river, 430 m north-north-east of the start.
5. Fly 2 km east of the start to the Hanging Garden, under the tallest trees. Can you see it before you are in it?

Known: **the Mother Tree is still drawn torn,** with stretched sheets of wood under her deck. The mend is made and comes with the next build. The camp is dark at night. The giants' roots end in flat grey plates. Four people near Fernwater have no home near enough.

☐ good ☐ something wrong: ______________________________

**Land 12, the Thousand Isles** (built again)
1. Walk Pearlhaven by day and after dark. **On foot,** walk onto Pearl Quay, 35 m south of the start, and back. The Pearl Palace is 270 m north of the start.
2. Fly 300 m east-north-east of the start to the Lighthouse Stele, high on its hill, and look round.
3. Go 210 m south-west of the stele to the Coral Shallows and fight at the water's edge.
4. Fly 630 m south-west of the start to the pearl divers' houses and walk their boards over the water, up to each door.
5. Fly 1.3 km south-south-east of the start to the seat across from the Island That Breathes. Does it look like a turtle? Does it rise and fall?

Known: the lost diver lies on a hill, not by the sea. The halt at Netmend is cramped. The Wreck Pool can only be reached by flying, as you chose.

☐ good ☐ something wrong: ______________________________

**Land 13, Ghostlight Fens** (built again; best from nine in the evening)
1. Walk Lampwick by day and after dark. Is it a poor lamp town on silt and water?
2. Fly 970 m west-north-west of the start to the Lantern Tree, then 540 m south to the Sunken Shrine.
3. Go 120 m south of the shrine to the Pool of Lights. After dark, step onto its kerb and look down. Can you see a lit town, and somebody looking up?
4. Fly 460 m west-north-west of the pool to the Bridge of Lanterns and wait at its open end for the chime. Do the lights go on over the water without the bridge?
5. Fight at the Drowned Shrines, 870 m east-south-east of the bridge.

☐ good ☐ something wrong: ______________________________

**Land 14, the Fallen Battlefield** (built again)
1. Walk Banner's Rest. Is it a camp on trodden ground?
2. Go 680 m west of the start to the Fallen God. Look from the air, then from the ground by his hand. Is he as huge as he should be?
3. Walk into his skull: the way in is under the ear, on the side of his open hand. Go up the stair and sit. Does the camera behave in there?
4. Fly 760 m north-north-east of him to the Sword Grave. Then go 330 m south-south-east to the Revenant Lines and fight.
5. Fly 1.3 km west of the start to the Last Banner.
6. Fly 1.35 km east of the start to the seat where the sand begins. The Banner That Will Not Fall is 190 m south-east of it. Can you see it from the seat?
7. The General: section 5.

Listen for: the creak of the broken pole at the Banner That Will Not Fall, close by and in wind.

Known: the seat faces to the left of the banner. Feng Xiao says the far banner is lying down, but it stands (question 3 in section 9).

☐ good ☐ something wrong: ______________________________

**Land 15, Cloudpiercer** (built again)
1. Walk Cloudsaddle: slate-blue roofs, white and cedar cottages. Is it a mountain town?
2. Go 150 m north-north-west of the start to the Foot of the Long Stair, read the stone, and climb the 940 steps on foot at least once. Is it a climb worth making?
3. From the summit, walk the sky bridges to the Cloud-Sea Pine and on to the Well Into the Sky, 130 m south-east of the pine. Wrong: a gap, a wall you cannot see, or falling through.
4. Fly down to the Cloud-Sea Ledges, 470 m east-south-east of the start, and fight there. The pavilion over the east cloud is 40 m away. Can you see the cloud from it?
5. Fly 770 m west of the start to Starsilver Rest and look at the woods from high up.
6. The Stair-Breaker: section 5.

Known: a farmhouse corner is in the way at the foot of the rice steps. A fir stands in the view of the Hall Above the Cloud. From the side the summits can look like thin plates.

☐ good ☐ something wrong: ______________________________

**Land 16, the Southern Wilds** (built again)
1. Walk Redcord Watch: hunters' houses under thatch, inside a stockade.
2. Go 380 m south-south-east of the start to the Last Red Cord. The Hunters' Trails are 230 m south of it: fight there.
3. Fly 570 m east-south-east of the start to the seat before the Elder, and sit. Do you see the whole tree? She is 120 m further.
4. Fly 800 m west-north-west of the start to the Watcher's Platform. Look for the book on the deck.
5. Fly 920 m south of there to the Beast Ancestor's Idol, at dawn if you can. Is there meat in the baskets at its feet?
6. Fly 1.6 km east of the start to Cordhaven, a fishing village on a palm beach.

Listen for: one drum beat as you come up to the Watcher's Platform, and the turn of a page after it; the falls in the gorge 170 m south-south-west of the start.

Known: the game's hint says the Watcher's tree is east. It is **west** of Redcord Watch.

☐ good ☐ something wrong: ______________________________

## 5. The fights and lairs only you can judge

**The General Who Would Not Lie Down** (`Play-Steam general`). You start in Banner's Rest, and this person already knows of his lair. **First, no map and no flying.** All the game tells a player is "the hill where his banner still stands". Can you find it on foot?
- If you give up, here it is: 1.46 km east-north-east of the start. No path leads up to it.
- Do you see the banner from far enough off? Does he appear out of nothing as you come near, or are you led up to him?
- Fight him. **He hits hard: step aside.** Standing still and trading blows, you lose.
- Afterwards, tell Wei Zhaoyan, 1 km west of the start, near the road to the Last Banner. You should get one last line. It may be hidden by his line about an unrusted sword: known.

☐ found it on foot ☐ needed help. Fight: ☐ too easy ☐ hard but fair ☐ unfair ☐ dull. Remark: ____________________

**The Stair-Breaker** (`Play-Steam stairbreaker`). You start in Cloudsaddle. The words are "the last landing below the summit". Climb the Long Stair on foot, 150 m north-north-west of the start.
- If you give up: the landing is 120 m higher than the foot of the stair, 160 m north of it, and about 30 m off the stair.
- **Can you step from the stair onto that landing at all?** That is the thing I most want to know.
- Is there room to fight and to step aside, or do you fall off? What happens when you do?
- Afterwards, go down to the stone at the foot. One last line should come.

☐ found it on foot ☐ could not get onto the landing ☐ needed help. Fight: ☐ too easy ☐ hard but fair ☐ unfair ☐ dull. Remark: ____________________

**If either one is too hard,** close the game and add `-Easy`, for a stronger person: `Play-Steam general -Easy`. By the numbers that one is hardly in danger. The strength of these two people was worked out on paper, so "far too hard" or "far too easy" may be their fault and not the terror's. Say which person you used.

**Greymane, with you on a high perch** (`Play-Steam fighter`). His den is 1 km north-east of the start, just east of the sect's gate. Fly onto a big rock or roof near the den before any fight starts. Let him see you, and stay up there. After about 3 seconds without a way to you he should give up and go home healed. Climb down and he should hunt you again. In the check he never came, so nothing was tried with him; a wolf did all of this rightly.
☐ he gave up and went home ☐ he never came ☐ he stood there stuck. Where: ____________________

**Greymane's walk home, and the fight.** Land about 40 m from the den. Let him chase you, then run until he turns back, and follow at a distance. He should walk all the way home. Then fight him.
☐ got home ☐ got stuck at: ____________________ Fight: ____________________

**The ring and the growl** (`Play-Steam beginner`). Go 870 m south-south-west of the start to the Lower Terraces, land, and let a grey wolf come. As it draws back, a faint ring shows how far the blow reaches, with a growl. Outside the ring it should miss. Try it by day and by night.
☐ ring clear enough ☐ too faint ☐ too strong ☐ time enough to step aside. Remark: ____________________

**A heavy blow with no qi** (while you fight Greymane). Use heavy blows (right mouse) and arts until the Qi bar is nearly empty, then press right mouse again once its wait is over. "Not enough qi for a burst" should show at once, with no swing. Checks have passed this; does it feel clear?
☐ clear ☐ confusing. Remark: ____________________

## 6. If you only have 30 minutes: the sounds

Eight new sounds made by code, and nobody has heard them. Turn "effects" up in settings (F10). The 30 minutes are a guess. **Short of time? Do start 2 only:** it has five of the eight. Close the game between the starts.

The clock stands still until you hold T. "No found message" at these places is not a fault.

**Start 1: snow, just before noon.** Do them in this order.

```powershell
Play-Steam traveller -More '-hour','11.5','-weather','violent:snow'
```

| Sound | Where to stand, and when | Keep | Change | Drop | Remark |
| --- | --- | --- | --- | --- | --- |
| 1. Bell under the ice | Frostpeak, 200 m south-east of the start, on the ice. Wait about a minute. The snow should stop while it rings. The next ring is 4 to 7 minutes later | ☐ | ☐ | ☐ | |
| 2. Monastery bell | Frostpeak, 220 m north-north-east of the start. Hold T for one second, so that noon comes: three slow strokes. Then strike it yourself with E | ☐ | ☐ | ☐ | |

**Start 2: a clear night, nine o'clock.**

```powershell
Play-Steam traveller -More '-hour','21'
```

| Sound | Where to stand, and when | Keep | Change | Drop | Remark |
| --- | --- | --- | --- | --- | --- |
| 3. Mill grinding | Willowmere, 300 m north-east of the start, by the mill's door. At once | ☐ | ☐ | ☐ | |
| 4. Falling coin | Red Dust, the Debtors' Well, 340 m west-south-west of the start, right at the well. About every half minute; wait for two | ☐ | ☐ | ☐ | |
| 5. The island's breath | Thousand Isles, 1.3 km south-south-east of the start: the seat across from the small round island. One breath takes 14 seconds | ☐ | ☐ | ☐ | |
| 6. The fen chime | Ghostlight Fens, 1.5 km west of the start: the open end of the lantern bridge. After dark only; up to 40 seconds between chimes | ☐ | ☐ | ☐ | |
| 7. The well's draught | Cloudpiercer, 530 m east-north-east of the start: the white stone ring, high on a pillar of rock. Fly up to it and stand within 30 m | ☐ | ☐ | ☐ | |

One more, at the lantern bridge: hold T for three seconds, until midnight. The Sunken Shrine's bell, 430 m east, should give two slow strokes.
☐ keep ☐ change ☐ drop

**Start 3: the growl.** `Play-Steam beginner`, then "The ring and the growl" in section 5.

| Sound | Where, and when | Keep | Change | Drop | Remark |
| --- | --- | --- | --- | --- | --- |
| 8. The growl before a blow | The Lower Terraces, as a wolf draws back to strike | ☐ | ☐ | ☐ | |

**If one is silent:** check that effects are up, stand closer, and wait the full time once more. Then write "silent" and its number. That is a real finding.

**What else do you hear?** Is any land too quiet, too loud, or the same as another? ____________________

## 7. Side stories to try

The checks played them, but nobody has read them while playing. Do they come at the right moment? Is there time to read them? Pick any.

| Land | Story | How to begin |
| --- | --- | --- |
| Thousand Isles | The Unpainted Boards | Walk onto Pearl Quay and look at the bare boards |
| Ghostlight Fens | The Face That Looks Up | The kerb of the Pool of Lights after dark, then the lantern bridge |
| Fallen Battlefield | The Seat in the Skull | Sit in the skull while it rains: start with `Play-Steam traveller -More '-weather','violent:rain'` |
| Cloudpiercer | The Climber Without the Stair | Talk to people in Seaward, 1.2 km south-east of the start |
| Southern Wilds | The Face on the Idol | Find the idol, then stand there at dawn, between 5 and 7:30 |

☐ good ☐ too much text ☐ came at the wrong moment. Which, and why: ____________________

## 8. Coming updates

**None of these is in the game yet.** Do not look for them in `World-n16`. Each part is opened, with what to do and where, when the checks of its build have passed.

**8.1 People who run from rain and danger, small birds, fireflies and butterflies.** *Not in the game yet.*

**8.2 Blows you can feel, beasts that each draw back in their own way, better walking, running and falling.** *Not in the game yet.*

**8.3 Smoke over the roofs, lights over the Fens, sand in the noon tomb, boats that sail off, lanterns out of your face, fires that light the ground.** *Not in the game yet.*

**8.4 Mines in their land's own rock, crafts in four more lands, a seat in the caves.** *Not in the game yet.*

**8.5 A sound of its own for every land.** *Not in the game yet.* Your ears decide this one.

**8.6 Two stories that run from land to land: the bells, and the ledger and the debt.** *Not in the game yet.*

**8.7 The Mother Tree whole, and a border nobody falls off.** *Not in the game yet.*

**8.8 No black lines on bare ground; sounds for deeds, beasts, people and places.** *Not in the game yet.*

**8.9 Red Dust: the Tower of Six Roads and Kilnrow's own mine to walk into, a level Caravan Rest, clouds to fly through.** *Not in the game yet.*

**8.10 The other early lands: open granaries, Willowmere's wheel in the water, Cloudrest's shut houses, the Blood Moon halls, land to see beyond the border, and a trial of new grass round Cloudrest.** *Not in the game yet.*

**8.11 The later lands: great halls to walk into, such as the Buried Court, the Pearl Palace and the Furnace Palace.** *Not in the game yet.*

## 9. Questions still open for you

1. **Willowmere moved a little** when it was rebuilt: 2 seats, a hunting ground by 40 m, about 8 gathering spots, 1 meeting. Fine? Recommended: yes. ☐ yes ☐ no
2. **More house styles for Willowmere's town?** Suggested: only if the streets still look alike to you. ☐ enough ☐ more
3. **Two Banners:** Feng Xiao says the far banner is lying down, but it stands. Change the words? Recommended: yes. ☐ yes ☐ no
4. **The Climber Without the Stair:** the bones lie 1.4 km from the stair, at the foot of the cliffs. Leave them there? Recommended: yes. ☐ yes ☐ no
5. **The mill's words.** Once the wheel is in the water, "a mill whose wheel turns without water" is no longer true, here and on the website. Change the line? Suggested: yes. ☐ yes ☐ no
6. **Hints that point the wrong way.** 11 of the 16 hints for hidden places are wrong in this game, such as the Watcher's tree. New lines that are true here and on the website are ready. Use them? Suggested: yes. ☐ yes ☐ no

**The one thing I most want changed:** ________________________________________
