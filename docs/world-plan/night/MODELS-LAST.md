# The last models: the lamp sect's first houses, two ways into the ground, and small things

Written 2026-12-24. Everything in [MODELS-WAITING.md](MODELS-WAITING.md): 64 files, built by code. All in one picture: [MODELS-LAST.jpg](MODELS-LAST.jpg).

- `lampsect`: 27 pieces, sheet `steamKit_lampsect`. The code was there already (`lampsect.py`); nothing was redrawn. What each piece is stands in [lampsect-kit.md](../lampsect-kit.md).
- The lamp sect's 7 rooms (`lamprooms.py`). They wear the shared sheet `steamKitAtlas`, as all rooms do.
- `smallthings`: 30 pieces, `art/blender/steamkit/smallthings.py`, sheet `steamKit_smallthings`.
- Build a set again with `build.py -- --set lampsect` or `--set smallthings`. The build also writes `kit.json`.

## Before they go into Unity

- **`kit.json` does not list them yet.** It was put back as it was. The next set build joins the two sets.
- **The 7 rooms are listed nowhere yet.** A set build leaves rooms out, so they were built alone, on the shared sheet as it is. The same way gives three older rooms byte for byte. Their boxes, lights, spots and things to use reach `kit.json` with the next full build. Until then Unity must not open these four houses.
- **The other sects' rooms are still only code** ([SECTS-A.md](SECTS-A.md), [SECTS-B.md](SECTS-B.md)). The same full build makes them.
- **No clash with the later lamp sets.** No name is in two of the kit's 40 sets, and `lampsect2` has a sheet of its own. 29 colours have the same name in both and lie elsewhere on each sheet, so a piece must wear its own set's sheet.
- **None of this has been seen in Unity.** Every near model was looked at in Blender as built, and so were the far ones and the rooms from above.
- **On a wall:** the origin is on the wall, in the middle of the piece, and it stands out toward -Y.

## Not made

- The Lamp Well, as asked.
- `handOnWall`: a painted hand, so the owner's picture.
- `westWindow`: only needs a light.

## Two ways into the ground, and small things

Size is width x depth x height in metres, stakes and feet below the ground included. "Prop" has one model; the others have three.

