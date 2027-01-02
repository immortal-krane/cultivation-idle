// What stands for each thing of each kind of house (the counter, the scales, the furnace for hire): which piece of furniture or which
// mark of the room it is, and which model of the kit is put there where the room has none. One table for the game, the world
// builder and the check outside Unity: node unity/tools/house-kinds.mjs reads the engine's own list and fails when a thing has no row here,
// or when one of its words for a house (CALLED in src/steam/rooms/run.ts) is sent by nobody. Pure: nothing of Unity's.
//
// A row: the thing | where it may be, best first | the models that may be put there, best first (a name the kit has not got is one
// still to be made; the next stands in) | the client's words it is for, where that is not every house of the kind.
//   #rack      a piece of furniture, known by the size of its box      sit, stand:monk   a mark of the room
//   +          a model is put against a free bit of wall               floor             a clear piece of floor, with nothing on it
//   out        it stands outside: a stall, a field, a well (Out)       door              the door of a home, from outside
//   *          after a name: every one there is, not the first alone
using System;
using System.Collections.Generic;

namespace AscendantDao.Game
{
    public static class HouseKinds
    {
        public sealed class Row { public string thing; public string[] at, models, only; }
        public struct Box { public float x0, y0, z0, x1, y1, z1; }
        public struct Mark { public string act, look; public float x, y, z; public float[] way; /* x, z, x, z from the door */ }
        /// <summary>A thing in its place: the middle of it, half its size, and the model put there or null.</summary>
        public struct Found { public string thing, model; public float x, y, z, hx, hz, yaw, reach; }
        public struct Size { public float w, d, h; }

        // ------------------------------------------------------------------ the words for a house

        /// <summary>The engine's kind and the words it knows it by: the same list as CALLED (src/steam/rooms/run.ts), held to it by the check.</summary>
        static readonly string[] Called =
        {
            "herbs: pharmacy herbHall", "shop: cloth pottery mixed", "smithy: workshop forge dyer lanternMaker", "inn: caravanserai guestCourt", "teahouse: tea", "auction: auctionHouse",
            "stall: market stallProduce stallFabric stallSteamers stallFish stallTalismans stallLanterns stallWeapons stallTea stallJade stallHerbs stallSpices stallPottery",
            "office: guard archive registry audience government", "hall: cultivation union", "arena: ring duelHall", "shrine: temple pagoda bellHall", "library: scriptures study books",
            "sect: mission infirmary refectory talismans armoury meditation lecture treasury pills pillHall beastHall starHall quarters council throne dorm schoolKitchen pupils",
            "home: house family weaver scholar res residence", "farm: farmer yard field", "barn: shed mill granary loft", "cavern: cave mine spring hermit den tomb ruin",
            "academy: martialAcademy drillHall", "chamber: cultivationChamber seclusion retreat cell", "pavilion: daoPavilion debate", "exam: examHall trial", "discipline: punishment silentCells",
            "clanhall: clan ancestralHall", "garden: herbGarden glasshouse terraceGarden", "stable: stables mews camelYard", "nursery: beastNursery beastClinic hatchery", "bathhouse: bath washhouse hotSpring",
            "alchemist: pillShop alchemyShop", "refinery: artifacts artifactWorkshop", "talismanShop: talismanSeller", "formationShop: arrayShop", "beastShop: beastSeller", "armourer: armourShop",
            "weaponShop: weapons swordShop", "appraiser: appraisal", "clinic: doctor", "bank: moneychanger", "strongroom: warehouse storage", "antiques: antiqueShop pawnshop", "eatery: restaurant spiritKitchen",
            "brewery: wineShop", "tailor: tailorShop", "jeweller: jewellery", "joinery: joiner carpenter furnitureShop", "potter: potteryWorkshop", "paperShop: paperMaker paperMill", "guild: merchantGuild",
            "bounty: bountyOffice", "courier: messenger", "ferryOffice: ferry", "shipyard: boatyard", "fishShop: fishmonger netShop", "property: propertyOffice landOffice",
        };
        static readonly Dictionary<string, string> kinds = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        public static IEnumerable<string> Words { get { return kinds.Keys; } }
        /// <summary>The engine's kind for one of its words, or null: a word nobody there knows.</summary>
        public static string KindOf(string word) { string k; return string.IsNullOrEmpty(word) ? "home" : kinds.TryGetValue(word, out k) ? k : null; }

        // ------------------------------------------------------------------ the rows

