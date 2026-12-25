# The sounds of the Steam game: what plays, where, and what is left to hear

Section 10 of `ASKED.md` and its eight landmark sounds. **Nothing here has been heard, and nothing has run in Unity.** The code compiles outside Unity, the rules in it pass their check, and the recordings were measured from their files. Whether a sound is good is for the owner to say: the list is at the end.

## The checks

```bash
node scripts/check-sounds.mjs           # what is broken, and what is odd enough to listen to (about 3 seconds)
node scripts/check-sounds.mjs --all     # every line: its recordings, who plays it, how loud, how far, when
node scripts/check-sounds.mjs --loops   # how each loop meets itself
node scripts/check-sounds.mjs --prove   # first show that the measures find known faults
node scripts/check-sounds.mjs --rules   # try the rules of Core/SoundRules.cs with Unity's compiler, Unity shut
```

Twenty-five recordings of the Park Service are kept out of git. On a checkout without them add `--with <the main checkout>/unity/AscendantDaoSteam/Assets/Sounds/Resources/Sounds`. Where they are missing, their lines are silent.

## The count

The list (`Assets/Sounds/Resources/Sounds/book.txt`) had **686 lines, not 266**; nothing in the repo explains the 266. It now has 713: 27 new ones, and `land.hammer` became `work.forge`. All of them use recordings that were already there. 736 recordings, each used by a line. Every line is played by some code; before, four were not: the techniques of lightning, wind, darkness and light.

| Lines | What | Who plays them | From where, how often |
| --- | --- | --- | --- |
| `hand` 30 | Every craft and gathering | `HandSound`, `SoundBook.Hand` | One's own; each stroke. A craft's own line first, else the common one |
| `act` 18, `qi` 1 | Sword, falls, eating, pages, doors of chests, breakthrough, gathering qi | `SoundActs`, `Soundscape`, `Cultivation`, `QiSigns` | One's own. Gathering qi: each 4 to 13 s, softly |
| `art` 26 | Techniques by element or path | `SoundActs`, by `arts.txt` | As it leaves the hand |
| `door` 2 | Doors | `SoundActs` | From the door, 24 to 26 m, never two within 1.5 s |
| `monster` 465 | 93 kinds: at ease, warning, attack, hurt, death | `SoundBeasts` | From the beast, 37 to 67 m; at ease each 9 to 28 s |
| `folk` 17, `cast` 80 | Townsfolk, and 40 people with names | `SoundFolk` | From the person, 24 to 27 m; one voice each 5 to 13 s, the same person not within 40 s |
| `place` 37, `town` 1, `cave` 2 | What was recorded of each land; the market; caves | `SoundPlaces` | Loops lie all round; calls 24 to 46 m off, each 25 to 400 s |
| `land` 8 | Frogs, drips, creaks, chains, the surf | `LandSound` | Calls 22 to 65 m off, each 4 to 200 s |
| `room` 23 | Insides of houses, by what they are for (new) | `SoundRooms` | From the stove, counter or seats, 12 to 26 m |
| `work` 1 | The smith's hammer (new) | `SoundWorks` | From the anvil, 55 m, each 5 to 16 s |
| `birds` 1, `wings` 1 | A flock that goes up; great wings | `Birds`, `SoundBeasts` | From them |

Beside the list there are the website's 49 (feet, wind, rain, birds, rivers, streets: `Soundscape`).

## What was built

