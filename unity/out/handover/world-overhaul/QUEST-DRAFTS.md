# Side story drafts, ready to type in

Written 2026-12-21 by a drafting session (no game files touched). Covers every side story in `QUESTS.md` for lands 05
to 16 that is not yet in `Stories.Book.cs` (33), then the chains across lands (4 drafted; the fifth, the traveller's
journal, stays out by owner decision 18/16). The 31 built stories are not repeated. Azure, Willowmere, Blackwind and Red
Dust leftovers are not in this file: their land sessions own them.

Main story (`../story/`) was not read. Nothing here names or hints at the Upper Lands or the World Below beyond what
the stair's own stele already says.

## How to use this file

Each story gives its C# block exactly as `Stories.Book.cs` writes one. Paste it under the land's banner in `Book`.
Every id was checked against the game's data on 2026-12-21:

- kept places (landmarks, secrets, hidden places) from `src/data/explore.ts` and `src/data/hiddenPlaces.ts`;
- lairs as the builder names them, `terror_<land>` (`Editor/FoothillsSites.cs` line 73, `Folk.cs` line 71);
- seats by the name in `Assets/World/Regions/<land>.json` `seats` (QUESTS.md's seat coordinates are old; the names
  are what Acts shows and what the story check looks up);
- named people from `src/steam/folk.ts` `HOME` (cast) and `src/data/sectElders.ts` (elders, 6:00 to 20:00 by their hall).

What a beat can ask (from `Stories.cs`): a place, person or point and how near; the hour; the sky (`wet`, `dry`,
`still`); a seat and how long; who just spoke (`towns`, `cast|id`, `elder|id`); what the engine says is done
(`landmark|`, `hidden|`, `secret|`, `cast|`, `lair|terror_<land>`, from any land); an earlier beat of the same story;
the moment a find is made; a `read`, `look` or `ring` on the use key (words only, no sound); held presses at a secret.

What it cannot do, and so no draft below relies on it without saying so: play a sound or move a thing (that is a
"sight", a small `Wonders.Wonder` class in `Stories.cs`, like `RiceBowl`); offer a choice of answers; notice fishing,
gathering or a fight in progress; use the `ring`/`read`/`look` verbs at a lone model that is not a kept place (the
Isles harbour bell). Stories marked **Sight (optional)** read and work without the sight; the sight only adds to it.

**Rewards.** No story pays anything of its own. Every payout is the engine's existing once-a-life find (a landmark's
Dao, a hidden place's Dao, a secret's stones and items, a first meeting), unchanged, exactly as the 31 built ones.
So none can drift the economy; the "why it fits" line names the find that pays.

**One rule for every land.** Beats that answer `spoke = "towns"` all fire on the next townsperson. Each draft gates its
townsfolk beat with `needs`/`unless` (and a `point` where it belongs to one town) so that two stories in one land rarely
answer the same townsperson at once; where they still can, the draft says so. The built Kunlun pair (`nameFaceDown/told`
and `stoneForEach/told`) already answer the same townsperson together; harmless (one line waits for the other), noted.

---

## 05 Ember Wastes (`emberWastes`)

