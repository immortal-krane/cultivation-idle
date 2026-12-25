# The home hall: it has its yes

By structures, 24 December, brought up to date on the 25th. **The owner's yes:** "for the questions you can just use your recommendation" (`ledger/QUESTIONS.md`, part 2: the hall first, and a picture of it before it goes into a pack). **The picture: `hall.jpg`.** Tried: the hall in Blender, in a copy; its check on paper; the patches on today's main; the engine's three test files in a copy, 37 of 37. **Not tried:** the game. The model is not in the kit yet: it goes in after the owner has seen the picture.

## For the owner

You would go home from anywhere: open the cultivation card, choose "What is yours", "Your home", then "Go home". The screen fades and you stand in your hall. When you leave by the door, you are back where you stood.

The hall is a room cut into the mountain: a wooden floor, red posts, pale walls, dark beams under bare rock, and three hanging lanterns. In the back wall is a round window. Behind it, at the bottom of a shaft of daylight, stand an old pine, a few stones and a stone lantern. You look at that garden but do not walk into it.

The room starts with the furniture you have on the website. Walk up to a piece to move it, turn it or put it away, or set down one from your Storage Ring. What you change shows on the website too, and the other way round. All 41 kinds of furniture already have a model, so nothing has to be made or bought.

First comes the hall alone. The other 12 rooms, your trophies and your beasts at home would come later. In a mask, the page says you cannot come home, and the button then says that you may only look in and arrange it.

`hall.jpg` shows it in Blender with the furniture every cultivator starts with. The picture's lamps throw no shadows, as Unity's underground lamps do not. The light in the game will still differ. The walls, boards and ceiling are the hall's own colours, clean; no other piece uses them. The boards have no shine of their own: everything on one colour sheet shines alike, so that would need a material of its own in Unity. It makes the game about 60 MB bigger, on 4.4 GB.

## The hall

| | |
| --- | --- |
| Script | `abode.py`, a set of its own (`--set abode`), model `cavernAbode`. `build-set.patch` is the one line for `build.py` |
| Room | the website's: 14 by 10 m. The posts and walls stand just outside it, so furniture may stand anywhere the website allows |
| Height | clear to 2.5 m under the lanterns (the tallest piece is 2.4); beams at 3.1; rock at 3.5, and 4.7 over the middle |
| Way in | a doorway 2 m wide, then a porch 3.4 m wide that ends in daylight. One arrives inside the door, where the website has it, and leaves at the porch's end |
| Later rooms | their doors can go in the porch. None is drawn |
| Window | round, 2.3 m across, in the middle of the back wall. The default layout leaves that place free; a tall shelf put there would cover it |
| Light | three lanterns in the hall, one lamp at the way out, daylight in the garden and at the porch's end |
| Weight | 16,268 triangles, 7 solid boxes; about 9,000 of them are the garden |

**From the kit:** the rock and its cutting (`cave_parts.hew`), the way out with its red lanterns, posts, beams, plaster, boards, hanging lanterns, loose stones. **Not in the kit, so drawn in the script:** the round window, the small pine, the garden's stone lantern. No new Unity material that I know of.

**Try it again without Blender:** `sh prep/home-and-sound/hall/try.sh <an empty folder> look`

## The furniture

All 41 kinds have a model; **none is missing**. 7 are in the Unity project, 34 are copied in by `sync-models.mjs` once `home-2-unity` is on. "Picture" is the size the patch gives it in the game.