| Piece | Size | Triangles | Place | What Unity needs to know | Points |
| --- | --- | --- | --- | --- | --- |
| `caveMouth` | 9.3 x 7.5 x 6.7 | 910 | thirdTideCave, sunkenStream, drumHoles, galleryOfHands, greenEar, lung, unlitSteps | one can step in about 2 m; `door` is where to take the player in, `deep` the black behind it; its foot goes 1.5 m into the ground | `door`, `deep` |
| `tunnelMouth` | 5.0 x 5.0 x 3.8 | 606 | sappersTown | the way in is 1.7 m wide. The two steps go down from a sill 0.4 m up, with a trodden heap before it, so nothing needs a hole in the ground; `door` is where to take the player in | `door`, `sill` |
| `arrowsInAir` | 3.7 x 3.9 x 1.4 | 860 | fieldOfStoppedArrows | hangs from 1.1 to 2.5 m up; they fly toward -Y; a wren's nest on three of them; no box to bump into | - |
| `hideOfReeds` | 3.1 x 2.2 x 2.3 | 2,128 | baskingBanks, craneFlats | slits at three heights in the front (-Y), open behind; the seat is at `seat` | `seat`, `look` |
| `beeDrawing` (prop) | 0.5 x 0.02 x 0.4 | 108 | yusBeeCliff | on a wall; the sheet is BLANK, for the owner's picture; no box to bump into | - |
| `framedLetter` (prop) | 0.4 x 0.04 x 0.5 | 696 | studyOnElevenPosts | on a wall; strokes nobody can read; no box to bump into | - |
| `swordOnWall` (prop) | 1.1 x 0.1 x 0.2 | 344 | grandfatherPeatsFarm | on a wall; the blade points to -X; no box to bump into | - |
| `paperMask` (prop) | 0.3 x 0.09 x 0.4 | 270 | ashenWanderersFire | on a wall; plain holes for the eyes and mouth, not painted; no box to bump into | - |
| `wallNail` (prop) | 0.03 x 0.1 x 0.05 | 24 | twinBasinBaths (`ninthNail`) | on a wall; no box to bump into | - |
| `sixBrooms` (prop) | 1.8 x 0.2 x 1.5 | 1,842 | unswornHouse | on a wall; no box to bump into | - |
| `threeBrooms` (prop) | 0.9 x 0.2 x 1.5 | 927 | stairThatGoesDown | on a wall; no box to bump into | - |
| `whiteWallPanel` (prop) | 3.0 x 0.03 x 2.3 | 104 | ashPaintersHouse (`whiteWall`) | on a wall; blank; one run of paint 9 cm below its edge; no box to bump into | - |
| `grassBunch` (prop) | 0.3 x 0.1 x 0.4 | 680 | galleryOfHands (`grassOnWall`) | on a wall; no box to bump into | - |
| `bootPair` (prop) | 0.3 x 0.3 x 0.3 | 460 | unswornHouse (`bootsOutside`, several pairs), sluiceUnderTheDyke (`bootsOnStep`) | one pair; turn and scale others a little; no box to bump into | - |
| `redCordTied` (prop) | 0.6 x 0.3 x 0.3 | 520 | cordsEnd (`cordLow`, `cordBow`) | the branch is not part of it: it runs along X and is 20 cm thick, so scale the piece to the bough; no box to bump into | - |
| `leftGift` (prop) | 0.4 x 0.3 x 0.3 | 182 | ropeBasketLibrary (`leftWithUs`) | the label has strokes only; no box to bump into | - |
| `openBook` (prop) | 0.7 x 0.5 x 1.0 | 216 | halfwayKettle, lowcloudLanding, stillrainMonastery, ashCraneRookery, throat, hoofmarshStud, silentSawyard, honestThieves, needleLadder, starNeedle, lampNobodyLit | one reads it from -Y; strokes only | - |
| `seatCushion` (prop) | 0.6 x 0.6 x 0.1 | 380 | manOnTheLastStep, lanternVixenWood, tentsOfLongGrass, backPracticeCourt, sealedAbode, thunderBells | no box to bump into | - |
| `emptyChair` (prop) | 0.6 x 0.6 x 1.1 | 251 | moonTower, starGate, townNinewells | - | - |
| `sundial` (prop) | 0.9 x 0.9 x 1.5 | 714 | unlitQuarter, townNinewells | the light does not tell the time by it | - |
| `emptyHookPost` (prop) | 0.1 x 0.6 x 2.9 | 137 | marketOfTheSnuffedLamp, unlitQuarter | hook toward -Y; worn pale on its +X side | - |
| `slotJar` (prop) | 0.5 x 0.5 x 0.6 | 406 | pillSick, dustwheelCircle | label blank; two coins missed the slot | - |
| `signpostArms` (prop) | 1.4 x 1.3 x 3.3 | 432 | starCourt, warmPan | four arms, BLANK | - |
| `cupShelf` (prop) | 1.8 x 0.3 x 1.6 | 4,272 | listenerOnTheNorthLip, oldHundredPoisonsHut | 52 cups with a slip under each; its back is at +Y | - |
| `yokeAndBuckets` (prop) | 1.8 x 0.4 x 0.6 | 708 | fieldOfStoppedArrows, lampOrchids | set down, one bucket full | - |
| `anvil` (prop) | 0.7 x 0.6 x 1.0 | 353 | townCinderforge | - | - |
| `cordSpool` (prop) | 1.7 x 1.7 x 1.8 | 2,912 | townRedcordWatch | does not turn | - |
| `scoreWall` (prop) | 4.0 x 0.3 x 2.6 | 2,214 | backPracticeCourt, pangDrillYard, soulKilns | strokes only, in fives; stands on its own posts, front -Y | - |
| `flagRack` (prop) | 1.4 x 0.4 x 1.3 | 308 | starWorks | three red, three black, three white, one yellow | - |
| `walkingSticks` (prop) | 0.6 x 0.6 x 1.3 | 1,368 | townCloudsaddle | - | - |

