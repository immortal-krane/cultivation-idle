// The tables of the houses (Assets/Scripts/Core/HouseKinds.cs, HouseTrades.cs) held to the engine and the kit: node unity/tools/house-kinds.mjs
using System; using System.Collections.Generic; using System.Globalization; using System.IO; using System.Linq; using AscendantDao.Game;
static class HouseKindsCheck
{
    sealed class Room { public string name, kit, use; public float w, d; public List<HouseKinds.Box> boxes = new List<HouseKinds.Box>(); public List<HouseKinds.Mark> marks = new List<HouseKinds.Mark>(); }
    static int wrong, all;
    static void Is(string what, bool ok) { all++; if (!ok) wrong++; if (!ok || !what.StartsWith("~")) Console.WriteLine((ok ? "ok    " : "WRONG ") + what.TrimStart('~')); }
    static float F(string s) { return float.Parse(s, CultureInfo.InvariantCulture); }
    static int Main(string[] args)
    {
        var kinds = new Dictionary<string, string[]>(); var things = new List<string[]>(); var models = new Dictionary<string, HouseKinds.Size>(); var kitOf = new Dictionary<string, string>(); var rooms = new List<Room>(); var shops = new List<string[]>(); var stalls = new List<string[]>(); var asked = new List<string>(); var uses = new List<string>(); var set = new Dictionary<string, string>(); var figures = new HashSet<string>(); var stay = new string[0]; Room now = null;
        foreach (var line in File.ReadLines(args[0]))
        {
            var p = line.Split('\t');
            switch (p[0])
            {
                case "kind": kinds[p[1]] = p[2].Split(' '); break; case "thing": things.Add(p); break; case "shop": shops.Add(p); break; case "stall": stalls.Add(p); break; case "use": uses.Add(p[1]); break; case "waits": set[p[1]] = p[2]; break; case "asked": asked.Add(p[2]); break; case "figure": figures.Add(p[1]); break; case "stay": stay = p.Skip(1).ToArray(); break;
                case "model": models[p[1]] = new HouseKinds.Size { w = F(p[3]), d = F(p[4]), h = F(p[5]) }; kitOf[p[1]] = p[2]; break;
                case "room": rooms.Add(now = new Room { name = p[1], kit = p[2], w = F(p[3]), d = F(p[4]), use = p[5] }); break;
                case "box": now.boxes.Add(new HouseKinds.Box { x0 = F(p[1]), y0 = F(p[2]), z0 = F(p[3]), x1 = F(p[4]), y1 = F(p[5]), z1 = F(p[6]) }); break;
                case "spot": now.marks.Add(new HouseKinds.Mark { act = p[1], look = p[2], x = F(p[3]), y = F(p[4]), z = F(p[5]), way = p.Skip(6).Select(F).ToArray() }); break;
            }
        }
        // ---- the words and the rows
        foreach (var k in kinds) foreach (var w in k.Value.Append(k.Key)) Is("~the word " + w + " is of the kind " + k.Key + ", here " + HouseKinds.KindOf(w), HouseKinds.KindOf(w) == k.Key);
        var known = new HashSet<string>(kinds.SelectMany(k => k.Value.Append(k.Key))); foreach (var w in HouseKinds.Words) Is("~the client's word " + w + " is one the engine knows", known.Contains(w));
        var outside = new HashSet<string>(HouseKinds.Out.Values.Select(o => HouseKinds.KindOf(o[0]) + "/" + o[1])); int count = 0;
        foreach (var t in things)
        {
            count++; var row = HouseKinds.RowsOf(t[1]).FirstOrDefault(r => r.thing == t[2]); Is("~" + t[1] + "/" + t[2] + " has a row", row != null); if (row == null) continue;
            Is("~" + t[1] + "/" + t[2] + " says where it is", row.at.Length > 0); if (row.at.Contains("+")) Is("~" + t[1] + "/" + t[2] + ": a model that is in the kit stands in, of " + string.Join(", ", row.models), row.models.Any(models.ContainsKey));
            if (row.at.All(a => a == "out") && t[1] != "stall") Is("~" + t[1] + "/" + t[2] + " is only outside, and something outside is it", outside.Contains(t[1] + "/" + t[2]));
            if (t[3].Length > 0) Is("~" + t[1] + "/" + t[2] + " is for the same words as the engine's: " + t[3], new HashSet<string>(row.only).SetEquals(t[3].Split(' ')));
            foreach (var w in row.only) Is("~" + t[1] + "/" + t[2] + " is only for " + w + ", which is a word of that kind", HouseKinds.KindOf(w) == t[1]);
        }
        Is(count + " things of " + kinds.Count + " kinds looked up", count > 150);
        foreach (var k in HouseKinds.Kinds) { Is("~the engine has the kind " + k, kinds.ContainsKey(k)); foreach (var r in HouseKinds.RowsOf(k)) Is("~the engine has " + k + "/" + r.thing, things.Any(t => t[1] == k && t[2] == r.thing)); }
        foreach (var w in known) { string a = HouseKinds.Asks(w); var t = things.First(q => q[1] == HouseKinds.KindOf(w) && q[2] == a); Is("~the engine answers for " + w + "/" + a, t[3].Length == 0 || t[3].Split(' ').Contains(w)); }
        var later = HouseKinds.Kinds.SelectMany(k => HouseKinds.RowsOf(k)).SelectMany(r => r.models).Distinct().Where(set.ContainsKey).GroupBy(m => set[m]).ToList();
        Is(later.Count == 0 ? "every model that stands in is in kit.json" : "stand in, and are in a set not yet joined into kit.json: " + string.Join("; ", later.Select(g => g.Key + ": " + string.Join(" ", g))), true);
        foreach (var o in HouseKinds.Out) { Is("~outside: " + o.Key + " is a model or a thing of the builder's", models.ContainsKey(o.Key) || new[] { "field", "rail", "villageWell", "scarecrow" }.Contains(o.Key)); Is("~outside: " + o.Key + " is " + o.Value[0] + "/" + o.Value[1], HouseKinds.RowsOf(HouseKinds.KindOf(o.Value[0])).Any(r => r.thing == o.Value[1] && r.at.Contains("out"))); }
        // ---- the wares
        foreach (var s in shops) { var of = s[2].Split(' '); for (int i = 0; i < of.Length; i++) Is("~" + s[1] + "Room" + i + " sells " + of[i] + ", here " + HouseTrades.Wares("Rooms/" + s[1] + "Room" + i), HouseTrades.Wares("Rooms/" + s[1] + "Room" + i) == of[i]); }
        Is(shops.Count + " kinds of shop and " + stalls.Count + " of stall read from the kit's sources", shops.Count >= 14 && stalls.Count == 18);
        foreach (var n in HouseTrades.Shops) Is("~" + n + " is a shop of the kit", shops.Any(s => s[1] == n));
        foreach (var s in stalls) { string w = HouseTrades.Stall(s[1]); Is("~" + s[1] + " sells " + s[2] + ", here " + w, string.Equals(w, "stall" + s[2], StringComparison.OrdinalIgnoreCase) && known.Contains(w)); }
        // ---- every word is sent by somebody
        var sent = new Dictionary<string, string>(); Action<string, string> send = (chain, by) => { foreach (var w in chain.Split(' ')) if (!sent.ContainsKey(w)) sent[w] = by; };
        foreach (var s in stalls) send(HouseTrades.Stall(s[1]), "a stall"); foreach (var o in HouseKinds.Out) send(o.Value[0], "what stands outside"); foreach (var w in HouseTrades.Dealt) send(w, "the deal"); send("stall market", "a stall"); foreach (var u in uses) send(HouseTrades.Words("Home", u, "home", "", "", "", 0, 0, 0), "the kit's scripts");
        foreach (var r in rooms)
        {
            if (r.kit == "cavern") { send(HouseTrades.Cave("Rooms/" + r.name, ""), "under the ground"); continue; }
            string of = r.name.Substring(0, r.name.IndexOf("Room")), kind = of == "teahouse" || of == "restaurant" ? "Teahouse" : of == "inn" ? "Inn" : of.Contains("hop") ? "Shop" : "Home"; if (of == "caravanserai") send(HouseTrades.Words("Inn", "", "", of, r.name, "", 0, 0, 0), "the kit's rooms");
            int looms, books, beds; Count(r, out looms, out books, out beds); foreach (var trade in new[] { "home", "noble", "farm", "craft", "cultivation", "government" }) send(HouseTrades.Words(kind, r.use, trade, of, r.name, "", looms, books, beds), "the kit's rooms");
        }
        foreach (var b in new[] { "countryBarn", "countryShed", "countryStore", "canalMill" }) { Is("~" + b + " is in the kit", models.ContainsKey(b)); send(HouseTrades.Store(b), "a store"); } send(HouseTrades.Cave("Rooms/cavern_x", "the old tomb"), "under the ground"); send(HouseTrades.Cave("Rooms/cavern_x", ""), "under the ground");
        var waits = new List<string>(); foreach (var k in kinds) foreach (var w in k.Value) { bool by = sent.ContainsKey(w); if (!by && asked.Contains(w)) { waits.Add(w); by = true; } Is("~somebody sends " + w + " (" + k.Key + ")", by); }
        Is("every word is sent; " + waits.Count + " only once their houses are approved: " + string.Join(" ", waits), true); foreach (var w in asked) Is("~the asked word " + w + " is one the engine knows", known.Contains(w));
        foreach (var w in sent.Keys) Is("~what is sent is known: " + w, known.Contains(w) || w == "elsewhere" || w == "school" || w == "bookroom" || w == "bathhouse");
        // ---- a house that has become something else, and who does its work
        Work(rooms, models, asked, figures, stay, args.Contains("--rooms"));
        // ---- a town's mixture
        Towns();
        // ---- what hangs in the hunters' cabins: as large as it is planned (PIECES.md) until it is in the kit, and never in place of a thing of the home
        var hangs = new Dictionary<string, HouseKinds.Size> { { "peltRack", new HouseKinds.Size { w = 2.9f, d = 0.8f, h = 2f } }, { "bowRack", new HouseKinds.Size { w = 2.1f, d = 0.4f, h = 1.9f } }, { "trapWall", new HouseKinds.Size { w = 2f, d = 0.5f, h = 1.9f } } }; int cabins = 0;
        Func<string, HouseKinds.Size?> large = m => { HouseKinds.Size s; return models.TryGetValue(m, out s) || hangs.TryGetValue(m, out s) ? s : (HouseKinds.Size?)null; };
        foreach (var r in rooms.Where(q => HouseKinds.Hunters("Rooms/" + q.name)))
        {
            cabins++; float floor = r.marks.Count == 0 ? 0f : r.marks.Min(m => m.act == "sleep" ? m.y - 0.5f : m.y), x = r.w * 0.5f - 0.2f, z = r.d * 0.5f - 0.2f; var there = HouseKinds.Find("", r.boxes.ToArray(), r.marks.ToArray(), floor, -x, -z, x, z, large);
            var hung = HouseKinds.Hang(UpperFloors.ModelsOf("cabin"), there, r.boxes.ToArray(), r.marks.ToArray(), floor, -x, -z, x, z, large); Is(r.name + " is seen to be a hunter's: " + string.Join(" ", hung.Select(h => h.model)), hung.Count > 0);
            foreach (var h in hung) Is("~" + r.name + ": " + h.model + " stands on nothing of the home's", there.All(o => Math.Abs(o.x - h.x) >= o.hx * 0.99f + h.hx * 0.99f || Math.Abs(o.z - h.z) >= o.hz * 0.99f + h.hz * 0.99f));
        }
        Is(cabins + " rooms of log cabins", cabins == 5);
        // ---- every room of the kit
        Rooms(rooms, models, args.Contains("--rooms"));
        if (args.Contains("--models")) { var done = new HashSet<string>(); foreach (var k in HouseKinds.Kinds) foreach (var r in HouseKinds.RowsOf(k)) foreach (var m in r.models) if (!models.ContainsKey(m) && done.Add(m)) Console.WriteLine("  to make: " + m + " (" + k + "/" + r.thing + "), until then " + r.models.First(models.ContainsKey)); }
        Console.WriteLine(wrong == 0 ? "All " + all + " are right." : wrong + " of " + all + " are WRONG."); return wrong == 0 ? 0 : 1;
    }

