// The 31 side stories the owner said to build first (unity/out/handover/world-overhaul/QUESTS.md, "Build first"),
// as data for Stories.cs. Every find, search and meeting in them is the engine's own and pays what it always paid,
// once; these beats only add the words around it and the hour it is best seen at. The townsfolk already carry each
// secret's hint (src/data/explore.ts); a beat marked spoke = "towns" is the next thing they say after it.
//
// Ids: kept places as the plans and the website name them; seats by the name Acts shows (check each against the
// built land: INTEGRATE.md). Points are east and north as the plans write them.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Stories
    {
        const string End = "A tale of this land";

        internal static readonly Story[] Book =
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
                new Beat { name = "ferryman", spoke = "cast|muChengfeng", needs = "cast|muChengfeng", unless = "hidden|hpReedShrine", who = "Mu Chengfeng", line = "There is a lamp in the reeds past the lookout. At the third hour it goes out, and then it does not." },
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
                new Beat { name = "told", spoke = "towns", unless = "hidden|hpDebtorsWell", line = "Owe the city and you pay the city. Owe a dead man, and you walk out past the east gate." },
                new Beat { name = "end", found = "hpDebtorsWell", line = "Coins to the brim. The well asks nothing of your purse. It only keeps what was owed.", note = End },
            } },
            new Story { id = "tollKeeper", land = "redDust", title = "The Toll-Keeper's Last Day", beats = new[]
            {
                new Beat { name = "milestone", found = "milestoneOfRoads", line = "Every road on the stone is worn, but one: the road to the customs house is cut fresh, as if somebody kept it." },
                new Beat { name = "banners", found = "caravanBanners", unless = "secret|customsChest", line = "The last banner on the line belongs to no caravan. It is the toll fort's own." },
                new Beat { name = "house", found = "oldCustomsHouse", unless = "secret|customsChest", line = "The last page of the ledger is in two hands. The second one writes \"paid\" and nothing else." },
                new Beat { name = "end", found = "customsChest", line = "His last day's takings, counted and tied. He meant to hand them in.", note = End },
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
                new Beat { name = "seat", seat = "the seat facing the Mother Tree", sat = 12f, unless = "secret|jungleHollow", line = "No beast, no saddle. The roots in front of you are warm, and one of them is hollow." },
                new Beat { name = "end", found = "jungleHollow", line = "She gives to those who come on foot.", note = End },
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
                new Beat { name = "dusk", seat = "the seat where the sand begins", from = 17.5f, until = 19.5f, sat = 10f, needs = "hidden|hpBrokenBanner", line = "From here you can see both banners at once. Nobody alive could, the day they were carried." },
                new Beat { name = "again", spoke = "cast|fengXiao", needs = "hidden|hpBrokenBanner", who = "Feng Xiao", line = "You found it. Then drink to both. I do.", note = End },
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

            // ================================================================ Southern Wilds
            new Story { id = "lastRedCord", land = "southernWilds", title = "Past the Last Red Cord", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|wildsBones", line = "We tie a red cord where the last of us turned back. Past it, nobody ties anything." },
                new Beat { name = "cord", found = "lastRedCord", unless = "secret|wildsBones", line = "The last red cord, faded nearly white. The trail stops. The wild does not." },
                new Beat { name = "end", found = "wildsBones", line = "Another red cord, tied round his wrist. He came back far enough to tie it.", note = End },
            } },
        };
    }
}
