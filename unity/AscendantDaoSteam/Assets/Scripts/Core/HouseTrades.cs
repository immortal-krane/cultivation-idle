// Which trade a house keeps, where the plans know only "shop" or "craft". It follows what one sees: the wares on a shop's shelves are its
// sign (art/blender/steamkit/rooms.py, `trade`), a stall sells what lies on it (market.py, `wares`). Of the trades those wares allow, a
// town gets a mixture: every house goes to the trade the town is shortest of, by what such a town and such a land live by. Nothing is
// thrown: the same plan gives the same town, every build. The world builder deals (Editor/HouseDeal.cs) and writes it on the door.
//
// A deal is a chain, "weapons mixed": the trade, then what it is to an engine that does not know such a house yet.
using System;
using System.Collections.Generic;

namespace AscendantDao.Game
{
    public static class HouseTrades
    {
        /// <summary>A house to deal for. `lives`: "shop", "craft"... (the plan's own word); `wares`: what is on its shelves.</summary>
        public sealed class House { public float east, north; public string lives = "", wares = "", deal = ""; public bool near; /* on the town's square or its main street */ }

        // What stands in the shops of the kit, room by room: "a" "b"... for Room0, Room1.
        static readonly Dictionary<string, string[]> shops = new Dictionary<string, string[]>
        {
            { "shopPoorA", new[] { "mixed", "pottery" } }, { "shopCommonA", new[] { "cloth", "herbs", "mixed" } }, { "shopCommonC", new[] { "herbs", "mixed" } }, { "shopRichA", new[] { "cloth", "pottery" } }, { "shopRichB", new[] { "mixed" } },
            { "shopPoorB", new[] { "pottery", "herbs" } }, { "shopPoorC", new[] { "herbs", "mixed" } }, { "shopCommonB", new[] { "cloth", "pottery", "herbs" } },
            { "wtShopLow", new[] { "mixed", "pottery", "herbs" } }, { "wtShopTall", new[] { "cloth", "herbs", "mixed" } }, { "wtDustShopLow", new[] { "mixed", "pottery", "herbs" } }, { "wtDustShopTall", new[] { "cloth", "herbs", "mixed" } },
        };
        // The lands' own shops (`hm<Land>ShopLow`, `hm<Land>ShopTall`, art/blender/landhomes/homes.py): the same two everywhere.
        static readonly string[] low = { "mixed", "herbs" }, tall = { "cloth", "mixed" };

        /// <summary>What lies on the shelves of a shop's room ("shopCommonARoom1", with or without its folder), or "mixed".</summary>
        public static string Wares(string room)
        {
            if (string.IsNullOrEmpty(room)) return "mixed"; room = room.Substring(room.LastIndexOf('/') + 1); int at = room.LastIndexOf("Room", StringComparison.Ordinal), n; if (at < 0 || !int.TryParse(room.Substring(at + 4), out n)) return "mixed"; string of = room.Substring(0, at); string[] all;
            if (!shops.TryGetValue(of, out all)) all = of.EndsWith("ShopLow", StringComparison.Ordinal) ? low : of.EndsWith("ShopTall", StringComparison.Ordinal) ? tall : null; return all == null || n >= all.Length ? "mixed" : all[n];
        }
        public static ICollection<string> Shops { get { return shops.Keys; } }

        // stallA to stallR
        static readonly string[] stalls = { "Produce", "Spices", "Jade", "Produce", "Pottery", "Fabric", "Herbs", "Tea", "Talismans", "Fish", "Weapons", "Produce", "Lanterns", "Steamers", "Steamers", "Fabric", "Produce", "Pottery" };
        /// <summary>The engine's word for a stall of the kit ("stallK": "stallWeapons"), or "stall".</summary>
        public static string Stall(string model) { int i = model != null && model.Length == 6 && model.StartsWith("stall", StringComparison.Ordinal) ? model[5] - 'A' : -1; return i >= 0 && i < stalls.Length ? "stall" + stalls[i] : "stall"; }

        // ------------------------------------------------------------------ the trades