    static void Work(List<Room> rooms, Dictionary<string, HouseKinds.Size> models, List<string> asked, HashSet<string> figures, string[] stay, bool say)
    {
        Is(figures.Count + " figures read, of a household: " + string.Join(" ", stay), figures.Count > 15 && stay.Length > 2 && stay.All(figures.Contains)); int n = 0;
        foreach (var kind in HouseWork.Kinds) foreach (var r in HouseWork.For(kind))
        {
            n++; string who = "~" + kind + ", the " + r.name; Is(who + ": the engine's kind", HouseKinds.KindOf(kind) == kind); Is(who + " has things to work at, all of that kind", r.at.Length > 0 && r.at.All(t => HouseKinds.RowsOf(kind).Any(x => x.thing == t)));
            Is(who + ": every look is a figure's", r.fits.Length > 0 && r.fits.All(figures.Contains)); Is(who + " may be somebody of a household", r.fits.Any(stay.Contains)); Is(who + " has a day's work", r.until - r.from >= 7f && r.until - r.from <= 14f);
            Is(who + ": nobody from an empty house", HouseWork.Who(r, new string[0]) == -1 && HouseWork.Who(r, new string[] { null, null }) == -1); foreach (var s in stay) Is(who + ": a house with one " + s + " has them", HouseWork.Who(r, new[] { null, s }) == 1);
        }
        Is(n + " sorts of work in " + HouseWork.Kinds.Count + " kinds of house", n > 40); Is("nobody works in a home, a farm, a store or a mine", new[] { "", "home", "farmer", "mill", "mine", "nobody" }.All(w => HouseWork.For(w).Length == 0));
        Func<string, HouseKinds.Size?> size = m => { HouseKinds.Size s; return models.TryGetValue(m, out s) ? s : (HouseKinds.Size?)null; };
        var homes = rooms.Where(r => r.kit == "room" && r.use == "" && !r.name.Contains("hop") && r.marks.Any(m => m.act == "sleep")).ToList(); int all2 = 0, own = 0, none = 0;
        foreach (var w in asked.Distinct())
        {
            var roles = HouseWork.For(w); Is("~somebody works in the asked " + w, roles.Length > 0); foreach (var use in new[] { "", "house", "hall", "office", "guard", "quarters" }) foreach (var was in new[] { "", " workshop" }) Is("~a house of the use '" + use + "' that has become " + w + " says so first", HouseTrades.Words("Home", use, "home", "", "", w + was, 1, 3, 2).Split(' ')[0] == w);
            int at = 0, some = 0, tried = 0;
            foreach (var r in homes)
            {
                float hw = r.w * 0.5f - 0.2f, hd = r.d * 0.5f - 0.2f, f = Floor(r); var found = HouseKinds.Find(w, r.boxes.ToArray(), r.marks.ToArray(), f, -hw, -hd, hw, hd, size); var taken = new HashSet<int>();
                foreach (var role in roles)
                {
                    int i = HouseWork.Post(role, found, r.marks, f, k => !taken.Contains(k)); tried++; if (i < 0) { if (taken.Count == 0) none++; continue; } some++; Is("~" + r.name + " as " + w + ": the " + role.name + " has a place on the ground floor, not a bed, and not two at one", taken.Add(i) && r.marks[i].act != "sleep" && r.marks[i].y < f + 1f);
                    if (found.Any(q => role.at.Contains(q.thing) && Math.Abs(q.x - r.marks[i].x) < q.hx + 1.6f && Math.Abs(q.z - r.marks[i].z) < q.hz + 1.6f)) at++;
                }
            }
            all2 += some; own += at; if (say) Console.WriteLine("  " + w + ": " + string.Join(", ", roles.Select(r => r.name)) + "; in " + homes.Count + " homes a place for " + some + " of " + tried + ", at their own thing " + at);
        }
        Is("in " + homes.Count + " homes as each of " + asked.Distinct().Count() + " new houses: " + all2 + " have a place to work, " + own + " at a thing of their trade; without any: " + none, none == 0 && own > all2 * 0.8f);
    }

