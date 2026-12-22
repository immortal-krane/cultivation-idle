# Play the first eight lands: a guide for the owner

**The pack is ready: made on 22 December at 11:22.** It holds lands 1 to 8 as reworked so far, and you may play it now.

**You have your own copy of it,** in `unity\Builds\World-owner-2026-12-22`. Making the next pack no longer overwrites it, so you need not close the game for that. But the automatic checks and your play still spoil each other if both run at once. If the start command says the game is already running, try again later. If you are told that checks are about to run, close the game first.

This guide was written on 2026-12-22 from the code, the check records and the pictures. Nobody has walked these routes by hand or heard these sounds.

Skip what you like. "Too quiet" or "feels slow" is a full answer.

## 1. Start it safely

**Your "xiao feng" save is not touched.** The game reads and writes its save only in the folder named after `-account` (`SaveKeeper.cs`, `Open`). Only when no folder is named does it use its normal one. The commands below always name `unity\out\playtest`, which holds made-up people. I found no sign-in and nothing that goes online in its code. Do not start it by double-clicking: that opens the normal folder.

**Use only the made-up people below, never a copy of a website save.** Your copy uses save version 170, and the made-up people are made by that same copy, so they fit it.

Paste this once into a PowerShell window, and keep that window open. It starts nothing yet. If you pasted an earlier version of it, paste this one over it: the old one starts a different copy.

```powershell
function Play-Steam([ValidateSet('traveller','beginner','fighter')][string]$Who = 'traveller', [string[]]$More = @()) {
    $repo = "$env:USERPROFILE\Project\cultivation-idle"; $save = "$repo\unity\out\playtest\$Who"
    $game = "$repo\unity\Builds\World-owner-2026-12-22"; $tools = "$repo\unity\out\handover"
    if (-not (Test-Path "$game\AscendantDao.exe")) { Write-Warning "Your copy of the game is missing: $game. Not started. Tell the coordinator."; return }
    if (Get-Process AscendantDao -ErrorAction SilentlyContinue) { Write-Warning 'The game is already running. The automatic checks may be using it. Not started. Try again later, or ask the coordinator.'; return }
    if ($Who -ne 'traveller' -and -not (Test-Path "$save\acc\slot0.json")) {
        New-Item -ItemType Directory -Force "$save\acc" | Out-Null
        $engine = "$game\AscendantDao_Data\StreamingAssets\engine\engine.js"; $new = "$save\new.json"
        if ($Who -eq 'fighter') { node "$tools\extras\terror-save.cjs" $engine $new strong } else { node "$tools\hunts\newborn.cjs" $engine $new }
        if ($LASTEXITCODE -ne 0 -or -not (Test-Path $new)) { Write-Warning 'The made-up save could not be made. Not started.'; return }
        [IO.File]::WriteAllText("$save\acc\slot0.json", '{"stamp":"2026-12-04T09:00:00.000123+00:00","slot":0,"data":' + [IO.File]::ReadAllText($new) + '}')
    }
    New-Item -ItemType Directory -Force "$save\acc" | Out-Null
    $start = @('-account', "$save\acc", '-testcultivator', '-logFile', "$save\log.txt", '-screen-width', '1600', '-screen-height', '900', '-screen-fullscreen', '0') + $More
    Start-Process "$game\AscendantDao.exe" -ArgumentList $start
}
```

Then start one of three people. Each carries on where you left them.

| Command | Who | For |
| --- | --- | --- |
| `Play-Steam` | Lan Wuxie (test): strong, rich, every land open | the routes and the sounds |
| `Play-Steam beginner` | "Check", very young | a fair fight with a wolf |
| `Play-Steam fighter` | "Check", stronger | Greymane |

The top left should show that name. To stop: Esc, then quit. Volume, keys and other settings are shared with your normal game.

## 2. Controls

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

**Getting about.** Open the map (M), click a land or its town, press Enter: you are there at once. For a village or landmark, click it and press F to put it on the compass, close the map, then fly. Fast flight covers 1 km in about half a minute. Once found on foot, a place can be reached from the map. You cannot fly out of a fight, and nothing is found while you fly.

## 3. Eight routes, about 10 minutes each

Directions start where the map sets you down in the land's main town. The compass is top right. In lands 2 to 8 you are far stronger than what you fight, so stand still first and let it strike you.

**In every land, judge first:** do walking and running feel right, does the camera behave, do footsteps, water and towns sound right, do people move like people? **Always wrong:** getting stuck, falling through, floating things, people walking through walls, a hard line where two lands meet, a stutter you notice.

**Already known in lands 6 to 8:** some big rocks stand out over the land next door. The other known faults are listed under each land. "Next pack" means the mend is made and comes with it.

**Land 1, Azure Foothills**
1. Walk Cloudrest City for two minutes: streets, a shop, an inn.
2. Go 250 m east-south-east to the landing by the east gate and walk down to the water, out onto the planks and back. This was blocked before; a check has since walked it both ways without getting stuck.
3. Put the sect on the compass, fly there, walk in through its gate and up.
4. Do the fights in section 5, with the other two people.

