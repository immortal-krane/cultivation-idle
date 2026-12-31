# Things a deed puts down that nobody can see

Found while the pictures were aimed (`aim-views.mjs`, from the tiles of World-e6 as Unity wrote them). No picture can close these rows: the piece itself has to move. No patch yet, only what is wrong and what would mend it.

| Row | Piece | What is wrong | What would mend it |
| --- | --- | --- | --- |
| E004.2 | `willowmere:twoLanternCrossing newRope` (`ropeLength`) | the model hangs 10 m down from its origin, so it lies wholly in the ground (top 7.04, ground 7.0) | `ferryRopeNew` or another rope that lies or stands, or hang it from something 10 m high |
| E057.2c | `redDust:twinRopes ropeLeather` (`ropeLength`) | the same: top 2.06, ground 2.1 | the same |
| E064.1 | `redDust:dryAqueduct channelWater` (`aqueductWater`) | lies at the height of the ground (29.60), under the bed of the channel | lift it to the channel's bed of `aqueductLow` (that piece reaches from 28.6 to 31.5) |
| E275.r1 | `ghostlightFens:eelward` floats 1, 2, 3 (`pearlFloats`, 19.7 by 18.7 m) | 0%, 7% and 26% above ground: they lie in the bank | open water for the whole piece is nearest at -1411/-5626, -1473/-5561 and -1460/-5546 |
| E255.1 | the town in the water (`School.Shown.Things.cs`, otherLampwick) | -2539/-4515.5 is dry land; with `On.Water` the game then shows nothing at all | 30 m of water lie west of the bench round -2614/-4500, facing the other way (270); the text and the mark `there` name the side, so read them first |
| E095.r1 | `soulValley:soulKilns basketsInARow` | stands inside the rock of a `caveDen`, seen from no side | a few metres out into the yard |
| E046.3 | `azureFoothills:townHunter trackStrip` | a millet field grows through the strip of sand | clear the field there, or move the strip |
| E126.r1 | `soulValley:townLanternRest restPond` and its lamps | fences of the yards run through the pond's place | keep the fences out, or move the pond |

From other lands, the same check of all 928 pieces (more than 70% under the ground, caves left out): `frostpeak:sledOfLittleBells` tracks at wood and steps (flat, 0% above), `ghostlightFens:townLampwick twoCans` and `leviathanCoast:driftrow houseLamp` (hanging lamps whose top is at the ground), `redDust:templeOfUndeliveredLetters courierCap` (3 cm above), `southernWilds:walkingGrove walkRibbon` at slope, flat and crest.

Nothing at all stands in the built land at these spots that a row asks about; if the picture shows none either, the row needs a model and not another picture: `hallOfSmallNames` shelves and boards (E085.r1), `lampNames` shelf and tray (E113.r1), `lampCraft` walkerBench (E115.r1), `lampMirror` waitBench (E117.r2).