        const string Counter = "counter | keep #counter #desk #display #table + sit stand | goodsCrates", Books = "| #books* #cabinet + | noviceShelf", Roads = "map | #map #notices + sit stand | roadMap noticeBoard";
        static readonly Dictionary<string, Row[]> rows = new Dictionary<string, Row[]>
        {
            { "herbs", Rows(Counter, "drawers | #drawers #cabinet #rack + stand | pillCabinet noviceShelf", "scales | #display #table + stand | goldScales cupShelf", "furnace | #cauldron + stand #stove | pillYardFurnace") },
            { "shop", Rows(Counter, "shelf | #rack* #display* #cabinet* + stand | goodsRackWarm potRack", "backroom | stand #chest #stores + sit | goodsBaskets") },
            { "stall", Rows("counter | out", "goods | out") },
            { "smithy", Rows(Counter, "anvil | + stand #stove | anvil | smithy workshop forge", "bench | #desk #table + sit | boatBench", "vat | #vat + stand | dyeVatBlue waterVat | dyer", "gluepot | #stove + stand | goodsStove | lanternMaker") },
            { "inn", Rows(Counter, "table | #table* sit*", "bed | sleep*", "stove | stand #stove + | goodsStove", "guestbook | + stand #display | openBook") },
            { "eatery", Rows(Counter, "table | #table* sit*", "stove | stand #stove + | goodsStove", "guestbook | #notices + stand | openBook noticeBoard") },
            { "teahouse", Rows(Counter, "tea | #table* sit*", "stage | + floor | storyStage teaTable") },
            { "auction", Rows("rostrum | stand:auctioneer stand + | rostrum openBook", "catalogue | keep + #desk | openBook", "boxes | #display* #cabinet + stand | goodsRackCool", "seat | sit*") },
            { "office", Rows("board | #notices + keep stand | noticeBoard", "map | #map #desk #table stand sit", "records | #books* #cabinet* #drawers sit + | noviceShelf", "rack | #swords #rack + stand | woodenArmsRack") },
            { "hall", Rows("desk | #desk sit keep #table", "bench | #bench stand #table sit + | goodsMat", "exam | #table #desk sit + stand | teaTable", "shelf " + Books + " | ") },
            { "arena", Rows("ring | out floor", "posts | + stand | strawSoldier thunderStrikingPost", "ranking | #notices + stand | scoreWall noticeBoard", "benches | out #bench* sit* + | stoneBench", "rack | #swords #rack + sit | woodenArmsRack") },
            { "shrine", Rows("bowl | #altar + stand meditate | oldCoinBowl", "bell | + stand sit | gateBell", "cushion | meditate* + sit floor | seatCushion", "desk | #desk sit #table + | robeMenderBench", "figure | + stand floor | seatedFigure contractShrine", "sutras | #chest #books + | sutraChest noviceShelf", "kitchen | #stove + #vat | goodsStove") },
            { "library", Rows("shelf | #books* #cabinet* stand* + | noviceShelf", "desk | #desk* keep sit* #table", "stairs | stand + meditate floor | ropedStair stickRack") },
            { "sect", Rows("board | #notices + stand | noticeBoard", "counter | keep #counter #desk #display stand sit", "bench | #bench #table sit #desk stand floor", "stove | #stove #cauldron + stand | goodsStove", "bed | sleep* floor", "mat | meditate* + floor sit | seatCushion", "rack | #swords #rack + stand | woodenArmsRack", "shelf | #books* #cabinet + sit | noviceShelf") },
            { "home", Rows("door | door", "table | #table* #desk sit*", "stove | #stove stand", "altar | #altar", "loom | #loom + | weaveFrame | weaver", "garden | out", "bed | sleep* #bed*", "chest | #chest*") },
            { "farm", Rows("door | door", "gate | out", "well | out", "trough | out", "scarecrow | out", "plot | out", "field | out", "table | #table* #desk sit*", "chest | #chest*") },
            { "barn", Rows("sacks | #stores* stand + sit | goodsBaskets", "wheel | + stand | stoneQuern | barn mill granary", "ladder | + stand | atticLadder", "tools | #rack + sit | toolWall stickRack") },
            { "cavern", Rows("ore | ore* stand", "lair | lair stand | | cavern cave den", "mat | meditate stand sit", "spring | pool meditate stand", "marks | stand* meditate | | cavern cave spring hermit tomb ruin", "posts | posts | | mine") },

            { "academy", Rows("floor | floor", "line | floor stand sit", "shelf | #books #chest + | noviceShelf", "notice | #notices + stand | noticeBoard") },
            { "chamber", Rows("mat | meditate* + floor | seatCushion", "lever | + stand | qiLever lampStele", "desk | keep #desk sit #table + | robeMenderBench") },
            { "pavilion", Rows("post | + stand | questionPost noticeBoard", "benches | #bench* sit* meditate* + | stoneBench", "table | #table #desk + | teaTable") },
            { "exam", Rows("papers | + #vat | questionJar slotJar", "stone | + stand | answerStone lampStele", "list | #notices + stand | noticeBoard") },
            { "discipline", Rows("rules | #notices + stand | nameBoards scoreWall noticeBoard", "bench | #bench* sit* + | stoneBench", "cell | stand floor sleep") },
            { "clanhall", Rows("boards | #altar + stand | nameBoards scoreWall noticeBoard", "book | + #desk | openBook", "table | #table* sit* + | teaTable") },
            { "garden", Rows("beds | out + | plantingBed vegBed", "bench | out #bench sit + | stoneBench", "shed | #rack + stand | toolWall stickRack") },
            { "stable", Rows("box | out + stand | horseBox hitchRail", "loft | + #stores sit | hayLoft beastHayRack", "tack | #rack + stand | saddleWall stickRack") },
            { "nursery", Rows("pen | + stand | beastFence goodsBaskets", "table | #table #desk + sit | teaTable", "larder | #stores #cabinet + | nineBowls beanJar", "eggs | + #chest | eggBasket goodsBaskets") },
            { "bathhouse", Rows("pools | out pool #vat + floor | bathBasin warmPool waterVat", "bench | #bench* sit* + | stoneBench", "stove | #stove #cauldron + stand | goodsStove", "towels | keep #rack #chest + stand | towelRack stickRack") },
            { "alchemist", Rows(Counter, "cabinet | #drawers #cabinet #rack + | pillCabinet noviceShelf", "furnace | #cauldron + stand #stove | pillYardFurnace") },
            { "refinery", Rows(Counter, "crucible | #cauldron + stand #stove | crucible kilnFire", "bench | #desk #table + sit | fineBench glazeBench") },
            { "talismanShop", Rows(Counter, "desk | #desk + #table sit | robeMenderBench") },
            { "formationShop", Rows(Counter, "tray | + #table stand | sandTray teaTable", "shelf | #books* #rack* #cabinet* + | noviceShelf") },
            { "beastShop", Rows(Counter, "pen | + stand #chest | beastFence goodsBaskets", "trough | + stand sit | beastLogTrough waterTrough") },
            { "armourer", Rows(Counter, "stand | + stand | armourStand armourScarecrow", "fire | + #stove stand | kilnFire") },
            { "weaponShop", Rows(Counter, "rack | #swords* #rack* + | woodenArmsRack", "stone | + stand sit | whetstone chopBlock") },
            { "appraiser", Rows(Counter, "table | #table #display + sit | northTable teaTable", "shelf | #rack* #cabinet* #books* + | cupShelf") },
            { "clinic", Rows(Counter, "bed | sleep* #bed* + | goodsMat", "cabinet | #drawers #cabinet #rack + | pillCabinet noviceShelf") },
            { "bank", Rows(Counter, "board | #notices + stand | nailBoard noticeBoard", "box | #chest* #stores + | strongCage goodsCrates") },
            { "strongroom", Rows("desk | keep #desk #table + | robeMenderBench", "shelves | #stores* #rack* #books* + | goodsRackWarm", "cage | + #chest stand | strongCage goodsBarrels") },
            { "antiques", Rows("counter | keep #counter #desk #display #table + sit stand | counterGrille goodsCrates", "shelf | #rack* #display* #cabinet* + | lostShelf") },
            { "brewery", Rows(Counter, "vats | #vat* + stand | vatRow oldJars", "yeast | #cabinet #rack + | beanJar") },
            { "tailor", Rows(Counter, "cloth | #rack* #display* + | goodsRackWarm", "thread | #chest #cabinet + stand | threadBox goodsBaskets") },
            { "jeweller", Rows(Counter, "dishes | #display* #table + | cupShelf", "wheel | + stand | jadeWheel potterWheel") },
            { "joinery", Rows(Counter, "bench | + #desk #table | planingBench boatBench", "timber | #stores + stand | timberStack woodPile") },
            { "potter", Rows("wheel | + #table | potterWheel", "kiln | + #stove stand | kilnDoor kilnFire", "shelf | #rack* #display* + | potRack") },
            { "paperShop", Rows("ropes | #rack* + stand | paperRopes pillDryingRack", "vat | #vat + stand | pulpVat waterVat", "desk | keep #desk #table #display sit + | robeMenderBench") },
            { "guild", Rows("desk | keep #desk #table sit", "yard | out + stand floor | goodsCrates", Roads) },
            { "bounty", Rows("board | #notices + stand | noticeWall noticeBoard", Counter, "shelf | #books* #cabinet #rack* + | noviceShelf") },
            { "courier", Rows(Counter, "shelf | #books* #rack* #cabinet* + | pigeonholes cupShelf", Roads) },
            { "ferryOffice", Rows("window | keep #counter #desk #display + sit | ticketWindow goodsCrates", "bench | #bench* + sit* | stoneBench", "rope | + #rack stand | mooringRopes netRack") },
            { "shipyard", Rows(Counter, "hull | out + stand | hullOnSlip boatBench", "drawings | #notices + #books | drawingBoard noticeBoard") },
            { "fishShop", Rows(Counter, "slab | #display* + stand | fishSlab goodsMat", "wall | + #rack | fishWall fishRack") },
            { "property", Rows("desk | keep #desk #table sit", "plans | #notices + stand | drawingBoard noticeBoard", "model | #map + #table | townModel teaTable") },
        };