    static void Count(Room r, out int looms, out int books, out int beds) { var p = r.boxes.Select(b => HouseKinds.Piece(b, Floor(r))).ToList(); looms = p.Count(x => x == "loom"); books = p.Count(x => x == "books"); beds = r.marks.Count(m => m.act == "sleep"); }
    static float Floor(Room r) { var y = r.marks.Where(m => m.act != "use").Select(m => m.act == "sleep" ? m.y - 0.5f : m.act == "sit" ? m.y : m.y).ToList(); return y.Count == 0 ? 0f : y.Min(); }

    static List<HouseTrades.House> Town(int shops, int crafts, int seed)
    {
        var rnd = new Random(seed); var o = new List<HouseTrades.House>(); var wares = new[] { "mixed", "herbs", "cloth", "pottery", "mixed" };
        for (int i = 0; i < shops + crafts; i++) o.Add(new HouseTrades.House { east = 1000f + (float)rnd.NextDouble() * 260f, north = -400f + (float)rnd.NextDouble() * 200f, lives = i < shops ? "shop" : "craft", wares = i < shops ? wares[i % wares.Length] : "", near = i % 5 == 0 }); return o;
    }
    static string Mixture(IEnumerable<HouseTrades.House> h) { return string.Join(", ", h.GroupBy(x => x.deal.Split(' ')[0]).OrderByDescending(g => g.Count()).Select(g => g.Key + " " + g.Count())); }
    static void Towns()
    {
        foreach (var t in new[] { new[] { "azureFoothills", "city", "60", "25" }, new[] { "willowmere", "main", "24", "10" }, new[] { "leviathanCoast", "main", "16", "8" }, new[] { "emberWastes", "main", "18", "14" }, new[] { "redDust", "mining", "0", "3" }, new[] { "soulValley", "main", "6", "4" }, new[] { "kunlun", "mining", "3", "2" } })
        {
            var a = Town(int.Parse(t[2]), int.Parse(t[3]), 7); var b = Town(int.Parse(t[2]), int.Parse(t[3]), 7); b.Reverse(); HouseTrades.Deal(a, t[0], t[1]); HouseTrades.Deal(b, t[0], t[1]); b.Reverse();
            Is(t[0] + " (" + t[1] + "): " + Mixture(a), a.Zip(b, (x, y) => x.deal == y.deal).All(x => x)); // whatever order the houses come in
            var by = a.GroupBy(x => x.deal.Split(' ')[0]).Select(g => g.Count()).DefaultIfEmpty(0).ToList(); Is("~" + t[0] + ": not one trade over and over", a.Count < 6 || by.Max() <= Math.Max(3, a.Count / 5) && by.Count >= Math.Min(6, a.Count / 2));
            foreach (var h in a) Is("~" + h.deal + " ends with a word that is known today", new[] { "shop", "workshop", "cloth", "pottery", "mixed" }.Contains(h.deal.Split(' ').Last()));
        }
    }