## The lamp sect's first houses

| Piece | Size | Triangles near / middle / far |
| --- | --- | --- |
| `lampNameHall` | 30.3 x 30.0 x 21.4 | 17,526 / 9,398 / 532 |
| `lampGalleryA` | 28.0 x 8.2 x 7.5 | 16,847 / 3,368 / 426 |
| `lampGalleryB` | 28.0 x 8.2 x 7.5 | 16,804 / 3,368 / 426 |
| `lampGate` | 27.3 x 5.3 x 11.0 | 15,873 / 7,704 / 672 |
| `mournersInn` | 25.2 x 16.9 x 11.6 | 11,350 / 6,494 / 160 |
| `needleHouse` | 13.0 x 13.8 x 17.0 | 8,800 / 5,024 / 230 |
| `lampChainA` | 24.2 x 2.5 x 2.5 | 4,332 / 928 / 220 |
| `lampChainB` | 38.2 x 2.5 x 4.8 | 6,776 / 1,520 / 364 |
| `lampChainHead` | 5.2 x 2.2 x 5.6 | 526 / 286 / 94 |
| `incenseHouse` | 17.6 x 13.7 x 9.4 | 7,048 / 4,912 / 112 |
| `orchidShade` | 16.4 x 7.0 x 5.0 | 11,272 / 1,632 / 506 |
| `lampRoadLit` (prop) | 0.7 x 0.7 x 2.8 | 106 |
| `lampRoadUnlit` (prop) | 0.7 x 0.7 x 2.8 | 106 |
| `lampHungLit` (prop) | 0.4 x 0.4 x 0.7 | 164 |
| `lampHungUnlit` (prop) | 0.4 x 0.4 x 0.7 | 164 |
| `lampNicheLit` (prop) | 0.3 x 0.2 x 0.3 | 67 |
| `lampNicheUnlit` (prop) | 0.3 x 0.2 x 0.2 | 50 |
| `lampHandLit` (prop) | 0.3 x 0.2 x 0.6 | 176 |
| `lampHandUnlit` (prop) | 0.3 x 0.2 x 0.6 | 176 |
| `lampFloatLit` (prop) | 0.4 x 0.4 x 0.3 | 68 |
| `lampFloatUnlit` (prop) | 0.4 x 0.4 x 0.3 | 68 |
| `lampStele` (prop) | 1.2 x 0.7 x 2.4 | 42 |
| `lampIncenseRack` (prop) | 2.1 x 0.6 x 1.5 | 496 |
| `lampNameHallOpen` | 30.3 x 30.0 x 21.4 | 17,928 / 9,800 / 532 |
| `mournersInnOpen` | 25.2 x 16.9 x 11.6 | 11,416 / 6,560 / 160 |
| `needleHouseOpen` | 13.0 x 13.8 x 17.0 | 8,926 / 5,150 / 230 |
| `incenseHouseOpen` | 17.6 x 13.7 x 9.4 | 7,088 / 4,952 / 112 |

| Room | Triangles | Things to use |
| --- | --- | --- |
| `lampNameHallRoom0` | 20,411 | 16 |
| `lampNameHallRoom1` | 9,367 | 5 |
| `mournersInnRoom0` | 16,986 | 6 |
| `mournersInnRoom1` | 8,045 | 6 |
| `needleHouseRoom0` | 4,327 | 4 |
| `needleHouseRoom1` | 2,716 | 3 |
| `incenseHouseRoom0` | 8,280 | 6 |