        sealed class Trade { public string word; public float much; public string[] more; /* lands and sorts of town where there are more of them: "land*3" */ public int most; public float least; /* the town has at least so many such houses before there is one */ }
        // word much most least where*times...
        static readonly Dictionary<string, Trade[]> trades = new Dictionary<string, Trade[]>
        {
            { "cloth", Deals("cloth 3 9 0", "tailorShop 1.7 3 2 willowmere*1.6 azureFoothills*1.3") },
            { "herbs", Deals("pharmacy 3 4 0", "doctor 1.6 1 2", "pillShop 1.5 2 3 azureFoothills*1.5 emberWastes*2 cloudpiercer*1.5", "beastSeller 0.7 1 4 venomJungle*3 southernWilds*3 kunlun*2 mountainVillage*2") },
            { "pottery", Deals("pottery 3 6 0", "wineShop 1.8 2 2 willowmere*1.5 redDust*1.4", "antiqueShop 0.8 1 4 fallenBattlefield*4 soulValley*2 mirageSands*2", "furnitureShop 0.7 1 5 kunlun*0.3") },
            { "mixed", Deals("mixed 3 6 0", "paperMaker 1 1 3 soulValley*3 azureFoothills*1.5", "weapons 1 2 3 fallenBattlefield*4 frostpeak*2 redDust*1.5 hunter*2 military*3", "talismanSeller 0.9 1 4 soulValley*2 ghostlightFens*2 azureFoothills*1.4", "moneychanger 0.8 1 5 merchant*2 city*2 redDust*1.6 mirageSands*1.6",
                "jewellery 0.8 1 5 kunlun*2 cloudpiercer*2 thousandIsles*3 leviathanCoast*2 mirageSands*1.5", "fishmonger 0.5 1 2 riverside*3 willowmere*3 leviathanCoast*5 thousandIsles*5 blackwindMarsh*4 ghostlightFens*3 mirageSands*0.2 kunlun*0.2", "pawnshop 0.6 1 6 redDust*2 city*2", "appraisal 0.5 1 6 mirageSands*3 fallenBattlefield*3 merchant*1.6",
                "arrayShop 0.45 1 7 cloudpiercer*3 frostpeak*2 city*1.5", "artifacts 0.5 1 7 emberWastes*3 city*1.6", "swordShop 0.4 1 8 kunlun*4 city*1.5", "storage 0.5 1 6 merchant*2 riverside*1.5") },
            { "craft", Deals("forge 2 3 0 emberWastes*2 kunlun*1.4 mining*1.6 frostpeak*1.3", "joiner 1.6 2 1 willowmere*1.5 azureFoothills*1.3 mirageSands*0.4", "potteryWorkshop 1.2 2 2 redDust*3 mirageSands*1.6", "workshop 1.1 3 1", "dyer 0.9 1 3 willowmere*1.6 redDust*1.6 mirageSands*1.4", "lanternMaker 0.9 1 3 ghostlightFens*4 soulValley*4 azureFoothills*1.3",
                "armourShop 0.7 1 4 fallenBattlefield*3 frostpeak*2 city*1.4", "paperMill 0.6 1 5 soulValley*3 willowmere*2 kunlun*0.3 mirageSands*0.2", "artifactWorkshop 0.6 1 5 emberWastes*3 cloudpiercer*2", "netShop 0.4 1 3 leviathanCoast*5 thousandIsles*5 blackwindMarsh*4 ghostlightFens*2 riverside*2", "carpenter 0.5 1 6 leviathanCoast*2 thousandIsles*2") },
        };
        static Trade[] Deals(params string[] lines)
        {
            var o = new Trade[lines.Length]; var c = System.Globalization.CultureInfo.InvariantCulture;
            for (int i = 0; i < o.Length; i++) { var p = lines[i].Split(' '); var more = new string[p.Length - 4]; Array.Copy(p, 4, more, 0, more.Length); o[i] = new Trade { word = p[0], much = float.Parse(p[1], c), most = int.Parse(p[2], c), least = float.Parse(p[3], c), more = more }; }
            return o;
        }
        /// <summary>Every trade somebody may be dealt.</summary>
        public static IEnumerable<string> Dealt { get { foreach (var t in trades.Values) foreach (var q in t) yield return q.word; } }
        public static ICollection<string> WaresKnown { get { return trades.Keys; } }

        static float Much(Trade t, string land, string town)
        {
            float m = t.much; foreach (var q in t.more) { int x = q.IndexOf('*'); string at = q.Substring(0, x); if (string.Equals(at, land, StringComparison.OrdinalIgnoreCase) || string.Equals(at, town, StringComparison.OrdinalIgnoreCase)) m *= float.Parse(q.Substring(x + 1), System.Globalization.CultureInfo.InvariantCulture); }
            return m;
        }

        /// <summary>Deals the trades of one town. `town`: its sort ("merchant", "mining", "city"...). The order the houses come in does not matter.</summary>
        public static void Deal(List<House> houses, string land, string town)
        {
            var all = new List<House>(); int nShops = 0, nCrafts = 0; foreach (var h in houses) { if (h.lives == "craft") { h.wares = "craft"; nCrafts++; } else if (h.lives == "shop") nShops++; else continue; if (!trades.ContainsKey(h.wares)) h.wares = "mixed"; all.Add(h); }
            // Those by the square come first, and get what every town needs; then from north-west to south-east, in strips, so neighbours are far apart in the order.
            all.Sort((a, b) => { int c = b.near.CompareTo(a.near); if (c != 0) return c; c = Mix(a).CompareTo(Mix(b)); if (c != 0) return c; c = a.east.CompareTo(b.east); return c != 0 ? c : a.north.CompareTo(b.north); });
            var had = new Dictionary<string, int>(); var at = new Dictionary<string, List<House>>();
            foreach (var h in all)
            {
                int size = h.lives == "craft" ? nCrafts : nShops; Trade best = null; float most = 0f;
                foreach (var t in trades[h.wares])
                {
                    int n; had.TryGetValue(t.word, out n); if (n >= t.most * (1 + size / 25) /* a city has two of what a town has one of */ && t != trades[h.wares][0] || n == 0 && size <= t.least) continue; float m = Much(t, land, town) / (n + 1);
                    List<House> same; if (at.TryGetValue(t.word, out same)) foreach (var o in same) { float e = o.east - h.east, d = o.north - h.north; if (e * e + d * d < 45f * 45f) m *= 0.45f; } // two of a trade side by side: only where there is nothing else
                    if (m > most) { most = m; best = t; }
                }
                if (best == null) best = trades[h.wares][0]; int k; had.TryGetValue(best.word, out k); had[best.word] = k + 1; List<House> of; if (!at.TryGetValue(best.word, out of)) at[best.word] = of = new List<House>(); of.Add(h);
                h.deal = Chain(best.word, h.wares);
            }
        }
        /// <summary>The trade, and what it is where nobody knows it yet.</summary>
        public static string Chain(string word, string wares) { string last = wares == "craft" ? "workshop" : wares == "herbs" ? "pharmacy shop" : wares; return word == "pharmacy" ? last : word == last ? word : word + " " + last; }

