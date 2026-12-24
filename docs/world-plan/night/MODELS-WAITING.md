# Models still to build (24 December)

**All made on 2026-12-24** ([MODELS-LAST.md](MODELS-LAST.md)): what is ticked has its files. Below is the list as it was, stand-ins included. The rooms of the lamp sect are built too, and wait for the next full build to be listed.

What the places ask for and the kit does not have. Taken by script from `places.json`, `sect-districts.json`, the tables of
`scripts/spots_pieces.py` and the words of all sixteen lands, against every model file in `art/models/steam/kit`. Sizes are width x depth
x height in metres. Those marked "guess" are mine.

The list is short because nearly everything is built. Part 1 is needed. Part 2 is small and makes something a player did visible.
Part 3 is only nice to have.

## 1. Needed

Written in code already, but there is no file of them in the kit. They only have to be built (`art/blender/steamkit/lampsect.py`, `sets/lampsect.json` is missing):

| Model | Size | Place |
| --- | --- | --- |
| [x] `lampGate` | 25 x 4 | lampRoad |
| [x] `mournersInn` | 24 x 15 | lampRoad |
| [x] `lampRoadUnlit` (and `lampRoadLit`) | 0.8 x 0.8 | lampRoad, along the way in |
| [x] `lampNameHall` | 30 x 26 | lampNames |
| [x] `lampGalleryA`, `lampGalleryB` | 27 x 6.4 | lampNames |
| [x] `lampStele` | 1.3 x 0.8 | lampNames |
| [x] `incenseHouse` | 17 x 12 | lampCraft |
| [x] `orchidShade` | 16 x 7 | lampOrchids |
| [x] `needleHouse` | 13 x 13.6 | lampNeedles, ten of them |
| [x] `lampChainHead` | 5.2 x 2.2 | lampNeedles, eight of them |

Not begun by anybody:

| Model | Size | Places | What |
| --- | --- | --- | --- |
| [x] `caveMouth` | 8 x 6 x 5 (guess) | thirdTideCave, sunkenStream, drumHoles, galleryOfHands, greenEar, lung, unlitSteps | a dark opening in a rock face, wide enough for two, rock at both sides and above. Front at -Y, a point `door`. `caveDen` stands in until then |
| [x] `tunnelMouth` | 5 x 5 x 3.5 (guess) | sappersTown | a hole in a bank held by old timbers, two steps down. `mineMouth` stands in until then |

## 2. Small things that are only there after a player has done something

One of each, all guesses. Where it says "wall", its back is flat and its origin is at the back in the middle.

| Model | Size | Place | What |
| --- | --- | --- | --- |
| [x] `beeDrawing` | 0.5 x 0.03 x 0.4, wall | yusBeeCliff | a pinned sheet. The picture on it is the owner's: leave it blank |
| [x] `framedLetter` | 0.4 x 0.04 x 0.5, wall | studyOnElevenPosts | a letter in a frame, strokes nobody can read |
| [x] `swordOnWall` | 1.2 x 0.12 x 0.3, wall | grandfatherPeatsFarm | a plain old sword on two pegs |
| [x] `paperMask` | 0.3 x 0.08 x 0.4, wall | ashenWanderersFire | a white paper mask on a string |
| [x] `wallNail` | 0.05 x 0.12 x 0.05, wall | twinBasinBaths (`ninthNail`) | one iron nail |
| [x] `sixBrooms` | 1.8 x 0.3 x 1.5, wall | unswornHouse | six straw brooms in a row |
| [x] `bootPair` | 0.35 x 0.35 x 0.3 | unswornHouse (`bootsOutside`, several pairs), sluiceUnderTheDyke (`bootsOnStep`) | one pair of worn boots |
| [x] `whiteWallPanel` | 3 x 0.05 x 2.2, wall | ashPaintersHouse (`whiteWall`) | fresh whitewash, nothing on it |
| [x] `redCordTied` | 0.6 x 0.6 x 0.3 | cordsEnd (`cordLow`, `cordBow`) | red cord round a branch with a bow |
| [x] `grassBunch` | 0.3 x 0.1 x 0.4, wall | galleryOfHands (`grassOnWall`) | dry grass, tied |
| [x] `leftGift` | 0.5 x 0.4 x 0.4 | ropeBasketLibrary (`leftWithUs`) | a small parcel in cloth with a label |

`handOnWall` (galleryOfHands) is a painted hand, so it is the owner's picture. `westWindow` (houseUnderThePines) is a window that is
no longer shut: a light behind it does it.

## 3. Would be good, and serves many places at once

Tasks and people speak of these, and at the moment one looks at a bare spot or at a house. Guessed sizes.

| Model | Size | Places |
| --- | --- | --- |
| [x] `openBook` on a low stand | 0.7 x 0.5 x 1.0 | halfwayKettle, lowcloudLanding, stillrainMonastery, ashCraneRookery, throat, hoofmarshStud, silentSawyard, honestThieves, needleLadder, starNeedle, lampNobodyLit |
| [x] `seatCushion` | 0.6 x 0.6 x 0.15 | manOnTheLastStep, lanternVixenWood, tentsOfLongGrass, backPracticeCourt, sealedAbode, thunderBells |
| [x] `emptyChair` | 0.7 x 0.7 x 1.1 | moonTower, starGate, townNinewells |
| [x] `sundial` | 1.0 x 1.0 x 1.2 | unlitQuarter, townNinewells |
| [x] `emptyHookPost` | 0.6 x 0.3 x 2.4 | marketOfTheSnuffedLamp, unlitQuarter |
| [x] `slotJar` | 0.5 x 0.5 x 0.7 | pillSick, dustwheelCircle |
| [x] `signpostArms` | 1.4 x 1.4 x 2.8, arms blank | starCourt, warmPan |
| [x] `cupShelf` | 1.8 x 0.3 x 1.6 | listenerOnTheNorthLip, oldHundredPoisonsHut |
| [x] `yokeAndBuckets` | 1.8 x 0.5 x 0.6 | fieldOfStoppedArrows, lampOrchids |
| [x] `arrowsInAir` | 4 x 4 x 2.5, hung at that height, nothing to bump into | fieldOfStoppedArrows |
| [x] `hideOfReeds` | 3 x 2 x 2 | baskingBanks, craneFlats |
| [x] `threeBrooms` | 0.9 x 0.3 x 1.5, wall | stairThatGoesDown (can be cut from `sixBrooms`) |
| [x] `anvil` on a block | 0.9 x 0.5 x 0.9 | townCinderforge |
| [x] `cordSpool` | 1.6 x 1.6 x 1.8, red cord | townRedcordWatch |
| [x] `scoreWall` | 4 x 0.3 x 2.2, strokes only | backPracticeCourt, pangDrillYard, soulKilns |
| [x] `flagRack` | 1.4 x 0.4 x 1.3 | starWorks |
| [x] `walkingSticks` in a barrel | 0.7 x 0.7 x 1.2 | townCloudsaddle |
