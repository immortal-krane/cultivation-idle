// Which house is which, for the engine (Core/HouseTrades.cs, Core/HouseKinds.cs): deals every shop and workshop of a town its trade by the wares
// on its shelves, makes of an existing house what the owner has approved (shared/world/house-kinds.json: a bathhouse, a clinic), makes the
// pieces that a trade's room is dressed with (Scripts/Game/RoomDress.cs) and writes down the stalls, wells and fields a tile has
// (Scripts/Game/StreetThings.cs). It moves nothing and changes no door's hours. Who lives in
// a house that has become something else stays; one of them does its work (Core/HouseWork.cs).
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string PieceDir = SharedDir + "Resources/Pieces/", HouseKindsFile = "../../shared/world/house-kinds.json";
        static readonly Dictionary<KitPick, string> dealt = new Dictionary<KitPick, string>(); static readonly Dictionary<KitPick, int> dealtInside = new Dictionary<KitPick, int>(); static readonly Dictionary<KitPick, string> became = new Dictionary<KitPick, string>();

        static int SeedOf(KitPick p) { return Mathf.Abs(Mathf.RoundToInt(p.f.c.x * 10f) * 31 + Mathf.RoundToInt(p.f.c.y * 10f) * 17); }
        /// <summary>What a house was dealt, for its Doorway: "" where nobody dealt it anything. Of a great building one inside alone is it.</summary>
        static string DealOf(KitPick p, int inside = 0) { string w; int i; if (!dealt.TryGetValue(p, out w)) return ""; dealtInside.TryGetValue(p, out i); return i == inside ? w : ""; }
        /// <summary>What the owner has made of it, or "".</summary>
        static string BecameOf(KitPick p, int inside = 0) { string w; int i; dealtInside.TryGetValue(p, out i); return i == inside && became.TryGetValue(p, out w) ? w : ""; }

        // ------------------------------------------------------------------ the trades

        /// <summary>The town a house is in: its name, its sort and its middle; or the roads between.</summary>
        static string TownOf(Vector2 c, out string id, out string sort, out Vector2 mid, out float rad)
        {
            if (InCity(c)) { id = "city"; sort = "city"; mid = U(cityBox.center); rad = cityBox.width * 0.5f; return land.townName; }
            foreach (var v in villages) if (Vector2.Distance(v.c, c) < v.rad * 1.5f + 20f) { id = v.id; sort = v.kind; mid = v.c; rad = v.rad; return v.name; }
            id = ""; sort = "roads"; mid = Vector2.zero; rad = 0f; return "farms and roads";
        }

        static void DealHouses()
        {
            dealt.Clear(); dealtInside.Clear(); became.Clear(); if (land == null || kitPicks.Count == 0) return;
            var towns = new SortedDictionary<string, List<HouseTrades.House>>(System.StringComparer.Ordinal); var sorts = new Dictionary<string, string>(); var of = new Dictionary<HouseTrades.House, KitPick>();
            foreach (var p in kitPicks)
            {
                if (p.v != null && p.v.kit != "res" && p.v.kit != "shop" || InSect(p.f.c)) continue; var open = OpenOf(p); if (open == null || Deep(open)) continue; string name = open.name.Substring(0, open.name.Length - 4), same; if (SameInside.TryGetValue(name, out same)) name = same;
                if (name == "teahouse" || name == "inn" || name == "restaurant" || !roomsOf.ContainsKey(name)) continue; bool shop = open.kit == "shop"; if (!shop && p.f.cat != "craft") continue;
                string id, sort; Vector2 mid; float rad; string town = TownOf(p.f.c, out id, out sort, out mid, out rad); sorts[town] = sort;
                var h = new HouseTrades.House { east = -p.f.c.x, north = -p.f.c.y, lives = shop ? "shop" : "craft", wares = shop ? HouseTrades.Wares(name + "Room" + RoomOf(name, p.f, SeedOf(p))) : "", near = rad > 0f && Vector2.Distance(p.f.c, mid) < rad * 0.4f };
                List<HouseTrades.House> all; if (!towns.TryGetValue(town, out all)) towns[town] = all = new List<HouseTrades.House>(); all.Add(h); of[h] = p;
            }
            foreach (var t in towns) { HouseTrades.Deal(t.Value, land.id, sorts[t.Key]); foreach (var h in t.Value) dealt[of[h]] = h.deal; }
            Quarters(of); // LandStands.cs
            foreach (var t in towns)
            {
                report.Add("  houses: " + t.Key + " (" + sorts[t.Key] + ") deals in: " + string.Join(", ", t.Value.GroupBy(h => h.deal.Split(' ')[0]).OrderByDescending(g => g.Count()).ThenBy(g => g.Key, System.StringComparer.Ordinal).Select(g => g.Key + " " + g.Count()).ToArray()));
            }
            Approved();
        }

        // ------------------------------------------------------------------ the owner's new kinds

        /// <summary>
        /// The houses the owner has approved, each on a building that stands already: one of a town, by what it is (`of`, best first: its trade in the plan or the beginning of its model's name) and
        /// where (`which`: "large", "centre", "edge"), or a place of the plan by its id. Whatever cannot be found is said and left as it was.
        /// </summary>
        static void Approved()
        {
            if (!File.Exists(HouseKindsFile)) return; var all = JsonValue.Parse(File.ReadAllText(HouseKindsFile)); var yes = new HashSet<string>(all["approved"].Items.Select(j => j.AsString())); int waits = 0; var used = new HashSet<KitPick>();
            foreach (var j in all["proposed"].Items)
            {
                if (j["land"].AsString() != land.id) continue; string id = j["id"].AsString(), word = j["word"].AsString(); if (!yes.Contains(id)) { waits++; continue; }
                if (HouseKinds.KindOf(word) == null) { report.Add("  houses: " + id + ": NOBODY KNOWS THE WORD " + word); continue; } KitPick got = null; string why = "no such house";
                if (j["place"] != null)
                {
                    string at = j["place"].AsString(); var place = places.Find(o => o.id == at); if (place != null) got = kitPicks.Find(p => p.f == place.foot); if (got == null) why = "no place " + at; else if (OpenOf(got) == null) { why = at + " cannot be gone into"; got = null; }
                }
                else
                {
                    string town = j["town"].AsString(), which = j["which"] != null ? j["which"].AsString() : "large"; Vector2 near = which == "near" ? new Vector2(-(float)j["at"].Items[0].Number, -(float)j["at"].Items[1].Number) : Vector2.zero; if (!villages.Exists(v => v.id == town)) town = "city"; // a walled city is no village
                    foreach (string kind in j["of"].AsString().Split(' ')) { if (got != null) break; float best = float.MinValue; foreach (var p in kitPicks)
                    {
                        string id2, sort; Vector2 mid; float rad; if (used.Contains(p) || InSect(p.f.c)) continue; TownOf(p.f.c, out id2, out sort, out mid, out rad); if (id2 != town) continue; var open = OpenOf(p); if (open == null || p.f.cat != kind && !open.name.StartsWith(kind, System.StringComparison.Ordinal)) continue;
                        float d = Vector2.Distance(p.f.c, mid), s = which == "near" ? -Vector2.Distance(p.f.c, near) : which == "centre" ? -d : which == "edge" ? d : p.f.w * p.f.d - d * 0.01f; if (s > best) { best = s; got = p; }
                    } }
                }
                if (got == null) { report.Add("  houses: " + id + ": " + why + "; nothing is changed"); continue; }
                used.Add(got); string was; dealt.TryGetValue(got, out was); dealt[got] = string.IsNullOrEmpty(was) ? word : word + " " + was; became[got] = word; if (j["inside"] != null) dealtInside[got] = (int)j["inside"].Number;
                report.Add("  houses: " + id + " is the " + OpenOf(got).name.Replace("Open", "") + " at " + (-got.f.c.x).ToString("0") + " E, " + (-got.f.c.y).ToString("0") + " N"); Fits(got, word);
            }
            if (waits > 0) report.Add("  houses: " + waits + " more are proposed for this land and wait for the owner (docs/world-plan/improve/HOUSES.md)");
        }

        /// <summary>Which things of such a house find no place in its room, for the report.</summary>
        static void Fits(KitPick p, string word)
        {
            var open = OpenOf(p); string name = open.name.Substring(0, open.name.Length - 4), same; if (SameInside.TryGetValue(name, out same)) name = same; int which = 0; dealtInside.TryGetValue(p, out which);
            string room = name + "Room" + (Deep(open) ? open.sockets.insides[Mathf.Min(which, open.sockets.insides.Length - 1)].room : RoomOf(name, p.f, SeedOf(p))); var v = kitVars.Find(q => q.name == room); if (v == null) return;
            var boxes = v.sockets.boxes.Select(b => { Vector3 lo = ToUnity(b.x0, b.y0, b.z0), hi = ToUnity(b.x1, b.y1, b.z1); return new HouseKinds.Box { x0 = Mathf.Min(lo.x, hi.x), y0 = Mathf.Min(lo.y, hi.y), z0 = Mathf.Min(lo.z, hi.z), x1 = Mathf.Max(lo.x, hi.x), y1 = Mathf.Max(lo.y, hi.y), z1 = Mathf.Max(lo.z, hi.z) }; }).ToArray();
            var marks = v.sockets.spots.Select(s => { var at = ToUnity(s.x, s.y, s.z); return new HouseKinds.Mark { act = s.act, look = s.look, x = at.x, y = at.y, z = at.z, way = s.way == null ? null : s.way.Select(n => -n).ToArray() }; }).ToArray();
            float floor = marks.Length == 0 ? 0f : marks.Min(m => m.act == "sleep" ? m.y - 0.5f : m.y); var wants = new List<string>(); var found = HouseKinds.Find(word, boxes, marks, floor, -v.w * 0.5f + 0.2f, -v.d * 0.5f + 0.2f, v.w * 0.5f - 0.2f, v.d * 0.5f - 0.2f, SizeOfPiece, wants);
            var not = HouseKinds.RowsOf(HouseKinds.KindOf(word)).Where(r => HouseKinds.For(r, word) && !r.at.All(a => a == "out" || a == "door") && !found.Exists(f => f.thing == r.thing)).Select(r => r.thing).ToArray();
            report.Add("    in " + room + ": put in " + string.Join(", ", found.Where(f => f.model != null).Select(f => f.model).DefaultIfEmpty("nothing").ToArray()) + (not.Length > 0 ? "; NO PLACE for " + string.Join(", ", not) : ""));
        }

        // ------------------------------------------------------------------ the pieces a room is dressed with

        static HouseKinds.Size? SizeOfPiece(string model) { var v = kitVars.Find(q => q.name == model); return v == null ? (HouseKinds.Size?)null : new HouseKinds.Size { w = v.w, d = v.d, h = v.sockets != null && v.sockets.roofTop > 0f ? v.sockets.roofTop : 1.6f }; }

        /// <summary>Every model a house may be dressed with, as a prefab with one box round it. What the kit has not got is said, with what stands in.</summary>
        static void Pieces()
        {
            Directory.CreateDirectory(PieceDir); var done = new HashSet<string>(); var lacks = new SortedDictionary<string, string>(System.StringComparer.Ordinal); int made = 0;
            var rows = new List<KeyValuePair<string, HouseKinds.Row>>(); foreach (var kind in HouseKinds.Kinds) foreach (var row in HouseKinds.RowsOf(kind)) rows.Add(new KeyValuePair<string, HouseKinds.Row>(kind, row)); foreach (var m in UpperFloors.Models) rows.Add(new KeyValuePair<string, HouseKinds.Row>("upstairs", new HouseKinds.Row { thing = m, models = new[] { m } })); foreach (var m in Stories.Models) rows.Add(new KeyValuePair<string, HouseKinds.Row>("stories", new HouseKinds.Row { thing = m, models = new[] { m } })); // the small things of the small stories: each stands once the kit has it
            foreach (var m in TradeJunks.Models) rows.Add(new KeyValuePair<string, HouseKinds.Row>("at sea", new HouseKinds.Row { thing = m, models = new[] { m } })); // the junks that sail (TradeJunks.cs)
            foreach (var r0 in rows) for (int i = 0; i < r0.Value.models.Length; i++)
            {
                string kind = r0.Key; var row = r0.Value; string n = row.models[i]; var v = kitVars.Find(q => q.name == n);
                if (v == null) { string stands = null; for (int k = i + 1; k < row.models.Length && stands == null; k++) if (kitVars.Exists(q => q.name == row.models[k])) stands = row.models[k]; string of; lacks.TryGetValue(n, out of); lacks[n] = (of == null ? "" : of + "; ") + kind + "/" + row.thing + ": " + (stands ?? "nothing is put there, a piece of the room answers"); continue; }
                if (!done.Add(n)) continue; var go = new GameObject(n); var asset = (GameObject)PrefabUtility.InstantiatePrefab(v.asset); PrefabUtility.UnpackPrefabInstance(asset, PrefabUnpackMode.Completely, InteractionMode.AutomatedAction); asset.transform.SetParent(go.transform, false);
                foreach (var f in go.GetComponentsInChildren<MeshFilter>(true)) if (f.name.StartsWith("COL_") || f.name.Contains("_LOD") && !f.name.EndsWith("_LOD0")) Object.DestroyImmediate(f.gameObject);
                bool any = false; var box = new Bounds();
                foreach (var r in go.GetComponentsInChildren<MeshRenderer>(true))
                {
                    var own = r.sharedMaterials; for (int m = 0; m < own.Length; m++) own[m] = (own[m] != null ? KitMaterial(own[m].name) : null) ?? kitMat; r.sharedMaterials = own; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; // as a room's furniture
                    if (any) box.Encapsulate(r.bounds); else { box = r.bounds; any = true; }
                }
                if (!any) { Object.DestroyImmediate(go); report.Add("  pieces: " + n + " has nothing to draw"); continue; }
                float low = Mathf.Max(0f, box.min.y); var solid = go.AddComponent<BoxCollider>(); solid.center = new Vector3(box.center.x, (low + box.max.y) * 0.5f, box.center.z); solid.size = new Vector3(box.size.x, box.max.y - low, box.size.z);
                PrefabUtility.SaveAsPrefabAsset(go, PieceDir + n + ".prefab"); Object.DestroyImmediate(go); made++;
            }
            report.Add("  pieces: " + made + " to dress the houses of a trade with; " + lacks.Count + " models are not in the kit" + (lacks.Count > 0 ? ":" : "")); foreach (var l in lacks) report.Add("    " + l.Key + " (" + l.Value + ")");
        }

        // ------------------------------------------------------------------ what stands outside

        /// <summary>The stalls, wells, troughs, scarecrows, beds and fields of a tile, for StreetThings.cs.</summary>
        static void StreetTile(int a, int b)
        {
            var o = new List<StreetThings.One>();
            System.Action<string, string, Vector3, float, float, float, float> add = (word, thing, at, yaw, w, d, reach) => o.Add(new StreetThings.One { words = word, thing = thing, at = at, yaw = yaw, half = new Vector2(w * 0.5f, d * 0.5f), reach = reach, seed = Mathf.Abs(Mathf.RoundToInt(at.x * 10f) * 31 + Mathf.RoundToInt(at.z * 10f) * 17) });
            System.Action<string, Vector3, float, float, float> named = (model, at, yaw, w, d) => { string[] is_; if (HouseKinds.Out.TryGetValue(model, out is_)) add(is_[0], is_[1], at, yaw, w, d, 1.5f); };
            foreach (var k in kitPicks)
            {
                if (!InTile(k.f.c, a, b) || k.v == null) continue; if (k.v.kit != "stall") { if (k.v.kit == "land") named(k.v.name, k.at, k.yaw, k.v.w * Mathf.Abs(k.sx), k.v.d * Mathf.Abs(k.sz)); continue; }
                // One stands before it: at the counter on its right hand, at the goods on its left.
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x); string word = HouseTrades.Stall(k.v.name); if (word != "stall") word += " stall"; var hours = Hours(k);
                for (int i = 0; i < 2; i++)
                {
                    var p = k.f.c + n * (hd - 0.5f) + side * (hw * (i == 0 ? 0.5f : -0.5f)); add(word, i == 0 ? "counter" : "goods", new Vector3(p.x, k.at.y, p.y), k.yaw, hw * 0.8f, 0.6f, 1.5f); var one = o[o.Count - 1]; one.from = hours.x; one.until = hours.y; one.seed = SeedOf(k); o[o.Count - 1] = one;
                }
            }
            foreach (var d in dress) if (InTile(new Vector2(d.at.x, d.at.z), a, b)) named(d.v.name, d.at, d.yaw, d.v.w * d.scale, d.v.d * d.scale);
            foreach (var p in plants) if (p.model.StartsWith("buildings/", System.StringComparison.Ordinal) && InTile(new Vector2(p.at.x, p.at.z), a, b)) named(p.model.Substring(10), p.at, p.yaw, 1.2f, 1.2f);
            foreach (var f in fields) if (f.crop != "orchard" && InTile(f.c, a, b)) named("field", Gr(f.c, 0f), Mathf.Atan2(f.inw.x, f.inw.y) * Mathf.Rad2Deg, f.w, f.d);
            foreach (var r in rails) if (r.a.Count > 0 && InTile(r.b[r.b.Count - 1], a, b)) named("rail", Gr(r.b[r.b.Count - 1], 0f), 0f, 0.4f, 0.4f); // where a fence ends is the way in
            if (o.Count == 0) return; var go = new GameObject("Street things"); go.transform.SetParent(null); go.AddComponent<StreetThings>().things = o.ToArray();
        }
    }
}