### 1. The Yearly Measuring (`yearlyMeasuring`) — a climb and a view
- People: Pei Ruolan, Elder of the Herb Terraces (`elder|peiRuolan`), at the Hundred Pills hall.
- Places: `ashColossus` (landmark), "the seat at the top of the south pass" (6110 E, -1090 N), `emberCairn` (secret, a
  surveyor's cairn on the ridge).
- Steps: hear Pei Ruolan at the hall; find the Ash Colossus; climb to the south pass seat and sit; search the cairn above.
```csharp
new Story { id = "yearlyMeasuring", land = "emberWastes", title = "The Yearly Measuring", beats = new[]
{
    new Beat { name = "pei", spoke = "elder|peiRuolan", unless = "secret|emberCairn", who = "Pei Ruolan", line = "We measure the giant every spring. A finger's width a century, toward the town. The surveyor leaves the figures on the ridge for the next one." },
    new Beat { name = "giant", found = "ashColossus", unless = "secret|emberCairn", line = "Eyes shut, hands on his knees. Nearer the town than the old maps put him." },
    new Beat { name = "pass", seat = "the seat at the top of the south pass", sat = 10f, needs = "landmark|ashColossus", unless = "secret|emberCairn", line = "From up here you can see the giant and the town at once. The gap does look smaller. On the ridge above you, a cairn." },
    new Beat { name = "end", found = "emberCairn", line = "This year's figures, in a careful hand, left for next year's surveyor. Nobody else will read them.", note = End },
} },
```
- Reward: `ashColossus` (1/10 earth Dao) and `emberCairn` (`claimSecret`, fire talismans and flame lilies), once each,
  as now. Fits: both already pay; the story only gives the climb a reason.
- Story check should prove: `pei` after Pei Ruolan speaks (hour 10); `giant` on finding; `pass` after 10 s on the seat
  with the landmark made; `end` on the search. 4 PASS.

### 2. The Ones Who Came to Cut Their Own (`cutTheirOwn`) — look closely, then walk
- People: an Emberhook townsperson (`towns`).
- Places: `glassCrater` (landmark), `emberBones` (secret, the prospector, out east toward the mountains).
- Steps: after finding the crater, a townsperson tells the saying; look at the glass at the rim (use key); follow the
  chips east to the prospector.
- Note: `glassRemembers/crater` already speaks on finding the crater, so this one waits for the use key instead.
```csharp
new Story { id = "cutTheirOwn", land = "emberWastes", title = "The Ones Who Came to Cut Their Own", beats = new[]
{
    new Beat { name = "told", spoke = "towns", needs = "landmark|glassCrater", unless = "secret|emberBones", line = "Shards pay well. The ones who go out to cut their own, we stop counting after a while." },
    new Beat { name = "glass", site = "glassCrater", within = 4f, verb = "look", ask = "Look at the glass", needs = "landmark|glassCrater", unless = "secret|emberBones", line = "Chips where somebody cut a shard. Then more chips, further out, all going east." },
    new Beat { name = "end", found = "emberBones", line = "He came to cut his own. He found a seam instead, and kept digging.", note = End },
} },
```
- Reward: `emberBones` (`claimSecret`, 800 stones, 2 ember ginseng, 2 level-2 cores), once. Fits: unchanged find.
- Story check should prove: `told` (LOOK is acceptable if no townsperson is free; rerun), `glass` asked and pressed at the
  crater, `end` on the search. Only Ember story with a `towns` beat, so no collision.

### 3. Tea at the Hundred Pills (`teaHundredPills`) — three elders, one cup
- People: Wen Shuyi (`elder|wenShuyi`), Gao Bai (`elder|gaoBai`), Pei Ruolan (`elder|peiRuolan`).
- Places: the hall of Hundred Pills Valley (the mound at 6330 E, -1622 N). No new seat (QUESTS asked for one; not
  needed).
- Steps: once the first furnace's stash and the surveyor's cairn are found, go back to the hall and speak with all three.
- Gates: needs `emberChest` so it never meets `firstHiding`'s elder beats (which end there); Pei's line needs `emberCairn`,
  which `yearlyMeasuring/pei` ends on.
```csharp
new Story { id = "teaHundredPills", land = "emberWastes", title = "Tea at the Hundred Pills", beats = new[]
{
    new Beat { name = "wen", spoke = "elder|wenShuyi", needs = "secret|emberChest", who = "Wen Shuyi", line = "You found his hiding place. Sit. Drink. It is only tea. Probably." },
    new Beat { name = "gao", spoke = "elder|gaoBai", after = "wen", who = "Gao Bai", line = "She put something in it. She always does. It will do you good, which is worse." },
    new Beat { name = "pei", spoke = "elder|peiRuolan", after = "gao", needs = "secret|emberCairn", who = "Pei Ruolan", line = "The leaves are from my terrace. I told them you were coming.", note = End },
} },
```
- Reward: none; the moment only. Fits: pays nothing.
- Story check should prove: the three beats in order at hour 10 with both secrets made. 3 PASS.

---

## 06 Frostpeak (`frostpeak`)

### 4. The Bell That Rings Once (`bellRingsOnce`) — a dawn wait  — **Sight (optional)**
- People: Jing Yuan, Elder of the Bell (`elder|jingYuan`), at the bell keepers' hall.
- Places: `hpFrozenBell` (hidden, needs its map), "the seat by the frozen lake" (4000 E, 2600 N).
- Steps: hear Jing Yuan; find the bell in the glacier; sit by the frozen lake at dawn on a still morning.
```csharp
new Story { id = "bellRingsOnce", land = "frostpeak", title = "The Bell That Rings Once", beats = new[]
{
    new Beat { name = "jing", spoke = "elder|jingYuan", unless = "hidden|hpFrozenBell", who = "Jing Yuan", line = "I ring the dawn bell with my fist. The one in the ice rings itself, once, when it likes. It has never liked me." },
    new Beat { name = "found", found = "hpFrozenBell", line = "A temple bell, frozen into the glacier mouth up, as if it fell ringing." },
    new Beat { name = "dawn", seat = "the seat by the frozen lake", from = 5.5f, until = 7f, sky = "still", sat = 15f, needs = "hidden|hpFrozenBell", line = "Dawn. From the ice, one note, low and long. For as long as it lasts, the snow stops.", note = End },
} },
```
- Sight (optional): `FrozenBell` keyed to `hpFrozenBell`, plays the existing ring tone once when the `dawn` beat shows.
  The snow pause is the hidden place's own lore; drawing it would need a `Weather` hook, so leave it to the words.
- Reward: `hpFrozenBell` (1/4 wind Dao), already paid on finding. Fits: unchanged.
- Story check should prove: `jing`, `found`, `dawn` (hour 5.7, sky held clear: the tour's "clear" stands for still).
- Owner question 4 (strike the Bell of Frostpeak) is not used.

### 5. The Sage's Breath (`sagesBreath`) — a clear night
- People: Kong Jue, Abbot (`elder|kongJue`).
- Places: `frozenSage` (landmark), "the seat among the snow pines" (2100 E, 2500 N).
- Gates: Kong Jue's line needs `frostHollow`, which ends `talismanHeld`'s Kong Jue beat.
```csharp
new Story { id = "sagesBreath", land = "frostpeak", title = "The Sage's Breath", beats = new[]
{
    new Beat { name = "abbot", spoke = "elder|kongJue", needs = "secret|frostHollow", unless = "landmark|frozenSage", who = "Kong Jue", line = "The man in the ice is dead. I have said so for forty years. Do not go and look on a clear night." },
    new Beat { name = "night", site = "frozenSage", within = 15f, from = 21f, until = 4f, sky = "still", needs = "landmark|frozenSage", line = "On the inside of the ice, a little fog where his mouth is. It clears. It comes again." },
    new Beat { name = "pines", seat = "the seat among the snow pines", from = 21f, until = 4f, sky = "still", sat = 15f, after = "night", line = "The abbot is right. He is dead. You sit here until you believe it.", note = End },
} },
```
- Sight (optional): a breath of fog on the ice front, clear nights only (QUESTS says reuse the lantern mist).
- Reward: `frozenSage` (landmark Dao), already paid. Fits: unchanged.
- Story check should prove: `abbot` with `frostHollow` made; `night` at 21.2; `pines` after it. The words stand without
  the fog.

---

## 07 Kunlun Highlands (`kunlun`)

### 6. The Disciple Who Went Round (`wentRound`) — three places, one direction
- People: none.
- Places: `swordCliff` (landmark), `hpFirstStep` (hidden, needs its map), `kunlunBones` (secret, far east-north-east).
```csharp
new Story { id = "wentRound", land = "kunlun", title = "The Disciple Who Went Round", beats = new[]
{
    new Beat { name = "cliff", found = "swordCliff", unless = "secret|kunlunBones", line = "Swords to the hilt in the rock, a row of them. Count them against the halls below, and one is missing." },
    new Beat { name = "step", found = "hpFirstStep", unless = "secret|kunlunBones", line = "A footprint in the rock, facing up. Whoever ran did not come this way. Their tracks go on east." },
    new Beat { name = "end", found = "kunlunBones", line = "He ran with the sect's manual instead of his sword. Somebody should have it now.", note = End },
} },
```
- Reward: `swordCliff`, `hpFirstStep`, `kunlunBones` (`claimSecret`, manual of the golden edge), each once, as now.
- Story check should prove: three PASS on finding. The step's line keeps to its lore (a footprint facing up).

### 7. The Swords Still Hum (`swordsHum`) — stand close, then listen from far  — **Sight (optional)**
- Places: `swordCliff`, "the seat over the quarry" (7520 E, 700 N).
```csharp
new Story { id = "swordsHum", land = "kunlun", title = "The Swords Still Hum", beats = new[]
{
    new Beat { name = "close", site = "swordCliff", within = 30f, needs = "landmark|swordCliff", line = "Close under the swords, a low hum, like breath drawn over a blade." },
    new Beat { name = "quarry", seat = "the seat over the quarry", sat = 12f, after = "close", line = "Even from here, under the wind, you can hear them. They are still waiting for the enemy to climb.", note = End },
} },
```
- Sight (optional): a hum loop within 30 m of the swords (owner's sound or code-made, owner decision 18).
- Reward: none (the moment). Fits: pays nothing.
- Story check should prove: `close` at the stand, `quarry` after it.

### 8. The Bell Put Down (`bellPutDown`) — rain from the west  — **Sight (optional)**
- People: a Ramstone miner (`towns`).
- Places: "the seat where the bell can be heard" (7820 E, 1040 N), `westwindBell` (landmark).
- Owner decision 9: the bell rings when rain begins (`sky = "wet"`).
- Gate: the miner's line needs `kunlunCairn`, so it never stacks with `stoneForEach/told`; it can still meet
  `nameFaceDown/told` if the gate is not yet found (one line waits for the other).
```csharp
new Story { id = "bellPutDown", land = "kunlun", title = "The Bell Put Down", beats = new[]
{
    new Beat { name = "told", spoke = "towns", needs = "secret|kunlunCairn", unless = "landmark|westwindBell", line = "When the old bell rings, you put your pick down. Nobody rings it. That's the point." },
    new Beat { name = "rain", seat = "the seat where the bell can be heard", sky = "wet", sat = 12f, unless = "landmark|westwindBell", line = "Rain comes in from the west. Somewhere out on the turf, one deep note. Every ram on the hill lifts its head." },
    new Beat { name = "bell", found = "westwindBell", line = "Half sunk, wet, and cold. Nothing here could have struck it.", note = End },
} },
```
- Sight (optional): ring once as rain begins, within hearing of the seat.
- Reward: `westwindBell` (1/10 wind Dao), as now.
- Story check should prove: `told` (needs the cairn made first), `rain` with the sky held to rain, `bell` on finding.

---

## 08 Mirage Sands (`mirageSands`)

### 9. Noon at the Tomb (`noonTomb`) — the hour matters twice
- Places: `deadKingsDial` (landmark), the lair `terror_mirageSands` ("a tomb mouth that only shows at noon").
- Steps: stand in the Dial at noon and see where the shadows point; come at midnight and see them point elsewhere;
  follow the noon shadows west to the tomb.
```csharp
new Story { id = "noonTomb", land = "mirageSands", title = "Noon at the Tomb", beats = new[]
{
    new Beat { name = "noon", site = "deadKingsDial", within = 12f, from = 11.75f, until = 12.5f, needs = "landmark|deadKingsDial", line = "Noon. Every shadow in the ring falls the same way: west, and a little south, toward nothing you can see." },
    new Beat { name = "midnight", site = "deadKingsDial", within = 12f, from = 23.75f, until = 0.5f, needs = "landmark|deadKingsDial", line = "No sun, and still the stones throw shadows. Tonight they point somewhere else." },
    new Beat { name = "tomb", site = "terror_mirageSands", within = 30f, from = 11.5f, until = 13f, after = "noon", line = "Where the noon shadows pointed, a tomb mouth stands open in the sand. In an hour you would not find it.", note = End },
} },
```
- Reward: `deadKingsDial` (1/10 sun Dao) as now; the terror is optional and pays its own drops.
- Story check should prove: `noon` at 11.95, `midnight` at 23.95, `tomb` at 11.7 after `noon`. Check that the lair site
  `terror_mirageSands` is found by `Sites.Find` (the tour prints FAIL "no place" if not; then use a `point` at the
  lair's stand instead).
- Game support: the tomb is always drawn; only the words keep to noon. A sight that hides the mouth outside 11 to 13 is
  a later choice, not needed.

### 10. Same Well, Both Sides (`sameWell`) — two towns, one bundle
- People: a Ninewells townsperson, then a Saltferry townsperson (`towns`).
- Places: Ninewells Oasis, Saltferry (7985 E, -2830 N), `sandChest` (secret, the robbers' bundle in the reeds).
- Gate: needs `sandBones` (which ends `secondOasis/told`); can meet `herShoulder/told` while `sandUrn` is not found.
```csharp
new Story { id = "sameWell", land = "mirageSands", title = "Same Well, Both Sides", beats = new[]
{
    new Beat { name = "told", spoke = "towns", needs = "secret|sandBones", unless = "secret|sandChest", line = "Tomb guards drink at the third well. So do the robbers. Nobody asks, and the water does not tell." },
    new Beat { name = "ferry", spoke = "towns", point = true, en = new Vector2(7985f, -2830f), within = 200f, after = "told", unless = "secret|sandChest", line = "Robbers? They come over from Ninewells with nothing and go back with nothing. Whatever they carry, they put it down in between." },
    new Beat { name = "end", found = "sandChest", line = "Down in the reeds, where no guard wades. A bundle, with a lucky charm on top.", note = End },
} },
```
- Reward: `sandChest` (`claimSecret`, 1000 stones, 3 ember scale, 4 cinnabar), as now.
- Story check should prove: `told` (Ninewells), `ferry` (a townsperson inside 200 m of Saltferry), `end`.

### 11. Faces to the Oasis (`facesOasis`) — look under, then find the line
- Places: `halfBuriedGate` (landmark), `hpBuriedCaravan` (hidden, needs its map), "the seat where the green begins"
  (5900 E, -3930 N).
- Owner decision 17: no camels or drivers are drawn; the words say what the lore says, nothing more is shown.
```csharp
new Story { id = "facesOasis", land = "mirageSands", title = "Faces to the Oasis", beats = new[]
{
    new Beat { name = "gate", found = "halfBuriedGate", line = "More of it shows this year. The oldest guide in Ninewells says she walked under it once." },
    new Beat { name = "lintel", site = "halfBuriedGate", within = 4f, verb = "look", ask = "Look under the lintel", needs = "landmark|halfBuriedGate", line = "Under the lintel, wheel ruts in the stone, every one going the same way: toward the oasis." },
    new Beat { name = "caravan", found = "hpBuriedCaravan", line = "Buried standing, every face turned to the oasis. They arrived. The sand did not let them go in." },
    new Beat { name = "green", seat = "the seat where the green begins", sat = 12f, needs = "hidden|hpBuriedCaravan", line = "From here the gate, the dune and the palms make one road. Somebody should finish walking it.", note = End },
} },
```
- Reward: `halfBuriedGate` and `hpBuriedCaravan`, as now.
- Story check should prove: four PASS; `lintel` asked and pressed.
- Check by eye: the caravan dune has something to see. If it is bare sand, the `caravan` line still holds ("buried").

---

## 09 Leviathan Coast (`leviathanCoast`)

### 12. Before the Storm (`beforeStorm`) — wait for weather
- People: a Tidewatch townsperson (`towns`, at the harbour only).
- Places: `tideBell` (landmark), "the seat facing the bones" (10640 E, 900 N).
- Owner decision 9: rain stands in for "before a storm".
```csharp
new Story { id = "beforeStorm", land = "leviathanCoast", title = "Before the Storm", beats = new[]
{
    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(9865f, 323f), within = 220f, unless = "landmark|tideBell", line = "The harbour master counts the boats every morning and gets a different number. The bell is the one thing here we trust." },
    new Beat { name = "wait", seat = "the seat facing the bones", sky = "dry", sat = 12f, unless = "landmark|tideBell", line = "A clear sky. Out on the black sand, something bronze catches the light." },
    new Beat { name = "rain", site = "tideBell", within = 30f, sky = "wet", needs = "landmark|tideBell", line = "The rain comes in off the sea. The bell had rung before the first drop. Nobody was near it.", note = End },
} },
```
- Sight (optional): the tide bell rings once as rain begins (the bells chain, below, uses the same).
- Reward: `tideBell` (1/10 metal Dao), as now.
- Story check should prove: `told` near Tidewatch, `wait` clear, `rain` with the sky held to rain.

### 13. The Hunter Who Made It Back (`hunterBack`) — a cliff view
- People: a Gullwatch hunter (`towns`, at Gullwatch only).
- Places: "the seat above the ferry" (9260 E, -560 N), `coastBones` (secret).
```csharp
new Story { id = "hunterBack", land = "leviathanCoast", title = "The Hunter Who Made It Back", beats = new[]
{
    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(9735f, -165f), within = 200f, unless = "secret|coastBones", line = "One of them came back. Crawled up the beach west of here with half the sea still in his coat." },
    new Beat { name = "ferry", seat = "the seat above the ferry", sat = 10f, unless = "secret|coastBones", line = "West along the shore, above the tideline, a dark shape. The gulls will not land on it." },
    new Beat { name = "end", found = "coastBones", line = "He made it back. The scroll made it a little further.", note = End },
} },
```
- Reward: `coastBones` (`claimSecret`, manual of the frozen heart), as now.
- Story check should prove: `told` at Gullwatch, `ferry`, `end`. The two `point` gates keep this and Before the Storm
  apart.

### 14. The Gate at the Lowest Tide (`lowestTide`) — the small hours
- People: Du Zhanhun (`cast|duZhanhun`).
- Places: `hpDrownedGate` (hidden, needs its map).
- There is no tide in the game; the lowest water is set at 4:00 to 5:30 in the words only.
- Collision: `blankPlanks/debt` also answers Du Zhanhun once a sitting; the two show one after the other.
```csharp
new Story { id = "lowestTide", land = "leviathanCoast", title = "The Gate at the Lowest Tide", beats = new[]
{
    new Beat { name = "du", spoke = "cast|duZhanhun", needs = "cast|duZhanhun", unless = "hidden|hpDrownedGate", who = "Du Zhanhun", line = "There is a gate in the surf east of the black sand. No city. Go before dawn, when the water is lowest, and read what it still says." },
    new Beat { name = "found", found = "hpDrownedGate", line = "A city gate standing in the surf, and no city behind it." },
    new Beat { name = "low", site = "hpDrownedGate", within = 8f, from = 4f, until = 5.5f, verb = "look", ask = "Look at the lintel", needs = "hidden|hpDrownedGate", line = "The water is down. Barnacles on the lintel, grown in the shape of the old characters. You can nearly read them.", note = End },
} },
```
- Reward: `hpDrownedGate` (1/4 water Dao), as now.
- Story check should prove: `du`, `found`, `low` at 4.2 asked and pressed. The fishing step in QUESTS is dropped (a beat
  cannot notice fishing).

---

## 10 Valley of Wailing Souls (`soulValley`)

### 15. The Moon Oracle's Pool (`moonPool`) — look, then sit till dark
- People: Shen Yue, the Moon Oracle (`cast|shenYue`).
- Places: `reflectionlessPool` (landmark), "the seat among the plum trees" (-2450 E, 600 N).
```csharp
new Story { id = "moonPool", land = "soulValley", title = "The Moon Oracle's Pool", beats = new[]
{
    new Beat { name = "late", spoke = "cast|shenYue", needs = "cast|shenYue", unless = "landmark|reflectionlessPool", who = "Shen Yue", line = "You are late. The pool has been not showing you all morning." },
    new Beat { name = "look", site = "reflectionlessPool", within = 4f, verb = "look", ask = "Look into the pool", needs = "landmark|reflectionlessPool", line = "Sky, trees, the stones round the edge. Not you." },
    new Beat { name = "dusk", seat = "the seat among the plum trees", from = 17.5f, until = 20f, sat = 12f, after = "look", line = "The light goes. In the pool, the first star. Still not you." },
    new Beat { name = "again", spoke = "cast|shenYue", after = "dusk", who = "Shen Yue", line = "Now you know where you are not. That is half of knowing where you are.", note = End },
} },
```
- Reward: `reflectionlessPool` (landmark Dao), as now.
- Story check should prove: `late`, `look` pressed, `dusk` at 17.7, `again`. The water's look (sky, no player) is the
  builder's work order item 4; the words do not depend on it.

### 16. The Last Word (`lastWord`) — say nothing  — **Sight (optional)**
- Places: `weepingStele` (landmark), `hpLastWord` (hidden, needs its map), "the seat under the needles"
  (-1400 E, 2000 N).
```csharp
new Story { id = "lastWord", land = "soulValley", title = "The Last Word", beats = new[]
{
    new Beat { name = "stele", found = "weepingStele", unless = "hidden|hpLastWord", line = "Thousands of names, carved small. The wailing is loudest here, and it is not the wind." },
    new Beat { name = "read", site = "weepingStele", within = 3f, verb = "read", ask = "Read the names", needs = "landmark|weepingStele", unless = "hidden|hpLastWord", line = "Names, and no words with them. The mourners say the words are kept up the slope they do not climb." },
    new Beat { name = "stone", found = "hpLastWord", line = "Every last word in the valley, cut into one stone. It is covered, and there is still room." },
    new Beat { name = "quiet", seat = "the seat under the needles", sat = 20f, needs = "hidden|hpLastWord", line = "You say nothing. For a while, neither does the valley.", note = End },
} },
```
- Sight (optional): a wailing loop that swells within 60 m of the Stele (code-made now, owner's later; decision 18).
- Reward: `weepingStele` and `hpLastWord`, as now.
- Story check should prove: four PASS; `read` pressed.

---

## 11 Myriad Venom Jungle (`venomJungle`)

### 17. The Grandmother's Grandchildren (`grandchildren`) — a warning, then the lair from outside
- People: Lan Ruoxi, the Beast Tamer (`cast|lanRuoxi`); Shan Hu, Elder of the Kennels (`elder|shanHu`).
- Places: the lair `terror_venomJungle` ("a hollow tree large enough to hold a village").
```csharp
new Story { id = "grandchildren", land = "venomJungle", title = "The Grandmother's Grandchildren", beats = new[]
{
    new Beat { name = "lan", spoke = "cast|lanRuoxi", needs = "cast|lanRuoxi", unless = "lair|terror_venomJungle", who = "Lan Ruoxi", line = "Something bit her by the hollow tree. Small, fast, gone. One of the grandchildren, the kennel elder says." },
    new Beat { name = "shan", spoke = "elder|shanHu", after = "lan", who = "Shan Hu", line = "That one's grandmother bit a Core Formation once, and he lived. Barely. Every sting in this jungle comes from her in the end." },
    new Beat { name = "tree", site = "terror_venomJungle", within = 35f, after = "shan", line = "The hollow tree. Small things move in the bark, all of them going in.", note = End },
} },
```
- Reward: none; the fight, if taken, pays the terror's own drops.
- Story check should prove: `lan`, `shan` (hour 10), `tree` at the lair stand. Confirm `terror_venomJungle` is a site
  (as story 9).

### 18. Look Up (`lookUp`) — **waits on an owner model; do not build yet**
- Places: `vineEatenGate` (landmark), `hpHangedGarden` (hidden, needs its map).
- Waits on: a tree with a garden in its branches (owner decision 17: later). The draft is ready for that day.
```csharp
new Story { id = "lookUp", land = "venomJungle", title = "Look Up", beats = new[]
{
    new Beat { name = "gate", found = "vineEatenGate", line = "The name is gone under the vines. The sect says it never knew whose gate this was." },
    new Beat { name = "up", site = "hpHangedGarden", within = 8f, verb = "look", ask = "Look up", needs = "hidden|hpHangedGarden", line = "Up in the branches, beds, paths and a bench, a whole garden that never touched the ground.", note = End },
} },
```
- Reward: `vineEatenGate`, `hpHangedGarden`, as now.

### 19. The Body Cultivator Who Went Deep (`wentDeep`) — the long walk
- People: a Nineleaf townsperson (`towns`).
- Places: "the seat where the jungle stops" (4480 E, -6440 N), `jungleBones` (secret, far south-west).
- Gate: needs `jungleUrn`, so it follows `venomGoes` and never meets it.
```csharp
new Story { id = "wentDeep", land = "venomJungle", title = "The Body Cultivator Who Went Deep", beats = new[]
{
    new Beat { name = "told", spoke = "towns", needs = "secret|jungleUrn", unless = "secret|jungleBones", line = "He drank from every pool on the way in, to show us. We heard him laughing for a whole day." },
    new Beat { name = "edge", seat = "the seat where the jungle stops", sat = 10f, unless = "secret|jungleBones", line = "West of here the paths give out. Something out there smells of old medicine." },
    new Beat { name = "end", found = "jungleBones", line = "Poison touched him after all. His scroll fared better.", note = End },
} },
```
- Reward: `jungleBones` (`claimSecret`), as now.
- Story check should prove: `told`, `edge`, `end`.

---

## 12 The Thousand Isles (`thousandIsles`)

### 20. The Island That Breathes (`islandBreathes`) — watch one breath  — **Sight (optional)**
- People: a townsperson (`towns`).
- Places: `hpTurtleIsle` (hidden, needs its map), "the seat by the coral" (9560 E, -2230 N).
- Gate: needs `isleBones`, so it follows `diversPearl/told`.
```csharp
new Story { id = "islandBreathes", land = "thousandIsles", title = "The Island That Breathes", beats = new[]
{
    new Beat { name = "told", spoke = "towns", needs = "secret|isleBones", unless = "hidden|hpTurtleIsle", line = "The old fishermen bow to one island as they pass. Ask them which, and they say: watch." },
    new Beat { name = "found", found = "hpTurtleIsle", line = "Small and green and quiet. The water at its edge goes out when the tide comes in." },
    new Beat { name = "breath", seat = "the seat by the coral", sat = 30f, needs = "hidden|hpTurtleIsle", line = "You count. One slow rise, one slow fall, the length of a long breath. You find you have bowed.", note = End },
} },
```
- Sight (optional): the island rises and sinks a little over about 30 s; the builder's work order item 1 (make it big
  enough to see) comes first.
- Reward: `hpTurtleIsle` (1/4 Dao), as now.
- Story check should prove: three PASS. Seat wait is 30 s in play, 1 s under `-stories`.

### 21. The Unpainted Boards (`unpaintedBoards`) — dusk at the quay
- Places: `pearlQuay` (landmark), "the seat over the harbour" (9040 E, -2050 N).
- The harbour bell is a lone model, not a kept place, so QUESTS's "strike the bell" is left out (cannot be done by data).
```csharp
new Story { id = "unpaintedBoards", land = "thousandIsles", title = "The Unpainted Boards", beats = new[]
{
    new Beat { name = "quay", found = "pearlQuay", line = "Painted every colour a boat comes home in. Here and there, a board left bare." },
    new Beat { name = "bare", site = "pearlQuay", within = 6f, verb = "look", ask = "Look at the bare boards", needs = "landmark|pearlQuay", line = "Bare wood, worn smooth. People step round the painted boards, and stand on these." },
    new Beat { name = "dusk", seat = "the seat over the harbour", from = 17.5f, until = 19.5f, sat = 10f, needs = "landmark|pearlQuay", line = "The boats come in under the bell. In spring somebody will paint, and somebody will not.", note = End },
} },
```
- Reward: `pearlQuay`, as now.
- Story check should prove: three PASS. Check by eye that bare boards exist (QUESTS: builder change); if none, the
  `bare` beat must wait.

### 22. Touch the Nose for Luck (`touchNose`) — **waits on a figurehead model; do not build yet**
- People: a townsperson (`towns`).
- Places: `wreckPool` (landmark), at night 22:00 to 4:00.
- Waits on: a figurehead under the water (owner model, or Blender by code if the owner says).
```csharp
new Story { id = "touchNose", land = "thousandIsles", title = "Touch the Nose for Luck", beats = new[]
{
    new Beat { name = "told", spoke = "towns", needs = "landmark|pearlQuay", unless = "landmark|wreckPool", line = "The children dive to touch its nose for luck. So do we. At night, when they can't see." },
    new Beat { name = "night", site = "wreckPool", within = 6f, from = 22f, until = 4f, verb = "look", ask = "Reach down and touch the figurehead", needs = "landmark|wreckPool", line = "Cold, smooth, and worn bright by a great many hands. Nobody saw you.", note = End },
} },
```
- Reward: `wreckPool`, as now.

---

## 13 Ghostlight Fens (`ghostlightFens`)

### 23. Do Not Follow the Lights (`followLights`) — a warning you ignore  — **Sight (optional)**
- People: a Lampwick townsperson (`towns`).
- Places: "the seat on the south shore" (-800 E, -6220 N) at night, `fenBones` (secret, far south).
```csharp
new Story { id = "followLights", land = "ghostlightFens", title = "Do Not Follow the Lights", beats = new[]
{
    new Beat { name = "told", spoke = "towns", unless = "secret|fenBones", line = "We tell travellers one thing here. Do not follow the lights." },
    new Beat { name = "shore", seat = "the seat on the south shore", from = 20f, until = 4f, sat = 12f, unless = "secret|fenBones", line = "Off the shore road, small lights, one after another, going south. When you stop, they wait." },
    new Beat { name = "end", found = "fenBones", line = "They followed further than anyone has. The scroll is dry. The lights have gone.", note = End },
} },
```
- Sight (optional): a trail of glow points from the shore road to the remains, 20:00 to 4:00.
- Reward: `fenBones` (`claimSecret`), as now. Only Fens story with a `towns` beat.
- Story check should prove: three PASS (seat at 20.2).

### 24. The Face That Looks Up (`faceLooksUp`) — **waits on a sight; do not build until it is made**
- Places: `poolOfLights` (landmark) at night, `hpLanternBridge` (hidden, needs its map).
- Waits on: a lit town under the water at the Pool (a sight, or an owner picture), and the causeway fix (work order 4).
  Without the lit water the `look` line would describe something not there.
```csharp
new Story { id = "faceLooksUp", land = "ghostlightFens", title = "The Face That Looks Up", beats = new[]
{
    new Beat { name = "look", site = "poolOfLights", within = 5f, from = 20f, until = 4f, verb = "look", ask = "Look into the pool", needs = "landmark|poolOfLights", line = "A lamp-lit town on the bottom, people walking in it. One of them stands still, looking up at you." },
    new Beat { name = "bridge", found = "hpLanternBridge", line = "A bridge that ends in the middle of the fen. Its lamps point further on.", note = End },
} },
```
- Reward: `poolOfLights`, `hpLanternBridge`, as now.

### 25. Are You Him? (`areYouHim`) — at the lair, at night
- Places: the lair `terror_ghostlightFens` ("a sunken bridal shrine among the lights").
- QUESTS asked for two answers; the game has no choice in a story, so the player answers by walking on.
```csharp
new Story { id = "areYouHim", land = "ghostlightFens", title = "Are You Him?", beats = new[]
{
    new Beat { name = "bride", site = "terror_ghostlightFens", within = 35f, from = 19f, until = 5f, unless = "lair|terror_ghostlightFens", line = "At the edge of the lights, a woman in red. She turns to you as if she has been waiting. Are you him?" },
    new Beat { name = "no", site = "terror_ghostlightFens", within = 12f, from = 19f, until = 5f, verb = "look", ask = "Shake your head", after = "bride", line = "She looks past you, down the causeway, and goes on waiting.", note = End },
} },
```
- Reward: none; her fight pays the terror's own drops.
- Story check should prove: `bride` at 19.2, `no` pressed. Confirm the lair is a site (as story 9).

---

## 14 Fallen Battlefield (`fallenBattlefield`)

### 26. The Unrusted Sword (`unrustedSword`) — someone else's errand
- People: Wei Zhaoyan, the Nine-Spear Widow (`cast|weiZhaoyan`).
- Places: `swordGrave` (landmark), `fieldSword` (secret, the one unrusted sword).
```csharp
new Story { id = "unrustedSword", land = "fallenBattlefield", title = "The Unrusted Sword", beats = new[]
{
    new Beat { name = "wei", spoke = "cast|weiZhaoyan", needs = "cast|weiZhaoyan", unless = "secret|fieldSword", who = "Wei Zhaoyan", line = "Eight of my spears are in that grave, rusted to the haft. One sword there has no rust on it. I have never pulled it. You might." },
    new Beat { name = "grave", found = "swordGrave", unless = "secret|fieldSword", line = "More swords than there were dead. People keep bringing them." },
    new Beat { name = "sword", found = "fieldSword", line = "Bright to the point. Under the cord on the grip, a scroll somebody meant to be found." },
    new Beat { name = "again", spoke = "cast|weiZhaoyan", needs = "secret|fieldSword", who = "Wei Zhaoyan", line = "So it was waiting for somebody. Not me. Good.", note = End },
} },
```
- Reward: `swordGrave` and `fieldSword` (`claimSecret`, 4000 stones, the ten-thousand technique), as now.
- Story check should prove: four PASS.

### 27. What the General Would Not Lie Down For (`generalStands`) — a night battle seen
- People: Wei Zhaoyan (`cast|weiZhaoyan`).
- Places: the lair `terror_fallenBattlefield` ("the hill where his banner still stands").
- Collision: if `fieldSword` and the general are both done, Wei's two closing lines show one after the other once.
```csharp
new Story { id = "generalStands", land = "fallenBattlefield", title = "What the General Would Not Lie Down For", beats = new[]
{
    new Beat { name = "night", site = "terror_fallenBattlefield", within = 45f, from = 20f, until = 5f, unless = "lair|terror_fallenBattlefield", line = "At nightfall the hill fills with a battle nobody else can see. He is giving orders to men who are not there." },
    new Beat { name = "laid", spoke = "cast|weiZhaoyan", needs = "lair|terror_fallenBattlefield", who = "Wei Zhaoyan", line = "You laid him down. He lost twice, then. I hope he minded less the second time.", note = End },
} },
```
- Reward: none; the terror's own drops.
- Story check should prove: `night` at 20.2; `laid` needs the terror slain, which the tour may not bring about (LOOK);
  then prove it with a fight run, as QUESTS says.

### 28. The Standard-Bearer's Grave (`standardBearer`) — from banner to cairn
- Places: `lastBanner` (landmark), "the seat in the scarlet wood" (1000 E, -3700 N), `fieldCairn` (secret).
- `twoBanners` uses Feng Xiao at the banner, not the find, so no collision.
```csharp
new Story { id = "standardBearer", land = "fallenBattlefield", title = "The Standard-Bearer's Grave", beats = new[]
{
    new Beat { name = "banner", found = "lastBanner", unless = "secret|fieldCairn", line = "Somebody carried this up the hill. The banner stayed. So, somewhere near, did they." },
    new Beat { name = "wood", seat = "the seat in the scarlet wood", sat = 10f, needs = "landmark|lastBanner", unless = "secret|fieldCairn", line = "Below the wood, by the Generals' Mound, stones piled the length of a man." },
    new Beat { name = "end", found = "fieldCairn", line = "Their medicine, never opened. They did not stop to use it.", note = End },
} },
```
- Reward: `lastBanner` and `fieldCairn` (`claimSecret`, 3000 stones, 2 level-4 cores, a longevity pill), as now.
- Story check should prove: three PASS.

---

## 15 Cloudpiercer (`cloudpiercer`)

### 29. The Climber Without the Stair (`noStair`) — the impatient way
- People: a Seaward townsperson (`towns`, at Seaward only).
- Places: "the seat that sees the sea" (9480 E, 2140 N), `peakBones` (secret).
```csharp
new Story { id = "noStair", land = "cloudpiercer", title = "The Climber Without the Stair", beats = new[]
{
    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(9470f, 2130f), within = 200f, unless = "secret|peakBones", line = "The stair's for the patient, he said, and went up the cliff beside it. We watched him most of the morning." },
    new Beat { name = "sea", seat = "the seat that sees the sea", sat = 10f, unless = "secret|peakBones", line = "On the cliffs west of the stair, a ledge, and something glinting on the ledge above it." },
    new Beat { name = "end", found = "peakBones", line = "Nearly. His ring made the ledge above. He did not.", note = End },
} },
```
- Reward: `peakBones` (`claimSecret`, 6000 stones, 2 starsilver ore, a soul condensation pill), as now.
- Story check should prove: three PASS. Only Cloudpiercer story with a `towns` beat.

### 30. The Stair-Breaker's Foot (`stairBreaker`) — the landing, before and after
- Places: the lair `terror_cloudpiercer` ("the last landing below the summit"), `stairFoot` (landmark).
- `cupAtStair` asks `read` at `stairFoot`; this story only uses a plain beat there, after the terror is slain.
```csharp
new Story { id = "stairBreaker", land = "cloudpiercer", title = "The Stair-Breaker's Foot", beats = new[]
{
    new Beat { name = "landing", site = "terror_cloudpiercer", within = 35f, unless = "lair|terror_cloudpiercer", line = "The last landing below the summit. Scuffs on the edge, a hundred years of them, all going one way." },
    new Beat { name = "after", site = "stairFoot", within = 12f, needs = "lair|terror_cloudpiercer", line = "The climbers at the foot of the stair are looking up again. One of them is laughing.", note = End },
} },
```
- Reward: none; the terror's own drops.
- Story check should prove: `landing` PASS; `after` needs the terror slain (LOOK in the tour; prove by a fight run).

---

## 16 Southern Wilds (`southernWilds`)

### 31. The Watcher's Book (`watchersBook`) — read sixty years
- People: a Redcord Watch hunter (`towns`, at Redcord only).
- Places: `hpWatchersPlatform` (hidden, needs its map).
- `read` is asked within 6 m flat of the platform, so the player can read from the foot of the tree; no stand on the
  deck is needed. Check by eye that the book is placed (QUESTS: placed by the log, not yet seen).
- Collision: `lastRedCord/told` answers any townsperson until `wildsBones`; at Redcord both may show, one after the other.
```csharp
new Story { id = "watchersBook", land = "southernWilds", title = "The Watcher's Book", beats = new[]
{
    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(9030f, -4912f), within = 250f, unless = "hidden|hpWatchersPlatform", line = "Up in the oldest tree east of here there's a book. Sixty years of beasts, all in one hand. Read it. Don't add to it." },
    new Beat { name = "found", found = "hpWatchersPlatform", line = "A platform high in the tree. A stool, a bow, and a book." },
    new Beat { name = "read", site = "hpWatchersPlatform", within = 6f, verb = "read", ask = "Read the watcher's book", needs = "hidden|hpWatchersPlatform", line = "Page after page of beasts, each one dated and drawn small. The last page says only: \"Antlers. Did not draw it.\"", note = End },
} },
```
- Reward: `hpWatchersPlatform` (1/4 beast-taming Dao), as now. A read pays nothing (decision 8).
- Story check should prove: three PASS, `read` asked and pressed.

### 32. The Tamer Who Came South (`tamerSouth`) — crosses into Venom Jungle
- People: a Reedmere townsperson (`towns`, at Reedmere only); Lan Ruoxi (`cast|lanRuoxi`) in Venom Jungle, the tamer.
- Places: `wildsChest` (secret, the egg box at the water), "the seat in the reeds" (8060 E, -6440 N).
- Two `Story` entries share one id stem; the Venom one is a closing word only.
```csharp
new Story { id = "tamerSouth", land = "southernWilds", title = "The Tamer Who Came South", beats = new[]
{
    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(8200f, -6480f), within = 200f, unless = "secret|wildsChest", line = "A tamer from up north came looking for eggs no sect keeps. Left by the water in a hurry, and didn't take her box." },
    new Beat { name = "end", found = "wildsChest", line = "A padded box, empty of eggs, full of everything a tamer brings to keep them warm." },
    new Beat { name = "reeds", seat = "the seat in the reeds", sat = 12f, needs = "secret|wildsChest", line = "Something out in the reeds keeps its eggs warm without anyone's help. It did not like being helped.", note = End },
} },
new Story { id = "tamerSouthLan", land = "venomJungle", title = "The Tamer Who Came South", beats = new[]
{
    new Beat { name = "lan", spoke = "cast|lanRuoxi", needs = "secret|wildsChest", who = "Lan Ruoxi", line = "You found my box. Keep what's in it. I am not going back for it." },
} },
```
- Collision: `grandchildren/lan` also answers Lan Ruoxi until her lair is slain; both lines queue once.
- Reward: `wildsChest` (`claimSecret`, 4500 stones, 6 jade ginseng, 2 level-3 cores), as now.
- Story check should prove: southernWilds `told`, `end`, `reeds`; venomJungle `tamerSouthLan/lan` with `wildsChest` made.

### 33. The Face on the Idol (`faceOnIdol`) — dawn tracks
- Places: `beastAncestorIdol` (landmark), the lair `terror_southernWilds` ("the stump of the eldest tree").
```csharp
new Story { id = "faceOnIdol", land = "southernWilds", title = "The Face on the Idol", beats = new[]
{
    new Beat { name = "idol", found = "beastAncestorIdol", line = "An antlered head, older than the wood. Fresh meat at its feet. The beasts never take it." },
    new Beat { name = "dawn", site = "beastAncestorIdol", within = 12f, from = 5f, until = 7.5f, needs = "landmark|beastAncestorIdol", line = "Dawn. Last night's meat is gone. The tracks round the idol are not a beast's, and they are not a man's." },
    new Beat { name = "stump", site = "terror_southernWilds", within = 35f, after = "dawn", line = "The stump of the eldest tree. The same tracks, bigger, going round and round it.", note = End },
} },
```
- Reward: `beastAncestorIdol`, as now; the terror's own drops if fought.
- Story check should prove: `idol`, `dawn` at 5.2, `stump` at the lair.

### 34. What the Elder Is Given (`elderGiven`) — a bargain kept
- Places: "the seat before the Elder" (9480 E, -5140 N), `elderOfTrees` (landmark), `wildsHollow` (secret).
```csharp
new Story { id = "elderGiven", land = "southernWilds", title = "What the Elder Is Given", beats = new[]
{
    new Beat { name = "seat", seat = "the seat before the Elder", sat = 12f, unless = "secret|wildsHollow", line = "Nobody cuts so much as a twig from her. In return the wilds leave the outpost alone. That is the whole bargain." },
    new Beat { name = "tree", found = "elderOfTrees", unless = "secret|wildsHollow", line = "Hunters' knots low on the bark, six generations of them, each one over a hollow in the roots." },
    new Beat { name = "end", found = "wildsHollow", line = "Six generations of shares. One day, leave yours.", note = End },
} },
```
- Reward: `elderOfTrees` and `wildsHollow` (`claimSecret`, 5000 stones, a level-4 core, 2 purple lingzhi), as now.
- Story check should prove: three PASS. The hoard's stand (work order 4) only moves where the search is; no line changes.

---

## Chains across lands (each still needs the owner's yes: `QUESTS.md` "Chains across lands")

A beat's `needs` is asked of the engine, which knows finds in every land, so a chain is a few small `Story` entries in
different lands that each wait on a find elsewhere. They pay nothing.

### C1. The Sword That Never Rusted (`neverRusted`) — Fallen Battlefield, Kunlun, Azure
Builds on story 26. Needs nothing built.
```csharp
new Story { id = "neverRustedCliff", land = "kunlun", title = "The Sword That Never Rusted", beats = new[]
{
    new Beat { name = "cliff", site = "swordCliff", within = 30f, needs = "secret|fieldSword", line = "Every sword in this cliff has rusted. The one in the southern grave had not. Somebody kept it." },
} },
new Story { id = "neverRustedLu", land = "azureFoothills", title = "The Sword That Never Rusted", beats = new[]
{
    new Beat { name = "lu", spoke = "elder|luChangfeng", needs = "secret|fieldSword", who = "Lu Changfeng", line = "A sword that does not rust has been kept by somebody. Swords do not keep themselves.", note = End },
} },
```
- Check: kunlun `cliff` and azure `lu` with `fieldSword` made.

### C2. The Bells Nobody Rings (`bells`) — Kunlun, Frostpeak, Leviathan, Ghostlight Fens
Each land's bell story (8, 4, 12, and the built `serviceHours`) gets one more beat that only shows once the bell before
it is found. Words only; the sounds are each story's optional sight.
```csharp
new Story { id = "bellsFrost", land = "frostpeak", title = "The Bells Nobody Rings", beats = new[]
{
    new Beat { name = "lake", seat = "the seat by the frozen lake", sat = 15f, needs = "landmark|westwindBell", line = "The Westwind Bell rings for rain. This one rings for nothing anyone can name." },
} },
new Story { id = "bellsTide", land = "leviathanCoast", title = "The Bells Nobody Rings", beats = new[]
{
    new Beat { name = "tide", site = "tideBell", within = 20f, needs = "hidden|hpFrozenBell", line = "A bell in the ice, a bell in the turf, and now one in the sand. None of them has a rope." },
} },
new Story { id = "bellsFen", land = "ghostlightFens", title = "The Bells Nobody Rings", beats = new[]
{
    new Beat { name = "shrine", seat = "the seat facing the white arches", from = 20.5f, until = 3.5f, sky = "still", sat = 20f, needs = "landmark|tideBell", line = "Of all the bells nobody rings, this is the only one that keeps the hours.", note = End },
} },
```
- Collision: `bellsFrost/lake` and `bellRingsOnce/dawn` share the lake seat; the dawn one is gated to 5:30 to 7:00 and
  needs the hidden bell, so at dawn both may show, one after the other. Acceptable; or give `lake` `from = 8f, until = 18f`.
- Check: each with its needed find made.

### C3. The Ledger and the Debt (`ledgerDebt`) — Leviathan Coast and Red Dust
Uses the built `coinForDebt` (Debtors' Well) and the two harbour wanderers. New lines only.
```csharp
new Story { id = "ledgerDebtHarbour", land = "leviathanCoast", title = "The Ledger and the Debt", beats = new[]
{
    new Beat { name = "du", spoke = "cast|duZhanhun", needs = "hidden|hpDebtorsWell", who = "Du Zhanhun", line = "You have stood at the Debtors' Well. Then you know a debt to the dead is still a debt. I only collect from the living." },
    new Beat { name = "shang", spoke = "cast|shangYinniang", after = "du", who = "Shang Yinniang", line = "Salt from Saltgate, paid for in Saltash, owed in Tidewatch. Every road ends up in my book, sooner or later." },
} },
new Story { id = "ledgerDebtWell", land = "redDust", title = "The Ledger and the Debt", beats = new[]
{
    new Beat { name = "well", site = "hpDebtorsWell", within = 10f, needs = "cast|duZhanhun", line = "You think of the collector on the harbour. He would not take a coin from this well. Not even him.", note = End },
} },
```
- Collision: `blankPlanks/debt` and `lowestTide/du` also answer Du Zhanhun; once per sitting each, queued.
- Check: harbour `du`, `shang`; Red Dust `well` with Du Zhanhun met.

### C4. The Same Cup (`sameCup`) — Azure, Kunlun, Cloudpiercer — **waits on two small props**
The "impossible inheritance" chain, kept to a cup: the half-full cup of `cupStillWarm` seen again at the First Step and
the Well Into the Sky. Needs a cup prop at `hpFirstStep` and at `hpSkyWell` (Blender by code, or reuse the hermit's
cup). Without the props the lines would describe nothing, so do not build until they are placed. Owner's yes needed:
this one comes nearest to a larger tale, though it names no one and explains nothing.
```csharp
new Story { id = "sameCupStep", land = "kunlun", title = "The Same Cup", beats = new[]
{
    new Beat { name = "step", site = "hpFirstStep", within = 4f, verb = "look", ask = "Look at the cup", needs = "hidden|hpHermitsCave", line = "A cup beside the footprint, half full. Like the one in the hermit's cave. The tea is warm." },
} },
new Story { id = "sameCupWell", land = "cloudpiercer", title = "The Same Cup", beats = new[]
{
    new Beat { name = "well", site = "hpSkyWell", within = 4f, verb = "look", ask = "Look at the cup", needs = "hidden|hpFirstStep", line = "On the well's rim, the same cup. Still warm. Whoever drinks from it is always one step ahead.", note = End },
} },
```
- Collision: `downTheWell/look` also asks `look` at `hpSkyWell`; the first beat in the book is asked first, so the
  well's own look comes before the cup. Fine.

### C5. The traveller's journal — not drafted
Owner decision 16: left out (it would be new written lore that could compete with the main story).

---

## Self-check (2026-12-21)

- **Ids.** Every landmark, secret and hidden id above appears in `explore.ts` / `hiddenPlaces.ts` under the same land
  (checked by script against the dump of lands 05 to 16 plus `hpHermitsCave`, `hpDebtorsWell`, `luChangfeng`). Every
  seat name is in its land's `Regions/<land>.json`. Every person is in `HOME` or `sectElders.ts` for the land the beat is
  in, except the deliberate cross-land beats (C1 Lu Changfeng in Azure, 32 Lan Ruoxi in Venom), which are in their own
  land's entry. Lair ids follow the builder's `terror_<land>`; whether `Sites.Find` returns them is the one thing not
  yet seen in a run (stories 9, 17, 25, 27, 30, 33): the first land session to build one should check it first.
- **One person, one place.** Named people only speak where they stand (`spoke` is wherever they are met). Where two
  stories answer the same person or the same townsperson, the draft says so; all such pairs are gated so they rarely
  meet, and when they do the lines queue, never overlap.
- **Rewards.** No draft adds a payout. Every reward line names an engine find that already pays once, and the items
  quoted are the data's own. Same rule as the 31 built.
- **Read aloud.** Lines were kept short, plain and in the built stories' voice (present tense for what is seen, one
  thought per sentence, people speaking as their titles suggest). Changed while checking: Wei Zhaoyan no longer speaks
  of a husband (not in her data); the Drowned Gate uses its own barnacle lore instead of an invented second board; the
  watcher's book no longer names its writer; the bells' lines no longer claim the snow stops in the sky (the hidden
  place's lore says it, the words say it, the weather is not changed).
- **Not used.** No main story, Upper Lands or World Below content; no new item, currency, save field or verb.

## What needs an owner decision

- The four chains (C1 to C4) need the owner's yes, as `QUESTS.md` already says; C4 also needs two cup props.
- Story 18 (Look Up) waits on the hanging-garden tree (decision 17: later).
- Story 22 (Touch the Nose) waits on a figurehead model (owner's, or Blender by code if the owner says).
- Story 24 (The Face That Looks Up) waits on a lit town under the Pool of Lights (a sight, or the owner's picture).

## What the game cannot do yet (and how the drafts work round it)

- No choice of answers in a story (Are You Him? answers by a single "shake your head").
- No beat for fishing, gathering or a fight (dropped from Lowest Tide and A Stone for Every One-style steps).
- `ring`/`read`/`look` only at kept places, so the Isles harbour bell cannot be struck.
- Sounds and moving things (bell tones, the swords' hum, the wailing, the turtle's breath, the fen lights, the sage's
  fog) are sights to be written in `Stories.cs`; every story that uses one reads and works without it.
- The story check cannot make a terror slain, so `generalStands/laid` and `stairBreaker/after` need a fight run.
