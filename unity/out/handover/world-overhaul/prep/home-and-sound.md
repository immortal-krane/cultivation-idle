# The player's home, and a sound for each land

By lands-9-12, 2026-12-22. **On paper only: nothing here is in the game, compiled, tried in Unity, seen or heard.** Three patches wait in `home-and-sound/`. Read against today's code, not the 18 December audits.

## In short

- **Home.** "Go home" on the cultivation card takes them to their hall from wherever they stand, and brings them back to the same spot. There they move, turn, set down and put away furniture. No land is rebuilt.
- **Sound.** Each of the 16 lands gets its own mix of birds, fields, insects and wind, and one or two calls of its own now and then. The sea is heard at last.
- **No change to the save's shape is needed.**

## Part 1. Home

**Newer, 24 December: `home-and-sound/hall/PLAN.md`.** It has the hall itself, the patches cut again, where "Go home" sits now, the furniture, the pack's size and the checks. Where this part says otherwise, that one counts.

### What today's code says

| Fact | Where |
| --- | --- |
| The Steam game runs the website's own engine, and every save written is the engine's whole copy | `EngineHost.Row`, `Account.ByEngine` |
| So `AbodeEdit.Move`, which writes into a save beside the engine, **would be overwritten by the next save**. It was right when it was written, before the engine was inside | `steam/abode/AbodeEdit.cs` |
| `AbodeEdit` can only move and turn. The engine can also set down from the Storage Ring, put away and clear the way | `systems/furniture.ts` |
| The hall stands only in the old town scene, not in the streamed world | `SceneBuilder.AbodeRoom` |
| The website opens the home from its page, wherever the player is | `AbodePage.tsx`, `RoomMode.tsx` |

### How `AbodeEdit.cs` goes in: it does not

The plan of 10 December said to bring it in. I advise against it: the engine already holds the same rules, and a second copy could disagree. Instead the engine gets two small doors, `home` and `arrange` (`src/steam/abode.ts`), and Unity asks "may it stand here?" each time the piece moves a grid step. `AbodeEdit.cs` and its tests stay where they are, as a check on the rules.

### How it plays

| Doing | Keyboard and mouse | Controller |
| --- | --- | --- |
| Go home | card, "Go home to your cave abode" | same |
| Arrange | walk up to a piece, use key, choose from the menu | same (A) |
| Aim | walk and look: the piece stands in front of you on the quarter-metre grid | same |
| Turn a quarter | R (can be changed) | X |
| Set down | use key | A |
| Leave it as it was | Esc | B |
| Go out | walk out of the door, or the menu | same |

A piece stands on the floor where it may, and hangs a hand's width above it where it may not, with the website's own reason in words. So it does not depend on seeing red or green. The website's checks all count: other pieces, the walls, the door, the stations, and the player not being shut in.

Refused in the air, on a mount, on a boat, in a fight, in a cave, and before the website's own unlock.

### How the website reads it

The engine writes `abode.placed.hall` exactly as the website's own button does, then signs the save as always. My test sends a save through and opens it with the website's own loader.

### Furniture models

There are 41 kinds. Unity has 7: cushion, lantern, low table, plant, screen, shelf, stove. The other **34 are not missing**: 33 have the website's model in `art/models/furniture/`, and the cauldron is `art/models/buildings/cauldron.glb`. They only need copying in, which the patch adds to `sync-models.mjs`. **No model has to be made.**

Watch the size: that folder is 71 MB of masters, about 69 MB of it new or newly used. Look at the package before and after. If it grows too much, the website's shipped copies are 7 MB in all.

### First release: the hall