    static void Rooms(List<Room> rooms, Dictionary<string, HouseKinds.Size> models, bool say)
    {
        Func<string, HouseKinds.Size?> size = n => { HouseKinds.Size s; return models.TryGetValue(n, out s) ? s : (HouseKinds.Size?)null; }; long ticks = 0, most = 0; int n0 = 0; string slow = "";
        var homes = rooms.Where(r => r.kit == "room" && (r.use == "" || r.use == "shop")).ToList(); var shopRooms = homes.Where(r => r.name.Contains("hop")).ToList(); var kits = rooms.Where(r => r.kit == "room" && r.use != "").ToList();
        foreach (var kind in HouseKinds.Kinds)
        {
            if (kind == "stall") continue; var word = kind; var rows = HouseKinds.RowsOf(kind);
            var inIt = rooms.Where(r => HouseKinds.KindOf(r.use == "" ? "?" : HouseTrades.Words("Home", r.use, "", "", r.name, "", 0, 0, 0).Split(' ')[0]) == kind).ToList();
            if (kind == "cavern") inIt = rooms.Where(r => r.kit == "cavern" && r.name[6] != '_').ToList(); if (kind == "home") inIt = homes.Except(shopRooms).Concat(inIt).ToList(); if (kind == "barn") inIt = rooms.Where(r => r.name.StartsWith("countryStore") || r.name.Contains("Mill")).ToList(); if (kind == "inn" || kind == "teahouse" || kind == "eatery") inIt = rooms.Where(r => r.name.StartsWith(kind == "eatery" ? "restaurant" : kind)).ToList();
            if (inIt.Count == 0) inIt = kind == "home" || kind == "farm" || kind == "barn" || kind == "smithy" ? homes.Except(shopRooms).ToList() : HouseTrades.Dealt.Any(w => HouseKinds.KindOf(w) == kind && w != "storage") ? shopRooms : homes.Except(shopRooms).Where(r => r.w * r.d > 90f).Concat(kits.Where(r => r.use == "hall")).ToList();
            var got = rows.ToDictionary(r => r.thing, r => 0); int putAll = 0;
            foreach (var r in inIt)
            {
                float hw = r.w * 0.5f - 0.2f, hd = r.d * 0.5f - 0.2f, f = Floor(r); if (r.kit == "cavern") { hw = hd = 30f; }
                var t0 = System.Diagnostics.Stopwatch.GetTimestamp(); var found = HouseKinds.Find(word, r.boxes.ToArray(), r.marks.ToArray(), f, -hw, -hd, hw, hd, size); long t = System.Diagnostics.Stopwatch.GetTimestamp() - t0; ticks += t; n0++; if (t > most && n0 > 40) { most = t; slow = r.name + " as " + kind; }
                foreach (var x in found.Select(q => q.thing).Distinct()) got[x]++; putAll += found.Count(q => q.model != null);
                foreach (var q in found) if (q.model != null) foreach (var b in r.boxes) if (b.y0 < f + 0.5f && b.y1 > f + 0.1f && Math.Abs((b.x0 + b.x1) * 0.5f - q.x) < (b.x1 - b.x0) * 0.5f + q.hx - 0.01f && Math.Abs((b.z0 + b.z1) * 0.5f - q.z) < (b.z1 - b.z0) * 0.5f + q.hz - 0.01f) Is("~" + r.name + ": the " + q.model + " stands in a box", false);
            }
            if (say) Console.WriteLine("  " + kind + ", " + inIt.Count + " rooms, " + (putAll / (float)Math.Max(1, inIt.Count)).ToString("0.0", CultureInfo.InvariantCulture) + " models put in each: " + string.Join(", ", got.Select(g => g.Key + " " + g.Value)));
            foreach (var row in rows) if (HouseKinds.For(row, word) && !row.at.All(a => a == "out" || a == "door")) Is("~" + kind + "/" + row.thing + " finds its place in some room (" + got[row.thing] + " of " + inIt.Count + ")", got[row.thing] * 2 >= inIt.Count || row.at.All(a => a[0] == '#' || a.StartsWith("lair") || a.StartsWith("pool")) && got[row.thing] > 0 || kind == "cavern" && got[row.thing] > 0);
        }
        Is("the things of a room are found in " + (ticks * 1000.0 / System.Diagnostics.Stopwatch.Frequency / n0).ToString("0.00", CultureInfo.InvariantCulture) + " ms, the slowest in " + (most * 1000.0 / System.Diagnostics.Stopwatch.Frequency).ToString("0.0", CultureInfo.InvariantCulture) + " ms (" + slow + ")", true);
        if (!say) return; var pieces = new Dictionary<string, int>(); foreach (var r in rooms.Where(q => q.kit == "room")) foreach (var b in r.boxes) { string p = HouseKinds.Piece(b, Floor(r)); if (p != null) { int n; pieces.TryGetValue(p, out n); pieces[p] = n + 1; } } Console.WriteLine("  furniture known by its box: " + string.Join(", ", pieces.OrderByDescending(p => p.Value).Select(p => p.Key + " " + p.Value)));
    }
}