- **Loops** (`SoundLoop.cs`). No recording is looped end to end any more. Two sources take turns, each playing a part that begins and ends somewhere else every time, and pass into each other over up to 4 seconds. This covers rain, wind, birds, rivers, insects, surf, murmur, jungle, forest, caves and fires.
- **No repeats** (`SoundRules.Choose`). A take is rested for everybody once it is heard: 40 s for people, 25 s for places, 3 to 4 s for the rest. Never the same twice running while there is another. A stranger who would only say what was just said says nothing; whoever you speak to always answers.
- **How many at once** (`SoundRules.Give`). Twelve out in the world: at most 2 people, 5 of places, 5 beasts at ease, 8 of a fight. The softest of the least important gives way. Nobody is cut off by another person.
- **Land, hour and weather.** Over a land's border the air changes in about 10 seconds; through a door or a cave's mouth in one; hour and weather in a few. Hours over midnight go by one rule.
- **Right places** (`SoundWorks.Place`). Frogs, ponds and the creak of boats come from water, gulls and whales from the sea, hens, carts, horses and camels from where people are. With no such place near by they are silent. A call now stands on the ground or the water where it is.
- **The hammer.** Until now it came from anywhere in an Ember Wastes town, forge or no forge. Now it rings from a forge (`artifactForge`, `smelter`) or a craftsman's house, in any land, and only while somebody stands at work there.
- **Insides.** Homes, inns, teahouses, workshops, shops, auctions, herb rooms, libraries, offices, shrines, barns, bathhouses. A pot, counter or anvil only with somebody before it. The stove burns when a home cooks and while an inn is open. Four or more people make a murmur.
- **Crafts.** The kitchen has its own sounds (`hand.Cook`): alchemy had been given its dishes and forks.
- **Doors** of great buildings are heard; they had been silent.
- **People** of the schools and the new places answer with a voice when spoken to; they had been silent.
- **Open fires** crackle within 13 m.
- **`land` lines obey the list.** How loud and how high a `land` line said was not read. It is now, so the surf and the calls are 2 to 4 dB softer than before.

## The eight landmark sounds

The code that makes them (`Wonders.cs`, `BlowRings.cs`) is unchanged. `SoundLandmarks.cs` has their table, and the check fails when table and code differ. New: a roof or the ground now dulls them; a bell used to come into a mine as clear as outside.

| Sound | Where | Heard | When |
| --- | --- | --- | --- |
| Bell under the ice | Frostpeak, the Frozen Bell | whole to 30 m, gone at 900 | 35 to 70 s after one comes near, then each 4 to 7 min, only with some wind; the snow stops for it |
| Monastery bell | Frostpeak, the bell temple | 60 to 1500 m | 6, 12 and 18 o'clock, three strokes 6.5 s apart; and by hand within 8 m |
| Mill grinding | Willowmere, the Silent Mill | 4 to 70 m | Always |
| Falling coin | Red Dust, the Debtors' Well | 1.5 to 28 m | Within 14 m, each 14 to 30 s |
| Island breathing | Thousand Isles | 12 to 120 m | Always, one breath in 14 s, as the island rises |
| Fen chime | Ghostlight Fens, the lantern bridge | 6 to 90 m | In the dark, nearer than 80 m, each 18 to 40 s, from the nearest lantern |
| Well draught | Cloudpiercer, the Sky Well | 2 to 34 m | Always |
| Wolf attack warning | The beast itself | 4 to 45 m | As it draws back; lower and louder the heavier it is |

## What was asked about