| File | What |
| --- | --- |
| `home-1-engine.patch` | `src/steam/abode.ts`, two doors in `engine.ts`, six tests |
| `home-2-unity.patch` | `AbodeHome.cs` (going home, arranging), `Editor/AbodeHall.cs` (makes the hall's prefab), small edits to `Abode`, `Controls`, `Cultivation`, `EngineHost`, `Rig`, `SaveKeeper`, `Underground` and `sync-models.mjs` |

It borrows the caves' way in and out (`Underground.cs`), so the fade, the light, the shelter from rain and "a save made down there is made where you left" are the ones already there.

**To put it in** (whoever holds Unity): apply 1, then 2; `node unity/tools/sync-models.mjs`; `node unity/tools/sync-shared.mjs --fresh`; let Unity compile; menu *Ascendant Dao / World / Make the cave abode*; read `unity/out/abode-hall.txt` (it should name no kind without a model).

**To check it in the game**, on a test account, never the owner's:
1. Go home from a town, a slope and a pier. Come out by the door and by the menu. Stand where you left each time.
2. Move a lantern, turn it, set it down. Quit, open the save with `npm run crossplay`: it stands there.
3. Set a piece down from the ring, put it away: the ring's count is right.
4. Try to wall in the door: refused, with the reason.
5. Quit while at home, and while a piece is in hand: nothing is lost, and the game opens where they left from.
6. All of it again with a controller only.
7. Look at every kind once: right way round, not sunk, not floating. Each model is now turned half round, as the website turns it.
8. Press "Go home", then mount, fly or start a fight at once: they stay where they are and are told why.
9. Pick up the bed, walk into its old place, press Esc: they can walk out of it.
10. Measure the longest frame as the hall comes in (all 41 kinds, before the fade).

**Weak spots I know of:** the hall's shell is plain boxes, good enough to prove it works and **not good enough to show the owner**. Boxes for the footprint stop the player, so a thin piece may feel wider than it looks. The hall lies at 400 m below the sea, which no cave has tried.

### After that

| Release | What | Needs |
| --- | --- | --- |
| 2 | A proper hall in Blender, in the kit's cave style, with a window or a garden court | Blender |
| 3 | The other 12 rooms, one door from the hall each; kept layouts | nothing new: the website has both |
| 4 | Trophies of slain bosses, treasures on their stands, beasts and puppets at home | the website shows all of these already |
| 5 | Working at the home's own stove, cauldron and anvil | the hand work that towns already have |
| Later | Visitors, furnishings of each land, a door of one's own in the world | new content on the website first, or the owner's word |

## Part 2. Sound

### What today's code says

- Eight recordings, one mix for the whole world. Only Frostpeak and Soul Valley differ: fewer birds and fields, more wind.
- **The sea is silent.** Water is heard only where it flows (`HearWater`), and the sea lies level. So Leviathan Coast and the Thousand Isles have no surf, except at the Drowned Gate.
- A cave has faint wind and nothing else.
- `amb-fire` is in the project and never played.
- **There is no music at all**, though Settings has a Music slider that does nothing.
- 16 hidden places and landmarks have sounds made by code (`Wonders.cs`, `Stories.cs`). They stay as they are.

### Land by land

"Made by code" means **not heard by anyone yet**. "Yours" is what a recording would do much better. Every land also keeps the common wind, rain, rivers, crickets and town voices, in its own amount.

| Land | The brief asks for | Today | This release adds, made by code | Still missing: yours |
| --- | --- | --- | --- | --- |
| Azure Foothills | market, bells, rivers, bamboo, morning birds | market, rivers, birds | bamboo knocking, a far bell in town | bamboo leaves |
| Willowmere | waterwheels, ducks, insects, farming | fields, rivers, the secret mill | frogs at dusk, more insects | **ducks**, waterwheel, oxen |
| Blackwind Marsh | frogs, wet timber, reeds, disturbance | the common mix | frogs, creaking timber | reeds, wading birds |
| Red Dust | wagons, bargaining, coins, caravan bells | market voices | caravan bells | **wagon wheels**, bargaining |
| Ember Wastes | furnaces, hammers, vents, eruptions | the common mix | hammers in town, steam in the wild | furnace roar, far eruption |
| Frostpeak | snow, thin wind, ice, monastery bells | wind, snow underfoot, the monastery bell at its hours | cracking ice, sharper wind | none needed first |
| Kunlun | strong wind, ringing stone, sword practice | wind only in bad weather | steady wind, ringing stone | **sword practice shouts** |
| Mirage Sands | moving sand, caravan bells, silence | the common mix | near silence, a bell far off | hissing sand |
| Leviathan Coast | surf, gulls, ropes, boats, the deep | **no sea** | surf by the shore, ropes and timber | **gulls**, whale song |
| Soul Valley | echoes, whispers, spectral tones | fewer birds, wind | a breath with nearly a voice in it, at night | wailing |
| Venom Jungle | layered insects, birds, dripping, beasts | the common mix | insects by day, dripping, night frogs | **jungle birds** |
| Thousand Isles | surf, sails, harbour bells, diving | **no sea** | surf, harbour bells, ropes | gulls, sailcloth |
| Ghostlight Fens | water, fabric, lanterns, ceremony | the fen chime, the shrine bell | slow drips, a low bell at night | cloth, chanting |
| Fallen Battlefield | wind through metal, banners, echoes | the Banner's creak | dull metal, old poles creaking | far battle, crows |
| Cloudpiercer | high wind, birds, temple resonance | wind only in bad weather | steady high wind, a low bell | eagles |
| Southern Wilds | deep forest, branches, beast calls | the common mix | breaking branches, a far call at night | **real beast calls** |
| Caves | echoes | faint wind | dripping, with its own echo; none in the mines of Mirage, Ember, Red Dust and the Battlefield | none needed first |

### First release: `sound-1-lands.patch`

- `LandSound.cs`: the table above in one place, one line a land. Easy to tune after listening.
- `LandVoice.cs`: 14 voices made by code, made off the main thread so entering a land does not hitch.
- `Soundscape.cs`: uses the table, adds insects, surf and the calls.

A call comes from a random side, 22 to 65 m off, with rests of seconds to minutes. Never two at once, never under a roof, in a fight or high in flight. Hammers, harbour bells and ropes are heard only among people. **They belong to no object**: a hammer may sound where no forge stands. Tying them to real forges and boats is the next release.

**A recording replaces a made sound with no code:** put it in `src/assets/sfx/` as `land-frog-0.ogg` (or `-bell-`, `-creak-`, `-surf-loop-`…) and run `sync-models.mjs`.

**To check it in the game:** walk each land for three minutes by day and by night; stand on the beach at Leviathan Coast and walk 100 m inland; go in and out of a house and a cave; watch the frame time while crossing a border. Then **the owner listens**. If a made sound is poor, take its call out of the table: a quiet land is better than a cheap noise. I expect the frog, the beast call and the breath to be the weakest.

### After that

| Release | What |
| --- | --- |
| 2 | Sounds that belong to things: `amb-fire` at hearths, braziers and camp fires, hammers at forges, ropes at boats, mills |
| 3 | Rooms and caves that ring as they should; a hush when a fight begins and ends |
| 4 | Music. **Only with the owner's own or a licensed set**: one calm piece a land, one for fights, long silences between |

### What I would ask the owner for, most useful first

**Changed on 23 December: see Part 3 for what has since been found.**

1. Gulls, ducks, jungle birds, one or two large beasts.
2. A wagon passing, sword practice shouts, wailing for Soul Valley.
3. Music, or a yes to hiding the Music slider until there is some.

Each needs a licence that allows a paid game. 10 to 60 seconds each is plenty.

## Part 3. Real recordings for the lands (2026-12-23)

The owner allowed a download of 149 nature recordings from the US National Park Service: `unity/out/sounds/nps/`, not in git. **I cannot hear. I chose by measuring, by looking at pictures of the sound, and by reading each recording's own page. Nobody has listened yet, and none are in the game.**

**For the owner to do:** open `unity/out/sounds/listen.html` with a double click. It plays 25 cuts, works offline, and gives "keep" and "drop" answers to copy back.

### The 25 choices

"Seconds" are where to cut in the original file. If the game's words ever name one of these, they must name what it really is, or nothing.

| | Land | Call | What it really is | File | Seconds | Doubts |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Azure Foothills | Morning birds, dawn to mid morning | many small birds at sunrise | `yell-YELLDawnChorus.mp3` | 8 to 28.2 (loop) | soft hiss under it |
| 2 | Azure Foothills | A lone songbird in the bamboo, day | a thrush, two phrases | `nri-HermitThrushYOSE.mp3` | 1 to 6.7 | none found |
| 3 | Willowmere | Geese passing over, morning and dusk | a flock of geese | `yell-YELLCAGE20160914T04ms.mp3` | 4.6 to 18.2 | some wind on the microphone |
| 4 | Willowmere | Water birds on the lake, by a lake | the park says birds and ducks | `yell-YELLLakeSoundscape20160914T03ms.mp3` | 27 to 38.2 | made 28 dB louder: hiss |
| 5 | Willowmere | Birds landing on the water, by a lake | a small flock comes down on a lake | `yell-YELLLakeSoundscape20160914T06ms.mp3` | 59.2 to 66.5 | mostly rush and splash |
| 6 | Willowmere | Hens in a yard, in villages, day | chickens | `nri-ChickensMIMA.mp3` | 0.35 to 4.95 | 1 overloaded sample; steady whine near 5 kHz |
| 7 | Blackwind Marsh | A marsh full of frogs, at night | chorus frogs | `yell-ChorusFrogs.mp3` | 12.6 to 28 (loop) | none found |
| 8 | Blackwind Marsh | One big frog, close by | a pig frog | `nri-PigFrogEvergladesNP.mp3` | 0.58 to 1.5 | 3 overloaded samples |
| 9 | Red Dust | A wagon going by, on roads | a horse-drawn wagon: chains, hooves, wood | `yell-YELLhorsebackriders20150616T06.mp3` | 6 to 18 | people may be aboard: listen for talk |
| 10 | Ember Wastes | Steam from the ground, by a vent | a large steam vent | `yell-NorrisPorcelainBasinFumerole.mp3` | 5 to 33 (loop) | very even, may tire |
| 11 | Ember Wastes | Boiling mud, by a hot pool | a mud pot | `yell-FountainPaintPot.mp3` | 40 to 60 (loop) | small birds behind it |
| 12 | Ember Wastes | A far eruption | bubbles bursting deep in a hot pool | `yell-YELLBlackSandPool20150323T11ms01.mp3` | 10.2 to 17.9 | needs speakers with some bass |
| 13 | Frostpeak | The ice singing | a frozen lake as the cold moves in it | `yell-YellowstoneLakeSings.mp3` | 1.2 to 10.4 | none found |
| 14 | Frostpeak | Wolves far off, at night | a pack of wolves | `yell-YELLWolves20160111T20ms2.mp3` | 63.6 to 74.6 | none found |
| 15 | Kunlun | A crack that rings off the cliffs | two rams butting heads, with the echo | `nri-BighornSheepRammingHeadsZION.mp3` | 4.95 to 8.4 | low throb under the echo, perhaps an engine: filtered out |
| 16 | Kunlun | An eagle, day, high up | a bald eagle | `yell-YELLBAEA20160912T07ms.mp3` | 24.6 to 28 | rain drops |
| 17 | Leviathan Coast and the Thousand Isles | Gulls, shore, day | a western gull | `588a7add-3839-4eb9-86f1-66cfd867224a.mp3` | 0.15 to 4.45 | only 4 s, so it will repeat; 2 overloaded samples |
| 18 | Leviathan Coast | Something large under the sea, shore, rare | a humpback whale | `nri-HumpbackGLBA.mp3` | 2.6 to 7.2 | steady noise, only 13 dB below the call; 3 overloaded samples |
| 19 | Soul Valley | Wailing over the water, at night | loons | `yell-YELLCOLO20160913T18ms.mp3` | 41.5 to 46.8 | made 24 dB louder: hiss |
| 20 | Ghostlight Fens | A flutter in the mist, at night | a snipe: the wind in its wings and tail | `yell-Snipe.mp3` | 110.6 to 114.4 | none found |
| 21 | Fallen Battlefield | A raven | a raven | `yell-RavenBlackSandBasin.mp3` | 3.75 to 9.1 | none found |
| 22 | Cloudpiercer | Cranes calling from above, day, high up | cranes in flight | `yell-YELLFLBCSACR20075171.mp3` | 9 to 14.9 | none found |
| 23 | Cloudpiercer | Wind round the high halls, always | wind round a wooden cabin | `yell-YELLCabinSoundsWind20160912T032.mp3` | 1.4 to 24.6 (loop) | none found |
| 24 | Venom Jungle | A beast in hiding | an alligator | `nri-AlligatorEVER1.mp3` | 8.5 to 11.3 | nothing above 3 kHz, so dull |
| 25 | Southern Wilds | A great beast, far off, dusk to dawn | a bison bull | `yell-YELLMM8K2005918Bison.mp3` | 26.1 to 28.35 | none found |

Two serve more than one land: the frogs also suit Willowmere at dusk and Venom Jungle at night, and the gulls both sea lands. **Mirage Sands gets nothing on purpose:** the brief asks for eerie silence there.

### What these answer from the brief, and what is still missing

| Asked for | Now |
| --- | --- |
| Wagon wheels | **found**: the file called "horsebackriders" is really a horse-drawn wagon. Its page lists chains, hooves and creaking wood |
| Ducks | **half**: choice 4. Its page says "birds and ducks", so nothing proves which calls are ducks |
| Wing flaps | **half**: choice 5 is a flock landing on water. Nothing for one large bird or a flying mount |
| Gulls, large beasts, wailing, crows | found, to be judged by ear |
| Surf | **missing**: the one ocean recording is 6 s long with gulls in it, too short to repeat. The made surf stays |
| Jungle birds | **missing**. The anhinga is left out: its page likens it to a garden strimmer |
| Market talk without words | **missing** |
| Sword practice, sailcloth, chanting, music | **missing**: not nature sounds |
| Moving sand | the Park Service has a page on "singing sands", but only as a link to a video. Not downloaded |

**In reserve**, good but not among the 25: elk (`yell-ElkBugle2.mp3`, 12.8 to 16.3, very clean), an owl (`nri-SpottedOwlYOSE.mp3`), thunder (`nri-Thunder.mp3`, 2 to 40), an axe on wood (`yell-YELLSplitLogs20160913T002.mp3`, 18.3 to 20.8), a wood stove (hum at 86 Hz to filter out), strong wind in trees (`yell-040201LowerGeyserBasinWindInTreesBinaural01011.mp3`), a roaring steam vent (`yell-NorrisBlackGrowler.mp3`).

**Left out for cause:** the wolf with a car passing, the osprey and the short raven (heavy low noise), the crickets (more hiss than cricket), and the long geyser recordings (they may well have visitors talking).

### How they were measured

- All 149 were decoded and measured: loudness, quietest and loudest parts, overloaded samples, steady hums, and where the sound lies from low to high. 71 were then drawn as pictures.
- **Overload:** the 25 cuts have at most 3 overloaded samples each. The first stretch chosen from the mud pot had 19, so I moved it.
- **Engines:** looked for as steady low lines. Found one doubtful, the rams (15), now filtered.
- **Voices:** I saw no pattern like speech in the 25, and no page mentions any in them. That is weak proof. **Only listening settles it**, for the wagon above all.
- Each cut had low rumble filtered out, was levelled, and has soft ends or a joined loop. All 25 play in the page with the network off.

### Rights and credit

Both libraries say their files are in the public domain and may be downloaded, and Yellowstone's says "used without limitation". Both ask for credit. I read the page of each of the 25: all credit the Park Service, some with a named person or the MSU Acoustic Atlas, except the gull's page, which has no credit line. The files carry no notes of their own inside.

**Short line for the game's credits:**

> Nature recordings: U.S. National Park Service, and the Acoustic Atlas at Montana State University Library.

**Full line**, if there is room (cut the names whose sounds are dropped):

> Nature recordings courtesy of the U.S. National Park Service and the Acoustic Atlas at Montana State University Library. Recorded by Jennifer Jerrett, Shan Burson, Neal Herbert, David Restivo and National Park Service staff. The recordings have been edited. Their use does not mean that the National Park Service endorses this game.

Do not use the Park Service's arrowhead badge. The game has no credits page that I could find, so one is needed.

### After the owner has listened

1. Only kept sounds go on. Unity takes the finished cuts (`unity/out/sounds/cuts/*.wav`) as they are and packs them itself, so **nothing has to be installed**.
2. Frogs, ice and others that replace a made voice need only the right file name (`land-frog-0`). `sync-models.mjs` copies only `.ogg` today, so it needs one small change.
3. New voices (gulls, wolves, wagon, ravens…) need their own lines in `LandSound.cs`: a small second patch, `sound-2-recordings`. I will draft it from the owner's answers.
4. Whether to ship the originals or only the cuts: only the cuts, some 20 MB before Unity packs them.

## Part 4. Sounds for deeds, beasts, people and places (2026-12-23)

The owner approved more sounds. **Nobody has listened to any of this, and nothing was tried in Unity.** I cannot hear. I chose by file name, by measuring, and for some by pictures of the sound, so some will be wrong.

### The drafts

| Patch | What it is for |
| --- | --- |
| `sound-2-actions` | Work by hand by craft; sword, techniques, breakthrough, flying, landing, steps in water, doors, pages, map, spirit stones, eating, pills, hidden things opened |
| `sound-3-monsters` | The 77 kinds and 16 terrors of the hunting grounds: at ease, sees you, attacks, hurt, falls |
| `sound-4-folk` | Townsfolk by man, woman, old man, old woman, child; 40 named people |
| `sound-5-nature` | Market murmur, surf, sea caves, jungle nights, camels, a wagon and other calls, by land and hour |

In that order, after `sound-1-lands`; the last three need `sound-2`. The folder `sounds/Assets` is copied over `unity/AscendantDaoSteam/Assets` **after `sound-2` is on**: the rule that keeps the Park Service cuts out of git is in that patch.

`sound-6-fright` goes on **after `living-world/1-people-mind`**, whose `Crowd.Frightened` it reads: when a street takes fright, two people at most cry out, then nobody for 8 seconds.

### One place for every sound

`Assets/Sounds/Resources/Sounds/book.txt`: one line a sound, with its recordings, loudness, pitch and distance. `#` before a line drops it; another file name changes it. Then run `node check-book.mjs`. `arts.txt` beside it says which technique sounds like what.

### How it is meant to behave

- The new scripts only look at what the game already shows. No blow, timing, reward or save hangs on a sound.
- At most 12 voices out in the world, of them 5 for beasts at ease or hurt and 2 for people. Attacks and falls come first, people last.
- When one of you is in a building and the other is not, the voice comes dull and quiet. Doors never do. The Effects slider covers all.
- A recording is fetched when first wanted and never waited for. Until then the old sound plays, or none.
- Townsfolk rest some seconds between any two voices, and 40 to 80 before the same person again. Named people greet you as you come up, not twice in two minutes.
- Most techniques have no element in the game's data. Those sound by their path: sword, fist, bow and so on.

### Size and rights

736 cuts, 38.8 MB as plain files. The size in the build is not measured. `sounds/SOURCES.csv` gives file, seconds, author, licence and page: 711 are marked CC0 on their pages, 25 are the Park Service's. **Those 25 are public domain, not CC0, and the go-ahead was for CC0, so they are not in git.** They lie in this folder on the main PC. Without them their lines are silent.

### Left out

- The Ghost and Lich voice pack: may be machine-made, and may hold words.
- The spoken spell names in the women's voice pack.
- Not drafted: a sound for reading apart from the page, paying on the map, a temple chant, plunging into deep water, oxen.
- `birds.up` is played by `living-world/3b-bird-wings`, not by mine. No chirps for birds pecking on the ground yet.

### Checked

- `check-book.mjs`: 686 lines, 0 wrong. Every line has its recordings and each recording a source. No two kinds share a recording for the same event within 10% in pitch. A terror's recordings are used by nothing else. No two named people share a recording within 3% in pitch. Whether 3% can be heard is for an ear to say.
- Every monster of `hunt.ts` and every person with a place in `Folk.cs` has lines.
- `listen.html`, in a browser without a net: all 736 cuts load, the first 25 play, no sideways scroll at 375 wide.
- The patches went on in order over `home-1`, `home-2` and `sound-1` on a throwaway index, and `living-world` 1 to 3 went on after them.
- They also go on together with `living-world/3b` and fights 1 to 4. My first word, that the fights drafts no longer fit, was **wrong**: only the line endings differed (take the CR off first).
- **Compiled once, in a private copy outside Unity**, with leave from lands-13-16: home, sound 1 to 6, living-world 1 to 3b and fights 1 to 4 together, 0 errors; after the mends below again, with `insides-great` too, 0 errors. Not with `caves-and-crafts` or `cheap-wins`. Still never run.

### Mended after the review by cleanup-1-4

Cleared by reading, 2026-12-23 (66b524c5). For later: a shop that is open has no wall in front, so its keeper need not sound muffled from the street.

- The roof rule asked the weather's map, which is wrong far off and counts eaves as a wall. It now asks the buildings.
- The map's own sounds could never play; a small `Up` on `MapScreen` puts that right.
- Being set down after a journey no longer counts as a fall.
- The traveller is heard when spoken to.
- A pill or meal is taken before its sound; the old hand sounds are made ready as before; a recording that cannot be read is given up; 1.5 seconds between two doors.
- `unity/.gitignore` keeps the Park Service cuts out of git once they are copied in.

### To try in the game

A market at noon and at night; a hunt with several beasts; a terror; each craft; a door from inside and outside; a technique of each element; the frame time as a town is entered and as a hunt starts.

## What was checked, and what was not

| Check | Result |
| --- | --- |
| `vitest run src/steam/abode.test.ts`, in a private copy | 6 of 6 pass. An early draft put a piece in the middle of the room when its place was left out; the test caught it |
| Types of the new website files, private copy | no fault in `src/steam` |
| `node check-voices.mjs`: reads the C# itself, runs its sums, measures them | all 14 voices and all 16 lands good. It caught blunted strikes in the first draft, now mended |
| `git apply --check`, each patch by itself on today's files | all three apply |
| Unity compile, the prefab, any picture, frame time, a controller | **not done** |
| `listen.html`, opened from disk with the network off | all 25 play, one at a time; answers are remembered; no error |
| Any sound heard by anyone | **no** |

`check-voices.mjs` proves a voice is clean, not that it is pleasant.

## After the review

`cleanup-1-4` read the first draft (`REVIEW-HOME-AND-SOUND.md`) and found five faults, all real and all mended in the patches, with its smaller points:

| Found | Now |
| --- | --- |
| Every piece of furniture faced backwards | turned half round before it is measured |
| "Go home" could take them much later, out of a ride or a fight | the hall comes in within ten seconds and they may still go, or it is called off |
| A missing hall shut the way home until a restart | they are told, and may try again |
| "Arrange your hall" stayed on the screen | wiped on the way out |
| Dry caves dripped | the land says; a spring always drips |
| Esc could put a piece back on the player | it stops nobody until they have stepped out |
| The menu could go by an old list; a lost answer held the piece | no menu until the new list is in; five seconds, then asked again |

**Order:** after `insides-great`, these three and the three caves-and-crafts patches that touch code go on in either order. Tried on a throwaway index, not compiled.

## Questions, none of them urgent

1. **Going home from anywhere, as on the website, or a door in the world?** I recommend anywhere now, and a door later as something to find or earn.
2. **Hide the Music slider until there is music?** I recommend yes.
