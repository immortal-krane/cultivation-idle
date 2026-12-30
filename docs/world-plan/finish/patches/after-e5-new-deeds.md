# after-e5-new-deeds: what the new words lead to, done once each

By prep-code, 30 December. **A check only: one new file, `LastLandsTour.NewDeeds.cs`.** The game is not touched, and the patch is not in `set-6.txt`. It wants `after-e5-new-words-lent` before it, for it uses that check's helpers.

`-only newwords` presses the first button and reads what comes. This one goes on to the end: it leaves the pledge and fetches it, buys the book, sits the question out, gives the order and takes what was made.

**To play it,** three sittings on one account, the game closed in between:

    node docs/world-plan/finish/test-account.mjs <account> deeds azureFoothills
    AscendantDao.exe -savecheck lastlands -only newdeeds -shots -account <account> -out <dir>
    node docs/world-plan/finish/test-account.mjs <account> deeds azureFoothills on
    (start again, with an -out of its own; then "on" and once more)

Start the game within a quarter of an hour of the tool: the tool has chosen a day on which the windfall and the plug are both open. `-land redDust,willowmere` plays only those lands. What has passed is kept in `newdeeds-played.txt` in the account's folder, and the next sitting leaves it alone.

**Why three.** An order takes hours of the world, and four may be in the making at once. The eel supper has a night in it. One is in one sect at a time (Blood Moon, then Azure Cloud, then the Myriad Beasts). A stranger hires the furnace; whoever stays to supper is known.

| Sitting | Done once |
| --- | --- |
| 1 | Pledge left and fetched; a book bought; the permit borrowed, the closed shelf read, the permit given back; a blessing; the furnace hired and one brew made on it; an order given to the smith and taken back; the tea question sat out (five minutes); the hand net to Cao; one side chamber on foot (the cell beside the hermit's hall); the three ways over the posts, redWindfall, nightInTheStable, stripInTheWindow, boxInTheVault, lettingOut, fieldLunch, dressTheStone, theGoodColumn, supperOfRazors, atHerFeet, doorInLine, lampsOfTheGuests, shardThatSweats, greyToWhite, mirrorKnows, ownBeastInThePens. Ordered: the season's dish, the vinegar yard, the two threads, the price in silk |
| 2 | The shard shown and asked about; supper at the farm, and then the table at home shut for the day; the hour with the elder; the eel supper to its end; loadTheCart (autumn). Fetched: dish, threads, silk. Ordered: the lamp of bone, the salt jar |
| 3 | throughTheDoor. Fetched: vinegar yard, lamp, salt jar |

**What a line says.** PASS names what changed in the save: stones paid, the thing in the bag, what is remembered. NOT OPEN is a LOOK with the game's own reason, never a PASS. FAIL: it should be there and is not, or was pressed and nothing changed.

**What it does not show.** The marks of a task are told to the engine and not walked to; `-places -play` is for that. The pictures are the page drawn by the check, in the game's own menu. Not in it: the travelling merchant and the sale (only when one is about), and redSnowInWinter (winter; newwords asks it).

**What the account is given** (new mode `deeds` of `test-account.mjs`, which is in the tree already): orders, pledges and loans taken off, 100,000 stones, crafts at 30, goods. The twenty tasks it plays are put back to not done. The tasks before them, the known days and the sects are named in `plain.json` under `given`: they prove nothing.

**Proved outside the game** on World-e5's own engine, on a copy of the test account, with the check's own tables: 34, 13 and 4 deeds in the three sittings, 51 in all, 0 failed. The brew and the order taken back were pressed there by hand too. **Not proved:** the walk into the side chamber, which needs the game. **Not compiled:** only read for faults of syntax, 0 found.