        /// <summary>What stands outside by itself and is one of a house's things: the model's name, the word and the thing.</summary>
        public static readonly Dictionary<string, string[]> Out = new Dictionary<string, string[]>
        {
            { "villageWell", new[] { "yard", "well" } }, { "waterTrough", new[] { "yard", "trough" } }, { "scarecrow", new[] { "field", "scarecrow" } }, { "scarecrowBig", new[] { "field", "scarecrow" } }, { "vegBed", new[] { "house", "garden" } }, { "plantingBed", new[] { "field", "plot" } },
            { "field", new[] { "field", "field" } }, { "rail", new[] { "farmer", "gate" } }, { "trialRing", new[] { "ring", "ring" } }, { "stoneRing", new[] { "ring", "ring" } }, { "duelStand", new[] { "ring", "benches" } }, { "hotSpring", new[] { "hotSpring", "pools" } },
            { "boatBuild1", new[] { "boatyard", "hull" } }, { "boatBuild2", new[] { "boatyard", "hull" } }, { "boatBuild3", new[] { "boatyard", "hull" } }, { "boatBuild4", new[] { "boatyard", "hull" } }, { "boatBuild5", new[] { "boatyard", "hull" } },
           
        };

        static HouseKinds() { foreach (var line in Called) { int c = line.IndexOf(':'); string kind = line.Substring(0, c); kinds[kind] = kind; foreach (var w in line.Substring(c + 1).Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries)) kinds[w] = kind; } }
        static Row[] Rows(params string[] lines)
        {
            var o = new Row[lines.Length];
            for (int i = 0; i < o.Length; i++) { var p = lines[i].Split('|'); o[i] = new Row { thing = p[0].Trim(), at = Of(p, 1), models = Of(p, 2), only = Of(p, 3) }; }
            return o;
        }
        static string[] Of(string[] p, int i) { return i < p.Length ? p[i].Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries) : new string[0]; }

        public static ICollection<string> Kinds { get { return rows.Keys; } }
        public static Row[] RowsOf(string kind) { Row[] r; return kind != null && rows.TryGetValue(kind, out r) ? r : new Row[0]; }
        public static bool For(Row r, string word) { return r.only.Length == 0 || Array.IndexOf(r.only, word) >= 0; }
        /// <summary>The thing the engine is asked about to learn whether it knows such a house at all. A mine has no mat and a tomb no lair, but each has its rock.</summary>
        public static string Asks(string word) { var r = RowsOf(KindOf(word)); return r.Length > 0 ? r[0].thing : null; }

        // ------------------------------------------------------------------ furniture, by the size of its box

        /// <summary>What a box of a room is, from its size (the furniture of art/blender/steamkit/furniture.py and sectrooms.py), or null: a wall, a stool, a screen. `floor`: the height it would stand on.</summary>
        public static string Piece(Box b, float floor)
        {
            if (b.y0 > floor + 0.12f || b.y0 < floor - 0.2f) return null; float w = b.x1 - b.x0, d = b.z1 - b.z0, h = b.y1 - floor, s = Math.Min(w, d), l = Math.Max(w, d);
            if (h > 2.6f || s < 0.14f) return null;
            if (h > 2.1f) return s <= 0.24f && l >= 1f && h < 2.4f ? "notices" : s > 0.28f && s < 0.4f && l > 0.7f ? "books" : null;
            if (h > 1.3f) return s > 0.27f && s <= 0.36f && l > 0.65f ? "books" : s > 0.36f && s <= 0.405f && l > 0.8f && h < 1.76f ? "swords" : s > 0.405f && s <= 0.445f && l > 0.75f ? "rack" : s > 0.445f && s <= 0.48f && l > 0.9f && h > 1.84f ? "drawers" : s > 0.48f && s < 0.6f && l > 0.85f ? "cabinet" : null;
            if (h > 0.84f) return s > 0.34f && s < 0.46f && l > 1.2f ? "altar" : s > 0.6f && s < 0.7f && l > 1.1f && h > 0.95f && h < 1.06f ? "counter" : s > 0.8f && s < 1.05f && l < 1.05f && h > 1f ? "cauldron" : s > 0.78f && s < 1f && l > 1f && l < 2.7f && h < 1.02f ? "stove" : s > 1f && l < 1.5f && h > 1.05f ? "loom" : null;
            if (h > 0.66f) return s > 0.57f && s < 0.665f && l > 1.2f && l < 1.5f ? "desk" : s > 0.6f && s < 0.72f && l > 1.5f ? "display" : s > 1.2f && l > 1.5f ? "map" : s > 0.55f ? "table" : null;
            if (h > 0.4f) return l > 1.85f && s > 0.75f ? "bed" : s > 0.5f && l < 0.68f && h > 0.52f ? "vat" : s > 0.24f && s < 0.36f && l > 0.8f ? "bench" : s > 0.42f && s < 0.54f && l > 0.72f && l < 1.02f ? "chest" : s > 0.42f && l > 1.02f ? "stores" : null;
            return null;
        }

        // ------------------------------------------------------------------ a room's things in their places

        /// <summary>No more than so many models are put into one room: a house is not a show.</summary>
        public const int Most = 4;

        /// <summary>
        /// What tells such a house at a look, for the rooms where all its things are found already and nothing would be put in: a bathhouse whose bath is the cook's water jar is still
        /// somebody's kitchen. The thing, then the models, best first. Only the houses that became something are here; one that gets a piece by its rows is left as it is.
        /// </summary>
        static readonly Dictionary<string, Row> telling = new Dictionary<string, Row>
        {
            { "bath", Tell("pools", "bathBasin warmPool waterVat") }, { "washhouse", Tell("towels", "towelRack waterVat") }, { "drillHall", Tell("line", "woodenArmsRack strawSoldier") }, { "books", Tell("shelf", "noviceShelf") },
            { "pawnshop", Tell("shelf", "lostShelf cupShelf") }, { "antiqueShop", Tell("shelf", "lostShelf cupShelf") }, { "doctor", Tell("cabinet", "pillCabinet noviceShelf") }, { "bountyOffice", Tell("board", "noticeWall noticeBoard") },
            { "union", Tell("shelf", "noviceShelf") }, { "silentCells", Tell("rules", "nameBoards noticeBoard") }, { "punishment", Tell("rules", "nameBoards noticeBoard") }, { "lanternMaker", Tell("bench", "boatBench") },
            { "terraceGarden", Tell("shed", "toolWall stickRack") },
        };
        static Row Tell(string thing, string models) { return new Row { thing = thing, at = new[] { "+" }, models = models.Split(' '), only = new string[0] }; }

        /// <summary>The ground a stair needs: itself, what is under it, and a step's room at either end of a flight that begins or ends on this floor. `under`: a flight one can walk beneath leaves the ground to what is low. Null where it is not of this floor.</summary>
        public static Box? Stair(Box slope, float floor, bool under = false)
        {
            if (slope.y0 > floor + 2.8f || slope.y1 < floor - 0.3f) return null; float room = slope.y0 < floor + 0.35f || Math.Abs(slope.y1 - floor) < 0.35f ? 0.7f : 0f; bool along = slope.x1 - slope.x0 > slope.z1 - slope.z0; slope.y0 = under && slope.y0 > floor + 1.7f ? slope.y0 - 0.3f : floor; slope.y1 = Math.Max(slope.y1, floor + 1f);
            if (along) { slope.x0 -= room; slope.x1 += room; } else { slope.z0 -= room; slope.z1 += room; } return slope;
        }

        /// <summary>`stairs`: the slopes of the house's stairs, which are not among the room's boxes. Nothing is put on one; under a high one only what finds no other place. No thing is lost to a stair: `kept` is what the room has where nothing is known of stairs, and each of those finds a place; `lost` gets what does not.</summary>
        public static List<Found> Find(string word, Box[] boxes, Mark[] marks, float floor, float x0, float z0, float x1, float z1, Func<string, Size?> sizeOf, List<string> wants = null, List<Box> stairs = null, List<string> lost = null)
        {
            HashSet<string> kept = null; if (stairs != null && stairs.Exists(s => Stair(s, floor) != null)) { kept = new HashSet<string>(); foreach (var f in Find(word, boxes, marks, floor, x0, z0, x1, z1, sizeOf)) kept.Add(f.thing); }
            var list = Find(word, null, boxes, marks, floor, x0, z0, x1, z1, sizeOf, wants, stairs, kept, lost); Row first; if (string.IsNullOrEmpty(word) || !telling.TryGetValue(word, out first) || list.Exists(f => f.model != null)) return list;
            var told = Find(word, first, boxes, marks, floor, x0, z0, x1, z1, sizeOf, wants, stairs, kept, lost); return told.Exists(f => f.model != null) ? told : list;
        }

        /// <summary>The log cabins of the Hunter village: what hangs in them says what the people there live by.</summary>
        public static bool Hunters(string room) { room = (room ?? "").Substring((room ?? "").LastIndexOf('/') + 1); return room.StartsWith("cabin", StringComparison.Ordinal); }

        /// <summary>
        /// Pieces that are only looked at, put against whatever wall the things of the house (`there`) have left: never in place of one of them, and never on a way through the room.
        /// Each that has a place comes back; a room too full for one goes without it.
        /// </summary>
        public static List<Found> Hang(string[] models, List<Found> there, Box[] boxes, Mark[] marks, float floor, float x0, float z0, float x1, float z1, Func<string, Size?> sizeOf, List<Box> stairs = null)
        {
            var list = new List<Found>(); var solid = new List<Box>(boxes); if (stairs != null) foreach (var s in stairs) { var b = Stair(s, floor); if (b != null) solid.Add(b.Value); }
            foreach (var f in there) { float hx = f.model != null ? f.hx : Math.Max(f.hx, 0.4f), hz = f.model != null ? f.hz : Math.Max(f.hz, 0.4f); solid.Add(new Box { x0 = f.x - hx, x1 = f.x + hx, z0 = f.z - hz, z1 = f.z + hz, y0 = floor, y1 = floor + 1.6f }); }
            foreach (var m in models) { var s = sizeOf(m); Found spot; if (s == null || !Free(solid, marks, floor, x0, z0, x1, z1, s.Value, true, out spot)) continue; spot.thing = spot.model = m; Put(list, solid, spot, s.Value, floor); }
            return list;
        }

        /// <summary>
        /// Every thing of a house in its place, in the room's own frame. `sizeOf`: how large a model is, or null where there is none of that name.
        /// `x0..z1`: the room within its walls. `wants` gets the names of the models that are not there.
        /// </summary>
        static List<Found> Find(string word, Row first, Box[] boxes, Mark[] marks, float floor, float x0, float z0, float x1, float z1, Func<string, Size?> sizeOf, List<string> wants, List<Box> stairs, HashSet<string> kept, List<string> lost)
        {
            var list = new List<Found>(); var used = new HashSet<int>(); int put = 0; var piece = new string[boxes.Length]; for (int i = 0; i < boxes.Length; i++) piece[i] = Piece(boxes[i], floor); var solid = new List<Box>(boxes); var flights = new List<Box>(); if (stairs != null) foreach (var s in stairs) { var b = Stair(s, floor); if (b != null) { flights.Add(s); solid.Add(b.Value); } } var named = new List<Mark>(); foreach (var m in marks) if (m.act == "use") named.Add(m); // what the room's model names itself is somebody else's (School.cs) and comes first
            var all = RowsOf(KindOf(word)); if (first != null) { var o = new List<Row> { first }; foreach (var r in all) if (r.thing != first.thing) o.Add(r); foreach (var r in all) if (r.thing == first.thing) o.Add(r); all = o.ToArray(); } bool told = false;
            foreach (var row in all)
            {
                if (!For(row, word) || told && row != first && row.thing == first.thing || kept != null && !kept.Contains(row.thing)) continue; bool got = false;
                foreach (var where in row.at)
                {
                    if (got) break; bool many = where.EndsWith("*", StringComparison.Ordinal); string at = many ? where.Substring(0, where.Length - 1) : where;
                    if (at == "door" || at == "out") { got = at == "door"; continue; } // from outside (RoomThings.cs, StreetThings.cs)
                    if (at[0] == '#')
                    {
                        string name = at.Substring(1); for (int i = 0; i < boxes.Length; i++)
                        {
                            if (piece[i] != name || used.Contains(i) || got && !many) continue; var b = boxes[i]; if (Theirs(named, (b.x0 + b.x1) * 0.5f, (b.z0 + b.z1) * 0.5f, (b.x1 - b.x0) * 0.5f, (b.z1 - b.z0) * 0.5f)) continue; used.Add(i); got = true;
                            list.Add(new Found { thing = row.thing, x = (b.x0 + b.x1) * 0.5f, y = floor, z = (b.z0 + b.z1) * 0.5f, hx = (b.x1 - b.x0) * 0.5f, hz = (b.z1 - b.z0) * 0.5f, reach = 1.15f });
                        }
                        continue;
                    }
                    if (at == "+" || at == "floor")
                    {
                        string model = null; Size size = new Size { w = 1.6f, d = 1.6f, h = 1f };
                        if (at == "+")
                        {
                            foreach (var m in row.models) { var s = sizeOf(m); if (s == null) { if (wants != null && !wants.Contains(m)) wants.Add(m); continue; } Found spot; if (put >= Most) break; if (!Free(solid, marks, floor, x0, z0, x1, z1, s.Value, true, out spot) && (flights.Count == 0 || !Free(Beneath(solid, boxes.Length, flights, floor), marks, floor, x0, z0, x1, z1, s.Value, true, out spot))) continue; model = m; size = s.Value; spot.thing = row.thing; spot.model = m; Put(list, solid, spot, size, floor); put++; got = true; break; }
                            continue;
                        }
                        Found f; if (!Free(solid, marks, floor, x0, z0, x1, z1, size, false, out f)) continue; f.thing = row.thing; f.reach = 1.3f; f.hx = f.hz = 0.2f; list.Add(f); solid.Add(new Box { x0 = f.x - 0.4f, x1 = f.x + 0.4f, z0 = f.z - 0.4f, z1 = f.z + 0.4f, y0 = floor, y1 = floor + 1f }); got = true; continue;
                    }
                    int colon = at.IndexOf(':'); string act = colon < 0 ? at : at.Substring(0, colon), look = colon < 0 ? null : at.Substring(colon + 1);
                    for (int i = 0; i < marks.Length; i++)
                    {
                        if (marks[i].act != act || look != null && marks[i].look != look || used.Contains(-1 - i) || got && !many) continue; if (!many && Near(list, marks[i], 0.9f) || Theirs(named, marks[i].x, marks[i].z, 0f, 0f)) continue; used.Add(-1 - i); got = true; // two things in one place: only the nearer would ever be seen
                        list.Add(new Found { thing = row.thing, x = marks[i].x, y = marks[i].y, z = marks[i].z, reach = act == "keep" ? 2.4f : 1.7f }); // a counter's mark is behind it, and one stands before it
                    }
                }
                if (!got && kept != null && put < Most) foreach (var m in row.models) { var s = sizeOf(m); Found spot; if (s == null || !Apart(Beneath(solid, boxes.Length, flights, floor), marks, floor, x0, z0, x1, z1, s.Value, out spot)) continue; spot.thing = row.thing; spot.model = m; Put(list, solid, spot, s.Value, floor); put++; got = true; break; } // no wall long enough beside the stair: standing free
                if (row == first && list.Exists(f => f.model != null && f.thing == first.thing)) told = true;
            }
            // What a stair has taken the place of and nothing can stand for, once all the others have theirs: told at a place the room has for people, or on a clear bit of floor.
            if (kept != null) foreach (var row in all)
            {
                if (!kept.Contains(row.thing) || !For(row, word) || list.Exists(f => f.thing == row.thing)) continue;
                int mark = -1; float far = -1f; for (int i = 0; i < marks.Length; i++) { var m = marks[i]; if (m.act == "use" || used.Contains(-1 - i) || Theirs(named, m.x, m.z, 0f, 0f)) continue; float d = m.act == "sleep" ? 1f : 99f; foreach (var f in list) if (Math.Abs(f.y - m.y) < 1.5f) d = Math.Min(d, (f.x - m.x) * (f.x - m.x) + (f.z - m.z) * (f.z - m.z)); if (d > far) { far = d; mark = i; } }
                if (mark >= 0) { used.Add(-1 - mark); list.Add(new Found { thing = row.thing, x = marks[mark].x, y = marks[mark].y, z = marks[mark].z, reach = 1.7f }); }
                else { Found f; if (!Free(Beneath(solid, boxes.Length, flights, floor), marks, floor, x0, z0, x1, z1, new Size { w = 0.5f, d = 0.5f, h = 1f }, false, out f)) { if (lost != null) lost.Add(row.thing); continue; } f.thing = row.thing; f.reach = 1.3f; f.hx = f.hz = 0.2f; list.Add(f); solid.Add(new Box { x0 = f.x - 0.4f, x1 = f.x + 0.4f, z0 = f.z - 0.4f, z1 = f.z + 0.4f, y0 = floor, y1 = floor + 1f }); }
            }
            return list;
        }
        static List<Box> Beneath(List<Box> solid, int from, List<Box> flights, float floor) { var o = new List<Box>(solid); for (int i = 0; i < flights.Count; i++) o[from + i] = Stair(flights[i], floor, true).Value; return o; }
        static bool Theirs(List<Mark> named, float x, float z, float hx, float hz) { foreach (var m in named) { float dx = Math.Max(0f, Math.Abs(m.x - x) - hx), dz = Math.Max(0f, Math.Abs(m.z - z) - hz); if (dx * dx + dz * dz < 1f) return true; } return false; }
        static bool Near(List<Found> list, Mark m, float within) { foreach (var f in list) { float dx = Math.Max(0f, Math.Abs(f.x - m.x) - f.hx), dz = Math.Max(0f, Math.Abs(f.z - m.z) - f.hz); if (Math.Abs(f.y - m.y) < 1.5f && dx * dx + dz * dz < within * within) return true; } return false; }
        static void Put(List<Found> list, List<Box> solid, Found f, Size s, float floor)
        {
            bool across = Math.Abs(f.yaw % 180f) > 45f; f.hx = (across ? s.d : s.w) * 0.5f; f.hz = (across ? s.w : s.d) * 0.5f; f.reach = 1.15f; list.Add(f);
            solid.Add(new Box { x0 = f.x - f.hx, x1 = f.x + f.hx, z0 = f.z - f.hz, z1 = f.z + f.hz, y0 = floor, y1 = floor + s.h });
        }

        const float Grid = 0.2f, Way = 0.38f, Stand = 0.62f, Gap = 0.04f, Door = 1.5f;
        /// <summary>
        /// A free place for something: its back to a wall or, for a clear bit of floor, anywhere; off every way through the room, off the places people have, and
        /// with room before it to stand. The one nearest to the middle of a wall's free length is not looked for: the first good one from the back of the room is, always the same.
        /// </summary>
        static bool Free(List<Box> boxes, Mark[] marks, float floor, float x0, float z0, float x1, float z1, Size s, bool wall, out Found at)
        {
            at = new Found(); float best = float.MinValue; int nx = (int)((x1 - x0) / Grid), nz = (int)((z1 - z0) / Grid); float cx = (x0 + x1) * 0.5f, cz = (z0 + z1) * 0.5f;
            for (int turn = 0; turn < (wall ? 4 : 1); turn++)
            {
                // Its front: 0 to +z (the street), 1 to +x, 2 to -z, 3 to -x.
                float hx = (turn % 2 == 0 ? s.w : s.d) * 0.5f, hz = (turn % 2 == 0 ? s.d : s.w) * 0.5f, fx = turn == 1 ? 1f : turn == 3 ? -1f : 0f, fz = turn == 0 ? 1f : turn == 2 ? -1f : 0f;
                foreach (var line in wall ? Backs(boxes, floor, x0, z0, x1, z1, turn) : new List<float> { float.NaN })
                {
                    int n = wall ? (turn % 2 == 0 ? nx : nz) : nx * nz;
                    for (int i = 0; i <= n; i++)
                    {
                        float x, z; if (!wall) { x = x0 + i % nx * Grid; z = z0 + i / nx * Grid; } else if (turn % 2 == 0) { x = x0 + i * Grid; z = line + fz * (hz + Gap); } else { z = z0 + i * Grid; x = line + fx * (hx + Gap); }
                        if (x - hx < x0 || x + hx > x1 || z - hz < z0 || z + hz > z1) continue;
                        float score = -(z * 0.02f) - Math.Abs(x - cx) * 0.01f + (wall ? 0f : -((x - cx) * (x - cx) + (z - cz) * (z - cz))); if (score <= best) continue;
                        if (!Clear(boxes, floor, x - hx, z - hz, x + hx, z + hz, s.h) || wall && !Clear(boxes, floor, x + fx * (hx + Stand * 0.5f + 0.02f) - 0.28f, z + fz * (hz + Stand * 0.5f + 0.02f) - 0.28f, x + fx * (hx + Stand * 0.5f + 0.02f) + 0.28f, z + fz * (hz + Stand * 0.5f + 0.02f) + 0.28f, 1.6f)) continue;
                        if (wall && !Backed(boxes, floor, x, z, hx, hz, fx, fz, x0, z0, x1, z1) || Crosses(marks, floor, x - hx, z - hz, x + hx, z + hz)) continue;
                        best = score; at.x = x; at.y = floor; at.z = z; at.yaw = turn * 90f;
                    }
                }
            }
            return best > float.MinValue;
        }
        /// <summary>For what finds no wall long enough in a house with a stair: standing free, turned any way, as near to a corner as it goes; clear of the same ways and places as at a wall, and with room before it.</summary>
        static bool Apart(List<Box> boxes, Mark[] marks, float floor, float x0, float z0, float x1, float z1, Size s, out Found at)
        {
            at = new Found(); float best = float.MaxValue; for (int turn = 0; turn < 4; turn++)
            {
                float hx = (turn % 2 == 0 ? s.w : s.d) * 0.5f, hz = (turn % 2 == 0 ? s.d : s.w) * 0.5f, fx = turn == 1 ? 1f : turn == 3 ? -1f : 0f, fz = turn == 0 ? 1f : turn == 2 ? -1f : 0f;
                for (float x = x0 + hx + Gap; x + hx <= x1; x += Grid) for (float z = z0 + hz + Gap; z + hz <= z1; z += Grid)
                {
                    // How far its back is from the wall counts most, then how far its side is.
                    float left = x - hx - x0, right = x1 - x - hx, back = z - hz - z0, front = z1 - z - hz, behind = turn == 0 ? back : turn == 1 ? left : turn == 2 ? front : right, side = turn % 2 == 0 ? Math.Min(left, right) : Math.Min(back, front), score = behind * 2f + side; if (score >= best) continue;
                    float sx = x + fx * (hx + Stand * 0.5f + 0.02f), sz = z + fz * (hz + Stand * 0.5f + 0.02f); if (sx - 0.28f < x0 || sx + 0.28f > x1 || sz - 0.28f < z0 || sz + 0.28f > z1 || !Clear(boxes, floor, x - hx, z - hz, x + hx, z + hz, s.h) || !Clear(boxes, floor, sx - 0.28f, sz - 0.28f, sx + 0.28f, sz + 0.28f, 1.6f) || Crosses(marks, floor, x - hx, z - hz, x + hx, z + hz)) continue;
                    best = score; at.x = x; at.y = floor; at.z = z; at.yaw = turn * 90f;
                }
            }
            return best < float.MaxValue;
        }
        /// <summary>The faces something may have its back to, looking that way: the room's own sides, and the walls inside it.</summary>
        static List<float> Backs(List<Box> boxes, float floor, float x0, float z0, float x1, float z1, int turn)
        {
            var o = new List<float> { turn == 0 ? z0 : turn == 1 ? x0 : turn == 2 ? z1 : x1 };
            foreach (var b in boxes) if (b.y1 > floor + 2.6f && b.y0 < floor + 0.3f && Math.Min(b.x1 - b.x0, b.z1 - b.z0) < 0.4f) { float f = turn == 0 ? b.z1 : turn == 1 ? b.x1 : turn == 2 ? b.z0 : b.x0; if (!o.Contains(f)) o.Add(f); }
            return o;
        }
        /// <summary>There is wall behind the whole of it, not an opening.</summary>
        static bool Backed(List<Box> boxes, float floor, float x, float z, float hx, float hz, float fx, float fz, float x0, float z0, float x1, float z1)
        {
            for (int k = -1; k <= 1; k++)
            {
                float px = x - fx * (hx + Gap * 2f + 0.02f) + (fx == 0f ? k * hx * 0.9f : 0f), pz = z - fz * (hz + Gap * 2f + 0.02f) + (fz == 0f ? k * hz * 0.9f : 0f); if (px <= x0 || px >= x1 || pz <= z0 || pz >= z1) continue; bool any = false;
                foreach (var b in boxes) if (b.y1 > floor + 2.6f && b.y0 < floor + 0.3f && px > b.x0 - 0.03f && px < b.x1 + 0.03f && pz > b.z0 - 0.03f && pz < b.z1 + 0.03f) { any = true; break; }
                if (!any) return false;
            }
            return true;
        }
        static bool Clear(List<Box> boxes, float floor, float x0, float z0, float x1, float z1, float h) { foreach (var b in boxes) if (b.y0 < floor + h && b.y1 > floor + 0.06f && b.x0 < x1 && b.x1 > x0 && b.z0 < z1 && b.z1 > z0) return false; return true; }
        /// <summary>A way through the room, somebody's place or the doorway is under it or too near.</summary>
        static bool Crosses(Mark[] marks, float floor, float x0, float z0, float x1, float z1)
        {
            foreach (var m in marks)
            {
                if (Math.Abs(m.y - floor) < 1.2f && m.x > x0 - Way && m.x < x1 + Way && m.z > z0 - Way && m.z < z1 + Way) return true; if (m.way == null) continue;
                if (m.way.Length > 1 && m.way[0] > x0 - Door && m.way[0] < x1 + Door && m.way[1] > z0 - Door && m.way[1] < z1 + Door) return true;
                for (int i = 0; i + 3 < m.way.Length; i += 2) if (Cuts(m.way[i], m.way[i + 1], m.way[i + 2], m.way[i + 3], x0 - Way, z0 - Way, x1 + Way, z1 + Way)) return true;
            }
            return false;
        }
        static bool Cuts(float ax, float az, float bx, float bz, float x0, float z0, float x1, float z1) { float a = 0f, b = 1f; return Clip(ax, bx - ax, x0, x1, ref a, ref b) && Clip(az, bz - az, z0, z1, ref a, ref b); }
        static bool Clip(float p, float d, float lo, float hi, ref float t0, ref float t1) { if (Math.Abs(d) < 1e-5f) return p > lo && p < hi; float a = (lo - p) / d, b = (hi - p) / d; t0 = Math.Max(t0, Math.Min(a, b)); t1 = Math.Min(t1, Math.Max(a, b)); return t0 < t1; }
    }
}