Already known here: one farmer in the west of Cloudrest walks into the foot of a house.

☐ good ☐ something wrong: ______________________________

**Land 2, Willowmere**
1. Walk the canal streets. Do the houses differ enough? Do the fenced yards look used, not like lawn?
2. Go 240 m south to the landing by the south bridge: stone steps, short planks, boats, a fisherman at the end of the planks.
3. Go 300 m north-east to the mill, for its sound and the wheel (question 1 in section 6).
4. Walk the road back towards Azure and watch the ground change.

Already known here: one person at Reed Landing walks into a house.

☐ good ☐ something wrong: ______________________________

**Land 3, Blackwind Marsh**
1. Walk Reedmoor Landing. It should feel like a marsh town: dark boards, mud, reeds, people about.
2. Fly to Rushlight or Cinnabar Ford. Look from the air, then walk. Wrong: green farm lawn.
3. Walk a boardwalk to its end. Wrong: a rail or plank that stops you.
4. Go 560 m east to the Toad Shallows and fight in shallow water.

☐ good ☐ something wrong: ______________________________

**Land 4, Red Dust Crossroads**
1. Walk Red Dust City's market. Watch the porters and stall people: do they brush their own goods?
2. Go 340 m west-south-west to the Debtors' Well, for its sound.
3. Fly to Mapleford and walk it. It should be a dry river village with red maples. Wrong: green lawn or pink blossom.
4. Go to the Toll Fort, 690 m east of the city start, and fight people instead of beasts.

☐ good ☐ something wrong: ______________________________

**Land 5, Ember Wastes**
1. Walk Cinderforge City. Then go 190 m south-east to the Ash Colossus: does it feel huge from its foot?
2. Fly 1.3 km east to the Glass Crater and walk its edge. Hold T until dark and look again.
3. Fly to Slagfoot or Emberhook. The houses should be ash-grey, with a keeper at Slagfoot's shop.
4. Fly 1.2 km south-south-west to the Salamander Vents and fight there.

Already known here: one person in Cinderforge walks into a house, a maple hides one leg of the arch on the rainy road, and one green pine stands in Emberhook.

☐ good ☐ something wrong: ______________________________

**Land 6, Frostpeak Range**
1. You arrive in Frostmarch Hold, beside its frozen lake. Walk its streets, then take the stone walk over the ice to the pavilion, 130 m south-south-east. Does it bend too much? Does anything stop you?
2. Go 220 m north-north-east to the Bell of Frostpeak. The path up is steep: does it feel right or tiring? Its sound, and the Bell Under the Ice, are in section 4.
3. Fly 930 m east to Warmwater, or 1.3 km west to Coldforge. Each should feel like its own cold village.
4. Fly 1.5 km west to the Wolf Pass and fight there. The Frozen Sage is 120 m further, west-north-west: does it look good close to?

Already known here: the reed roofs have no snow (next pack). A pine stands before the gate to Cloudpiercer (next pack). The Blank Stele cannot be seen from its path (next pack).

☐ good ☐ something wrong: ______________________________

**Land 7, Kunlun Highlands**
1. Walk Ramstone Camp. Do the houses look too much alike? Then go 320 m east-south-east to the quarry and its crane.
2. Fly 560 m east-north-east to the Sword-Planted Cliff and look at it from its foot.
3. Fly 890 m east to the Gate of the Fallen Sect. Go up its great stair and walk the ruins. The Westwind Bell is 150 m north-west of the gate. You can fight here too, in the Broken Halls just behind the gate.
4. Fly 1.2 km west to Hornfold, a farm village, and walk it.

Already known here: a pine stands before a gate on the road under the south cliffs, on the Ember side (next pack). The border road out of Seafoot runs in an earth trench.

☐ good ☐ something wrong: ______________________________

**Land 8, Mirage Sands**
1. Walk Ninewells Oasis, by day and after dark (hold T). Then take the stone walk over the lake to the Sun Pagoda, 180 m north. A walker used to get stuck on it.
2. Go 300 m north-west to Palm Gate and walk its market.
3. Fly 920 m north-north-west to the Buried Court. Is the front as grand as it should be? Fight there.
4. Fly 1.3 km north-north-east to the Dead King's Sundial, or 1.2 km north-east to the Queen's Watcher, a giant statue lying in the sand.
5. On the way, look at the open sand from the air. Does it feel like a desert, or are there too many trees?

Already known here: a palm stands before the Buried Court's door (next pack). The rice terraces have jagged water edges from the air (next pack). A string of lanterns in Ninewells hangs at camera height. The sand mounds at the buried caravan are hard and angular.

☐ good ☐ something wrong: ______________________________

## 4. The new sounds

