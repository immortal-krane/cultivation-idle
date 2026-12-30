// The 31 side stories the owner said to build first (unity/out/handover/world-overhaul/QUESTS.md, "Build first") and,
// for lands 5 to 16, 33 more from QUEST-DRAFTS.md beside it, as data for Stories.cs.
// Every find, search and meeting in them is the engine's own and pays what it always paid, once; these beats only add
// the words around it and the hour it is best seen at. The townsfolk already carry each secret's hint
// (src/data/explore.ts); a beat marked spoke = "towns" is the next thing they say after it.
//
// Ids: kept places as the plans and the website name them; seats by the name Acts shows (check each against the
// built land: INTEGRATE.md). Points are east and north as the plans write them.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Stories
    {
        const string End = "A tale of this land";
        /// <summary>The loose stone in the floor of the Dead King's Sundial: 7.2 m out from its middle (7060, -2560), where the dial's own shadow lies at noon (DayHours.cs, the sun of the day).</summary>
        static readonly Vector2 DialStoneAt = new Vector2(7056.4f, -2553.8f);

        static readonly Story[] First = // and the small ones after them: Book, in Stories.Things.cs
        {
            // ================================================================ Azure Foothills
            new Story { id = "cupStillWarm", land = "azureFoothills", title = "The Cup Still Warm", beats = new[]
            {
                new Beat { name = "mouth", found = "hpHermitsCave", line = "Further in, a little warmth, and the smell of tea." },
                new Beat { name = "sit", needs = "hidden|hpHermitsCave", site = "hpHermitsCave", within = 3f, line = "A mat, a bowl, a cup half full. The tea is warm. Nobody has lived here for a long time.", note = End },
            } },
            new Story { id = "huaLianRope", land = "azureFoothills", title = "Hua Lian's Rope", beats = new[]
            {
                new Beat { name = "needles", seat = "the seat among the stone needles", sat = 10f, unless = "cast|huaLian", line = "Somewhere below the needles a rope creaks. Somebody is climbing down where there is no path." },
                new Beat { name = "met", spoke = "cast|huaLian", needs = "cast|huaLian", who = "Hua Lian", line = "The best leaves grow where nobody can stand. So I hang." },
                new Beat { name = "herb", spoke = "cast|huaLian", needs = "cast|huaLian", after = "met", who = "Hua Lian", line = "You picked that one by the root. Good. It will grow back.", note = End },
            } },

            // ================================================================ Willowmere Plains
            new Story { id = "firstBowl", land = "willowmere", title = "The First Bowl", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|willowUrn", line = "They set the bowl down before the sun is up. By the time it is high, she has eaten." },
                new Beat { name = "dawn", site = "riceMother", within = 14f, from = 6f, until = 7f, needs = "landmark|riceMother", unless = "secret|willowUrn", line = "A bowl of rice at her feet, still steaming. Nobody is about." },
                new Beat { name = "end", found = "willowUrn", line = "Behind her, a hollow of old bowls, each one clean.", note = End },
            } },
            new Story { id = "millGrinds", land = "willowmere", title = "What the Mill Grinds", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|willowChest", line = "The miller never sold flour on a dry day. He said the river paid him then." },
                new Beat { name = "dawn", site = "hpMillersWheel", within = 25f, from = 5.5f, until = 7.5f, unless = "secret|willowChest", line = "The stones are grinding. Nobody is inside. Flour drifts out of the door." },
                new Beat { name = "wheel", found = "hpMillersWheel", line = "The wheel turns over dry grass. Wherever the river went, the brook to the west still runs." },
                new Beat { name = "end", found = "willowChest", line = "Sunk by the willow root, where the river always comes back.", note = End },
            } },

            // ================================================================ Blackwind Marsh
            new Story { id = "trimsLamp", land = "blackwindMarsh", title = "Who Trims the Lamp", beats = new[]
            {
                new Beat { name = "ferryman", spoke = "cast|muChengfeng", needs = "cast|muChengfeng", unless = "hidden|hpReedShrine", who = "Mu Chengfeng", line = "There is a lamp in the reeds, a little north-west of here. At the third hour it goes out, and then it does not." },
                new Beat { name = "dark", site = "hpReedShrine", within = 20f, from = 2.75f, until = 3.25f, line = "The lamp goes out. For a breath the marsh is black. Then it burns again, and nobody has come." },
                new Beat { name = "seat", seat = "the seat in the reeds", from = 2.5f, until = 4f, sat = 15f, needs = "hidden|hpReedShrine", line = "The lamp burns on across the water. Whoever trims it does it in the dark hour.", note = End },
            } },
            new Story { id = "scoutsCache", land = "blackwindMarsh", title = "The Scout's Cache", beats = new[]
            {
                new Beat { name = "lotus", spoke = "cast|heiYao", unless = "secret|marshCairn", who = "Hei Yao", line = "Scouts do not sleep in water. Look for the one dry place, and you have found their bed." },
                new Beat { name = "seat", seat = "the seat above the red road", sat = 8f, unless = "secret|marshCairn", line = "Out over the reeds, one rise stands dry. Stones are piled on it, too neatly for the marsh." },
                new Beat { name = "end", found = "marshCairn", line = "A scout's cache, packed for a night that never came.", note = End },
            } },

            // ================================================================ Red Dust Crossroads
            new Story { id = "coinForDebt", land = "redDust", title = "A Coin for a Debt", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "hidden|hpDebtorsWell", line = "Owe the city and you pay the city. Owe a dead man, and you walk out past the south-west gate." },
                new Beat { name = "end", found = "hpDebtorsWell", line = "Coins to the brim. The well asks nothing of your purse. It only keeps what was owed.", note = End },
            } },
            new Story { id = "tollKeeper", land = "redDust", title = "The Toll-Keeper's Last Day", beats = new[]
            {
                new Beat { name = "milestone", found = "milestoneOfRoads", line = "Every road on the stone is worn, but one: the road to the customs house is cut fresh, as if somebody kept it." },
                new Beat { name = "banners", found = "caravanBanners", unless = "secret|customsChest", line = "The last banner on the line belongs to no caravan. It is the toll fort's own." },
                new Beat { name = "house", found = "oldCustomsHouse", unless = "secret|customsChest", line = "The last page of the ledger is in two hands. The second one writes \"paid\" and nothing else." },
                new Beat { name = "end", found = "customsChest", line = "His last day's takings, counted and tied. He meant to hand them in.", note = End },
            } },
            new Story { id = "ledgerDebtWell", land = "redDust", title = "The Ledger and the Debt", beats = new[] // begins on Leviathan Coast: ledgerDebtHarbour
            {
                new Beat { name = "well", site = "hpDebtorsWell", within = 13f, verb = "look", ask = "Look at the coins", needs = "cast|duZhanhun", line = "The collector in Tidewatch would not take a coin out of this well. Not even him.", note = End },
            } },

            // ================================================================ Ember Wastes
            new Story { id = "glassRemembers", land = "emberWastes", title = "What the Glass Remembers", beats = new[]
            {
                new Beat { name = "forge", spoke = "cast|anQiyue", needs = "cast|anQiyue", unless = "hidden|hpGlassField", who = "An Qiyue", line = "Sand turns to glass at one heat only. Out on the ash plain somebody reached it twice, standing still." },
                new Beat { name = "crater", found = "glassCrater", line = "The crater is glass to the rim. Further west, they say, the glass has footprints in it." },
                new Beat { name = "seat", seat = "the seat on the ash plain", sat = 12f, needs = "hidden|hpGlassField", line = "Two duellists, one fire, and the plain kept all of it.", note = End },
            } },
            new Story { id = "firstHiding", land = "emberWastes", title = "The First Hiding Place", beats = new[]
            {
                new Beat { name = "gao", spoke = "elder|gaoBai", unless = "secret|emberChest", who = "Gao Bai", line = "Every furnace master hides something in their first furnace. I did. So did whoever built that one." },
                new Beat { name = "wen", spoke = "elder|wenShuyi", unless = "secret|emberChest", who = "Wen Shuyi", line = "The first furnace is the cold one by the old road. Nobody fires it. Nobody needs to." },
                new Beat { name = "end", found = "emberChest", line = "Somebody's first furnace, and somebody's first hiding place.", note = End },
            } },
            new Story { id = "yearlyMeasuring", land = "emberWastes", title = "The Yearly Measuring", beats = new[]
            {
                new Beat { name = "pei", spoke = "elder|peiRuolan", unless = "secret|emberCairn", who = "Pei Ruolan", line = "We measure the giant every spring. A finger's width a century, toward the town. The surveyor leaves the figures on the ridge for the next one." },
                new Beat { name = "giant", found = "ashColossus", unless = "secret|emberCairn", line = "Eyes shut, hands on his knees. Nearer the town than the old maps put him." },
                new Beat { name = "pass", seat = "the seat at the top of the south pass", sat = 10f, needs = "landmark|ashColossus", unless = "secret|emberCairn", line = "From up here you can see the giant and the town at once. The gap does look smaller. On the ridge above you, a cairn." },
                new Beat { name = "end", found = "emberCairn", line = "This year's figures, in a careful hand, left for next year's surveyor. Nobody else will read them.", note = End },
            } },
            new Story { id = "cutTheirOwn", land = "emberWastes", title = "The Ones Who Came to Cut Their Own", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", needs = "landmark|glassCrater", unless = "secret|emberBones", line = "Shards pay well. The ones who go out to cut their own, we stop counting after a while." },
                new Beat { name = "glass", site = "glassCrater", within = 25f, verb = "look", ask = "Look at the glass", needs = "landmark|glassCrater", unless = "secret|emberBones", line = "Chips where somebody cut a shard. Then more chips, further out, all going east." },
                new Beat { name = "end", found = "emberBones", line = "He came to cut his own. He found a seam instead, and kept digging.", note = End },
            } },
            new Story { id = "teaHundredPills", land = "emberWastes", title = "Tea at the Hundred Pills", beats = new[]
            {
                new Beat { name = "wen", spoke = "elder|wenShuyi", needs = "secret|emberChest", who = "Wen Shuyi", line = "You found his hiding place. Sit. Drink. It is only tea. Probably." },
                new Beat { name = "gao", spoke = "elder|gaoBai", after = "wen", who = "Gao Bai", line = "She put something in it. She always does. It will do you good, which is worse." },
                new Beat { name = "pei", spoke = "elder|peiRuolan", after = "gao", needs = "secret|emberCairn", who = "Pei Ruolan", line = "The leaves are from my terrace. I told them you were coming.", note = End },
            } },

            // ================================================================ Frostpeak
            new Story { id = "cairnsEnd", land = "frostpeak", title = "Where the Cairns End", beats = new[]
            {
                new Beat { name = "walker", spoke = "cast|baiLuoxue", needs = "cast|baiLuoxue", unless = "secret|frostCairn", who = "Bai Luoxue", line = "The cold? I stopped counting it. Count the cairns. Every one is a climb somebody came back from." },
                new Beat { name = "pass", seat = "the seat at the top of the pass", sat = 10f, unless = "secret|frostCairn", line = "Down the ridge to the east, one more cairn, higher than the rest." },
                new Beat { name = "end", found = "frostCairn", line = "The top of a climb somebody survived. Now you have too.", note = End },
            } },
            new Story { id = "talismanHeld", land = "frostpeak", title = "The Talisman That Did Not Fail", beats = new[]
            {
                new Beat { name = "abbot", spoke = "elder|kongJue", unless = "secret|frostHollow", who = "Kong Jue", line = "Disciples bury their failures in the split pine. Some bury what worked, and say it failed." },
                new Beat { name = "iron", spoke = "elder|moGang", unless = "secret|frostHollow", who = "Mo Gang", line = "Lightning split that pine on the west ridge. It will not do it twice. Everything else up here would." },
                new Beat { name = "pine", found = "thunderSplitPine", line = "Talismans in every crack of the bark, burnt through. The stump beside it has not been touched." },
                new Beat { name = "end", found = "frostHollow", line = "These ones did not fail.", note = End },
            } },
            new Story { id = "bellRingsOnce", land = "frostpeak", title = "The Bell That Rings Once", beats = new[]
            {
                new Beat { name = "jing", spoke = "elder|jingYuan", unless = "hidden|hpFrozenBell", who = "Jing Yuan", line = "I ring the dawn bell with my fist. The one in the ice rings itself, once, when it likes. It has never liked me." },
                new Beat { name = "found", found = "hpFrozenBell", line = "A temple bell, frozen into the lake at a tilt, its crown out in the air, as if it went in ringing." },
                new Beat { name = "dawn", seat = "the seat by the frozen lake", from = 5.5f, until = 7f, sky = "still", sat = 15f, needs = "hidden|hpFrozenBell", line = "Dawn. From the ice, one note, low and long. Until it ends, nothing on the lake moves.", note = End },
            } },
            new Story { id = "sagesBreath", land = "frostpeak", title = "The Sage's Breath", beats = new[]
            {
                new Beat { name = "abbot", spoke = "elder|kongJue", needs = "secret|frostHollow", unless = "landmark|frozenSage", who = "Kong Jue", line = "The man in the ice is dead. I have said so for forty years. Do not go and look on a clear night." },
                new Beat { name = "night", site = "frozenSage", within = 15f, from = 21f, until = 4f, sky = "still", needs = "landmark|frozenSage", line = "On the inside of the ice, a little fog where his mouth is. It clears. It comes again." },
                new Beat { name = "pines", seat = "the seat among the snow pines", from = 21f, until = 4f, sky = "still", sat = 15f, after = "night", line = "The abbot is right. He is dead. You sit here until you believe it.", note = End },
            } },
            new Story { id = "bellsFrost", land = "frostpeak", title = "The Bells Nobody Rings", beats = new[] // then bellsTide, then bellsFen
            {
                new Beat { name = "lake", seat = "the seat by the frozen lake", from = 8f, until = 18f, sat = 15f, needs = "landmark|westwindBell", line = "The Westwind Bell rings for rain. The one in this ice, they say, rings for nothing anyone can name." },
            } },

            // ================================================================ Kunlun Highlands
            new Story { id = "nameFaceDown", land = "kunlun", title = "The Name Face Down", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "landmark|kunlunGate", line = "Never turn the name board over. Not even to read it." },
                new Beat { name = "board", site = "kunlunGate", within = 2.5f, verb = "look", ask = "Look at the name board", needs = "landmark|kunlunGate", line = "Face down in the grass. Nobody has turned it over. You do not either." },
                new Beat { name = "end", found = "kunlunHollow", line = "The gatekeepers kept this for the day the gate fell.", note = End },
            } },
            new Story { id = "stoneForEach", land = "kunlun", title = "A Stone for Every One", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|kunlunCairn", line = "Strike it rich and you climb. One stone, on top. Nobody tells you which cairn. You'll know." },
                new Beat { name = "end", found = "kunlunCairn", line = "A stone for every rich vein, and something under the first of them.", note = End },
            } },
            new Story { id = "wentRound", land = "kunlun", title = "The Disciple Who Went Round", beats = new[]
            {
                new Beat { name = "cliff", found = "swordCliff", unless = "secret|kunlunBones", line = "Swords to the hilt in the rock, a row of them. Count them against the halls below, and one is missing." },
                new Beat { name = "step", found = "hpFirstStep", unless = "secret|kunlunBones", line = "A footprint in the rock, facing up. Whoever ran did not come this way. Their tracks go on north and east." },
                new Beat { name = "end", found = "kunlunBones", line = "He ran with the sect's manual instead of his sword. Somebody should have it now.", note = End },
            } },
            new Story { id = "swordsHum", land = "kunlun", title = "The Swords Still Hum", beats = new[]
            {
                new Beat { name = "close", site = "swordCliff", within = 30f, needs = "landmark|swordCliff", line = "Close under the swords, a low hum, like breath drawn over a blade." },
                new Beat { name = "quarry", seat = "the seat over the quarry", sat = 12f, after = "close", line = "Even from here, under the wind, you can hear them. They are still waiting for the enemy to climb.", note = End },
            } },
            new Story { id = "bellPutDown", land = "kunlun", title = "The Bell Put Down", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", needs = "secret|kunlunCairn", unless = "landmark|westwindBell", line = "When the old bell rings, you put your pick down. Nobody rings it. That's the point." },
                new Beat { name = "rain", seat = "the seat where the bell can be heard", sky = "wet", sat = 12f, unless = "landmark|westwindBell", line = "Rain comes in from the west. Somewhere out on the turf, one deep note. Every ram on the hill lifts its head." },
                new Beat { name = "bell", found = "westwindBell", line = "Bronze, three men high, and no clapper in it. Nothing here could have struck it.", note = End },
            } },

            // ================================================================ Mirage Sands
            new Story { id = "herShoulder", land = "mirageSands", title = "From Her Shoulder", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|sandUrn", line = "Dig at her back and she turns her head. That is what the diggers said. None of them dug long." },
                new Beat { name = "seat", seat = "the seat at the watcher's shoulder", sat = 10f, unless = "secret|sandUrn", line = "From here she looks at the oasis. The sand at her back is the only place she cannot see." },
                new Beat { name = "end", found = "sandUrn", line = "Buried where she cannot see.", note = End },
            } },
            new Story { id = "secondOasis", land = "mirageSands", title = "The Second Oasis", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|sandBones", line = "If you see a second oasis past the first one, look away and count to a hundred." },
                new Beat { name = "palms", seat = "the seat under the date palms", sat = 12f, from = 11f, until = 15f, unless = "secret|sandBones", line = "Past the last well, the air shivers. For a moment there is water out there too. You count to a hundred." },
                new Beat { name = "end", found = "sandBones", line = "His water skin is still full. He never needed it.", note = End },
            } },
            new Story { id = "noonTomb", land = "mirageSands", title = "Noon at the Tomb", beats = new[]
            {
                new Beat { name = "noon", site = "deadKingsDial", within = 12f, from = 11.75f, until = 12.5f, needs = "landmark|deadKingsDial", line = "Noon. The ring goes quiet. Something in it pulls at you, west and a little south, toward nothing you can see." },
                new Beat { name = "stone", point = true, en = DialStoneAt, within = 2.4f, from = 11.75f, until = 12.5f, needs = "landmark|deadKingsDial", verb = "look", ask = "Lift the stone in the shadow", line = "It comes up easily. Three marks are cut underneath: a sun, a road going west and a little south, and a door." },
                new Beat { name = "midnight", site = "deadKingsDial", within = 12f, from = 23.75f, until = 0.5f, needs = "landmark|deadKingsDial", line = "No sun, and still the stones throw shadows. Tonight they point somewhere else." },
                new Beat { name = "tomb", site = "terror_mirageSands", unless = "lair|terror_mirageSands", within = 30f, from = 11.5f, until = 13f, after = "noon", line = "This is where noon was pulling. A tomb mouth, open in the sand. In an hour, they say, you would not find it.", note = End },
            } },
            new Story { id = "sameWell", land = "mirageSands", title = "Same Well, Both Sides", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", needs = "secret|sandBones", unless = "secret|sandChest", line = "Tomb guards drink at the third well. So do the robbers. Nobody asks, and the water does not tell." },
                new Beat { name = "ferry", spoke = "towns", point = true, en = new Vector2(7985f, -2830f), within = 200f, after = "told", unless = "secret|sandChest", line = "Robbers? They come over from Ninewells with nothing and go back with nothing. Whatever they carry, they put it down along the shore, south-east of here." },
                new Beat { name = "end", found = "sandChest", line = "Down in the reeds, where no guard wades. A bundle, with a lucky charm on top.", note = End },
            } },
            new Story { id = "nineWells", land = "mirageSands", title = "The Nine Wells", beats = new[] // where the wells stand in the built land; the numbers are the plan's (Regions/mirageSands.json, well1 to well9)
            {
                new Beat { name = "first", point = true, en = new Vector2(6420.3f, -3742.7f), within = 5f, verb = "look", ask = "Drink from the first well", line = "Soft water. It tastes like the inside of a teapot that never held tea." },
                new Beat { name = "second", point = true, en = new Vector2(6623.5f, -3752.6f), within = 5f, verb = "look", ask = "Drink from the second well", line = "The rope has worn nine grooves in the kerb. Yours falls into the deepest one by itself." },
                new Beat { name = "third", point = true, en = new Vector2(6308.6f, -3757.7f), within = 5f, verb = "look", ask = "Drink from the third well", line = "Good water. Two people at the edge are taking great care not to look at each other." },
                new Beat { name = "fourth", point = true, en = new Vector2(6550.5f, -3770f), within = 5f, verb = "look", ask = "Drink from the fourth well", line = "Flat, and warm from the sun. The people of the bazaar drink it all day and praise the others." },
                new Beat { name = "fifth", point = true, en = new Vector2(6723.3f, -3797.6f), within = 5f, verb = "look", ask = "Drink from the fifth well", line = "This one is for the camels. It is the best of the nine. The camels watch you find out." },
                new Beat { name = "sixth", point = true, en = new Vector2(6277.6f, -3622.9f), within = 5f, verb = "look", ask = "Drink from the sixth well", line = "The bucket comes up with a date leaf in it. Everybody here says that brings luck. There are a great many leaves." },
                new Beat { name = "seventh", point = true, en = new Vector2(6343.2f, -3563.7f), within = 5f, verb = "look", ask = "Drink from the seventh well", line = "Iron, and cellar, and a little of violets. Somebody is watching from a window. You smile." },
                new Beat { name = "eighth", point = true, en = new Vector2(6715.6f, -3522.2f), within = 5f, verb = "look", ask = "Drink from the eighth well", line = "So cold that it aches behind your ears. People walk across the whole town for this one." },
                new Beat { name = "ninth", point = true, en = new Vector2(6715.9f, -3605.9f), within = 5f, verb = "look", ask = "Drink from the ninth well", line = "The furthest down. You count to nine before the bucket touches water." },
            } },
            new Story { id = "facesOasis", land = "mirageSands", title = "Faces to the Oasis", beats = new[]
            {
                new Beat { name = "gate", found = "halfBuriedGate", line = "More of it shows this year. The oldest guide in Ninewells says she walked under it once." },
                new Beat { name = "lintel", site = "halfBuriedGate", within = 13f, verb = "look", ask = "Look under the lintel", needs = "landmark|halfBuriedGate", line = "Sand to its shoulders. It was built for loaded camels to walk under, and every one that did was going to the oasis." },
                new Beat { name = "caravan", found = "hpBuriedCaravan", line = "Buried standing, every face turned to the oasis. They arrived. The sand did not let them go in." },
                new Beat { name = "green", seat = "the seat where the green begins", sat = 12f, needs = "hidden|hpBuriedCaravan", line = "The gate, the dune, and now the first green. One road, and this is where it was going. Somebody should finish walking it.", note = End },
            } },

            // ================================================================ Leviathan Coast
            new Story { id = "thirdTry", land = "leviathanCoast", title = "It Gives on the Third Try", beats = new[]
            {
                new Beat { name = "ledger", spoke = "cast|shangYinniang", needs = "cast|shangYinniang", unless = "secret|coastChest", who = "Shang Yinniang", line = "Storm chests are priced on the third try. The first two, the sea is still holding on." },
                new Beat { name = "chest", site = "coastChest", hold = 2, line = "It does not give." },
                new Beat { name = "end", found = "coastChest", line = "On the third try, the sea lets go.", note = End },
            } },
            new Story { id = "blankPlanks", land = "leviathanCoast", title = "The Blank Planks", beats = new[]
            {
                new Beat { name = "ledger", spoke = "cast|shangYinniang", needs = "cast|shangYinniang", who = "Shang Yinniang", line = "Every plank on the pier is a crew that did not come back. Read them, if you like. The new ones are still blank." },
                new Beat { name = "debt", spoke = "cast|duZhanhun", needs = "cast|duZhanhun", who = "Du Zhanhun", line = "A blank plank is a debt nobody has written down yet. I wait for those." },
                new Beat { name = "pier", found = "tidewatchPier", line = "Names cut into the old planks. The newest planks have nothing on them yet." },
                new Beat { name = "dusk", seat = "the seat over the harbour", sat = 10f, from = 17.5f, until = 19.5f, needs = "landmark|tidewatchPier", line = "The boats come in at dusk. You count them. So does the pier.", note = End },
            } },
            new Story { id = "beforeStorm", land = "leviathanCoast", title = "Before the Storm", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(9865f, 323f), within = 220f, unless = "landmark|tideBell", line = "The harbour master counts the boats every morning and gets a different number. The bell is the one thing here we trust." },
                new Beat { name = "wait", seat = "the seat facing the bones", sky = "dry", sat = 12f, unless = "landmark|tideBell", line = "A clear sky. Out on the black sand, something bronze catches the light." },
                new Beat { name = "rain", site = "tideBell", within = 30f, sky = "wet", needs = "landmark|tideBell", line = "The rain comes in off the sea. The bell had rung before the first drop. Nobody was near it.", note = End },
            } },
            new Story { id = "hunterBack", land = "leviathanCoast", title = "The Hunter Who Made It Back", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(9735f, -165f), within = 200f, unless = "secret|coastBones", line = "One of them came back. Crawled up the beach west of here with half the sea still in his coat." },
                new Beat { name = "ferry", seat = "the seat above the ferry", sat = 10f, unless = "secret|coastBones", line = "West along the shore, a long way off, there is one place above the tideline where the gulls will not land." },
                new Beat { name = "end", found = "coastBones", line = "He made it back. The scroll made it a little further.", note = End },
            } },
            new Story { id = "lowestTide", land = "leviathanCoast", title = "The Gate at the Lowest Tide", beats = new[]
            {
                new Beat { name = "du", spoke = "cast|duZhanhun", needs = "cast|duZhanhun", unless = "hidden|hpDrownedGate", who = "Du Zhanhun", line = "There is a gate in the surf south of the black sand. No city. Go before dawn, when the water is lowest, and read what it still says." },
                new Beat { name = "found", found = "hpDrownedGate", line = "A city gate standing in the surf, and no city behind it." },
                new Beat { name = "low", site = "hpDrownedGate", within = 40f, dry = true, from = 4f, until = 5.5f, verb = "look", ask = "Look at the piers", needs = "hidden|hpDrownedGate", line = "The water is down. Barnacles on the piers, grown in the shape of the old characters. You can nearly read them.", note = End },
            } },
            new Story { id = "bellsTide", land = "leviathanCoast", title = "The Bells Nobody Rings", beats = new[]
            {
                new Beat { name = "tide", site = "tideBell", within = 20f, needs = "hidden|hpFrozenBell", line = "First the bell in the ice, and now one hung between two ribs. Nobody rings this one either." },
            } },
            new Story { id = "ledgerDebtHarbour", land = "leviathanCoast", title = "The Ledger and the Debt", beats = new[] // ends at the well: ledgerDebtWell
            {
                new Beat { name = "du", spoke = "cast|duZhanhun", needs = "hidden|hpDebtorsWell", who = "Du Zhanhun", line = "You have stood at the Debtors' Well. Then you know a debt to the dead is still a debt. I only collect from the living." },
                new Beat { name = "shang", spoke = "cast|shangYinniang", after = "du", needs = "cast|shangYinniang", who = "Shang Yinniang", line = "Salt from Saltgate, paid for in Saltgrass, owed in Tidewatch. Every road ends up in my book, sooner or later." },
            } },

            // ================================================================ Valley of Wailing Souls
            new Story { id = "countStones", land = "soulValley", title = "Count the Stones", beats = new[]
            {
                new Beat { name = "circle", seat = "the seat that faces the Circle", sat = 10f, needs = "landmark|inwardCircle", unless = "secret|soulStones", line = "Twelve stones lean in toward the middle. One stands outside them, facing away." },
                new Beat { name = "hua", spoke = "elder|huaMian", unless = "secret|soulStones", who = "Hua Mian", line = "Turn left at the third stone." },
                new Beat { name = "end", found = "soulStones", line = "Thirteen. The masters were right.", note = End },
            } },
            new Story { id = "masterEdge", land = "soulValley", title = "The Master Who Went to the Edge", beats = new[]
            {
                new Beat { name = "xuan", spoke = "elder|xuanJi", unless = "secret|soulUrn", who = "Xuan Ji", line = "One of ours went to the edge of the valley to watch the qi run backwards. We kept the hall door open for her." },
                new Beat { name = "lin", spoke = "elder|linShou", unless = "secret|soulUrn", who = "Lin Shou", line = "Her last chart stops at the valley's rim. The stars on it are all in the wrong places. That was the point." },
                new Beat { name = "end", found = "soulUrn", line = "Her notes end in the middle of a line.", note = End },
            } },
            new Story { id = "moonPool", land = "soulValley", title = "The Moon Oracle's Pool", beats = new[]
            {
                new Beat { name = "late", spoke = "cast|shenYue", needs = "cast|shenYue", unless = "landmark|reflectionlessPool", who = "Shen Yue", line = "You are late. The pool has been not showing you all morning." },
                new Beat { name = "look", site = "reflectionlessPool", within = 10f, verb = "look", ask = "Look into the pool", needs = "landmark|reflectionlessPool", line = "You lean out over it. The water is clear and perfectly still, and you are not in it." },
                new Beat { name = "dusk", site = "reflectionlessPool", within = 12f, from = 17.5f, until = 20f, after = "look", line = "The light goes, and you look once more. Still not you." },
                new Beat { name = "again", spoke = "cast|shenYue", after = "dusk", who = "Shen Yue", line = "Now you know where you are not. That is half of knowing where you are.", note = End },
            } },
            new Story { id = "lastWord", land = "soulValley", title = "The Last Word", beats = new[]
            {
                new Beat { name = "stele", found = "weepingStele", unless = "hidden|hpLastWord", line = "Thousands of names, carved small. The wailing is loudest here, and it is not the wind." },
                new Beat { name = "read", site = "weepingStele", within = 7f, verb = "read", ask = "Read the names", needs = "landmark|weepingStele", unless = "hidden|hpLastWord", line = "Names, and no words with them. The mourners say the words are kept up the slope they do not climb." },
                new Beat { name = "stone", found = "hpLastWord", line = "Every last word in the valley, cut into one stone. It is covered, and there is still room." },
                new Beat { name = "quiet", seat = "the seat under the needles", sat = 20f, needs = "hidden|hpLastWord", line = "You say nothing. For a while, neither does the valley.", note = End },
            } },

            // ================================================================ Myriad Venom Jungle
            new Story { id = "venomGoes", land = "venomJungle", title = "Where the Venom Goes", beats = new[]
            {
                new Beat { name = "tuoba", spoke = "cast|tuobaYe", needs = "cast|tuobaYe", unless = "secret|jungleUrn", who = "Tuoba Ye", line = "She likes you. Go and see her at dusk, when the bowl is full." },
                new Beat { name = "dusk", site = "coiledIdol", within = 12f, from = 18f, until = 3f, needs = "landmark|coiledIdol", unless = "secret|jungleUrn", line = "The bowl at the idol's feet is full to the brim, green and still." },
                new Beat { name = "dawn", site = "coiledIdol", within = 12f, from = 5f, until = 8f, after = "dusk", unless = "secret|jungleUrn", line = "Empty. Not spilt. A crack runs from the bowl into the dark behind her." },
                new Beat { name = "end", found = "jungleUrn", line = "So that is where the venom goes.", note = End },
            } },
            new Story { id = "barefoot", land = "venomJungle", title = "Barefoot to the Mother Tree", beats = new[]
            {
                new Beat { name = "ba", spoke = "elder|baTieshan", unless = "secret|jungleHollow", who = "Ba Tieshan", line = "Leave the beast at the edge of the clearing. The Mother Tree gives to those who walk up to her." },
                new Beat { name = "seat", seat = "the seat facing the Mother Tree", sat = 12f, alone = true, unless = "secret|jungleHollow", line = "No beast, no saddle. The roots in front of you are warm, and one of them is hollow." },
                new Beat { name = "end", found = "jungleHollow", line = "She gives to those who come on foot.", note = End },
            } },
            new Story { id = "grandchildren", land = "venomJungle", title = "The Grandmother's Grandchildren", beats = new[]
            {
                new Beat { name = "lan", spoke = "cast|lanRuoxi", needs = "cast|lanRuoxi", unless = "lair|terror_venomJungle", who = "Lan Ruoxi", line = "Something bit her by the hollow tree. Small, fast, gone. One of the grandchildren, the kennel elder says." },
                new Beat { name = "shan", spoke = "elder|shanHu", after = "lan", who = "Shan Hu", line = "That one's grandmother bit a Core Formation once, and he lived. Barely. Every sting in this jungle comes from her in the end." },
                new Beat { name = "tree", site = "terror_venomJungle", unless = "lair|terror_venomJungle", within = 35f, after = "shan", line = "The hollow tree. Small things move in the bark, all of them going in.", note = End },
            } },
            new Story { id = "wentDeep", land = "venomJungle", title = "The Body Cultivator Who Went Deep", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", needs = "secret|jungleUrn", unless = "secret|jungleBones", line = "He drank from every pool on the way in, to show us. We heard him laughing for a whole day." },
                new Beat { name = "edge", seat = "the seat above the pens", sat = 10f, unless = "secret|jungleBones", line = "Past the pens the paths give out. He went on from here, laughing. Something out there smells of old medicine." },
                new Beat { name = "end", found = "jungleBones", line = "Poison touched him after all. His scroll fared better.", note = End },
            } },
            new Story { id = "tamerSouthLan", land = "venomJungle", title = "The Tamer Who Came South", beats = new[]
            {
                new Beat { name = "lan", spoke = "cast|lanRuoxi", needs = "secret|wildsChest", who = "Lan Ruoxi", line = "You found my box. Keep what's in it. I am not going back for it." },
            } },

            // ================================================================ The Thousand Isles
            new Story { id = "cutYourOwn", land = "thousandIsles", title = "Cut Your Own", beats = new[]
            {
                new Beat { name = "stele", found = "lighthouseStele", line = "One character from every settler. No two alike. There is room at the foot of the slab." },
                new Beat { name = "steps", seat = "the seat above the rice steps", sat = 10f, needs = "landmark|lighthouseStele", unless = "secret|isleUrn", line = "Every one of them came with nothing and left a mark. Something of theirs is still up by the stele." },
                new Beat { name = "end", found = "isleUrn", line = "Cut your own.", note = End },
            } },
            new Story { id = "diversPearl", land = "thousandIsles", title = "The Diver's Pearl", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|isleBones", line = "She swam out past the last reef and did not come back. Her drying line is still up." },
                new Beat { name = "end", found = "isleBones", line = "She is still holding it.", note = End },
            } },
            new Story { id = "islandBreathes", land = "thousandIsles", title = "The Island That Breathes", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", needs = "secret|isleBones", unless = "hidden|hpTurtleIsle", line = "The old fishermen bow to one island as they pass. Ask them which, and they say: watch." },
                new Beat { name = "found", found = "hpTurtleIsle", line = "Small and green and quiet. The water at its edge goes out when the tide comes in." },
                new Beat { name = "breath", seat = "the seat across from the island", sat = 30f, needs = "hidden|hpTurtleIsle", line = "You count. One slow rise, one slow fall, the length of a long breath. You find you have bowed.", note = End },
            } },
            new Story { id = "unpaintedBoards", land = "thousandIsles", title = "The Unpainted Boards", beats = new[]
            {
                new Beat { name = "quay", found = "pearlQuay", line = "Painted every colour a boat comes home in. Here and there, a board left bare." },
                new Beat { name = "bare", site = "pearlQuay", within = 8f, verb = "look", ask = "Look at the bare boards", needs = "landmark|pearlQuay", line = "Bare wood, worn smooth. People step round the painted boards, and stand on these." },
                new Beat { name = "dusk", seat = "the seat over the harbour", from = 17.5f, until = 19.5f, sat = 10f, needs = "landmark|pearlQuay", line = "The boats come in under the bell. In spring somebody will paint, and somebody will not.", note = End },
            } },
            new Story { id = "touchNose", land = "thousandIsles", title = "Touch the Nose for Luck", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", needs = "landmark|pearlQuay", unless = "landmark|wreckPool", line = "The children dive to touch its nose for luck. So do we. At night, when they can't see." },
                // The nose is 13 m from the wreck's middle, off her bow, and the divers' stage beside it 12 m: 14 m reaches all of the stage, and not the shore (21 m).
                new Beat { name = "night", site = "wreckPool", within = 14f, from = 22f, until = 4f, verb = "look", ask = "Reach down and touch the figurehead", needs = "landmark|wreckPool", line = "Cold, smooth, and worn bright by a great many hands. Nobody saw you.", note = End },
            } },
            new Story { id = "mapOneLie", land = "thousandIsles", title = "The Map with One Lie", beats = new[] // the chest's own hint: "One wrote it down, badly."
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|isleChest", line = "Three marks on that pirate's map. The stone with the many hands, the girl under the water, and the harbour bell. Two of them are true." },
                new Beat { name = "stone", site = "lighthouseStele", within = 12f, after = "told", needs = "landmark|lighthouseStele", unless = "secret|isleChest", line = "The stone stands where the map says. That is one." },
                new Beat { name = "girl", site = "wreckPool", within = 24f, after = "told", needs = "landmark|wreckPool", unless = "secret|isleChest", line = "She lies where the map says, looking up. That is two." },
                // The rock the harbour bell stands on. The chest is on the shore east of the Wreck Pool.
                new Beat { name = "bell", point = true, en = new Vector2(9288f, -2264f), within = 20f, after = "girl", unless = "secret|isleChest", line = "Bare rock under the bell. Nobody ever buried anything here. So he stayed by the girl, and walked along the shore, toward the sunrise." },
                new Beat { name = "end", found = "isleChest", line = "Whoever buried this drew a map to it, and put one lie in the map. He was afraid somebody would read it.", note = End },
            } },

            // ================================================================ Ghostlight Fens
            new Story { id = "lampOil", land = "ghostlightFens", title = "The Lamp-Maker's Oil", beats = new[]
            {
                new Beat { name = "night", site = "lanternTree", within = 18f, from = 19f, until = 5f, needs = "landmark|lanternTree", unless = "secret|fenHollow", line = "There are always exactly enough lamps. Somebody fills them, and nobody has seen her come." },
                new Beat { name = "end", found = "fenHollow", line = "Oil in the roots, sweet and clear. So that is where.", note = End },
            } },
            new Story { id = "serviceHours", land = "ghostlightFens", title = "The Service Hours", beats = new[]
            {
                new Beat { name = "night", site = "sunkenShrine", within = 30f, from = 20.5f, until = 3.5f, sky = "still", needs = "landmark|sunkenShrine", unless = "secret|fenUrn", line = "Under the water, a bell keeps time for a service nobody comes to." },
                new Beat { name = "seat", seat = "the seat facing the white arches", from = 20.5f, until = 3.5f, sky = "still", sat = 20f, unless = "secret|fenUrn", line = "On the step, a fresh offering. Somebody still keeps the hours." },
                new Beat { name = "end", found = "fenUrn", line = "The offerings are kept. The bell keeps the rest.", note = End },
            } },
            new Story { id = "bellsFen", land = "ghostlightFens", title = "The Bells Nobody Rings", beats = new[]
            {
                new Beat { name = "shrine", seat = "the seat facing the white arches", from = 20.5f, until = 3.5f, sky = "still", sat = 20f, needs = "landmark|tideBell", line = "Of all the bells nobody rings, this is the only one that keeps the hours.", note = End },
            } },
            new Story { id = "followLights", land = "ghostlightFens", title = "Do Not Follow the Lights", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|fenBones", line = "We tell travellers one thing here. Do not follow the lights." },
                new Beat { name = "shore", seat = "the seat on the south shore", from = 20f, until = 4f, sat = 12f, unless = "secret|fenBones", line = "Along the shore, small lights, one after another, going east. When you stop, they wait." },
                new Beat { name = "end", found = "fenBones", line = "They followed further than anyone has. The scroll is dry. The lights have gone.", note = End },
            } },
            new Story { id = "areYouHim", land = "ghostlightFens", title = "Are You Him?", beats = new[]
            {
                new Beat { name = "bride", site = "terror_ghostlightFens", within = 35f, from = 19f, until = 5f, unless = "lair|terror_ghostlightFens", line = "At the edge of the lights, a woman in red. She turns to you as if she has been waiting. Are you him?" },
                new Beat { name = "no", site = "terror_ghostlightFens", unless = "lair|terror_ghostlightFens", within = 12f, from = 19f, until = 5f, verb = "look", ask = "Shake your head", after = "bride", line = "She looks past you, down the causeway, and goes on waiting.", note = End },
            } },
            new Story { id = "faceLooksUp", land = "ghostlightFens", title = "The Face That Looks Up", beats = new[]
            {
                // One stands on the kerb, 11 m from the pool's middle.
                new Beat { name = "look", site = "poolOfLights", within = 13f, from = 20f, until = 4f, verb = "look", ask = "Look into the pool", needs = "landmark|poolOfLights", line = "A lamp-lit town on the bottom, people walking in it. One of them stands still, looking up at you." },
                new Beat { name = "bridge", found = "hpLanternBridge", line = "A bridge that ends in the middle of the fen. Its lamps point further on.", note = End },
            } },

            // ================================================================ Fallen Battlefield
            new Story { id = "seatInSkull", land = "fallenBattlefield", title = "The Seat in the Skull", beats = new[]
            {
                new Beat { name = "reader", spoke = "cast|qiaoWanqing", needs = "cast|qiaoWanqing", who = "Qiao Wanqing", line = "The god fell with his head toward the sea. There is room inside to keep out of the rain. I have." },
                new Beat { name = "rain", seat = "the seat in the skull", sky = "wet", sat = 10f, line = "Rain on bone, all round you. Inside, it is dry and very quiet.", note = End },
                new Beat { name = "dry", seat = "the seat in the skull", sky = "dry", sat = 15f, line = "Light through the eye. The battlefield is a long way down." },
            } },
            new Story { id = "twoBanners", land = "fallenBattlefield", title = "Two Banners", beats = new[]
            {
                new Beat { name = "blade", spoke = "cast|fengXiao", needs = "cast|fengXiao", unless = "hidden|hpBrokenBanner", who = "Feng Xiao", line = "This is the last banner standing. There is another one, east, where the sand starts. It is lying down." },
                new Beat { name = "found", found = "hpBrokenBanner", line = "The other side's banner, broken in the sand. Two armies, and the field kept both." },
                new Beat { name = "dusk", seat = "the seat where the sand begins", from = 17.5f, until = 19.5f, sat = 10f, needs = "hidden|hpBrokenBanner", line = "Two banners, one standing and one down. Nobody alive saw both, the day they were carried." },
                new Beat { name = "again", spoke = "cast|fengXiao", needs = "hidden|hpBrokenBanner", who = "Feng Xiao", line = "You found it. Then drink to both. I do.", note = End },
            } },
            new Story { id = "unrustedSword", land = "fallenBattlefield", title = "The Unrusted Sword", beats = new[]
            {
                new Beat { name = "wei", spoke = "cast|weiZhaoyan", needs = "cast|weiZhaoyan", unless = "secret|fieldSword", who = "Wei Zhaoyan", line = "Eight of my spears are in that grave, rusted to the haft. One sword there has no rust on it. I have never pulled it. You might." },
                new Beat { name = "grave", found = "swordGrave", unless = "secret|fieldSword", line = "More swords than there were dead. People keep bringing them." },
                new Beat { name = "sword", found = "fieldSword", line = "Bright to the point. Under the cord on the grip, a scroll somebody meant to be found." },
                new Beat { name = "again", spoke = "cast|weiZhaoyan", needs = "secret|fieldSword", who = "Wei Zhaoyan", line = "So it was waiting for somebody. Not me. Good.", note = End },
            } },
            new Story { id = "generalStands", land = "fallenBattlefield", title = "What the General Would Not Lie Down For", beats = new[]
            {
                new Beat { name = "night", site = "terror_fallenBattlefield", within = 45f, from = 20f, until = 5f, unless = "lair|terror_fallenBattlefield", line = "At nightfall the hill fills with a battle nobody else can see. He is giving orders to men who are not there." },
                new Beat { name = "laid", spoke = "cast|weiZhaoyan", needs = "lair|terror_fallenBattlefield", who = "Wei Zhaoyan", line = "You laid him down. He lost twice, then. I hope he minded less the second time.", note = End },
            } },
            new Story { id = "standardBearer", land = "fallenBattlefield", title = "The Standard-Bearer's Grave", beats = new[]
            {
                new Beat { name = "banner", found = "lastBanner", unless = "secret|fieldCairn", line = "Somebody carried this up the hill. The banner stayed. So, somewhere near, did they." },
                new Beat { name = "wood", seat = "the seat in the scarlet wood", sat = 10f, needs = "landmark|lastBanner", unless = "secret|fieldCairn", line = "West of the wood, up by the Generals' Mound, a small heap of stones." },
                new Beat { name = "end", found = "fieldCairn", line = "Their medicine, never opened. They did not stop to use it.", note = End },
            } },

            // ================================================================ Cloudpiercer
            new Story { id = "cupAtStair", land = "cloudpiercer", title = "A Cup at the Foot of the Stair", beats = new[]
            {
                new Beat { name = "stele", site = "stairFoot", within = 4f, verb = "read", ask = "Read the stele", needs = "landmark|stairFoot", line = "\"Every one of you will be asked why.\"" },
                new Beat { name = "end", found = "peakUrn", line = "The monks' tea leaves, kept at the foot of the first step.", note = End },
                new Beat { name = "seat", seat = "the seat under the Long Stair", sat = 10f, needs = "secret|peakUrn", line = "The stair goes up out of sight. You have your answer ready, or you do not." },
            } },
            new Story { id = "downTheWell", land = "cloudpiercer", title = "Look Down the Well", beats = new[]
            {
                new Beat { name = "edge", seat = "the seat at the edge of the cloud", from = 4.5f, until = 7f, sat = 10f, unless = "hidden|hpSkyWell", line = "The cloud sea is grey before the sun. Somewhere near, cold air comes up out of the ground." },
                new Beat { name = "look", site = "hpSkyWell", within = 4f, verb = "look", ask = "Look down the well", needs = "hidden|hpSkyWell", line = "Sky at the bottom. Noon, blue, a long way down.", note = End },
            } },
            new Story { id = "noStair", land = "cloudpiercer", title = "The Climber Without the Stair", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(9470f, 2130f), within = 200f, unless = "secret|peakBones", line = "The stair's for the patient, he said, and went to find his own way up. We never saw him come down." },
                new Beat { name = "sea", seat = "the seat that sees the sea", sat = 10f, unless = "secret|peakBones", line = "South-west, under the cliffs, something glints on a ledge." },
                new Beat { name = "end", found = "peakBones", line = "Nearly. His ring made the ledge above. He did not.", note = End },
            } },
            new Story { id = "stairBreaker", land = "cloudpiercer", title = "The Stair-Breaker's Foot", beats = new[]
            {
                new Beat { name = "landing", site = "terror_cloudpiercer", within = 35f, unless = "lair|terror_cloudpiercer", line = "The last landing below the summit. Scuffs on the edge, a hundred years of them, all going one way." },
                new Beat { name = "after", site = "stairFoot", within = 12f, needs = "lair|terror_cloudpiercer", line = "The stair goes up into the cloud, and nobody is thrown back down it today.", note = End },
            } },

            // ================================================================ Southern Wilds
            new Story { id = "lastRedCord", land = "southernWilds", title = "Past the Last Red Cord", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|wildsBones", line = "We tie a red cord where the last of us turned back. Past it, nobody ties anything." },
                new Beat { name = "cord", found = "lastRedCord", unless = "secret|wildsBones", line = "The last red cord, faded nearly white. The trail stops. The wild does not." },
                new Beat { name = "end", found = "wildsBones", line = "Another red cord, tied round his wrist. He came back far enough to tie it.", note = End },
            } },
            new Story { id = "watchersBook", land = "southernWilds", title = "The Watcher's Book", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(9030f, -4912f), within = 250f, unless = "hidden|hpWatchersPlatform", line = "Up in the oldest tree west of here there's a book. Sixty years of beasts, all in one hand. Read it. Don't add to it." },
                new Beat { name = "found", found = "hpWatchersPlatform", line = "A platform high in the tree. A stool, a bow, and a book." },
                new Beat { name = "read", site = "hpWatchersPlatform", within = 17f, verb = "read", ask = "Read the watcher's book", needs = "hidden|hpWatchersPlatform", line = "Page after page of beasts, each one dated and drawn small, all in one hand." },
                new Beat { name = "tusker", site = "hpWatchersPlatform", within = 17f, verb = "turn", ask = "Turn a page", needs = "hidden|hpWatchersPlatform", after = "read", line = "\"The Hunters' Trails, first light. An ancient tusker with one tusk worn short. I kept still. It knew I was there and did not mind.\"" },
                new Beat { name = "tiger", site = "hpWatchersPlatform", within = 17f, verb = "turn", ask = "Turn a page", needs = "hidden|hpWatchersPlatform", after = "tusker", line = "\"The same trails, after dark. The tuskers lie down. The shadow tiger does not. I did not go down until morning.\"" },
                new Beat { name = "hollow", site = "hpWatchersPlatform", within = 17f, verb = "turn", ask = "Turn a page", needs = "hidden|hpWatchersPlatform", after = "tiger", line = "\"The Giants' Hollow. What I had drawn as an old tree got up and walked. I have had to go back and look at all my trees.\"" },
                new Beat { name = "last", site = "hpWatchersPlatform", within = 17f, verb = "turn", ask = "Turn to the last page", needs = "hidden|hpWatchersPlatform", after = "hollow", line = "The last page says only: \"Antlers. Did not draw it.\"", note = End },
            } },
            new Story { id = "tamerSouth", land = "southernWilds", title = "The Tamer Who Came South", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(8200f, -6480f), within = 200f, unless = "secret|wildsChest", line = "A tamer from up north came looking for eggs no sect keeps. Left by the water in a hurry, and didn't take her box." },
                new Beat { name = "end", found = "wildsChest", line = "A padded box, empty of eggs, full of everything a tamer brings to keep them warm." },
                new Beat { name = "reeds", seat = "the seat in the reeds", sat = 12f, needs = "secret|wildsChest", line = "Something out in the reeds keeps its eggs warm without anyone's help. It did not like being helped.", note = End },
            } },
            new Story { id = "faceOnIdol", land = "southernWilds", title = "The Face on the Idol", beats = new[]
            {
                new Beat { name = "idol", found = "beastAncestorIdol", line = "An antlered head, older than the wood. Fresh meat in the baskets at its feet. The beasts never take it." },
                new Beat { name = "dawn", site = "beastAncestorIdol", within = 12f, from = 5f, until = 7.5f, needs = "landmark|beastAncestorIdol", line = "Dawn. Last night's meat is gone. The tracks round the idol are not a beast's, and they are not a man's." },
                new Beat { name = "stump", site = "terror_southernWilds", unless = "lair|terror_southernWilds", within = 35f, after = "dawn", line = "The stump of the eldest tree. The same tracks, bigger, going round and round it.", note = End },
            } },
            new Story { id = "elderGiven", land = "southernWilds", title = "What the Elder Is Given", beats = new[]
            {
                new Beat { name = "seat", seat = "the seat before the Elder", sat = 12f, unless = "secret|wildsHollow", line = "Nobody cuts so much as a twig from her. In return the wilds leave the outpost alone. That is the whole bargain." },
                new Beat { name = "tree", found = "elderOfTrees", unless = "secret|wildsHollow", line = "Hunters' knots low on the bark, six generations of them, each one over a hollow in the roots." },
                new Beat { name = "end", found = "wildsHollow", line = "Six generations of shares. One day, leave yours.", note = End },
            } },

            // ================================================================ When a land's terror is gone (prep/fights-and-movement/words-terrors.md)
            new Story { id = "gone_azureFoothills", land = "azureFoothills", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_azureFoothills", line = "New moon tonight. My brother is walking home by it. Nobody told him he could. Nobody told him he couldn't." },
                new Beat { name = "lair", site = "terror_azureFoothills", within = 30f, needs = "lair|terror_azureFoothills", line = "The den behind the falls. It smells of old wolf, and less than it did." },
            } },
            new Story { id = "gone_willowmere", land = "willowmere", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_willowmere", line = "The ferry sits higher in the water, my father says. It doesn't. He just looks down less." },
                new Beat { name = "lair", site = "terror_willowmere", within = 30f, needs = "lair|terror_willowmere", line = "The deepest bend. The river goes over the old ferry, and nothing comes up from it." },
            } },
            new Story { id = "gone_blackwindMarsh", land = "blackwindMarsh", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_blackwindMarsh", line = "My grandmother's sword took that eye. We never got the sword back. You can stop looking for it, she says." },
                new Beat { name = "lair", site = "terror_blackwindMarsh", within = 30f, needs = "lair|terror_blackwindMarsh", line = "The drowned shrine. A frog is calling in it. None would have, before." },
            } },
            new Story { id = "gone_redDust", land = "redDust", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_redDust", line = "I had a page in that book. I had been wondering what I owed." },
                new Beat { name = "lair", site = "terror_redDust", within = 30f, needs = "lair|terror_redDust", line = "The gutted watchtower. Nobody is adding anything up." },
            } },
            new Story { id = "gone_emberWastes", land = "emberWastes", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_emberWastes", line = "The ash came down white this morning. It has been grey since I was born." },
                new Beat { name = "lair", site = "terror_emberWastes", within = 30f, needs = "lair|terror_emberWastes", line = "The crater still burns. Nothing lies beside it." },
            } },
            new Story { id = "gone_frostpeak", land = "frostpeak", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_frostpeak", line = "First thaw, and I left the shutters open. My wife got up and closed them. Habit." },
                new Beat { name = "lair", site = "terror_frostpeak", within = 30f, needs = "lair|terror_frostpeak", line = "The ice cave above the last cairn. Your breath is the only breath in it." },
            } },
            new Story { id = "gone_kunlun", land = "kunlun", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_kunlun", line = "They say the robe came down like washing off a line. I hope whoever wore it felt that." },
                new Beat { name = "lair", site = "terror_kunlun", within = 30f, needs = "lair|terror_kunlun", line = "The broken hall. No sword is drawn when you step in. You notice you had been waiting for it." },
            } },
            new Story { id = "gone_mirageSands", land = "mirageSands", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_mirageSands", line = "Full skins, five mornings running. I keep getting up in the night to look." },
                new Beat { name = "lair", site = "terror_mirageSands", within = 30f, needs = "lair|terror_mirageSands", line = "The tomb mouth. Your water skin is as heavy as when you came." },
            } },
            new Story { id = "gone_leviathanCoast", land = "leviathanCoast", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_leviathanCoast", line = "The boats go over the trench now. The old men still take their hats off." },
                new Beat { name = "lair", site = "terror_leviathanCoast", within = 30f, needs = "lair|terror_leviathanCoast", line = "Off the black sand the water comes in, goes out, and does not wait." },
            } },
            new Story { id = "gone_soulValley", land = "soulValley", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_soulValley", line = "My uncle was sentenced there, after he died. We burned him a letter to say he can go home." },
                new Beat { name = "lair", site = "terror_soulValley", within = 30f, needs = "lair|terror_soulValley", line = "The ruined yamen. The bench is empty, and the qi still runs the wrong way." },
            } },
            new Story { id = "gone_venomJungle", land = "venomJungle", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_venomJungle", line = "The little ones still sting. They don't seem to know what for." },
                new Beat { name = "lair", site = "terror_venomJungle", within = 30f, needs = "lair|terror_venomJungle", line = "The hollow tree. Small things move in the bark, and now they are coming out." },
            } },
            new Story { id = "gone_thousandIsles", land = "thousandIsles", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_thousandIsles", line = "I have drawn the chart again. It is the first one I have had to draw only once." },
                new Beat { name = "lair", site = "terror_thousandIsles", within = 30f, needs = "lair|terror_thousandIsles", line = "The island is where the chart says it is. It was there yesterday, too." },
            } },
            new Story { id = "gone_ghostlightFens", land = "ghostlightFens", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_ghostlightFens", line = "Somebody left a red cord on the causeway. We have all agreed not to ask who." },
                new Beat { name = "lair", site = "terror_ghostlightFens", within = 30f, from = 19f, until = 5f, needs = "lair|terror_ghostlightFens", line = "The lights are still here. Nobody stands at the edge of them." },
            } },
            new Story { id = "gone_southernWilds", land = "southernWilds", title = "What Is Gone", beats = new[]
            {
                new Beat { name = "towns", spoke = "towns", needs = "lair|terror_southernWilds", line = "No axes in the eastern grove. Nobody made it a rule. You go and stand there and see if you want to." },
                new Beat { name = "lair", site = "terror_southernWilds", within = 30f, needs = "lair|terror_southernWilds", line = "The stump of the eldest tree. No tracks go round it this morning but your own." },
            } },
        };
    }
}