| Piece | Model in `art/models/` | Size (m) | Triangles | Master | In Unity | Picture |
| --- | --- | --- | --- | --- | --- | --- |
| Treasure stand | `furniture/stand` | 0.7 x 0.7 x 1.1 | 992 | 0.1 MB | to copy | 512 |
| Tea-serving puppet | `furniture/teaPuppet` | 0.6 x 0.6 x 1 | 969 | 0.1 MB | to copy | 512 |
| Hanging ward scroll | `furniture/wardScroll` | 0.9 x 0.35 x 2.1 | 274 | 0.1 MB | to copy | 1024 |
| Ancient guqin | `furniture/guqin` | 1.4 x 0.6 x 0.6 | 576 | 0.1 MB | to copy | 512 |
| An immortal’s calligraphy | `furniture/calligraphy` | 1.6 x 0.35 x 2 | 214 | 0.1 MB | to copy | 1024 |
| Thousand-year spirit pine | `furniture/spiritPine` | 0.9 x 0.9 x 1.3 | 1,094 | 0.1 MB | to copy | 512 |
| Fallen star fragment | `furniture/starFragment` | 0.8 x 0.8 x 1 | 336 | 0.1 MB | to copy | 512 |
| Spring couplets | `furniture/couplets` | 1.4 x 0.3 x 2 | 132 | 0.1 MB | to copy | 1024 |
| Riddle lantern | `furniture/riddleLantern` | 0.6 x 0.6 x 1.8 | 478 | 0.1 MB | to copy | 1024 |
| Willow in a vase | `furniture/willowVase` | 0.5 x 0.5 x 1.2 | 978 | 0.1 MB | to copy | 512 |
| Model dragon boat | `furniture/dragonBoat` | 1.6 x 0.5 x 0.8 | 758 | 0.1 MB | to copy | 1024 |
| Magpie bridge | `furniture/magpieBridge` | 1.3 x 0.5 x 0.8 | 2,388 | 0.2 MB | to copy | 512 |
| Lotus lantern | `furniture/lotusLantern` | 0.6 x 0.6 x 0.7 | 1,140 | 0.2 MB | to copy | 512 |
| Jade rabbit | `furniture/jadeRabbit` | 0.6 x 0.6 x 0.9 | 1,344 | 0.1 MB | to copy | 512 |
| Chrysanthemums in a pot | `furniture/chrysanthemum` | 0.6 x 0.6 x 0.9 | 3,860 | 0.3 MB | to copy | 512 |
| Nine Nines plum chart | `furniture/plumChart` | 1.2 x 0.35 x 2 | 214 | 0.1 MB | to copy | 1024 |
| Prayer cushion | `furniture/cushion` | 0.9 x 0.9 x 0.37 | 4,300 | 4.5 MB | yes | 512 |
| Low table | `furniture/lowTable` | 1.6 x 1 x 0.35 | 4,672 | 3.1 MB | yes | 1024 |
| Incense burner | `furniture/incense` | 0.8 x 0.8 x 1.2 | 5,209 | 3.5 MB | to copy | 512 |
| Lacquered shelves | `furniture/shelf` | 0.85 x 0.3 x 2.4 | 4,512 | 3.2 MB | yes | 1024 |
| Floor lantern | `furniture/lantern` | 0.5 x 0.5 x 1.56 | 4,953 | 3.9 MB | yes | 1024 |
| Folding screen | `furniture/screen` | 2.8 x 0.45 x 1.8 | 4,232 | 3.6 MB | yes | 1024 |
| Pill cauldron | `buildings/cauldron` | 1.6 x 1.6 x 1.4 | 1,960 | 0.5 MB | to copy | 1024 |
| Herb rack | `furniture/herbRack` | 2.2 x 0.8 x 1.62 | 4,917 | 4.3 MB | to copy | 1024 |
| Anvil | `furniture/anvil` | 1.5 x 0.9 x 0.9 | 5,040 | 3.1 MB | to copy | 1024 |
| Earth-fire hearth | `furniture/hearth` | 2 x 1.2 x 1.7 | 5,126 | 3.9 MB | to copy | 1024 |
| Quenching trough | `furniture/quench` | 1.6 x 1.05 x 0.62 | 3,993 | 3.6 MB | to copy | 1024 |
| Spirit crystal | `furniture/crystal` | 0.7 x 0.7 x 1.5 | 4,951 | 3.9 MB | to copy | 1024 |
| Potted pine | `furniture/plant` | 0.6 x 0.6 x 1.1 | 5,091 | 4.3 MB | yes | 512 |
| Writing desk | `furniture/desk` | 1.8 x 0.85 x 0.97 | 4,661 | 4.2 MB | to copy | 1024 |
| Pool | `furniture/pool` | 3.4 x 2.3 x 0.54 | 4,924 | 3.6 MB | to copy | 1024 |
| Array circle | `furniture/arrayDisc` | 3.2 x 3.2 x 0.05 | 320 | 0.1 MB | to copy | 1024 |
| Warm nest | `furniture/nest` | 1.2 x 1.2 x 0.31 | 5,103 | 4.3 MB | to copy | 512 |
| Workbench | `furniture/workbench` | 2.2 x 1 x 1.13 | 4,544 | 3.1 MB | to copy | 1024 |
| Glyph stone | `furniture/glyphStone` | 1.2 x 0.9 x 0.95 | 132 | 0.1 MB | to copy | 512 |
| Stone bed | `furniture/bed` | 2.2 x 1 x 0.6 | 4,904 | 3.1 MB | to copy | 1024 |
| Rug | `furniture/rug` | 4 x 2.8 x 0.02 | 34 | 0.0 MB | to copy | 1024 |
| Weapon rack | `furniture/weaponRack` | 0.9 x 0.3 x 1.8 | 4,910 | 4.2 MB | to copy | 1024 |
| Spirit field | `furniture/field` | 2.2 x 1.2 x 0.3 | 174 | 0.1 MB | to copy | 1024 |
| Counter | `furniture/counter` | 2.6 x 0.8 x 1 | 1,022 | 0.1 MB | to copy | 1024 |
| Stove | `furniture/stove` | 1.6 x 0.75 x 1.15 | 4,669 | 3.3 MB | yes | 1024 |