The record says eight but names only seven. The eighth here is the growl before a blow, which is also new and unheard. Turn effects up in settings (F10). Hidden places may give no "found" message to this test person: that is not a fault.

**Both bells: start in snow, just before noon.** The clock then stands still until you hold T.

```powershell
Play-Steam traveller -More '-hour','11.5','-weather','violent:snow'
```

**The night sounds: start at nine in the evening.**

```powershell
Play-Steam traveller -More '-hour','21'
```

| Sound | Where, and when | Keep | Change | Drop | Remark |
| --- | --- | --- | --- | --- | --- |
| 1. Bell under the ice | Frostpeak, 200 m south-east. Needs wind, which the snow start gives. First ring about a minute after you arrive, then every 4 to 7 minutes. The snow should stop while it rings | ☐ | ☐ | ☐ | |
| 2. Monastery bell | Frostpeak, 220 m north-north-east. At 6, 12 and 18 o'clock, three slow strokes. With the snow start, hold T for one second | ☐ | ☐ | ☐ | |
| 3. Mill grinding | Willowmere, 300 m north-east. Any hour, within 70 m | ☐ | ☐ | ☐ | |
| 4. Falling coin | Red Dust, the Debtors' Well, 340 m west-south-west. Any hour. Stand at the well for half a minute | ☐ | ☐ | ☐ | |
| 5. The island's breath | Thousand Isles, 1.3 km south-south-east, a small round island. Any hour. Hover or stand within 100 m; one breath takes 14 seconds | ☐ | ☐ | ☐ | |
| 6. The well's draught | Cloudpiercer, 530 m east-north-east, a white stone ring. Any hour, within 30 m; best at night, when it glows | ☐ | ☐ | ☐ | |
| 7. The fen chime | Ghostlight Fens, 1.5 km west, the bridge that ends in the water. After dark only. Stand at its end for up to 40 seconds | ☐ | ☐ | ☐ | |
| 8. The growl before a blow | Any beast that attacks you (section 5) | ☐ | ☐ | ☐ | |

Sounds 5, 6 and 7 are in lands not yet reworked. Judge only the sound there.

## 5. The new fight behaviour, in Azure

**The ring and the growl** (`Play-Steam beginner`). Go 870 m south-south-west to the Lower Terraces, land, and let a grey wolf come. As it draws back, a faint ring should show how far the blow reaches, with a growl. Outside the ring it should miss. Try it by day and by night. The rabbits there run away and show nothing.
☐ ring clear enough ☐ too faint ☐ too strong ☐ time enough to step aside. Remark: ____________________

**A beast that cannot reach you** (same person and place). Before a fight starts, fly onto a big rock or roof beside the wolves. When one comes for you, stay up there. After about 3 seconds it should give up and go home healed, and the screen says so. Climb down and it should hunt you again. A check of this passed for a serpent and for Greymane. Wrong: it gives up while you stand on open ground.
☐ feels fair ☐ gives up too soon ☐ too late. Remark: ____________________

**Greymane's walk home** (`Play-Steam fighter`). Fly 1 km north-east; his den is just east of the sect's gate. Land about 40 m from it. Let him chase you, then run away until he turns back, and follow at a distance. He should walk all the way to his den. He used to get stuck. That is mended: he got home in 8 checks out of 8, the last one on this pack, in 9 to 16 seconds. If he still stops short, note where. Then fight him: is it hard but fair?
☐ got home ☐ got stuck at: ____________________ Fight: ____________________

**Please try this: a heavy blow with no qi** (`Play-Steam fighter`, while you fight Greymane). No check has proven this one in the game yet: the last one tried nothing, because its made-up person still had enough qi. Land a heavy blow (right mouse) each time it is ready, and use your arts too, until the Qi bar is nearly empty. A heavy blow costs qi only if it hits, and it comes back quickly, so this can take a minute or two. Then press right mouse again once its wait is over. You should not swing at all, and "Not enough qi for a burst" should show at once. Wrong: a full heavy swing that does nothing.
☐ refused at once ☐ swung anyway ☐ could not run out of qi. Remark: ____________________

## 6. Questions still open for you

1. **The mill's wheel** is on the side you come from, away from the lane. Leave it? Recommended: yes. ☐ yes ☐ no
2. **Willowmere moved a little** when it was rebuilt: 2 seats, a hunting ground by 40 m, about 8 gathering spots, 1 meeting. Fine? Recommended: yes. ☐ yes ☐ no
3. **More house styles for Willowmere's town?** Nine were added after this was asked. Suggested: only if the streets still look alike to you. ☐ enough ☐ more
4. **Should the player be able to strike the Bell of Frostpeak?** It would pay nothing. The record gives no recommendation. Suggested: no, it already rings by itself. ☐ yes ☐ no
5. **New people, creatures and animations:** will you make them, or should Meshy, and for how many credits? Recommended: later; no story approved for building first needs them. ☐ later ☐ now: ____________________

**The one thing I most want changed:** ________________________________________