| Asked | Found | Done |
| --- | --- | --- |
| Jungle night, forest, river by night, market murmur | All four join cleanly by the numbers (0.3 to 1.1 dB). The weakness is that each came round every 18 s | `SoundLoop`. River by night is also fullest beside a river |
| Rain and birds (the website's) | Rain begins and ends in silence, a hole each minute; the birds are 7 dB softer at the end than at the start | `SoundLoop` never plays either end |
| Shared voices | 18 women with names share 3 sets of recordings and 22 men share 4, each at a height of their own; the town uses the same ones | Resting of takes, more takes for the town. **More voices can only come from new recordings** |
| Missing sounds of professions | The kitchen; every house of a trade | See above. A loom, a saw, a potter's wheel and a brush have no recording |
| Sounds in the wrong place | Hammer, frogs, gulls, cattle | See above |

### Added later on 24 December: compiled, its sums tested, nothing of it heard

- **The Music slider is gone**, for there is no music. In its place "Wind, water and birds" (`Settings.Around`): everything that goes on by itself, rain, rivers, insects, a street's murmur, a stove. "Effects volume" is called "Volume of everything", which is what it always was.
- **A beast growls first.** Its cry comes about half the wind-up later (0.3 to 0.7 s, always before the blow), and not at all if it is stopped (`SoundRules.Breath`, `SoundBeasts`). For every beast, not only wolves.
- **The 40 people with names** (`Core/VoicePace.cs`): their heights in `book.txt` went from 0.5 to 1.24, which at the lower end is a giant's voice. They are brought within 0.62 and 1.18, in the same order, and each has a pace of
  their own from 0.88 to 1.14, neighbours on one recording far apart. The recording is made shorter or longer at its own height, once, as one comes near. Measured: the three women's sets lie at about 290 to 500 Hz as recorded, high for a grown woman,
  the men's at 170 to 330 Hz. No figure can make seven recordings into forty people: new ones would.
- **There already**, and looked at again: the hammer only at a forge with somebody at work, no take twice running, 12 voices at most, walls and doors, insects and birds by the hour, loops without a gap.

## Recordings with something odd in them (not replaced)

- `nps-mud` has one plop 17 dB over the rest, `nps-dawn` one bird 12 dB over.
- `nps-clash` has 0.2 s of silence before and 1.6 s after.
- `loop-dread` is 11 to 12 dB softer than the other loops, perhaps on purpose (Soul Valley, the Fens).
- `sl-4`, the hurt venom frog, was 15 dB softer than the other beasts; its line is louder now.
- Many of the website's hits and steps go over full scale and may crackle when they are played loud.
- `forger` is 2.2 s long, perhaps several strokes; `smith` is one.

## Not done, and why

- **Unlike paces need one line in the editor.** Unity gives out the samples of a recording only when it lies unpacked in memory. In `Editor/SoundImport.cs`, instead of `s.loadType = AudioClipLoadType.CompressedInMemory`:
  `s.loadType = System.Text.RegularExpressions.Regex.IsMatch(System.IO.Path.GetFileName(assetPath), "^(fv-|lau-|c1-(ooh|misc_09|weird_01|troll_01|grunt_02)|c2-misc_15)") ? AudioClipLoadType.DecompressOnLoad : AudioClipLoadType.CompressedInMemory`,
  and those files imported again. Until then only the heights are mended.
- Eight sounds in `Wonders.cs` and the shrine bells in `Stories.cs` beyond the landmarks are not dulled by walls.
- New files have no `.meta` yet: Unity makes them when it is next opened.

## For the owner to listen to, in this order

1. **Rain for two minutes**, outside, then through a door and out again. Is there a gap, a swell or a doubled sound?
2. **Venom Jungle at night**, three minutes standing still. Does it ever sound like two jungles at once?
3. **A market at noon**, then **an inn with guests** in it. Is the murmur right, too loud, or are words to be made out?
4. **The forge on the artifact peak**, 7 to 16 o'clock: hammer with the smith there, silence without. Then a craftsman's house in Cinderforge.
5. **A home at noon**: stove, pots, creaking floor. Too much for so small a room?
6. **The eight landmarks**: section 6 of `docs/STEAM-PLAY-GUIDE-1-5.md`. For the two bells also from inside a house.
7. **A wolf that strikes**: growl, a breath, the cry, the bite. Is the breath long enough to tell them apart, and does the cry not come too late to be of use?
8. **A busy street for five minutes.** Do people still repeat each other? Do the new laughs and greetings fit them?
9. **Cook one dish, then make one pill.** Do they differ, and is each right?
10. **Cultivate for two minutes.** Is the soft sound each ten seconds welcome, or tiresome?
11. **Walk over a land's border** by day and by night. Do ten seconds feel right?
12. **Greet Luo Qingtian, Tuoba Ye, Kong Jue and Gao Bai** one after another (one recording). Four men, or one? Then the same after the line in `SoundImport.cs`.
13. **"Wind, water and birds" to nothing**: silence in a wood, and footsteps and voices as before?
12. **Water:** frogs in Willowmere, gulls and creaking boats on the Leviathan Coast. Do they come from the water?
13. **A technique of lightning, wind, darkness and light** each (Rolling Thunder Carve, Nine Winds Fan, Abyssal Shadow Fan, First Light Pierces Chaos).
14. **The surf, chains and creaks**, now a little softer than before.

To change one: its line in `book.txt`. To silence it: a `#` before the line. Nothing has to be built again.