Also shown at home on the website, and not furniture: trophies, treasures on their stands, beasts, puppets. They are release 4.

## How much the pack grows

Reckoned, not measured. Masters are 74 MB on disk, but Unity makes its own pictures from them, so that number does not count.

| | As first drafted | As cut now |
| --- | --- | --- |
| Furniture pictures | 40 at 1024 and the cauldron at 2048: 62 MB | 26 at 1024 and 15 small ones at 512: 42 MB |
| Furniture shapes | 8 MB | 8 MB |
| The hall, with its colour sheet | | 6 to 8 MB |
| **Together** | **about 75 MB** | **about 57 MB, or 1.3 % of World-c1's 4,361 MB** |

The pack is compressed, so it should come out below that. To go smaller, put everything at 512: about 29 MB in all, but a bed or a screen seen close would look soft. I advise against it.
The new picture size reaches a picture when it is imported. The cushion and the plant are in the project already and stay at 1024 until they are imported again (2 MB).

## The patches

`faults/doors-mend-A` goes on first: it mends what is already in the pack, and changes the same lines. Then 1, 1b, 2. Tried in that order on today's main, with and without `doors-mend-B` and `C`. `home-2-unity` does not fit without `doors-mend-A`. **All of that is in main now. Both were cut again on 25 December on `d213ae3f`; put on 1, 1b, 2, nothing before them.** **Read and cleared by cleanup-1-4 on 25 December; they compile outside Unity as game, editor and pack, 0 errors** (`prep/REVIEW-D1.md`, at the end).

New in that cut, all of it for things that came in with C2b and D1:
- `engine.ts`: an error while arranging is undone and said, as every other press has it since `doors-mend-D`. One test more.
- `Rig.cs`: the use key as agreed, `Curtain.Closing` first. `DoorTour.cs`: "Go home" left out, its remark on a line of its own.
- `SaveKeeper.cs`: the words over the use key are left alone at home. Otherwise they were wiped and written again on every picture.
- `Rest.cs`: no "Sit down" at home, where the use key arranges. `AbodeHome.cs`: who sits is asked to get up first.
- `Echoes.cs`: the hall rings like a hall of timber, not like a cave.

Before that cut:

| Patch | What |
| --- | --- |
| `home-1-engine` | cut again 25 December: `arrange` undoes an error |
| `home-1b-button` | **new.** "Go home" first on the page "Your home", and two tests. In a mask the button says "You may look in and arrange it". Without `home-2-unity` the button only shows the page again, so the two go in together |
| `home-2-unity` | **cut again 25 December** |

What changed in `home-2-unity`:
- The button on the cultivation card is gone. `Folk.cs` takes the press on the home's page and sends them home, and like every other button it waits out the page's first moment, so a quick second press takes nobody home unread.
- "You are at home" when pressed at home. Refused while working or while somebody waits for an answer, as well as in the air, on a mount, on a boat, in a fight or in a cave.
- `AbodeHall.cs` no longer builds plain boxes. It takes the kit's hall, and makes nothing and says why in `unity/out/abode-hall.txt` if the hall is missing or its door is in the wrong place.
- Small furniture and the cauldron have a limit on their picture size (`ModelTextures.cs`).
- No surf is heard at home on the coast (`SoundPlaces.cs`). The doors' check does not press "Go home" (`DoorTour.cs`).

## Now that the yes is there

1. Copy `hall/abode.py` to `art/blender/steamkit/`, apply `build-set.patch`. Not while Unity is building.
2. Blender, on lands-13-16's turn: `build.py -- --set abode`. The kit's notes say about half a minute a set. Pictures of it for the owner, who looks before anything goes on.
3. The patches are read and cleared (see "The patches"). Apply 1, 1b, 2. `node unity/tools/sync-models.mjs`, then `node unity/tools/sync-shared.mjs --fresh`. Unity compiles with 0 errors.
4. *Make the rooms again*, *Check the caverns*, *Make the cave abode*. No land is built.
5. Pack, then the checks below, on a test account and never the owner's save.

## The checks

**Before the pack**
1. `hall_check.py` passes on paper: room free, way free, nowhere to look out of the rock. Passed today, and it fails on four halls spoiled on purpose.
2. *Check the caverns*: `cavernAbode` ok, both places walked to.
3. `abode-hall.txt`: 41 kinds, 0 with no model.
4. Engine tests: `src/steam/abode.test.ts`, `doorHome.test.ts`, `doors.test.ts`. 37 passed today, in a copy with all the patches on.

**In the game**
5. Press "Your home" twice, quickly: the page stays, and nobody is taken home. "Go home" stands only on "Your home", reached by "What is yours". Before the home is unlocked it is not there.
6. Go home from a town, a slope and a pier. Come out by the door and by the menu, each time where you left.
7. Press it in the air, mounted, on a boat, in a fight, in a cave, at work, and at home: refused, with the reason. Press it, then mount, fly or begin a fight at once: you stay, and are told why.
8. Move, turn and set down a lantern. Quit, open the save with `npm run crossplay`: it stands there. Set down and put away a piece from the ring: the count is right.
9. Wall in the door: refused. Pick up the bed, step into its place, press Esc: you can walk out.
10. Quit at home, and with a piece in hand: nothing is lost, and the game opens where you left from.
11. All of it with a controller only.
12. Every kind once: right way round, not sunk, not floating, not soft. Tallest pieces in all four corners and under the lanterns.
13. The camera in all four corners and in the doorway: never outside the rock.
14. The garden through the window by day and by night. No cave drip and no surf.
15. The longest frame as the hall comes in with all 41 kinds, and the frame time inside.
16. The pack's size before and after: about 60 MB more. Over 80 MB, find out why.

## Weak spots

- Nobody has seen the hall in Unity. The lamps' strength is a guess until then.
- One cannot sit on one's own cushion yet: the use key arranges. A "Sit down" in the list of what can be done would mend it, later.
- It lies 400 m below the sea, which no cave has tried.
- What stops you is a piece's footprint, so a thin piece may feel wider than it looks.
- The 41 patterns come in with the hall at once. If check 15 is bad, bring in only the kinds that stand there or lie in the ring.