        static uint Mix(House h) { unchecked { uint a = (uint)(int)Math.Round(h.east) * 73856093u ^ (uint)(int)Math.Round(h.north) * 19349663u; a ^= a >> 13; a *= 0x5bd1e995u; return a ^ a >> 15; } }

        // ------------------------------------------------------------------ dwellings and stores

        /// <summary>The word for a dwelling, from what is in it: a loom, two shelves of books, many beds; or from the house itself.</summary>
        public static string Home(string trade, string title, int looms, int books, int beds)
        {
            if (looms > 0) return "weaver"; if (books > 1) return "scholar"; if (trade == "noble") return "residence"; if (beds > 3) return "family"; return title != null && title.StartsWith("res", StringComparison.Ordinal) ? "res" : "house";
        }
        /// <summary>The word for a store by the name of its building, or null.</summary>
        public static string Store(string title)
        {
            if (string.IsNullOrEmpty(title)) return null; if (title.Contains("Mill")) return "mill"; if (title.StartsWith("countryStore", StringComparison.Ordinal)) return "granary"; if (title.Contains("Barn")) return "loft"; return title.Contains("Shed") || title.Contains("shed") ? "shed" : null;
        }
        /// <summary>The word for what is under the ground, by its room ("Rooms/cavernMine") and what its mouth is called.</summary>
        public static string Cave(string room, string title)
        {
            room = room ?? ""; string t = (title ?? "").ToLowerInvariant(); if (room.EndsWith("Mine", StringComparison.Ordinal)) return "mine"; if (room.EndsWith("Spring", StringComparison.Ordinal)) return "spring"; if (room.EndsWith("Hermit", StringComparison.Ordinal)) return "hermit"; if (room.EndsWith("Den", StringComparison.Ordinal)) return "den";
            if (room.EndsWith("Cells", StringComparison.Ordinal)) return "silentCells"; // under a discipline house
            if (t.Contains("tomb") || t.Contains("grave") || t.Contains("mound")) return "tomb"; return room.EndsWith("Court", StringComparison.Ordinal) || t.Contains("ruin") ? "ruin" : "cave";
        }

        // ------------------------------------------------------------------ what the engine is told

        /// <summary>
        /// The words for a house, the best first and after it what stood there before: "weapons mixed", "restaurant inn". The engine is asked in this order, and the first it
        /// knows is the house's word. `kind`: "Home", "Shop", "Teahouse" or "Inn" (Doorway.Kind); `use`: the room's own, from the kit; `trade`: the plan's; `deal`: what the builder dealt, or "".
        /// </summary>
        public static string Words(string kind, string use, string trade, string title, string room, string deal, int looms, int books, int beds)
        {
            string was = Plain(kind, use ?? "", trade ?? "", title ?? "", room, looms, books, beds); if (string.IsNullOrEmpty(deal)) return was;
            foreach (var w in was.Split(' ')) if (Array.IndexOf(deal.Split(' '), w) < 0) deal += " " + w; return deal;
        }
        static string Plain(string kind, string use, string trade, string title, string room, int looms, int books, int beds)
        {
            if (kind == "Inn") return title.StartsWith("caravanserai", StringComparison.Ordinal) ? "caravanserai inn" : "inn";
            if (kind == "Teahouse") return title.StartsWith("restaurant", StringComparison.Ordinal) ? "restaurant inn" : "tea";
            if (use == "hall") return trade == "cultivation" ? "cultivation" : "elsewhere"; // a bell temple, a gate house: nobody keeps the unions' rolls there
            if (use == "office") return trade == "government" ? "government" : "office"; if (use == "auction") return "auctionHouse"; if (use == "store") return "storage"; if (use == "forge") return "forge workshop";
            string store = Store(title); if (use == "shop" && store != null) return store; // the water mill's inside is a shop to the kit
            if (use.Length > 0 && use != "shop" && use != "house") return use; if (trade == "craft") return "workshop";
            if (kind == "Shop" || use == "shop") { string w = Wares(room); return w == "herbs" ? "pharmacy shop" : w; }
            return store ?? (trade == "farm" || title.StartsWith("farm", StringComparison.Ordinal) ? "farmer" : Home(trade, title, looms, books, beds));
        }
    }
}
