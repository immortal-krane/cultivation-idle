# The player's home, and a sound for each land

By lands-9-12, 2026-12-22. **On paper only: nothing here is in the game, compiled, tried in Unity, seen or heard.** Three patches wait in `home-and-sound/`. Read against today's code, not the 18 December audits.

## In short

- **Home.** "Go home" on the cultivation card takes them to their hall from wherever they stand, and brings them back to the same spot. There they move, turn, set down and put away furniture. No land is rebuilt.
- **Sound.** Each of the 16 lands gets its own mix of birds, fields, insects and wind, and one or two calls of its own now and then. The sea is heard at last.
- **No change to the save's shape is needed.**

## Part 1. Home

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

1. Gulls, ducks, jungle birds, one or two large beasts.
2. A wagon passing, sword practice shouts, wailing for Soul Valley.
3. Music, or a yes to hiding the Music slider until there is some.

Each needs a licence that allows a paid game. 10 to 60 seconds each is plenty.

## What was checked, and what was not

| Check | Result |
| --- | --- |
| `vitest run src/steam/abode.test.ts`, in a private copy | 6 of 6 pass. An early draft put a piece in the middle of the room when its place was left out; the test caught it |
| Types of the new website files, private copy | no fault in `src/steam` |
| `node check-voices.mjs`: reads the C# itself, runs its sums, measures them | all 14 voices and all 16 lands good. It caught blunted strikes in the first draft, now mended |
| `git apply --check`, each patch by itself on today's files | all three apply |
| Unity compile, the prefab, any picture, frame time, a controller | **not done** |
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
