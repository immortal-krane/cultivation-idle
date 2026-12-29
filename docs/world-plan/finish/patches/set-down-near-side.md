# Set down aboard, and on the place's own side of the border

`Scripts/Game/School.Roams.cs` and one line of `Scripts/Game/PlacesTour.cs`. Off switch: `-nodecks`. Goes on top of `set-down-on-the-deck`, which is in the tree. Compiled outside Unity with 0 errors, **not run in the game**. No land build, nothing saved, no words.

**1. The Late Boat (my own fault).** `set-down-on-the-deck` asked the game how high the water stands at the boat. The game only knows the water of the tiles round the cultivator, and they are still far off, so it heard "no water" and left the boat out. In World-e2 (`e2/deck`) one then landed in a street of Pearlhaven. Now: a bed lower than 1.5 m under the sea with no water known counts as sea.

**2. The Shrine of the Whisker.** Its first landing spot lies 29 m off, over the border in Soul Valley, where nobody knows of the shrine (`e2/border`, FAIL). Now the spots on the place's own side come first. This is how the game itself sets somebody down, not only the tour.

**3. The tour says where they stand** when they are not at the place: east and north, height, land, and whether the curtain is down. `soulValley:lanternVixenWood` and `kunlun:ropeBasketLibrary` fail with no cause found, and this line will tell.

**Look at.** `-places -only thousandIsles:lateBoat,willowmere:shrineOfTheWhisker,soulValley:lanternVixenWood,kunlun:ropeBasketLibrary -shots`: the first on boards, the second by the shrine in Willowmere.
