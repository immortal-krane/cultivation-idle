// The country outside Cloudrest's wall: what makes each village and farm a working place. The layout has already
// put houses along their roads (FoothillsSettle.cs, Countryside); here most become thatched farmhouses, log cabins
// or stone cottages (art/blender/steamkit/country.py), and each place gets what its people live by: barns, stores
// and fields for the farmers, hides and pines for the hunters, a mine and its ore, boats and nets by the river, a
// waystation and a caravan camp at the merchants' town, a wall and a gate round the mountain village. Yards are
// fenced behind the houses. FoothillsFields.cs makes the ground, crops and fences; FoothillsVillagePeople.cs the
// people. All of it has random streams of its own, so nothing here moves anything in the city or the sect.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class Village { public string id, kind, name; public Vector2 c; public float rad; public List<Foot> homes = new List<Foot>(); }
        sealed class Plot { public Foot house; public string kind; public Vector2 c, al, inw; public float w, d; }

        static readonly List<Village> villages = new List<Village>();
        static readonly List<Foot> steads = new List<Foot>();
        static readonly List<Plot> plots = new List<Plot>();
        static readonly Dictionary<Foot, Vector2[]> boats = new Dictionary<Foot, Vector2[]>();
        static readonly List<KeyValuePair<Vector2, float>> boatAt = new List<KeyValuePair<Vector2, float>>();
        static Foot mineFoot;
        /// <summary>The village mineFoot is by, and a land's other mines (an earlier mining village's): mouth and village. The last mining village's is
        /// mineFoot, which keeps the save's "mine"; each other one keeps "mine" + its village's id ("mineKilnrow").</summary>
        static Village mineVillage;
        static readonly List<KeyValuePair<Foot, Village>> moreMines = new List<KeyValuePair<Foot, Village>>();
        static string MoreMineTitle(Village v) { var n = land.plan["mineNames"]; return n != null && n[v.id] != null ? n[v.id].AsString() : "the " + v.name + " diggings"; }
        static bool IsMine(Foot f) { if (f == null) return false; if (f == mineFoot) return true; foreach (var m in moreMines) if (m.Key == f) return true; return false; }
        static byte[] used;    // 1 m cells taken by a yard (1), a field (2) or the rice terraces (3)
        static float[] soilAt; // bare and tilled earth, 0 to 1
        static bool[] mudAt;   // a marsh village's mud: bare earth like soilAt's, but nobody's, so the wild reeds may stand on it
        static bool[] greenAt; // steep banks that are earth and grass, not rock: the terraces

        /// <summary>The country houses' own sizes (country.py HOUSES): width, depth, and whether a porch stands out in front.</summary>
        static readonly Dictionary<string, Vector3> RuralSize = new Dictionary<string, Vector3>
        {
            { "farmHouseA", new Vector3(8.4f, 5.6f, 1) }, { "farmHouseB", new Vector3(10.4f, 6f, 1) }, { "farmHouseC", new Vector3(12.4f, 6.4f, 1) }, { "farmHouseD", new Vector3(6.4f, 5f, 0) }, { "farmHouseE", new Vector3(9.4f, 5.8f, 1) },
            { "cabinA", new Vector3(8.4f, 5.6f, 1) }, { "cabinB", new Vector3(6.4f, 5f, 0) }, { "cabinC", new Vector3(10.4f, 6f, 1) },
            { "minerA", new Vector3(8.4f, 5.6f, 0) }, { "minerB", new Vector3(6.4f, 5f, 0) }, { "minerC", new Vector3(10.4f, 6f, 1) },
            { "wtEarthCottage", new Vector3(9.4f, 5.8f, 1) }, { "wtReedCottage", new Vector3(9.4f, 5.8f, 1) }, { "wtMarshHouseA", new Vector3(8.4f, 5.6f, 1) }, { "wtMarshHouseB", new Vector3(10.4f, 6f, 1) }, { "wtMarshHouseD", new Vector3(6.4f, 5f, 0) },
            { "wtDustHouseA", new Vector3(8.4f, 5.6f, 0) }, { "wtDustHouseB", new Vector3(10.4f, 6f, 1) }, { "wtDustHouseD", new Vector3(6.4f, 5f, 0) }, { "wtDustHouseF", new Vector3(6.4f, 5f, 0) }, { "wtDustHouseG", new Vector3(6.4f, 5f, 0) }, { "wtDustCottage", new Vector3(9.4f, 5.8f, 0) }, { "wtDustLongHouse", new Vector3(12f, 6.5f, 0) } // a water town's cottages (watertown.py): farmHouseE's size
        };

        /// <summary>The houses of a town whose plan gives it a "style" (its own houses of the kits, watertown.py): the town's middle and its radius.</summary>
        static readonly Dictionary<Foot, Vector3> townStyle = new Dictionary<Foot, Vector3>();
        /// <summary>The style each styled town asked for, by its middle and radius: "waterTown", or "marshVillage" (reeds, racks and willows on its open ground, no kitchen fields round it).</summary>
        static readonly Dictionary<Vector3, string> styleName = new Dictionary<Vector3, string>();
        /// <summary>How much of a styled town's lawn is mud ("mud", 0 to 1), and the towns that keep their market ("keep": "market"): their cottages alone take the style, the town houses, shops and stalls stay. Where houses are dealt anew (Mixed, HouseWear.cs) the dwellings are the land's own too, and a part of the shops, inns and rich houses.</summary>
        static readonly Dictionary<Vector3, float> townMud = new Dictionary<Vector3, float>();
        static readonly HashSet<Vector3> keepsMarket = new HashSet<Vector3>();
        /// <summary>How far out of its town a styled house stands: 0 at the middle, 1 at the radius.</summary>
        static float OutOfTown(Foot f) { Vector3 t; return townStyle.TryGetValue(f, out t) ? Vector2.Distance(f.c, new Vector2(t.x, t.y)) / Mathf.Max(1f, t.z) : 0f; }
        /// <summary>A styled town's plain cottage becomes one of the town's own of the same size, more of them further out: the same plot, another house.</summary>
        static string OfTown(Foot f, string model)
        {
            Vector3 mid; string sn;
            { string set = townStyle.TryGetValue(f, out mid) ? HomesAt(mid) : null; if (set != null) return OfHomes(f, model, set); } // every one of them, as in a dust village
            if (townStyle.TryGetValue(f, out mid) && styleName.TryGetValue(mid, out sn) && sn == "marshVillage")
            {
                return OfMarsh(f, model);
            }
            if (townStyle.TryGetValue(f, out mid) && styleName.TryGetValue(mid, out sn) && sn == "dustVillage")
            {
                return OfDust(f, model); // every one of them: no thatch, no log and no grey tile is left in a dust village
            }
            if (model != "farmHouseE" || !townStyle.ContainsKey(f)) return model;
            float h = Hash01(f.c, 61), far = OutOfTown(f) > 0.6f ? 1f : 0f;
            return h < 0.22f + 0.2f * far ? "wtReedCottage" : h < 0.62f + 0.2f * far ? "wtEarthCottage" : model;
        }
        /// <summary>A marsh village: four houses in five are boards and reed thatch (watertown.py wtMarshHouse*), each the size of the farmhouse it replaces.</summary>
        static string OfMarsh(Foot f, string model)
        {
            float m = Hash01(f.c, 61); if (m > 0.8f) return model;
            switch (model) { case "farmHouseA": return "wtMarshHouseA"; case "farmHouseB": return "wtMarshHouseB"; case "farmHouseD": return "wtMarshHouseD"; case "farmHouseE": return m < 0.5f ? "wtReedCottage" : "wtEarthCottage"; default: return model; }
        }
        /// <summary>
        /// A country house as a dry land has it: rammed earth under a flat roof or ochre tile (watertown.py wtDust*), each the size of the house it
        /// replaces, so it stands on the same plot. The smallest comes in the land's three earths.
        /// </summary>
        static string OfDust(Foot f, string model)
        {
            switch (model)
            {
                case "farmHouseA": case "cabinA": case "minerA": return "wtDustHouseA";
                case "farmHouseB": case "cabinC": case "minerC": return "wtDustHouseB";
                case "farmHouseC": return "wtDustLongHouse";
                case "farmHouseD": case "cabinB": case "minerB": { float h = Hash01(f.c, 61); return h < 0.4f ? "wtDustHouseD" : h < 0.7f ? "wtDustHouseF" : "wtDustHouseG"; }
                case "farmHouseE": return "wtDustCottage";
                default: return model;
            }
        }
        /// <summary>The houses out in a land's country, away from its towns: its plan's "layout" with "farmsteads": "dust" builds them as its dust villages are, "marsh" as its marsh villages.</summary>
        static bool DustCountry() { return CountryOf() == "dust"; }
        static string CountryOf() { var lay = land == null || land.plan == null ? null : land.plan["layout"]; return lay == null || lay["farmsteads"] == null ? "" : lay["farmsteads"].AsString(); }
        static string OfCountry(Foot f, string model) { string set = HomesCountry(); return set != null ? OfHomes(f, model, set) : DustCountry() ? OfDust(f, model) : CountryOf() == "marsh" ? OfMarsh(f, model) : model; }
        /// <summary>A town whose streets are all its own houses: a dust village, or one in its land's own set.</summary>
        static bool DustTown(Village v) { foreach (var t in styleName) if (OwnStreets(t.Value) && (new Vector2(t.Key.x, t.Key.y) - v.c).sqrMagnitude < 1f) return true; return false; }
        static bool Rural(string kitName) { return RuralSize.ContainsKey(kitName); }
        static float Porch(KitStreet.Variant v) { Vector3 s; return RuralSize.TryGetValue(v.name, out s) && s.z > 0 ? 1.35f : 0.45f; }

        /// <summary>What a town lives by: "farming", "hunter", "mining", "riverside", "merchant" or "mountainVillage". The Foothills' are called by it.</summary>
        static string KindOf(JsonValue st) { return (st["kind"] ?? st["id"]).AsString(); }

        static void ForgetVillages()
        {
            newFeet.Clear(); villages.Clear(); steads.Clear(); ruralAt.Clear(); plots.Clear(); townStyle.Clear(); styleName.Clear(); townPlan.Clear(); townMud.Clear(); keepsMarket.Clear(); boatAt.Clear(); fields.Clear(); rails.Clear(); terraces.Clear(); mineFoot = null; mineVillage = null; moreMines.Clear();
            used = new byte[FW * FH]; soilAt = new float[FW * FH]; mudAt = new bool[FW * FH]; greenAt = new bool[FW * FH]; railAt = new bool[FW * FH]; Sands(); // LandCoast.cs
        }

        /// <summary>A town's houses as the layout left them, kept for Villages().</summary>
        static void Settled(JsonValue st, int firstFoot)
        {
            var v = new Village { id = st["id"].AsString(), kind = KindOf(st), name = st["name"].AsString(), c = U(EN(st["at"])), rad = Num(st, "radius", 60) };
            for (int i = firstFoot; i < feet.Count; i++) if (feet[i].cat == "home") v.homes.Add(feet[i]);
            villages.Add(v);
        }

        // ------------------------------------------------------------------ room

        /// <summary>Open ground at p: dry, off the roads and their paths, clear of buildings, walls, yards and fields.</summary>
        static bool Clear(Vector2 p, float r, Foot but = null, bool paths = true)
        {
            if (p.x < X0 + 8 || p.y < Z0 + 8 || p.x > X0 + FW - 9 || p.y > Z0 + FH - 9 || !Owns(p)) return false;
            for (int i = 0; i < 5; i++)
            {
                var q = p + (i == 0 ? Vector2.zero : new Vector2(i < 3 ? (i * 2 - 3) * r : 0, i > 2 ? (i * 2 - 7) * r : 0)); int k = Cell(q.x, q.y);
                if (roadAt[k] > 0.2f || !float.IsNaN(waterAt[k]) || used[k] != 0) return false;
            }
            foreach (var f in feet)
            {
                if (f == but) continue;
                if ((f.c - p).sqrMagnitude < 900f && InFoot(f, p, r)) return false;
                if (paths && f.path && (f.c - p).sqrMagnitude < 8100f && SegDist(p, f.door, f.doorTo) < 1.1f + r) return false;
            }
            foreach (var f in walls) if ((f.c - p).sqrMagnitude < 900f && InFoot(f, p, r)) return false;
            return !InCity(p) && !InTerraces(p, r);
        }

        static bool ClearBox(Vector2 c, Vector2 al, Vector2 inw, float w, float d, float r, float rise, Foot but = null)
        {
            if (pinned.Count > 0 && OnPinned(c, al, inw, w, d)) return false; // NewLanes.cs
            float lo = float.MaxValue, hi = float.MinValue; int na = Mathf.CeilToInt(w / 1.8f), nb = Mathf.CeilToInt(d / 1.8f);
            for (int i = 0; i <= na; i++) for (int j = 0; j <= nb; j++)
                {
                    var p = c + al * (w * (i / (float)na - 0.5f)) + inw * (d * (j / (float)nb - 0.5f));
                    if (but != null && InFoot(but, p, 0.3f)) continue;
                    if (!Clear(p, r, but)) return false;
                    float y = Hat(p.x, p.y); lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y);
                    if (hi - lo > rise) return false;
                }
            return true;
        }

        static void Take(Vector2 c, Vector2 al, Vector2 inw, float w, float d, byte what)
        {
            for (float a = -w * 0.5f; a <= w * 0.5f; a += 0.5f) for (float b = -d * 0.5f; b <= d * 0.5f; b += 0.5f) { var p = c + al * a + inw * b; used[Cell(p.x, p.y)] = what; }
        }

        static bool NearRoad(Vector2 p, float within, out Vector2 at, out Vector2 dir)
        {
            float best = within * within; at = dir = Vector2.zero; bool got = false;
            foreach (var r in roads)
            {
                if (r.kind == "trail") continue;
                for (int i = 1; i < r.pts.Count; i++) { float d = (r.pts[i] - p).sqrMagnitude; if (d < best) { best = d; at = r.pts[i]; dir = (r.pts[i] - r.pts[i - 1]).normalized; got = true; at -= (at - p).normalized * r.width * 0.5f; } }
            }
            return got;
        }

        /// <summary>One more building, at the best of many places between `from` and `to` of `near`; null when there is no room.</summary>
        static Foot Raise(string model, string cat, float w, float d, float h, Vector2 near, float from, float to, float rise, System.Random rnd, System.Func<Vector2, Vector2, float> score = null, System.Func<Vector2, Vector2> looks = null, bool path = true)
        {
            Foot best = null; float bestS = float.MinValue;
            for (int t = 0; t < 260; t++)
            {
                float a = Rand(rnd, 0, Mathf.PI * 2f), r = Rand(rnd, from, to), lucky = (float)rnd.NextDouble(); var p = near + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * r;
                if (used[Cell(p.x, p.y)] != 0 || roadAt[Cell(p.x, p.y)] > 0.2f || WaterHere(p.x, p.y) || !Owns(p)) continue;
                Vector2 road, dir; bool by = NearRoad(p, 55f, out road, out dir);
                var front = looks != null ? looks(p) : by ? (road - p).normalized : (near - p).normalized;
                var f = new Foot { c = p, yaw = Mathf.Atan2(-front.y, front.x) * Mathf.Rad2Deg, w = w, d = d, height = h, roof = d * 0.35f, cat = cat, face = 1, model = model == null ? null : Drawn + model };
                float s = (score != null ? score(p, front) : 0f) + lucky - (by ? Vector2.Distance(p, road) * 0.06f : 3f);
                if (s <= bestS || !Fits(f, rise, 2.5f) || InTerraces(p, Mathf.Max(w, d)) || lateRaise && !OffYards(f)) continue;
                var step = p + front * (d * 0.5f + 1.5f); if (!Clear(step, 0.6f)) continue;
                bool crossed = false;
                foreach (var o in feet) if (o.path && (o.c - p).sqrMagnitude < 8100f && SegDist(p, o.door, o.doorTo) < Mathf.Max(w, d) * 0.5f + 1.2f) { crossed = true; break; }
                if (crossed) continue;
                if (path && by && Vector2.Distance(step, road) < 40f)
                {
                    f.path = true; f.door = p + front * d * 0.5f; f.doorTo = road;
                    for (float m = 1f; m < Vector2.Distance(f.door, road) && f.path; m += 1f)
                    { var q = Vector2.MoveTowards(f.door, road, m); if (WaterHere(q.x, q.y)) f.path = false; else foreach (var o in feet) if ((o.c - q).sqrMagnitude < 400f && InFoot(o, q, 0.6f)) { f.path = false; break; } }
                }
                best = f; bestS = s;
            }
            if (best != null) { feet.Add(best); Tally("country: " + (model ?? cat)); }
            return best;
        }

        // ------------------------------------------------------------------ houses

        static void Rustic(Foot f, string model, System.Random rnd)
        {
            var s = RuralSize[model]; var front = (f.door - f.c).normalized; var was = f.c; float oldD = f.d;
            f.w = s.x * Rand(rnd, 0.95f, 1.06f); f.d = s.y * Rand(rnd, 0.97f, 1.05f); f.height = 3.6f; f.roof = f.d * 0.35f;
            float room = oldD - f.d, back = Mathf.Min(room, s.z > 0 ? 1.4f : 0.3f);
            f.door = f.c + front * (oldD * 0.5f - back); f.c = f.door - front * f.d * 0.5f;
            Named(f, model, U(front)); Tally("country: thatched, log and stone houses");
        }

        /// <summary>A street plot a shop front fits: narrow to its street and deep behind it.</summary>
        static bool ShopPlot(Foot f) { float W, D; Front(f, out W, out D); return f.path && f.model == null && W > 4.9f && W < 8.1f && D > 8.9f && D < 14.9f; }

        static string Choose(System.Random rnd, string[] models, float widest)
        {
            for (int t = 0; t < 12; t++) { string m = models[rnd.Next(models.Length)]; if (RuralSize[m].x <= widest + 0.4f) return m; }
            string least = models[0]; foreach (var m in models) if (RuralSize[m].x < RuralSize[least].x) least = m;
            return least;
        }

        static readonly string[] FarmHouses = { "farmHouseA", "farmHouseA", "farmHouseB", "farmHouseB", "farmHouseC", "farmHouseD", "farmHouseE" };
        static readonly string[] Cabins = { "cabinA", "cabinA", "cabinB", "cabinC" };
        static readonly string[] Miners = { "minerA", "minerA", "minerB", "minerC" };
        static readonly string[] HillHouses = { "minerA", "farmHouseE", "minerC", "farmHouseB" };

        static void Villages(int countryFrom)
        {
            var rnd = new System.Random(6203);
            foreach (var v in villages)
            {
                float poor; string[] kinds;
                switch (v.kind)
                {
                    case "farming": poor = 0.95f; kinds = FarmHouses; break;
                    case "hunter": poor = 1f; kinds = Cabins; break;
                    case "mining": poor = 1f; kinds = Miners; break;
                    case "mountainVillage": poor = 0.7f; kinds = HillHouses; break;
                    case "riverside": poor = 0.55f; kinds = FarmHouses; break;
                    default: poor = 0.3f; kinds = new[] { "farmHouseE" }; break;
                }
                bool dust = DustTown(v); int fronts = 0;
                // The houses a full village laid just outside its ring came after the style was given out: they are its own too.
                if (dust) foreach (var t in styleName) if (OwnStreets(t.Value) && (new Vector2(t.Key.x, t.Key.y) - v.c).sqrMagnitude < 1f) foreach (var f in v.homes) if (!townStyle.ContainsKey(f)) townStyle[f] = t.Key;
                foreach (var f in v.homes)
                    if (rnd.NextDouble() < poor)
                    {
                        string m = Unlike(f, Choose(rnd, kinds, f.w), kinds, OfTown); if (dust && v.kind == "mining" && fronts < 1 && ShopPlot(f)) { fronts++; f.cat = "shop"; Rand(rnd, 0, 1); Rand(rnd, 0, 1); continue; } // the dice a house would have thrown
                        Rustic(f, m, rnd); ruralAt.Add(new KeyValuePair<Vector2, string>(f.c, m));
                    }
                    else if (dust && fronts < 4 && ShopPlot(f)) { fronts++; f.cat = "shop"; } // the deep narrow plots of a dust town's streets trade: a shop front on them (FoothillsKits.cs Fit)
                if (dust) report.Add("  " + v.name + ": " + fronts + " shop fronts on its streets");
            }
            for (int i = countryFrom; i < feet.Count; i++)
            {
                var f = feet[i]; if (f.cat != "farm") continue;
                if (f.path) { string m = Unlike(f, Choose(rnd, FarmHouses, f.w), FarmHouses, OfCountry); Rustic(f, m, rnd); ruralAt.Add(new KeyValuePair<Vector2, string>(f.c, m)); steads.Add(f); continue; }
                var home = steads.Count > 0 ? steads[steads.Count - 1] : f; // its house was added just before it
                f.w = Mathf.Min(f.w, 9f); f.d = 6.2f; f.height = 3.4f; Named(f, OfHomesFarm(f.w > 8f ? "countryBarn" : "countryShed", HomesCountry()), U((home.c - f.c).normalized));
                if (f.w <= 8f) { f.w = 4.6f; f.d = 3f; }
            }
            foreach (var v in villages) Buildings(v, rnd);
            RoadShrines(rnd);
            foreach (var t in terraces)
                for (int i = 0; i < 3; i++)
                { var f = Raise(FarmHouses[i], "home", RuralSize[FarmHouses[i]].x, RuralSize[FarmHouses[i]].y, 3.6f, t.c, t.rx * 0.7f, t.rx + 26f, 2.6f, rnd, null, p => (t.c - p).normalized); if (f != null) { f.model = Drawn + OfCountry(f, FarmHouses[i]); steads.Add(f); } }

            // Yards behind the houses, then the fields in what is left.
            int yards = 0;
            foreach (var v in villages) foreach (var f in v.homes) if (Yarded(f, v.kind, rnd)) yards++;
            foreach (var f in steads) if (Yarded(f, "stead", rnd)) yards++;
            foreach (var v in villages)
                switch (v.kind)
                {
                    case "farming": Fields(v.c, 25f, 150f, 15, rnd); Orchard(v.c, 30f, 150f, rnd); Orchard(v.c, 30f, 170f, rnd); break;
                    case "hunter": Fields(v.c, 30f, 105f, 3, rnd); break;
                    case "mountainVillage": Fields(v.c, v.rad * 0.85f, 130f, 5, rnd); Orchard(v.c, v.rad * 0.85f, 130f, rnd); break;
                    case "riverside": Fields(v.c, 45f, 145f, 6, rnd); break;
                    case "merchant": Fields(v.c, 70f, 155f, 5, rnd); Orchard(v.c, 60f, 150f, rnd); break;
                    default: Fields(v.c, 20f, 100f, 2, rnd); break;
                }
            foreach (var f in steads) Fields(f.c, 10f, 46f, rnd.NextDouble() < 0.6 ? 2 : 1, rnd);
            // A dust village's fields are dry ones: the same plots, millet or fallow where cabbages and greens would have stood (no dice thrown).
            foreach (var t in styleName) { float dust; if (!OwnStreets(t.Value) || !townMud.TryGetValue(t.Key, out dust) || dust < 0.6f) continue; foreach (var fl in fields) if ((fl.c - new Vector2(t.Key.x, t.Key.y)).magnitude < t.Key.z + 175f && (fl.crop == "cabbage" || fl.crop == "greens")) fl.crop = Hash01(fl.c, 83) < 0.55f ? "fallow" : "millet"; }
            Boats(rnd);
            report.Add("  villages and farms: " + yards + " fenced yards, " + fields.Count + " fields and orchards, " + steads.Count + " farmsteads, " + terraces.Count + " hillside of rice terraces");
        }

        static void Buildings(Village v, System.Random rnd)
        {
            string set = HomesIn(v); // its own barns and sheds, where it has its land's own houses
            System.Action<string, float, float, float, float, int> many = (m, w, d, from, to, n) => { for (int i = 0; i < n; i++) Raise(OfHomesFarm(m, set), "farm", w, d, 3.4f, v.c, from, to, 2.4f, rnd); };
            System.Action<int, float, float> stalls = (n, from, to) => { for (int i = 0; i < n; i++) Raise(null, "shop", 3.2f, 2.4f, 2.5f, v.c, from, to, 0.9f, rnd, (p, q) => -Rise(p, 2f) * 2f, null, false); };
            switch (v.kind)
            {
                case "farming":
                    many("countryBarn", 9f, 6.2f, 15f, v.rad * 1.2f, 3); many("countryStore", 4f, 4f, 10f, v.rad, 4); many("countryShed", 4.6f, 3f, 10f, v.rad, 3); stalls(2, 8f, 50f); break;
                case "hunter":
                    Raise("watchTower", "farm", 4.4f, 4.4f, 7f, v.c, 45f, v.rad * 1.3f, 2.6f, rnd, (p, q) => Hat(p.x, p.y) * 0.3f, null, false);
                    many("countryStore", 4f, 4f, 10f, v.rad, 3); many("countryShed", 4.6f, 3f, 10f, v.rad, 5); break;
                case "mountainVillage":
                    many("countryStore", 4f, 4f, 8f, v.rad * 0.65f, 2); many("countryShed", 4.6f, 3f, 8f, v.rad * 0.68f, 3); stalls(3, 6f, 38f); break;
                case "mining":
                {
                    System.Func<Vector2, Vector2> down = p => { var g = new Vector2(Hat(p.x + 5, p.y) - Hat(p.x - 5, p.y), Hat(p.x, p.y + 5) - Hat(p.x, p.y - 5)); return g.sqrMagnitude < 1e-4f ? Vector2.right : -g.normalized; };
                    var mineWas = mineFoot; var mineWasOf = mineVillage;
                    mineFoot = Raise("mineMouth", "farm", 13f, 7f, 6f, v.c, 35f, 190f, 99f, rnd, (p, o) => Mathf.Min(8f, Hat(p.x - o.x * 7f, p.y - o.y * 7f) - Hat(p.x + o.x * 4f, p.y + o.y * 4f)) * 2f - Rise(p + o * 9f, 4f) * 2.5f, down);
                    if (mineFoot == null) mineFoot = mineWas; // no room for this one: the earlier village's stays the land's mine
                    else
                    {
                        if (mineWas != null) moreMines.Add(new KeyValuePair<Foot, Village>(mineWas, mineWasOf));
                        mineVillage = v;
                        mineFoot.fixedY = true; report.Add("  the mine: " + (-mineFoot.c.x).ToString("0") + " E, " + (-mineFoot.c.y).ToString("0") + " N");
                        // The way in is the mine's own: no yard is fenced across it (Mirage Sands' mouth stood shut behind a neighbour's fence).
                        var o = FrontOf(mineFoot); Take(mineFoot.c + o * 9f, new Vector2(-o.y, o.x), o, 5f, 11f, 1);
                    }
                    many("countryShed", 4.6f, 3f, 8f, v.rad, 3); many("countryStore", 4f, 4f, 8f, v.rad, 1); break;
                }
                case "riverside":
                    stalls(5, 6f, v.rad * 0.8f); many("countryShed", 4.6f, 3f, 20f, v.rad * 1.1f, 4); many("countryBarn", 9f, 6.2f, 30f, v.rad * 1.2f, 1); break;
                default:
                    { var inn = Raise(null, "inn", 14.4f, 8.6f, 6.4f, v.c, 10f, 70f, 2.4f, rnd); if (inn != null && DustTown(v)) foreach (var t in styleName) if (OwnStreets(t.Value) && (new Vector2(t.Key.x, t.Key.y) - v.c).sqrMagnitude < 1f) townStyle[inn] = t.Key; } // the carriers' inn is of the town's own earth
                    stalls(9, 8f, 55f); many("countryBarn", 9f, 6.2f, 30f, v.rad * 1.2f, 4); many("countryShed", 4.6f, 3f, 20f, v.rad, 2); break;
            }
        }

        /// <summary>A shrine to the earth god every few hundred metres along the country roads, and by each village's way in.</summary>
        static void RoadShrines(System.Random rnd)
        {
            var at = new List<Vector2>(); var cand = new List<Vector2>();
            foreach (var r in roads) if (r.kind == "country" || r.kind == "imperial" || r.kind == "mountain") for (int i = 10; i < r.pts.Count - 10; i += 15) cand.Add(r.pts[i]);
            for (int i = cand.Count - 1; i > 0; i--) { int j = rnd.Next(i + 1); var t = cand[i]; cand[i] = cand[j]; cand[j] = t; }
            foreach (var p in cand)
            {
                if (at.Count >= 12) break;
                bool near = InCity(p) || EdgeFade(p.x, p.y, 96f) < 0.99f || hasCity && Vector2.Distance(p, U(cityBox.center)) < 330f; foreach (var q in at) if (Vector2.Distance(p, q) < 260f) near = true;
                if (near) continue;
                if (Raise("roadShrine", "shrine", 2.2f, 2.2f, 2.8f, p, 4.5f, 9f, 1.2f, rnd, null, null, false) != null) at.Add(p);
            }
        }

        // ------------------------------------------------------------------ yards

        /// <summary>A yard behind (and beside) a house, fenced, its way in beside the house; where there is room for one.</summary>
        static bool Yarded(Foot h, string kind, System.Random rnd)
        {
            if (h.door == h.c || h.door == Vector2.zero) return false;
            var inw = (h.c - h.door).normalized; var al = new Vector2(-inw.y, inw.x); bool far = kind == "stead";
            foreach (float deep in far ? new[] { 12f, 9f, 6f } : new[] { 9f, 7f, 5f })
                foreach (float extra in far ? new[] { 10f, 7f, 4.4f, 2.4f } : new[] { 6f, 4.2f, 2.4f })
                    foreach (int s in rnd.NextDouble() < 0.5 ? new[] { 1, -1 } : new[] { -1, 1 })
                    {
                        // Most of the extra width is on one side: that is the way in.
                        float w = h.w + extra, d = h.d - 0.4f + deep; var c = h.c + inw * (deep * 0.5f + 0.2f) + al * s * (extra * 0.5f - 0.5f);
                        if (!ClearBox(c, al, inw, w, d, 0.5f, far ? 2.8f : 2.4f, h)) continue;
                        float less = Foothills || !Mixed() ? 0f : 1.5f * HouseLook.YardFrom(3, far ? 1 : 0, -h.c.x, -h.c.y), yard = Mathf.Max(5f, deep - less); if (yard < deep) { d = h.d - 0.4f + yard; c = h.c + inw * (yard * 0.5f + 0.2f) + al * s * (extra * 0.5f - 0.5f); } // not every yard is as deep as there is room for
                        var y = new Plot { house = h, kind = kind, c = c, al = al, inw = inw, w = w, d = d }; plots.Add(y); Take(c, al, inw, w, d, 1);
                        float fr = -d * 0.5f, bk = d * 0.5f, side = w * 0.5f; float ha = Vector2.Dot(h.c - c, al), hb = Vector2.Dot(h.c - c, inw); // the house, in the yard's own measure
                        System.Func<float, float, Vector2> at = (a, b) => c + al * a + inw * b;
                        var run = new FenceRun(); float near = -s * side, open = s * side; // the narrow side, and the way in
                        if (Mathf.Abs(near - (ha - s * h.w * 0.5f)) > 0.3f) run.Add(at(ha - s * h.w * 0.5f, hb), at(near, hb));
                        run.Add(at(near, hb), at(near, bk)); run.Add(at(near, bk), at(open, bk)); run.Add(at(open, bk), at(open, fr));
                        if (extra > 4.6f) run.Add(at(open, fr), at(ha + s * (h.w * 0.5f + 2.2f), fr));
                        rails.Add(run); run.Mark();
                        return true;
                    }
            return false;
        }

        // ------------------------------------------------------------------ the dressing (called from Gardens)

        static readonly Dictionary<string, float> StandHeight = new Dictionary<string, float>
        {
            { "scarecrow", 2.06f }, { "beehives", 1.22f }, { "handCart", 1.3f }, { "grainSacks", 1.1f }, { "herbRackOutdoor", 1.6f }, { "noticeBoard", 2.6f }, { "waystone", 3.2f }, { "firewood", 1.1f },
            { "barrels", 0.96f }, { "crates", 1.35f }, { "wineJars", 1.0f }, { "outdoorWeaponRack", 2.0f }, { "villageWell", 2.5f }, { "boat", 4.4f }
        };

        static void Stand(string what, Vector2 p, float yaw, float y = float.NaN)
        {
            float g = float.IsNaN(y) ? Hat(p.x, p.y) - 0.03f : y, h;
            if (StandHeight.TryGetValue(what, out h)) plants.Add(new Plant { model = "buildings/" + what, at = new Vector3(p.x, g, p.y), yaw = yaw, height = h });
            else { var v = PropVariant(what); if (v == null) { report.Add("    villages: no prop " + what); return; } dress.Add(new DressPick { v = v, at = new Vector3(p.x, g, p.y), yaw = yaw }); }
            Tally("country: things in the yards and streets");
        }

        static void Grow(string model, Vector2 p, float height, System.Random rnd, float lift = 0f)
        {
            if (SwapTree(ref model)) { Rand(rnd, 0, 360); return; } // the same dice, nothing planted
            if (InSnow(model, p)) { Rand(rnd, 0, 360); return; } // LandLook.cs
            if (noBlossom && model == "trees/blossom") model = "trees/twisted"; else if (noBlossom && model == "trees/plumBlossom") model = "trees/willow"; // the same places and heights, a tree of this land's
            plants.Add(new Plant { model = model, at = new Vector3(p.x, Hat(p.x, p.y) + lift, p.y), yaw = Rand(rnd, 0, 360), height = height });
            Tally(model.StartsWith("trees/") ? "country: trees" : "country: shrubs and flowers");
        }

        sealed class Thing { public string what; public float r, chance; public bool wall; public Thing(string w, float r, float chance, bool wall = false) { what = w; this.r = r; this.chance = chance; this.wall = wall; } }

        static readonly Dictionary<string, Thing[]> YardThings = new Dictionary<string, Thing[]>
        {
            { "farming", new[] { new Thing("hayStack", 1.6f, 0.5f), new Thing("woodPile", 1.25f, 0.6f, true), new Thing("waterVat", 0.8f, 0.45f, true), new Thing("stoneQuern", 1.4f, 0.2f), new Thing("sheaves", 0.95f, 0.5f), new Thing("chopBlock", 0.9f, 0.3f), new Thing("waterTrough", 1.1f, 0.3f), new Thing("grainSacks", 1.1f, 0.35f, true), new Thing("beehives", 1.1f, 0.15f) } },
            { "stead", new[] { new Thing("hayStack", 1.6f, 0.8f), new Thing("woodPile", 1.25f, 0.8f, true), new Thing("waterVat", 0.8f, 0.5f, true), new Thing("handCart", 1.7f, 0.35f), new Thing("stoneQuern", 1.4f, 0.35f), new Thing("sheaves", 0.95f, 0.5f), new Thing("chopBlock", 0.9f, 0.5f), new Thing("waterTrough", 1.1f, 0.4f), new Thing("grainSacks", 1.1f, 0.4f, true), new Thing("beehives", 1.1f, 0.25f), new Thing("hayStack", 1.6f, 0.3f) } },
            { "hunter", new[] { new Thing("hideRack", 1.45f, 0.75f), new Thing("woodPile", 1.25f, 0.8f, true), new Thing("chopBlock", 0.9f, 0.6f), new Thing("hideRack", 1.45f, 0.3f), new Thing("firewood", 1.4f, 0.4f, true), new Thing("outdoorWeaponRack", 1.1f, 0.35f, true), new Thing("campFire", 1f, 0.2f), new Thing("goodsBarrels", 0.9f, 0.3f, true) } },
            { "mining", new[] { new Thing("oreHeap", 1.4f, 0.4f), new Thing("woodPile", 1.25f, 0.6f, true), new Thing("barrels", 1.1f, 0.5f, true), new Thing("oreCart", 1.1f, 0.3f), new Thing("chopBlock", 0.9f, 0.4f), new Thing("waterTrough", 1.1f, 0.2f), new Thing("crates", 1.1f, 0.4f, true) } },
            { "riverside", new[] { new Thing("netRack", 1.45f, 0.6f), new Thing("fishRack", 1.45f, 0.6f), new Thing("woodPile", 1.25f, 0.4f, true), new Thing("goodsBaskets", 0.9f, 0.5f, true), new Thing("barrels", 1.1f, 0.35f, true), new Thing("waterVat", 0.8f, 0.4f, true) } },
            { "merchant", new[] { new Thing("goodsCrates", 0.9f, 0.6f, true), new Thing("goodsBarrels", 0.9f, 0.5f, true), new Thing("handCart", 1.7f, 0.35f), new Thing("wineJars", 1.1f, 0.35f, true), new Thing("grainSacks", 1.1f, 0.4f, true), new Thing("waterTrough", 1.1f, 0.35f), new Thing("woodPile", 1.25f, 0.3f, true) } },
            { "mountainVillage", new[] { new Thing("herbRackOutdoor", 0.9f, 0.6f), new Thing("woodPile", 1.25f, 0.7f, true), new Thing("chopBlock", 0.9f, 0.4f), new Thing("waterVat", 0.8f, 0.5f, true), new Thing("stoneQuern", 1.4f, 0.25f), new Thing("firewood", 1.4f, 0.3f, true), new Thing("hayStack", 1.6f, 0.2f) } }
        };

        static void VillageDress()
        {
            if (PropVariant("woodPile") == null) { report.Add("    villages: no country pieces in the kit (run art/blender/steamkit/build.py)"); return; }
            var rnd = new System.Random(8117);
            foreach (var y in plots) DressYard(y, rnd);
            FieldThings(rnd);
            foreach (var v in villages) Common(v, rnd);
            foreach (var f in steads) Trees(f.c, 10f, 34f, rnd.Next(5, 10), new[] { "trees/roundLeaf", "trees/twisted", "trees/roundLeafTall", "trees/plumBlossom" }, 5.5f, 8.5f, rnd);
            foreach (var t in terraces) Trees(t.c, t.rx + 6f, t.rx + 34f, 22, new[] { "trees/roundLeaf", "trees/greenPine", "trees/twisted", "trees/bamboo" }, 5.5f, 8.5f, rnd);
            foreach (var b in boatAt) Stand("boat", b.Key, b.Value, waterAt[Cell(b.Key.x, b.Key.y)] - 0.18f);
            if (mineFoot != null) MineYard(mineFoot, rnd);
            { var more = new System.Random(7717); foreach (var m in moreMines) MineYard(m.Key, more); } // dice of their own, so the first mine's land does not move for them
            TownGreens(); WornYards();
        }

        /// <summary>
        /// A styled town's open grass between its houses is worked ground, not lawn: vegetable plots on dug earth, drying racks, wood, water jars and
        /// baskets, a well or two, willows, bamboo and flowers. Last of the dressing and with numbers of its own, so nothing else in the land moves for it;
        /// only on ground that is clear of roads, water, yards, fields, buildings, the fronts of doors and what already stands there.
        /// </summary>
        static void TownGreens()
        {
            var towns = new List<Vector3>(); foreach (var t in townStyle.Values) if (!towns.Contains(t)) towns.Add(t);
            foreach (var t in towns)
            {
                var rnd = new System.Random(4409); var c = new Vector2(t.x, t.y); float R = t.z; int beds = 0, trees = 0, things = 0, wells = 0; bool small = land.plan["town"] != null && (U(EN(land.plan["town"]["at"])) - c).sqrMagnitude > 3600f; int mostBeds = small ? 14 : 170, mostTrees = small ? 16 : 80, mostWells = small ? 0 : 3, mostThings = small ? 24 : 190; /* the land's own town is worked ground all round; its villages have fields, a well and yards already */ var wellAt = new List<Vector2>();
                if (HomesAt(t) != null) { HomesGreens(t, rnd); float bare; if (townMud.TryGetValue(t, out bare)) MudGround(c, R, bare, "town's trodden earth"); continue; }
                string sn; if (styleName.TryGetValue(t, out sn) && sn == "dustVillage") { DustGreens(c, R, rnd); float dust; if (townMud.TryGetValue(t, out dust)) MudGround(c, R, dust, "dust village's trodden earth"); continue; }
                if (styleName.TryGetValue(t, out sn) && sn == "marshVillage") { MarshGreens(c, R, rnd); float mud; if (townMud.TryGetValue(t, out mud)) MudGround(c, R, mud); continue; }
                for (float x = -R; x <= R; x += 6f)
                    for (float z = -R; z <= R; z += 6f)
                    {
                        var p = c + new Vector2(x + Rand(rnd, -2f, 2f), z + Rand(rnd, -2f, 2f)); float pick = (float)rnd.NextDouble(), yaw = Rand(rnd, 0, 360), tall = Rand(rnd, 0f, 1f);
                        if ((p - c).magnitude > R || !Clear(p, 2.4f) || Blocked(p, 1.8f) || ByPlant(p, 2f) || Rise(p, 2.2f) > 0.5f) continue;
                        bool before = false; Foot near = null; float nd = 14f;
                        foreach (var f in feet)
                        {
                            if ((f.c - p).sqrMagnitude > 900f) continue;
                            float W, D; var n = Front(f, out W, out D); var o = p - f.c; float fwd = Vector2.Dot(o, n) - D * 0.5f, lat = Mathf.Abs(Vector2.Dot(o, new Vector2(-n.y, n.x)));
                            if (fwd > -0.5f && fwd < 5f && lat < W * 0.5f + 1.2f) { before = true; break; } // the way to a door stays open
                            float d = FootDist(f, p); if (d < nd) { nd = d; near = f; }
                        }
                        if (before) continue;
                        if (near != null) { float W, D; var n = Front(near, out W, out D); yaw = YawOfDir(n); } // squared to the nearest house
                        if (pick < 0.3f && beds < mostBeds)
                        {
                            var al = FwdOf(yaw); var q = p + new Vector2(-al.y, al.x) * 1.75f; bool two = Clear(q, 1.6f) && !Blocked(q, 1.2f) && !ByPlant(q, 1.4f);
                            Stand("vegBed", p, yaw); if (two) Stand("vegBed", q, yaw); beds += two ? 2 : 1;
                            for (int a = -4; a <= 4; a++) for (int b = -4; b <= 4; b++) { float m = new Vector2(a, b).magnitude; if (m < 4.2f) { int k = Cell(p.x + a, p.y + b); if (roadAt[k] < 0.2f && float.IsNaN(waterAt[k])) soilAt[k] = Mathf.Max(soilAt[k], 0.8f * (1f - Mathf.SmoothStep(0, 1, (m - 2.2f) / 2f))); } }
                        }
                        else if (pick < 0.4f && trees < mostTrees) { if (nd > 3.5f) { Grow("trees/willow", p, 6f + tall * 2.6f, rnd); trees++; } }
                        else if (pick < 0.47f && trees < mostTrees) { Grow("trees/bamboo", p, 3.6f + tall * 1.6f, rnd); trees++; }
                        else if (pick < 0.5f && wells < mostWells && !wellAt.Exists(w => Vector2.Distance(w, p) < 60f) && (p - c).magnitude < R * 0.8f) { Stand("villageWell", p, yaw); wellAt.Add(p); wells++; }
                        else if (pick < 0.7f && things < mostThings) { Stand(Pick(rnd, "herbRackOutdoor", "fishRack", "netRack", "woodPile", "waterVat", "goodsBaskets", "herbRackOutdoor", "firewood", "goodsJars", "chopBlock"), p, yaw); things++; }
                        else if (pick < 0.86f) Grow(Pick(rnd, "nature/bushFlowers", "nature/flowersTall", "nature/flowers", "nature/bush"), p, 0.7f + tall * 0.5f, rnd);
                    }
                report.Add("  the town's open ground: " + beds + " vegetable beds, " + trees + " willows and bamboo, " + wells + " wells, " + things + " racks, jars, wood and baskets between the houses");
                if (!small) TownEdge(c, R);
            }
        }

        /// <summary>
        /// A marsh village's open ground ("style": "marshVillage"): stands of reed, willows, fish and net racks, water jars, baskets and firewood, a
        /// well, and only a few dug beds. No kitchen fields or orchards round it: past its houses the reeds go on. Squared to the nearest house, and
        /// clear of roads, water, yards, doors and what stands there already, as the water town's is.
        /// </summary>
        static void MarshGreens(Vector2 c, float R, System.Random rnd)
        {
            int beds = 0, trees = 0, things = 0, wells = 0, reeds = 0;
            for (float x = -R - 14f; x <= R + 14f; x += 5f)
                for (float z = -R - 14f; z <= R + 14f; z += 5f)
                {
                    var p = c + new Vector2(x + Rand(rnd, -2f, 2f), z + Rand(rnd, -2f, 2f)); float pick = (float)rnd.NextDouble(), yaw = Rand(rnd, 0, 360), tall = Rand(rnd, 0f, 1f), out_ = (p - c).magnitude;
                    if (out_ > R + 14f || !Clear(p, 2.4f) || Blocked(p, 1.8f) || ByPlant(p, 2f) || Rise(p, 2.2f) > 0.5f) continue;
                    bool before = false; Foot near = null; float nd = 14f;
                    foreach (var f in feet)
                    {
                        if ((f.c - p).sqrMagnitude > 900f) continue;
                        float W, D; var n = Front(f, out W, out D); var o = p - f.c; float fwd = Vector2.Dot(o, n) - D * 0.5f, lat = Mathf.Abs(Vector2.Dot(o, new Vector2(-n.y, n.x)));
                        if (fwd > -0.5f && fwd < 5f && lat < W * 0.5f + 1.2f) { before = true; break; } // the way to a door stays open
                        float d = FootDist(f, p); if (d < nd) { nd = d; near = f; }
                    }
                    if (before) continue;
                    if (near != null) { float W, D; var n = Front(near, out W, out D); yaw = YawOfDir(n); }
                    if (out_ > R) { if (pick < 0.6f) { ReedStand(p, tall, rnd); reeds++; } continue; } // past the last houses: reeds only
                    if (pick < 0.07f && beds < 24) { Stand("vegBed", p, yaw); beds++; }
                    else if (pick < 0.17f && trees < 30) { if (nd > 3.5f) { Grow("trees/willow", p, 6f + tall * 2.6f, rnd); trees++; } }
                    else if (pick < 0.19f && wells < 1 && out_ < R * 0.6f) { Stand("villageWell", p, yaw); wells++; }
                    else if (pick < 0.42f && things < 70) { Stand(Pick(rnd, "fishRack", "netRack", "fishRack", "waterVat", "goodsBaskets", "netRack", "firewood", "goodsJars", "woodPile", "chopBlock"), p, yaw); things++; }
                    else if (pick < 0.86f) { ReedStand(p, tall, rnd); reeds++; }
                }
            report.Add("  the marsh village's open ground: " + reeds + " stands of reed, " + trees + " willows, " + things + " racks, jars, wood and baskets, " + beds + " dug beds, " + wells + " wells");
        }

        /// <summary>
        /// A marsh village's lawn turned to mud: bare wet earth over most of it out to 24 m past the houses and ragged for 20 m more, with islands of
        /// rough grass left in it. After everything has been set down, and with no random numbers, so nothing moves for it; roads, water, fields and
        /// yards keep what they have. The reeds on it are the plan's ("look" patches, "reeds").
        /// </summary>
        static void MudGround(Vector2 c, float R, float mud, string what = "marsh village's mud")
        {
            int bare = 0, all = 0; float reach = R + 44f;
            ForCells(RectAround(new Vector2(-c.x, -c.y), reach, reach), (k, en) =>
            {
                var p = new Vector2(-en.x, -en.y); float d = (p - c).magnitude; if (d > reach || roadAt[k] > 0.2f || !float.IsNaN(waterAt[k])) return;
                float ragged = (Mathf.PerlinNoise(p.x / 13f + 71f, p.y / 13f + 29f) - 0.5f) * 22f, here = 1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(R + 14f, R + 34f, d + ragged)); if (here <= 0f) return;
                float broad = Mathf.PerlinNoise(p.x / 17f + 5.3f, p.y / 17f + 61f) * 0.65f + Mathf.PerlinNoise(p.x / 5.5f + 13f, p.y / 5.5f + 3f) * 0.35f; // the wet and the grown
                float s = here * Mathf.Lerp(0.22f, 0.92f, Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.98f - mud, 1.14f - mud, broad))); all++;
                if (s <= soilAt[k]) return; if (soilAt[k] <= 0.3f && s > 0.3f) mudAt[k] = true; soilAt[k] = s; if (s > 0.5f) bare++;
            });
            report.Add("  the " + what + ": " + bare + " of " + all + " square metres of its open ground bare");
        }

        /// <summary>
        /// A dust village's open ground ("style": "dustVillage"): water jars and vats, a well or two, hitching rails, carts, crates, hay and firewood
        /// brought in, a red maple or a dead tree here and there, hardly a dug bed. Squared to the nearest house and clear of roads, water, yards and doors.
        /// </summary>
        static void DustGreens(Vector2 c, float R, System.Random rnd)
        {
            int beds = 0, trees = 0, things = 0, wells = 0;
            for (float x = -R - 6f; x <= R + 6f; x += 4f)
                for (float z = -R - 6f; z <= R + 6f; z += 4f)
                {
                    var p = c + new Vector2(x + Rand(rnd, -1.6f, 1.6f), z + Rand(rnd, -1.6f, 1.6f)); float pick = (float)rnd.NextDouble(), yaw = Rand(rnd, 0, 360), tall = Rand(rnd, 0f, 1f), out_ = (p - c).magnitude;
                    if (out_ > R + 6f || !Clear(p, 1.8f) || Blocked(p, 1.4f) || ByPlant(p, 2f) || Rise(p, 2.2f) > 0.5f) continue;
                    bool before = false; Foot near = null; float nd = 14f;
                    foreach (var f in feet)
                    {
                        if ((f.c - p).sqrMagnitude > 900f) continue;
                        float W, D; var n = Front(f, out W, out D); var o = p - f.c; float fwd = Vector2.Dot(o, n) - D * 0.5f, lat = Mathf.Abs(Vector2.Dot(o, new Vector2(-n.y, n.x)));
                        if (fwd > -0.5f && fwd < 5f && lat < W * 0.5f + 1.2f) { before = true; break; } // the way to a door stays open
                        float d = FootDist(f, p); if (d < nd) { nd = d; near = f; }
                    }
                    if (before) continue;
                    if (near != null) { float W, D; var n = Front(near, out W, out D); yaw = YawOfDir(n); }
                    if (pick < 0.02f && beds < 4) { Stand("vegBed", p, yaw); beds++; }
                    else if (pick < 0.08f && trees < 14) { if (nd > 3.5f) { Grow(pick < 0.06f ? "trees/redTwisted" : "trees/deadTree", p, 4.5f + tall * 2.6f, rnd); trees++; } }
                    else if (pick < 0.105f && wells < 2 && out_ < R * 0.7f) { Stand("villageWell", p, yaw); wells++; }
                    else if (pick < 0.56f && things < 120 && nd < 12f) { Stand(Pick(rnd, "waterVat", "goodsJars", "potClay", "hitchRail", "goodsCrates", "woodPile", "goodsBarrels", "hayStack", "goodsJars", "waterVat", "handCart", "goodsBaskets"), p, yaw); things++; }
                }
            report.Add("  the dust village's open ground: " + things + " jars, vats, rails, carts and stores, " + trees + " red maples and dead trees, " + wells + " wells, " + beds + " dug beds");
        }

        /// <summary>A stand of reed tall enough to see from the street (three clumps, waist to chest high) on a patch of wet mud.</summary>
        static void ReedStand(Vector2 p, float tall, System.Random rnd)
        {
            for (int i = 0; i < 3; i++) { var q = p + FwdOf(i * 120f + Rand(rnd, -30f, 30f)) * (i == 0 ? 0f : Rand(rnd, 0.7f, 1.2f)); if (float.IsNaN(waterAt[Cell(q.x, q.y)]) && roadAt[Cell(q.x, q.y)] < 0.1f) Grow("nature/reedClump", q, 1.9f + tall * 0.8f - i * 0.25f, rnd, -0.05f); }
            for (int a = -3; a <= 3; a++) for (int b = -3; b <= 3; b++) { float m = new Vector2(a, b).magnitude; if (m > 3.2f) continue; int k = Cell(p.x + a, p.y + b); if (roadAt[k] < 0.2f && float.IsNaN(waterAt[k])) soilAt[k] = Mathf.Max(soilAt[k], 0.6f * (1f - Mathf.SmoothStep(0, 1, (m - 1.2f) / 2f))); }
        }

        /// <summary>The town's rim, from 34 m inside its edge to 30 m past it, was bare lawn: worked in sectors of 24 degrees, each a dug kitchen
        /// field in rows with a scarecrow, an orchard corner, or a stack yard, and a hedge along the outer side of each.
        /// Its own random, after the open ground's, so nothing laid before it moves.</summary>
        static void TownEdge(Vector2 c, float R)
        {
            var rnd = new System.Random(5521); int rows = 0, hedge = 0, stacks = 0, orchard = 0, scare = 0;
            for (int sec = 0; sec < 15; sec++)
            {
                int kind = rimKind[sec] = rnd.Next(10); // 0-4 kitchen fields, 5-6 orchard, 7-8 stack yard, 9 left as grass
                if (kind == 9) continue; bool any = false;
                for (float r = R - 34f; r <= R + 28f; r += 3.2f) // the bare lawn is inside the ring canal, between the outer rows of houses, as well as past them
                    for (float a = sec * 24f + 2f; a < sec * 24f + 22f; a += 360f / (2f * Mathf.PI * r) * 3.2f)
                    {
                        var p = c + FwdOf(a) * r; int k = Cell(p.x, p.y);
                        if (roadAt[k] > 0.1f || !float.IsNaN(waterAt[k]) || !Clear(p, 2.4f) || Blocked(p, 2.2f) || ByPlant(p, 2f) || Rise(p, 2.2f) > 0.6f) continue;
                        bool byHouse = false; foreach (var f in feet) if ((f.c - p).sqrMagnitude < 900f && FootDist(f, p) < 5f) { byHouse = true; break; }
                        if (byHouse) continue; float yaw = a + 90f; any = true;
                        if (kind <= 4)
                        {
                            Stand("vegBed", p, yaw); rows++;
                            for (int u = -3; u <= 3; u++) for (int v = -3; v <= 3; v++) { int q = Cell(p.x + u, p.y + v); if (roadAt[q] < 0.2f && float.IsNaN(waterAt[q])) soilAt[q] = Mathf.Max(soilAt[q], 0.85f); }
                            if (rnd.NextDouble() < 0.06) { Stand("scarecrow", p + FwdOf(a) * 1.6f, a + 180f); scare++; }
                        }
                        else if (kind <= 6) { if (rnd.NextDouble() < 0.55) { Grow(Pick(rnd, "trees/plumBlossom", "trees/blossom", "trees/roundLeaf"), p, Rand(rnd, 3.4f, 4.6f), rnd, -0.05f); orchard++; } }
                        else if (rnd.NextDouble() < 0.35) { Stand(Pick(rnd, "hayStack", "sheaves", "woodPile", "hayStack", "goodsBaskets"), p, Rand(rnd, 0, 360)); stacks++; }
                    }
                if (!any) continue;
                // the hedge on the field side away from town
                float rh = R + 30f; for (float a = sec * 24f + 1f; a < sec * 24f + 23f; a += 360f / (2f * Mathf.PI * rh) * 1.5f)
                {
                    var p = c + FwdOf(a) * rh; int k = Cell(p.x, p.y);
                    if (roadAt[k] > 0.1f || !float.IsNaN(waterAt[k]) || !Clear(p, 1.2f) || Blocked(p, 1.2f)) continue;
                    Grow(Pick(rnd, "nature/bush", "nature/bush", "nature/bushFlowers"), p, Rand(rnd, 1.0f, 1.4f), rnd); hedge++;
                }
            }
            rows = MoreRim(c, R, rows); // LandMends.cs
            report.Add("  the town's rim: " + rows + " field rows, " + scare + " scarecrows, " + orchard + " orchard trees, " + stacks + " stacks and piles, " + hedge + " hedge bushes");
        }

        static void DressYard(Plot o, System.Random rnd)
        {
            var y = new Yard { lot = new Foot { c = o.c, yaw = YawOf2(o.al), w = o.w, d = o.d }, al = o.al, inw = o.inw };
            y.houses.Add(o.house); y.solid.Add(o.house);
            for (float a = -o.w * 0.5f + 0.5f; a <= o.w * 0.5f - 0.5f; a += 0.6f)
                for (float b = 0.5f; b <= o.d - 0.5f; b += 0.6f)
                {
                    var p = y.At(a, b); int c = Cell(p.x, p.y); if (roadAt[c] > 0.3f || !float.IsNaN(waterAt[c])) continue;
                    float room = Mathf.Min(FootDist(o.house, p), o.w * 0.5f - Mathf.Abs(a) + 0.1f, Mathf.Min(o.d - b, b + 1f));
                    if (room >= 0.6f) { y.free.Add(p); y.room.Add(room); }
                }
            float al = YawAlong(o.al); Vector2 at;
            if (o.kind != "merchant" && o.kind != "mining") Beds(y, rnd.NextDouble() < 0.75 ? rnd.Next(1, o.kind == "stead" || o.kind == "farming" ? 4 : 3) : 0, rnd);
            foreach (var t in YardThings[o.kind])
            {
                if (rnd.NextDouble() > t.chance) continue;
                // Against the house's back wall or a fence, or out in the open.
                var h = o.house; System.Func<Vector2, float, float> score = (q, room) => t.wall ? -Mathf.Abs(FootDist(h, q) - 0.75f) * 2f + (float)rnd.NextDouble() : (float)rnd.NextDouble() * 2f + Mathf.Min(room, 2f);
                if (!Spot(y, t.wall ? 0.62f : t.r * 0.75f, t.r, score, out at)) continue;
                if (Rise(at, t.r * 0.8f) > 0.6f) continue;
                Stand(t.what, at, t.wall ? al : al + (rnd.Next(2) * 180f) + Rand(rnd, -14f, 14f));
            }
            if (rnd.NextDouble() < (o.kind == "merchant" ? 0.35 : 0.7) && Spot(y, 1.6f, 0.9f, (q, room) => Mathf.Min(room, 3f) + (float)rnd.NextDouble(), out at))
                Grow(o.kind == "hunter" || o.kind == "mining" ? "trees/greenPine" : Pick(rnd, "trees/plumBlossom", "trees/roundLeaf", "trees/twisted", "trees/blossom"), at, CrownFits(y, at, Rand(rnd, 4.4f, 6.4f)), rnd);
            if (o.kind != "hunter" && rnd.NextDouble() < 0.3) Bamboo(y, rnd.Next(4, 8), rnd);
            Shrubs(y, rnd.Next(2, 6), rnd);
        }

        /// <summary>
        /// A town whose plan says "yardEarth" (0 to 1, in "layout" "towns"): the grass of its fenced yards is worn to earth, most of all along the house, with
        /// tufts left in it. Paint and blades only, after everything has been set down, without dice; paths, water and dug beds keep what they have.
        /// </summary>
        static void WornYards()
        {
            var towns = land.plan["layout"] == null ? null : land.plan["layout"]["towns"]; if (towns == null) return;
            foreach (var tj in towns.Items)
            {
                float worn = Num(tj, "yardEarth", 0f); if (worn <= 0f || tj["site"] == null) continue;
                string site = tj["site"].AsString(); var v = villages.Find(o => o.id == site); if (v == null) continue; int n = 0, bare = 0, all = 0;
                foreach (var o in plots)
                {
                    if (!v.homes.Contains(o.house)) continue; n++; float reach = (o.w + o.d) * 0.5f;
                    ForCells(RectAround(new Vector2(-o.c.x, -o.c.y), reach, reach), (k, en) =>
                    {
                        var p = new Vector2(-en.x, -en.y); var q = p - o.c; if (Mathf.Abs(Vector2.Dot(q, o.al)) > o.w * 0.5f - 0.3f || Mathf.Abs(Vector2.Dot(q, o.inw)) > o.d * 0.5f - 0.3f) return;
                        if (roadAt[k] > 0.2f || !float.IsNaN(waterAt[k])) return; all++;
                        float broad = Mathf.PerlinNoise(p.x / 4.3f + 23f, p.y / 4.3f + 47f) * 0.65f + Mathf.PerlinNoise(p.x / 1.9f + 7f, p.y / 1.9f + 31f) * 0.35f + 0.25f * (1f - Mathf.Clamp01(FootDist(o.house, p) / 3.5f));
                        float s = Mathf.Lerp(0.15f, 0.85f, Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.95f - worn, 1.15f - worn, broad))); if (s > soilAt[k]) soilAt[k] = s; if (soilAt[k] > 0.3f) bare++;
                    });
                }
                report.Add("  " + v.name + "'s yards: " + n + ", " + bare + " of " + all + " square metres worn to earth");
            }
        }

        static float YawOf2(Vector2 al) { return Mathf.Atan2(al.x, al.y) * Mathf.Rad2Deg; } // the yaw whose Az is `al`

        /// <summary>A free place by a village's road, near `c`; its way towards the road in `road`.</summary>
        static bool Roadside(Vector2 c, float from, float to, float r, System.Random rnd, out Vector2 at, out Vector2 road, float off = 1.2f)
        {
            at = road = Vector2.zero; Vector2 q, dir;
            for (int t = 0; t < 160; t++)
            {
                float a = Rand(rnd, 0, Mathf.PI * 2f), m = Rand(rnd, from, to); var p = c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * m;
                if (!NearRoad(p, 30f, out q, out dir)) continue;
                var away = (p - q).normalized; p = q + away * (r + off);
                if (Vector2.Distance(p, c) > to * 1.1f || Vector2.Distance(p, c) < from * 0.8f || !Clear(p, r) || Blocked(p, r) || ByPlant(p, r) || Rise(p, r) > 0.7f) continue;
                if (Kept(p, r)) { rnd = new System.Random(Mathf.RoundToInt(p.x * 7f + p.y * 13f)); continue; } // nor in the way to a seat or a find; it looks on by a dice of its own, so that whatever is set down after it stays where it was
                at = p; road = -away; return true;
            }
            return false;
        }

        static void Common(Village v, System.Random rnd)
        {
            Vector2 p, n; float R = v.rad;
            // A well, a notice board, and one great old tree near the middle.
            if (Roadside(v.c, 0f, R * 0.5f, 1.7f, rnd, out p, out n)) Stand("villageWell", p, YawOfDir(n));
            if (Roadside(v.c, 0f, R * 0.45f, 1.3f, rnd, out p, out n)) Stand("noticeBoard", p, YawOfDir(n));
            if (Roadside(v.c, 0f, R * 0.6f, 2.2f, rnd, out p, out n, 1.5f)) Grow(v.kind == "hunter" || v.kind == "mountainVillage" ? "trees/huangshanPine" : "trees/banyan", p, 9.5f, rnd);
            if (Roadside(v.c, R * 0.85f, R * 1.3f, 1.2f, rnd, out p, out n)) Stand("waystone", p, YawOfDir(n));
            string[] about; int some;
            switch (v.kind)
            {
                case "farming": about = new[] { "handCart", "goodsCartMelons", "sheaves", "grainSacks", "hayStack", "goodsBaskets", "waterTrough" }; some = 12; break;
                case "hunter": about = new[] { "hideRack", "woodPile", "firewood", "fishRack", "campFire", "outdoorWeaponRack", "hideRack" }; some = 13; break;
                case "mining": about = new[] { "oreCart", "oreHeap", "crates", "barrels", "woodPile", "waterTrough" }; some = 11; break;
                case "riverside": about = new[] { "netRack", "fishRack", "goodsBaskets", "barrels", "goodsCartSacks", "goodsMat", "netRack", "fishRack" }; some = 18; break;
                case "merchant": about = new[] { "goodsCrates", "goodsBarrels", "goodsCartSacks", "goodsCartPots", "hitchRail", "waterTrough", "goodsJars", "handCart", "goodsRackWarm", "goodsStove" }; some = 24; break;
                default: about = new[] { "herbRackOutdoor", "woodPile", "goodsBaskets", "stoneQuern", "goodsJars", "handCart" }; some = 10; break;
            }
            for (int i = 0; i < some; i++)
            {
                string w = about[i % about.Length]; var kv = PropVariant(w); float r = kv != null ? Mathf.Max(kv.w, kv.d) * 0.5f + 0.1f : 1.2f;
                if (Roadside(v.c, 6f, R * 0.95f, r, rnd, out p, out n, 0.5f)) Stand(w, p, YawOfDir(n) + Rand(rnd, -8f, 8f));
            }
            // Lanterns on posts where the village's own streets meet the road.
            for (int i = 0; i < (v.kind == "merchant" || v.kind == "riverside" ? 12 : 6); i++) if (Roadside(v.c, 4f, R * 0.85f, 0.35f, rnd, out p, out n, 0.4f)) Stand(rnd.NextDouble() < 0.5 ? "postLanternRed" : "postLanternCream", p, ArmYaw(n));
            if (v.kind == "merchant" || v.kind == "hunter") Camp(v, rnd);
            switch (v.kind)
            {
                case "hunter": Trees(v.c, 14f, R * 1.6f, 95, new[] { "trees/greenPine", "trees/greenPineTall", "trees/tallPine", "trees/greenPineTall" }, 7f, 13f, rnd); break;
                case "mountainVillage": Trees(v.c, 12f, R * 1.5f, 50, new[] { "trees/huangshanPine", "trees/greenPine", "trees/bamboo", "trees/redTwisted" }, 5.5f, 9.5f, rnd); break;
                case "mining": Trees(v.c, 14f, R * 1.9f, 34, new[] { "trees/greenPine", "trees/tallPine", "trees/deadTree" }, 5f, 10f, rnd); break;
                case "riverside": Trees(v.c, 14f, R * 1.4f, 48, new[] { "trees/roundLeafTall", "trees/twisted", "trees/roundLeaf", "trees/bamboo" }, 6f, 9.5f, rnd); break;
                case "farming": Trees(v.c, 14f, R * 1.7f, 60, new[] { "trees/roundLeaf", "trees/twisted", "trees/roundLeafTall", "trees/bamboo" }, 5.5f, 9f, rnd); break;
                default: Trees(v.c, 14f, R * 1.4f, 44, new[] { "trees/roundLeaf", "trees/roundLeafTall", "trees/twisted", "trees/banyan" }, 5.5f, 9f, rnd); break;
            }
        }

        /// <summary>A caravan's or a hunting party's camp at the edge of the place: tents round a fire.</summary>
        static void Camp(Village v, System.Random rnd)
        {
            for (int t = 0; t < 300; t++)
            {
                float a = Rand(rnd, 0, Mathf.PI * 2f); var c = v.c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * Rand(rnd, v.rad * 0.6f, v.rad * 1.35f);
                bool ok = Rise(c, 5f) < 1.3f; for (int k = 0; k < 12 && ok; k++) { var q = c + FwdOf(k * 30f) * 6.5f; ok = Clear(q, 0.8f) && Clear(c + FwdOf(k * 30f) * 3f, 0.8f) && !Blocked(q, 0.6f) && !ByPlant(q, 0.6f); }
                if (!ok) continue;
                Stand("campFire", c, Rand(rnd, 0, 360));
                int n = v.kind == "merchant" ? 4 : 3;
                for (int k = 0; k < n; k++) { var d = FwdOf(k * 360f / (n + 1) + 20f); Stand(k % 2 == 0 ? "campTentA" : "campTentB", c + d * 4.9f, YawAlong(d)); }
                var e = FwdOf(n * 360f / (n + 1) + 20f); Stand(v.kind == "merchant" ? "goodsCartSacks" : "woodPile", c + e * 4.4f, YawOfDir(-e));
                for (int x = -7; x <= 7; x++) for (int z = -7; z <= 7; z++) { float m = new Vector2(x, z).magnitude; if (m < 7f) { int k = Cell(c.x + x, c.y + z); soilAt[k] = Mathf.Max(soilAt[k], 0.8f * (1f - Mathf.SmoothStep(0, 1, (m - 2.5f) / 4.5f))); used[k] = 1; } }
                Tally("country: camps"); return;
            }
        }

        static void Trees(Vector2 c, float from, float to, int n, string[] kinds, float least, float most, System.Random rnd)
        {
            int got = 0;
            for (int t = 0; t < n * 14 && got < n; t++)
            {
                float a = Rand(rnd, 0, Mathf.PI * 2f), m = Mathf.Sqrt(Rand(rnd, from * from, to * to)); var p = c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * m;
                // In clumps, as they seed themselves.
                if (Mathf.PerlinNoise(p.x / 19f + 40f, p.y / 19f + 9f) < 0.4f && rnd.NextDouble() < 0.8) continue;
                if (!Clear(p, 1.9f) || Blocked(p, 1.6f) || ByPlant(p, 1.5f) || Rise(p, 1f) > 1.6f) continue;
                bool roof = false; foreach (var f in feet) if ((f.c - p).sqrMagnitude < 300f && FootDist(f, p) < 3.2f) { roof = true; break; }
                if (roof) continue;
                string k = kinds[rnd.Next(kinds.Length)];
                Grow(k, p, Rand(rnd, least, most) * (k == "trees/deadTree" ? 0.7f : 1f), rnd, -0.08f); got++;
                if (k == "trees/bamboo")
                    for (int i = 0; i < 9; i++) { var q = p + new Vector2(Rand(rnd, -2f, 2f), Rand(rnd, -2f, 2f)); if (Clear(q, 0.6f) && !Blocked(q, 0.5f)) Grow("trees/bamboo", q, Rand(rnd, 5f, 8f), rnd, -0.08f); }
                else if (rnd.NextDouble() < 0.5) { var q = p + FwdOf(Rand(rnd, 0, 360)) * Rand(rnd, 1.2f, 2.2f); if (Clear(q, 0.5f) && !Blocked(q, 0.4f)) Grow(Pick(rnd, "nature/fern", "nature/bushFlowers", "nature/rock1", "nature/flowers"), q, Rand(rnd, 0.45f, 0.9f), rnd, -0.06f); }
            }
        }

        /// <summary>Boats drawn along the riverside, and nothing else in the water.</summary>
        static void Boats(System.Random rnd)
        {
            foreach (var v in villages)
            {
                if (v.kind != "riverside") continue;
                var arc = BankArc(v.c, v.rad, 12f);
                for (int i = 1; i < arc.Count - 1 && boatAt.Count < 5; i += 2)
                {
                    var outw = (arc[i] - v.c).normalized;
                    for (float t = 6f; t < 40f; t += 1f)
                    {
                        var p = arc[i] + outw * t; bool afloat = true;
                        for (int k = 0; k < 8 && afloat; k++) { var q = p + FwdOf(k * 45f) * 3.4f; afloat = Standing(q.x, q.y); }
                        if (!afloat) continue;
                        foreach (var b in boatAt) if (Vector2.Distance(b.Key, p) < 11f) afloat = false;
                        foreach (var b in beams) if (new Vector2(b.c.x - p.x, b.c.z - p.y).magnitude < 7f) afloat = false;
                        if (afloat) boatAt.Add(new KeyValuePair<Vector2, float>(p, YawOfDir((arc[i + 1] - arc[i - 1]).normalized) + Rand(rnd, -12f, 12f)));
                        break;
                    }
                }
                report.Add("  " + v.name + ": " + boatAt.Count + " boats on the water");
            }
        }

        /// <summary>Lands where no bright moss grows on the stones of a mine's yard: too dry, burnt or cold.</summary>
        static readonly HashSet<string> bareStones = new HashSet<string> { "redDust", "emberWastes", "fallenBattlefield", "kunlun", "frostpeak" };
        static void MineYard(Foot f, System.Random rnd)
        {
            var o = Ax(f.yaw) * f.face; var s = new Vector2(-o.y, o.x);
            System.Action<string, float, float, float> put = (w, across, along, yaw) => { var p = f.c + s * across + o * along; bool onRoad = roads.Exists(r => r.pts.Exists(q => Vector2.Distance(q, p) < r.width * 0.5f + 0.9f)); if (!onRoad && !Blocked(p, 0.2f) && !WaterHere(p.x, p.y) && Rise(p, 1f) < 1.2f) Stand(w, p, YawOfDir(o) + yaw); }; // nothing on a road: a back street may set off from the yard
            put("oreCart", -2.9f, 4.4f, 90f); put("oreCart", -3.4f, 8f, 60f); put("oreHeap", 4.6f, 7.4f, 20f); put("oreHeap", 5.6f, 10.4f, 130f); put("oreHeap", -5.6f, 6.6f, 70f);
            put("barrels", -6.4f, 10f, 0f); put("crates", 7.4f, 5.6f, 30f); put("woodPile", -8.4f, 6f, 10f); put("postLanternCream", 2.9f, 5f, 180f);
            for (int i = 0; i < 16; i++)
            {
                float side = i % 2 == 0 ? 1f : -1f; var p = f.c + s * side * Rand(rnd, 6.5f, 14f) - o * Rand(rnd, -3f, 6f);
                if (roadAt[Cell(p.x, p.y)] < 0.2f && !Blocked(p, 0.3f)) { float h = Rand(rnd, 1.2f, 3.4f); int was = plants.Count; Grow(i % 3 == 0 && !bareStones.Contains(land.id) ? "nature/mossyBoulder" : "nature/rock3", p, h, rnd, -0.2f * h - Mathf.Min(0.45f * h, Rise(p, h * 0.6f) * 0.5f)); if (plants.Count > was) DryIn(plants[was]); } // sunk by the slope, so none hangs over it
            }
        }

        // ------------------------------------------------------------------ the mountain village's wall

        /// <summary>An earth wall round a village, a gatehouse over each road through it and a narrow opening for each path.</summary>
        static void VillageWall(Vector2 c, float rr, string nm)
        {
            const float Tau = Mathf.PI * 2f;
            var cuts = new List<Vector2>(); int gates = 0, pieces = 0; // where the wall is open: middle and half width, as angles
            System.Func<float, float, bool> cut = (a, half) => { foreach (var o in cuts) if (Mathf.Abs(Mathf.DeltaAngle(o.x * Mathf.Rad2Deg, a * Mathf.Rad2Deg)) * Mathf.Deg2Rad < o.y + half) return false; cuts.Add(new Vector2(a, half)); return true; };
            foreach (bool main in new[] { true, false })
                foreach (var r in roads)
                {
                    if (main != (r.kind != "trail" && r.kind != "street")) continue;
                    for (int i = 1; i < r.pts.Count; i++)
                    {
                        float d0 = Vector2.Distance(r.pts[i - 1], c), d1 = Vector2.Distance(r.pts[i], c);
                        bool ends = !main && (i == 1 || i == r.pts.Count - 1) && Mathf.Abs((i == 1 ? d0 : d1) - rr) < 3f; // a path that starts at the wall
                        if ((d0 - rr) * (d1 - rr) > 0 && !ends) continue;
                        var p = ends ? (i == 1 ? r.pts[0] : r.pts[i]) : Vector2.Lerp(r.pts[i - 1], r.pts[i], Mathf.InverseLerp(d0, d1, rr)); var way = (r.pts[i] - r.pts[i - 1]).normalized; var outw = (p - c).normalized;
                        if (ends && r.kind == "street") continue;
                        float slant = Mathf.Max(0.45f, Mathf.Abs(Vector2.Dot(way, outw))), a = Mathf.Atan2(outw.y, outw.x);
                        float w = main ? Mathf.Max(9.4f, (r.width + 0.7f) / 5.6f * 9.4f) : r.width + 1.6f;
                        if (!cut(a, (w * 0.5f - (main ? 0.5f : 0f)) / slant / rr) || !main) continue;
                        if (Vector2.Dot(way, outw) < 0) way = -way;
                        var g = new Foot { c = p, yaw = Mathf.Atan2(-way.y, way.x) * Mathf.Rad2Deg, w = w, d = 3.8f, y = Hat(p.x, p.y), height = 6f, cat = "wall" };
                        walls.Add(Named(g, "villageGate", U(way))); gates++;
                    }
                }
            if (cuts.Count == 0) cuts.Add(new Vector2(0, 2f / rr));
            cuts.Sort((x, y) => x.x.CompareTo(y.x));
            for (int i = 0; i < cuts.Count; i++)
            {
                float a0 = cuts[i].x + cuts[i].y, a1 = (i + 1 < cuts.Count ? cuts[i + 1].x - cuts[i + 1].y : cuts[0].x - cuts[0].y + Tau); if ((a1 - a0) * rr < 1f) continue;
                int n = Mathf.Max(1, Mathf.RoundToInt((a1 - a0) * rr / 6.2f));
                for (int q = 0; q < n; q++)
                {
                    float b0 = Mathf.Lerp(a0, a1, q / (float)n), b1 = Mathf.Lerp(a0, a1, (q + 1f) / n);
                    var p0 = c + new Vector2(Mathf.Cos(b0), Mathf.Sin(b0)) * rr; var p1 = c + new Vector2(Mathf.Cos(b1), Mathf.Sin(b1)) * rr; var m = (p0 + p1) * 0.5f; var dir = (p1 - p0).normalized;
                    if (WaterHere(m.x, m.y)) continue;
                    var f = new Foot { c = m, yaw = Mathf.Atan2(dir.x, dir.y) * Mathf.Rad2Deg, w = Vector2.Distance(p0, p1) + 0.16f, d = 1.1f, height = 2.7f, cat = "wall" };
                    float lo, hi; GroundUnder(f, out lo, out hi); f.y = Mathf.Min(hi, lo + 2.9f);
                    walls.Add(Named(f, "villageWall", U((m - c).normalized))); pieces++;
                }
            }
            foreach (var r in roads) // a street that comes to the wall stops inside it, so no path sets off from under it
                if (r.kind == "street" && Mathf.Abs(Vector2.Distance(r.pts[r.pts.Count - 1], c) - rr) < 3f)
                    while (r.pts.Count > 4 && Vector2.Distance(r.pts[r.pts.Count - 1], c) > rr - 2f) r.pts.RemoveAt(r.pts.Count - 1);
            report.Add("  " + nm + ": an earth wall in " + pieces + " pieces, " + gates + " gatehouses over its roads, " + (cuts.Count - gates) + " openings for paths");
            Tally("towns: village wall pieces", pieces);
        }

        /// <summary>In the passage of a village's gatehouse: not blocked, though the gate's footprint covers it.</summary>
        static bool Through(Foot f, Vector2 p, float r)
        {
            return f.model == Drawn + "villageGate" && Mathf.Abs(Vector2.Dot(p - f.c, Az(f.yaw))) < 2.75f * f.w / 9.4f - r;
        }
    }
}
