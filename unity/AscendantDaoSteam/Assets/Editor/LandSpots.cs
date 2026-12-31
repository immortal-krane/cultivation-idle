// The new places of a land (src/steam/spots), switched on one by one: a region's plan names them in "spots", by their id
// ("heronwatch"), and each is then joined into the plan from shared/world/spots/<region>.json, which scripts/spots-layout.py
// writes. Its ground, lane, houses, posts and boardwalks go behind the land's own and are built by the same code. Its nameless
// people join the crowd last, by dice of their own. Its people, things and marks are kept on the Land for School.cs, and what
// is there or gone by what the player did is put down with a Changed. A plan that names none builds as it always did.
//
//   "spots"     ["heronwatch", ...]; a sect's id ("nineStar") is all its districts in this land, "sects" those of every sect, "towns" what is
//               new in the towns, "orders" the small orders', "all" everything that is laid out
//   "landings"  [{ id, name, at, facing }]: more places where a boat of one's own can lie, besides the plan's "ferries"
//
// More of this is in docs/world-plan/night/UNITY.md.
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
        const string SpotFiles = "../../shared/world/spots/", Joined = "spotsJoined", Notes = "spotsSaid", Owed = "spotsHouses", Lacks = "spotsLack";

        /// <summary>The land being built has new places switched on.</summary>
        static bool HasSpots { get { return land.plan[Joined] != null; } }

        /// <summary>Joins the places a plan has switched on into it. The plan is only changed in memory.</summary>
        static void JoinSpots(string id, JsonValue plan)
        {
            var asked = plan["spots"]; if (asked == null || !asked.IsArray || asked.Items.Count == 0) return; ReadySizes(); var before = new Dictionary<string, int>(unmade); unmade.Clear();
            var said = JsonValue.NewArray(); var joined = JsonValue.NewArray(); plan[Notes] = said; string path = SpotFiles + id + ".json";
            if (!File.Exists(path)) { said.Items.Add(JsonValue.Of("no " + path + " (scripts/spots-layout.py " + id + ")")); return; }
            var all = JsonValue.Parse(File.ReadAllText(path))["places"]; var owed = JsonValue.NewArray(); var districts = Listed("sect-districts", id); var towns = Listed("town-spots", id); var orders = Listed("order-spots", id); string text = plan.Stringify(); var seen = new HashSet<string>(); if (plan["places"] != null) foreach (var j in plan["places"].Items) if (j["id"] != null) seen.Add(j["id"].AsString());
            foreach (string key in Wanted(asked, all, districts, towns, orders))
            {
                var p = all[key]; JsonValue town, district; if (towns.TryGetValue(key, out town) && town["site"] != null && !text.Contains("\"" + town["site"].AsString() + "\"")) said.Items.Add(JsonValue.Of(key + ": this land has no town called " + town["site"].AsString()));
                if (districts.TryGetValue(key, out district)) Owe(owed, district, p);
                if (p == null) { said.Items.Add(JsonValue.Of(key + ": NOT LAID OUT")); continue; }
                if (p["status"] != null && p["status"].AsString() == "impossible") { said.Items.Add(JsonValue.Of(key + ": left out, its layout does not work")); continue; }
                var e = p["entries"]; if (e != null)
                {
                    var twice = e["places"] == null ? null : e["places"].Items.Find(j => seen.Contains(j["id"].AsString())); if (twice != null) { said.Items.Add(JsonValue.Of(key + ": left out, the land has a place called " + twice["id"].AsString())); continue; }
                    if (e["places"] != null) foreach (var j in e["places"].Items) seen.Add(j["id"].AsString());
                    // Two places at one spot are laid out with the same lanes and boardwalks (Standing Water and the Broken Oar): each is made once.
                    foreach (var what in new[] { "roads", "walks" }) if (e[what] != null) { int n = e[what].Items.RemoveAll(j => j["points"] != null && !seen.Add(what + j["points"].Stringify())); if (n > 0) said.Items.Add(JsonValue.Of(key + ": " + n + " " + what + " that another new place has as well, made once")); }
                    if (plan["newSites"] != null && plan["newSites"].AsString() == "after" && e["sites"] != null) // NewLanes.cs, SitesAfter
                    {
                        if (e["mounds"] == null) e["mounds"] = JsonValue.NewArray(); int first = 0;
                        foreach (var s in e["sites"].Items) { var m = JsonValue.NewObject(); m["at"] = s["at"]; m["radius"] = s["radius"]; m["level"] = s["height"]; m["ease"] = s["ease"]; m["why"] = JsonValue.Of("the ground of " + s["name"].AsString()); e["mounds"].Items.Insert(first++, m); }
                    }
                    Waiting(key, p, e); SetAdrift(p, e, plan); foreach (var what in new[] { "sites", "mounds", "places", "posts", "afloat", "walks", "landings", "trunks", "climbs", "hollows" }) if (e[what] != null) { if (plan[what] == null) plan[what] = JsonValue.NewArray(); plan[what].Items.AddRange(e[what].Items); }
                    if (e["roads"] != null) foreach (var r in e["roads"].Items) { var kinds = plan["roads"]["kinds"]; if (kinds[r["kind"].AsString()] == null) said.Items.Add(JsonValue.Of(key + ": no road of kind " + r["kind"].AsString() + " here")); else plan["roads"]["list"].Items.Add(r); }
                }
                joined.Items.Add(p);
            }
            if (joined.Items.Count > 0) plan[Joined] = joined; if (owed.Items.Count > 0) plan[Owed] = owed;
            var none = JsonValue.NewObject(); foreach (var u in unmade) none[u.Key] = JsonValue.Of(u.Value); plan[Lacks] = none; unmade.Clear(); foreach (var u in before) unmade[u.Key] = u.Value; // every land's plan is joined at once, and each is told of when it is built
        }

        /// <summary>Every kit piece there is by now, with how wide, deep and high it is: read where Blender leaves them, since the kit is copied in later than this.</summary>
        static readonly Dictionary<string, Vector3> ready = new Dictionary<string, Vector3>(); static readonly HashSet<string> unplaced = new HashSet<string>();
        static void ReadySizes()
        {
            ready.Clear(); string path = "../../art/models/steam/kit/kit.json"; if (!File.Exists(path)) return;
            foreach (var v in JsonValue.Parse(File.ReadAllText(path))["variants"].Items) ready[v["name"].AsString()] = new Vector3(Num(v, "w", 6f), Num(v, "d", 6f), Mathf.Max(1f, Num(v, "storeys", 1f)) * 3.6f);
        }
        static bool Made(string model) { return ready.Count == 0 || ready.ContainsKey(model) || Older(model); }
        /// <summary>The houses from before the kit, which a place may name too: the inn has a counter, a gallery and guests of its own.</summary>
        static bool Older(string model) { return model == "inn" || model == "teahouse" || model == "restaurant"; }

        /// <summary>One of the three lists of what the seven sects, the towns and the small orders are to have in this land, by id.</summary>
        static Dictionary<string, JsonValue> Listed(string file, string id)
        {
            var by = new Dictionary<string, JsonValue>(); string path = "../../shared/world/" + file + ".json"; if (!File.Exists(path)) return by;
            foreach (var j in JsonValue.Parse(File.ReadAllText(path))["places"].Items) if (j["land"].AsString() == id) { string key = j["id"].AsString(); by[key.Substring(key.IndexOf(':') + 1)] = j; }
            return by;
        }

        /// <summary>The places a plan asks for, each once: by their own ids, or many by one word.</summary>
        static List<string> Wanted(JsonValue asked, JsonValue all, Dictionary<string, JsonValue> districts, Dictionary<string, JsonValue> towns, Dictionary<string, JsonValue> orders)
        {
            var list = new List<string>(); System.Action<string> add = k => { if (!list.Contains(k)) list.Add(k); };
            foreach (var a in asked.Items)
            {
                string key = a.AsString(); if (key == null) continue; key = key.Substring(key.IndexOf(':') + 1);
                if (key == "all") { foreach (string k in all.Keys) add(k); foreach (string k in districts.Keys) add(k); }
                else if (key == "towns") foreach (string k in towns.Keys) add(k);
                else if (key == "orders") foreach (string k in orders.Keys) add(k);
                else if (key == "sects" || all[key] == null && !districts.ContainsKey(key) && districts.Values.Any(d => d["sect"].AsString() == key)) { foreach (var d in districts) if (key == "sects" || d.Value["sect"].AsString() == key) add(d.Key); }
                else add(key);
            }
            return list;
        }

        /// <summary>What the layout left waiting for its model: put down just where it says, now that there is one. What there is still none for is counted, and told in one line.</summary>
        static void Waiting(string key, JsonValue p, JsonValue e)
        {
            foreach (var what in new[] { "places", "posts", "afloat" }) if (e[what] != null) e[what].Items.RemoveAll(j => { if (j["model"] == null || Made(j["model"].AsString())) return false; Unmade(j["model"].AsString()); return true; });
            if (e["climbs"] != null) foreach (var c in e["climbs"].Items) foreach (var s in c["steps"].Items) if (!Made(s["model"].AsString())) Unmade(s["model"].AsString());
            if (e["waiting"] == null) return; int n = 0; string name = p["name"] != null ? p["name"].AsString() : key;
            foreach (var j in e["waiting"].Items)
            {
                string model = InsteadOf(j["model"].AsString()); if (!ready.ContainsKey(model)) { Unmade(model); continue; } if (model != j["model"].AsString()) { j["model"] = JsonValue.Of(model); var own = JsonValue.NewArray(); own.Items.Add(JsonValue.Of(ready[model].x)); own.Items.Add(JsonValue.Of(ready[model].y)); own.Items.Add(JsonValue.Of(ready[model].z)); j["size"] = own; }
                var o = JsonValue.NewObject(); bool wet = j["on"] != null && j["on"].AsString() == "water"; string into = wet ? "afloat" : "places"; o["model"] = j["model"]; o["facing"] = JsonValue.Of(Num(j, "facing", 180f)); o[wet ? "at" : "near"] = j["near"];
                if (!wet) { o["id"] = JsonValue.Of(key + "Late" + ++n); o["name"] = JsonValue.Of(name); o["size"] = j["size"]; o["exact"] = JsonValue.Of(true); }
                if (e[into] == null) e[into] = JsonValue.NewArray(); e[into].Items.Add(o);
            }
        }

        /// <summary>What a sect's district is to have and its layout does not: to be found room for by dice of its own (DistrictHouses).</summary>
        static void Owe(JsonValue owed, JsonValue d, JsonValue p)
        {
            var need = d["buildings"]; if (need == null || !need.IsObject) return; var e = p != null ? p["entries"] : null; JsonValue left = null;
            foreach (string model in need.Keys)
            {
                if (model.StartsWith("boardwalk")) continue; // lengths of a walk, which the layout lays over the water: counted as houses, twenty of them stood about the Blood Moon's dry ground
                int n = (int)need[model].Number; if (e != null) foreach (var what in new[] { "places", "posts", "afloat", "waiting" }) if (e[what] != null) n -= e[what].Items.Count(j => j["model"] != null && j["model"].AsString() == model);
                if (n <= 0) continue; if (left == null) left = JsonValue.NewObject(); left[model] = JsonValue.Of(n);
            }
            if (left == null) return; var o = JsonValue.NewObject(); o["id"] = d["id"]; o["name"] = d["name"]; o["at"] = d["at"]; o["reach"] = JsonValue.Of(Num(d, "reach", 60f)); o["buildings"] = left; owed.Items.Add(o);
        }

        /// <summary>What the ground of a district is taken up by, for a house of this size: how much of it is built on or kept, road or water, too steep, or open yet too near to something.</summary>
        static string WhyFull(Vector2 c, float reach, float size, float rise)
        {
            int all = 0, taken = 0, wet = 0, steep = 0, open = 0; float h = size * 0.5f;
            for (float x = -reach; x <= reach; x += 4f) for (float z = -reach; z <= reach; z += 4f)
                {
                    if (x * x + z * z > reach * reach) continue; all++; var p = c + new Vector2(x, z); int k = Cell(p.x, p.y);
                    if (roadAt[k] > 0.2f || WaterHere(p.x, p.y)) { wet++; continue; } if (used[k] != 0 || !Owns(p)) { taken++; continue; }
                    float lo = float.MaxValue, hi = float.MinValue; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { float y = Hat(p.x + i * h, p.y + j * h); lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y); }
                    if (hi - lo > rise) steep++; else open++;
                }
            System.Func<int, string> of = n => (100f * n / Mathf.Max(1, all)).ToString("0") + "%"; return of(taken) + " taken, " + of(wet) + " road or water, " + of(steep) + " too steep, " + of(open) + " open but too near to something";
        }

        /// <summary>The houses of the sects' districts that no layout has a place for: on open, level ground within the district, each district by its own dice, after everything else in the land. A piece of which one stands within the district already is not put up again.</summary>
        static void DistrictHouses()
        {
            var owed = land.plan[Owed]; if (owed == null) return; int put = 0, stood = 0; var full = new List<string>();
            foreach (var d in owed.Items)
            {
                int seed = 4111; foreach (char ch in d["id"].AsString()) seed = unchecked(seed * 31 + ch); var rnd = new System.Random(seed & 0x7fffffff); var c = U(EN(d["at"])); float reach = Num(d, "reach", 60f);
                foreach (string model in d["buildings"].Keys)
                {
                    int n = (int)d["buildings"][model].Number, there = feet.Count(f => f.model == Drawn + model && (f.c - c).sqrMagnitude < reach * reach * 1.7f); stood += Mathf.Min(n, there); n -= there; if (n <= 0) continue;
                    if (!ready.ContainsKey(model)) { for (int i = 0; i < n; i++) Unmade(model); continue; } var s = ready[model]; int missed = 0;
                    for (int i = 0; i < n; i++) if (Raise(model, "shrine", s.x, s.y, s.z, c, 6f, reach, 2.2f, rnd, null, null, false) != null) put++; else missed++;
                    if (missed > 0) full.Add(d["name"].AsString() + ": " + model + (missed > 1 ? " x" + missed : "") + " (" + WhyFull(c, reach, Mathf.Max(s.x, s.y), 2.2f) + ")");
                }
            }
            report.Add("The sects' districts, beyond their layouts: " + put + " buildings put up, " + stood + " stood already" + (full.Count > 0 ? "; NO ROOM for " + string.Join(", ", full.ToArray()) : ""));
        }

        static IEnumerable<JsonValue> SpotRuns() { if (HasSpots) foreach (var p in land.plan[Joined].Items) if (p["run"] != null) yield return p["run"]; }

        /// <summary>
        /// No trunk before a new place's front door, nor on top of whoever stands there: the woods come last and only knew to keep 3 m from a wall
        /// (a bamboo grove hid the door of the Tipsy Heron). Those who like it so stay in the wood: only what is within a step or two of them is open.
        /// </summary>
        static void OpenSpots()
        {
            if (!HasSpots || kept == null) return; int doors = 0, stands = 0; var open = new List<KeyValuePair<Vector2, float>>();
            foreach (var run in SpotRuns())
            {
                if (run["rooms"] != null) foreach (string id in run["rooms"].Keys)
                    {
                        var r = run["rooms"][id]; var c = U(EN(r.IsArray ? r : r["at"])); KitPick at = null; foreach (var k in kitPicks) if ((k.f.c - c).sqrMagnitude < 4f) { at = k; break; } if (at == null) continue;
                        float hw, hd, walk; PickSize(at, out hw, out hd, out walk); var n = FwdOf(at.yaw); ClearView(at.f.c + n * hd, n, 13f); for (float t = 0f; t < 6f; t += 1.5f) open.Add(new KeyValuePair<Vector2, float>(at.f.c + n * (hd + t), 2.2f)); doors++;
                    }
                if (run["people"] != null) foreach (var who in run["people"].Items) if (who["day"] != null) foreach (var part in who["day"].Items)
                            if (part["at"] != null) { var c = U(EN(part["at"])); stands++; open.Add(new KeyValuePair<Vector2, float>(c, 1.6f)); for (float x = -2.8f; x <= 2.8f; x += 0.7f) for (float z = -2.8f; z <= 2.8f; z += 0.7f) if (x * x + z * z < 7.9f) kept[Cell(c.x + x, c.y + z)] = true; }
            }
            foreach (var c in Courts()) { open.Add(new KeyValuePair<Vector2, float>(c, CourtWide)); for (float x = -CourtWide; x <= CourtWide; x += 0.7f) for (float z = -CourtWide; z <= CourtWide; z += 0.7f) if (x * x + z * z < CourtWide * CourtWide) kept[Cell(c.x + x, c.y + z)] = true; }
            // Ground the plan calls open, [east, north, radius]: a meadow road is no bamboo wood (the goose drover stood in the thick of one).
            if (land.plan["openGround"] != null) foreach (var g in land.plan["openGround"].Items) { var c = U(EN(g)); float r = (float)g.Items[2].Number; open.Add(new KeyValuePair<Vector2, float>(c, r)); for (float x = -r; x <= r; x += 0.7f) for (float z = -r; z <= r; z += 0.7f) if (x * x + z * z < r * r) kept[Cell(c.x + x, c.y + z)] = true; }
            int felled = plants.RemoveAll(p => p.model.StartsWith("trees/") && open.Exists(o => (new Vector2(p.at.x, p.at.z) - o.Key).sqrMagnitude < o.Value * o.Value));
            report.Add("  room kept in the woods before " + doors + " doors of the new places and round " + stands + " spots people stand at" + (felled > 0 ? "; " + felled + " trees of the yards felled there" : ""));
        }

        /// <summary>The Foothills' lone places are built by hand (Places), so the houses of new places there are put down after them. Everywhere else they are in the plan's own list.</summary>
        static void SpotsAfterPlaces()
        {
            if (!HasSpots) return; OnPosts(); Boardwalks(); WalkSteps();
            if (land.plan["places"] != null) foreach (var j in land.plan["places"].Items) if (j["exact"] != null) Exactly(j);
        }

        /// <summary>
        /// Ground worn bare by feet: from the end of a new place's own lane to its doors, and before each door; and what the plan calls worn ("worn": [{ "points" or "at", "half": how wide to
        /// each side, "soil": how bare, 0 to 1 }]). An inn everybody comes to stood in an unbroken lawn, and the path to a school ended behind its gate.
        /// </summary>
        static void WornGround()
        {
            int doors = 0; float metres = 0f; var plans = land.plan["worn"];
            if (HasSpots) foreach (var p in land.plan[Joined].Items)
                {
                    var e = p["entries"]; if (e == null || e["places"] == null) continue; var from = new List<Vector2>();
                    if (e["roads"] != null) foreach (var r in e["roads"].Items) { var pts = r["points"].Items; if (pts.Count > 0) from.Add(U(EN(pts[pts.Count - 1]))); }
                    foreach (var j in e["places"].Items)
                    {
                        if (j["room"] == null || j["y"] != null) continue; var c = U(EN(j["near"])); var front = (U(Bearing(Num(j, "facing", 180))) - U(Vector2.zero)).normalized; float deep = Floats(j["size"])[1] * 0.5f; bool chief = j["of"] == null;
                        var door = c + front * (deep + 1f); Wear(door, door + front * 1.5f, chief ? 3.2f : 1.8f, chief ? 0.9f : 0.7f); doors++; if (from.Count == 0) continue;
                        var near = from.OrderBy(q => (q - door).sqrMagnitude).First(); float far = Vector2.Distance(near, door); if (far > 60f) continue; Wear(near, door + front, chief ? 1.5f : 0.9f, chief ? 0.9f : 0.65f); metres += far;
                    }
                }
            foreach (var c in Courts()) Wear(c, c, CourtWide * 0.8f, 0.7f);
            if (plans != null) foreach (var j in plans.Items)
                {
                    float half = Num(j, "half", 1.5f), soil = Num(j, "soil", 0.9f); if (j["at"] != null) { var c = U(EN(j["at"])); Wear(c, c, half, soil); continue; }
                    var pts = j["points"].Items; for (int i = 1; i < pts.Count; i++) { Vector2 a = U(EN(pts[i - 1])), b = U(EN(pts[i])); Wear(a, b, half, soil); metres += Vector2.Distance(a, b); }
                }
            if (doors > 0 || plans != null) report.Add("  ground worn bare before " + doors + " doors of the new places, and " + metres.ToString("0") + " m of footpath to them");
        }
        const float CourtWide = 9f;
        /// <summary>The middles of the new places built round a yard: trodden earth, and no tree in it (bamboo stood before the Tipsy Heron's door, in a lawn).</summary>
        static List<Vector2> Courts()
        {
            var all = new List<Vector2>(); if (!HasSpots) return all;
            foreach (var p in land.plan[Joined].Items) { var e = p["entries"]; if (p["shape"] == null || p["shape"].AsString() != "court" || e == null || e["places"] == null) continue; var sum = Vector2.zero; int n = 0; foreach (var j in e["places"].Items) { sum += U(EN(j["near"])); n++; } if (n > 1) all.Add(sum / n); }
            return all;
        }

        /// <summary>A strip of it, its edge uneven. Never on a road, in water, or where a bed or a field is.</summary>
        static void Wear(Vector2 a, Vector2 b, float half, float soil)
        {
            float far = half + 1.6f; Vector2 lo = Vector2.Min(a, b), hi = Vector2.Max(a, b);
            for (float x = Mathf.Floor(lo.x - far); x <= hi.x + far; x++) for (float z = Mathf.Floor(lo.y - far); z <= hi.y + far; z++)
                {
                    int k = Cell(x, z); if (!float.IsNaN(waterAt[k]) || roadAt[k] > 0.2f) continue; var q = new Vector2(x, z);
                    float off = SegDist(q, a, b) + (Mathf.PerlinNoise(x / 2.7f + 11f, z / 2.7f + 5f) - 0.5f) * 1.4f, w = soil * (1f - Mathf.SmoothStep(0, 1, (off - half * 0.7f) / (half * 0.3f + 1f))); if (w > soilAt[k]) soilAt[k] = w;
                }
        }

        /// <summary>What the game reads of them while it runs.</summary>
        static void SpotsOn(Land me)
        {
            FindParts(); if (land.plan[Lacks] != null) foreach (string k in land.plan[Lacks].Keys) { int n; unmade.TryGetValue(k, out n); unmade[k] = n + (int)land.plan[Lacks][k].Number; }
            var list = new List<Land.Spot>();
            foreach (var run in SpotRuns())
            {
                float wide; var kept = run.DeepCopy(); kept.Remove("crowd"); kept.Remove("moves"); kept.Remove("ropes"); var at = School.Middle(kept, out wide); string id = run["spot"].AsString(); var p = land.plan[Joined].Items.Find(o => o["run"] == run); float reach = Mathf.Max(Num(p, "reach", 40f), Num(p, "needsReach", 0f)); var stands = OnGround(U(EN(p["at"])));
                var down = downs.Find(d => d.place == id); if (down != null && Level2(down.at, stands) > reach) { stands = down.at; at = Vector3.zero; } // all of it is under water: one comes to it by its way down
                kept["pivot"] = Two(U(EN(p["at"]))); Moving_(run, kept, id); var way = down != null && stands == down.at ? null : WayIn(p, run); if (way != null) kept["wayIn"] = way; else report.Add("  " + id + ": no dry, level, open ground found to come in by: whoever is brought there is set down where the game finds room");
                if (at == Vector3.zero) { if (!HasCavern(id)) { report.Add("  " + id + ": NOBODY AND NOTHING in it"); continue; } at = stands; wide = reach; }
                list.Add(new Land.Spot { id = id, at = at, wide = wide, stands = stands, reach = reach, nears = Mathf.Max(200f, wide + 130f), run = kept.Stringify() });
            }
            me.spots = list.ToArray(); me.landings = Landings(); if (land.plan[Notes] != null) foreach (var n in land.plan[Notes].Items) report.Add("  new places: " + n.AsString());
            if (unmade.Count > 0) report.Add("  new places: NO MODEL YET, left out: " + string.Join(", ", unmade.Select(u => u.Value > 1 ? u.Key + " x" + u.Value : u.Key).ToArray()));
            if (unplaced.Count > 0) report.Add("  new places: things that come and go, NOT PUT DOWN because the layout names no model or the kit has none: " + string.Join(", ", unplaced.OrderBy(u => u, System.StringComparer.Ordinal).ToArray()));
            unmade.Clear(); unplaced.Clear(); if (list.Count > 0) report.Add("New places switched on: " + string.Join(", ", list.Select(s => s.id.Substring(s.id.IndexOf(':') + 1)).ToArray()));
        }

        static JsonValue Two(Vector2 at) { var a = JsonValue.NewArray(); a.Items.Add(JsonValue.Of(-at.x)); a.Items.Add(JsonValue.Of(-at.y)); return a; }

        /// <summary>
        /// Where one is set down who is brought to a place by somebody (Crossing.cs): `[[east, north, height, yaw], ...]`, the best first. The layout's own ("arrive": { at, facing, up }) comes before all;
        /// then along the way in and a little to each side of it, from the edge of the place towards its middle: dry, nearly level, off the road, and out of every house. They look at the place.
        /// </summary>
        static JsonValue WayIn(JsonValue p, JsonValue run)
        {
            var ways = JsonValue.NewArray(); System.Action<Vector2, float, float> add = (q, up, yaw) => { var on = OnFloor(q, up); var a = Two(q); a.Items.Add(JsonValue.Of(on.y)); a.Items.Add(JsonValue.Of(Mathf.Repeat(yaw, 360f))); ways.Items.Add(a); };
            var own = run["arrive"] ?? p["arrive"]; if (own != null && own["at"] != null) add(U(EN(own["at"])), Num(own, "up", 0f), Num(own, "facing", 0f) + 180f);
            var c = U(EN(p["at"])); float reach = Mathf.Clamp(Num(p, "reach", 40f), 12f, 90f), from = Num(p, "wayIn", 180f) + 180f;
            foreach (float aside in new[] { 0f, 20f, -20f, 45f, -45f, 90f, -90f, 135f, -135f, 180f })
                for (float r = reach; r > 3f && ways.Items.Count < 4; r -= 2.5f)
                {
                    var out_ = FwdOf(from + aside); var q = c + out_ * r; if (q.x < X0 + 12 || q.y < Z0 + 12 || q.x > X0 + FW - 12 || q.y > Z0 + FH - 12 || !Clear(q, 1.4f, null)) continue;
                    add(q, 0f, Mathf.Atan2(-out_.x, -out_.y) * Mathf.Rad2Deg); break; // one from each side is enough
                }
            return ways.Items.Count > 0 ? ways : null;
        }

        /// <summary>A place that moves (School.Roams.cs) takes its nameless people with it, so they are not of the land's crowd but of the place. A stop the plan says too little of is told.</summary>
        static void Moving_(JsonValue run, JsonValue kept, string id)
        {
            var stops = run["stops"]; if (stops == null || !stops.IsObject) return;
            foreach (string k in stops.Keys) { var at = stops[k]["at"]; if (at == null) { report.Add("  " + id + ": the stop " + k + " has no `at`: it will stand where it was laid out"); continue; } var c = U(EN(at)); if (!Clear(c, 1f, null)) report.Add("  " + id + ": the middle of the stop " + k + " is wet, steep, on a road or in a house: look at it"); }
            if (run["crowd"] == null) return; if (kept["people"] == null) kept["people"] = JsonValue.NewArray();
            foreach (var j in run["crowd"].Items) { var o = j.DeepCopy(); o.Remove("id"); kept["people"].Items.Add(o); }
        }

        /// <summary>All of a place that is there or not by what the engine says: what the player did ("changed"), what stands only at one of its stops, and the kit's pieces for what is kept there ("kept", Kept.cs).</summary>
        static IEnumerable<JsonValue> ComesAndGoes(JsonValue run)
        {
            if (run["changed"] != null) foreach (var j in run["changed"].Items) { if (j["stop"] == null) { yield return j; continue; } var o = j.DeepCopy(); o["id"] = JsonValue.Of("stop:" + j["stop"].AsString()); yield return o; }
            if (run["kept"] != null) foreach (string k in run["kept"].Keys) { var j = run["kept"][k]; if (!j.IsObject || j["model"] == null) continue; var o = j.DeepCopy(); o["id"] = JsonValue.Of("kept." + k); yield return o; }
            foreach (var o in Motioned(run)) yield return o;
        }

        /// <summary>The pieces that are only there to move ("motions" with a `model` or a `kind`, Scripts/Game/School.Moves.cs). One with neither names a thing that comes and goes already; several rows of one piece put it down once, by the first.</summary>
        static IEnumerable<JsonValue> Motioned(JsonValue run)
        {
            if (run["motions"] == null) yield break; var had = new HashSet<string>();
            foreach (var j in run["motions"].Items) { if (j["piece"] == null || j["model"] == null && j["kind"] == null || !had.Add(j["piece"].AsString())) continue; var o = j.DeepCopy(); o["id"] = JsonValue.Of("motion:" + j["piece"].AsString()); yield return o; }
        }

        /// <summary>Where each landing of the plan's ferries came to stand (FerryTile).</summary>
        static readonly Dictionary<string, Vector3> landed = new Dictionary<string, Vector3>();

        static Land.Landing[] Landings()
        {
            var list = new List<Land.Landing>(); var ferries = land.plan["ferries"];
            if (ferries != null) foreach (var j in ferries.Items)
            {
                Vector3 at; string id = j["id"].AsString(), name = null; if (!landed.TryGetValue(id, out at)) continue;
                foreach (var o in ferries.Items) if (o["to"].AsString() == id) name = o["where"].AsString(); // what the boats that come here call it
                if (name == null) { Place best = null; foreach (var p in places) if (best == null || (p.c - new Vector2(at.x, at.z)).sqrMagnitude < (best.c - new Vector2(at.x, at.z)).sqrMagnitude) best = p; name = best != null ? "the landing by " + best.name : land.title; }
                list.Add(new Land.Landing { id = id, name = name, at = at, facing = Num(j, "facing", 0) + 180f });
            }
            if (land.plan["landings"] != null) foreach (var j in land.plan["landings"].Items) { if (list.Exists(l => l.id == j["id"].AsString())) { report.Add("  a landing told twice, kept once: " + j["id"].AsString()); continue; } var c = U(EN(j["at"])); list.Add(new Land.Landing { id = j["id"].AsString(), name = j["name"].AsString(), at = OnGround(c, 0.05f), facing = Num(j, "facing", 0) + 180f }); if (j["hidden"] != null && j["hidden"].Bool) Hide(list[list.Count - 1]); }
            foreach (var same in list.GroupBy(l => l.name).Where(g => g.Count() > 1).ToList()) report.Add("  two landings of one name: " + same.Key);
            return list.ToArray();
        }

        /// <summary>A landing nobody is told of until they have been there. The field is the client's (Land.cs, OwnBoat.Choose): until it has one, the report says that the landing shows.</summary>
        static void Hide(Land.Landing l)
        {
            var f = typeof(Land.Landing).GetField("hidden"); if (f != null) f.SetValue(l, true); else report.Add("  " + l.id + " is to be a secret, and OwnBoat LISTS IT: Land.Landing has no `hidden` yet");
        }

        /// <summary>The nameless people of the new places, after everybody else and with their own dice, so that nobody who already stands in the land moves for them.</summary>
        static void SpotPeople()
        {
            if (!HasSpots) return; FindParts(); int first = folk.Count, asked = 0; var strange = new HashSet<string>();
            foreach (var run in SpotRuns())
            {
                if (run["crowd"] == null || run["stops"] != null) continue; string id = run["spot"].AsString(); int seed = 9007; foreach (char ch in id) seed = unchecked(seed * 31 + ch); var rnd = new System.Random(seed & 0x7fffffff); int drill = -1; // each place its own: one switched on later moves nobody of another
                foreach (var j in run["crowd"].Items)
                {
                    asked++; string look = j["look"].AsString(), does = j["does"] != null ? j["does"].AsString() : "stands"; if (does == "sleeps") continue; if (lookNames.IndexOf(look) < 0) { strange.Add(look); continue; }
                    float from = j["hours"] != null ? (float)j["hours"].Items[0].Number : 0f, until = j["hours"] != null ? (float)j["hours"].Items[1].Number : 0f, up = Num(j, "up", 0f); var way = j["walk"];
                    if (way != null && way.Items.Count > 1)
                    {
                        // Along it and back: the round has to close.
                        var pts = new List<Vector3>(); foreach (var q in way.Items) pts.Add(OnFloor(U(EN(q)), up)); for (int i = pts.Count - 2; i >= 0; i--) pts.Add(pts[i]);
                        AddPerson(look, Crowd.Act.Stroll, rnd, 0f, from, until, false, Often(pts)); continue;
                    }
                    if (j["at"] == null) continue; var act = does == "sits" ? Crowd.Act.Sit : does == "kneels" ? Crowd.Act.Crouch : does == "works" ? Crowd.Act.Lift : does == "drills" ? Crowd.Act.Drill : Crowd.Act.Wait;
                    AddPerson(look, act, rnd, Num(j, "facing", 0f) + 180f, from, until, false, OnFloor(U(EN(j["at"])), up));
                    if (act == Crowd.Act.Drill) { if (drill < 0) drill = folk.Count - 1; var one = folk[folk.Count - 1]; one.with = drill; folk[folk.Count - 1] = one; } // all by the first one's count
                }
            }
            report.Add("People of the new places, without names: " + (folk.Count - first) + " of " + asked + (strange.Count > 0 ? "; NO FIGURE for " + string.Join(", ", strange.ToArray()) : ""));
        }

        /// <summary>In each tile, the objects that are there or not by what the player did. One needs a `model` in the plan to be put down.</summary>
        static void SpotTile(int a, int b)
        {
            FindParts();
            foreach (var run in SpotRuns())
            {
                foreach (var j in ComesAndGoes(run))
                {
                    if (j["inside"] != null) continue; /* Below */ if (j["moves"] != null) continue; /* DriftTile */ string id = run["spot"].AsString() + " " + j["id"].AsString(), kind = j["kind"] != null ? j["kind"].AsString() : ""; if (j["at"] == null) { unplaced.Add(id); continue; } var c = U(EN(j["at"])); if (!InTile(c, a, b)) continue;
                    var v = AnyPiece(j); string plant = v == null && j["model"] != null && j["model"].AsString().StartsWith("trees/") ? j["model"].AsString() : null; bool made = v == null && j["model"] == null && System.Array.IndexOf(Changed.Kinds, kind) >= 0; if (v == null && !made && (plant == null || PlantOf(plant) == null)) { unplaced.Add(id + (kind.Length > 0 ? " (" + kind + ")" : "")); continue; }
                    float y = Hat(c.x, c.y) + Num(j, "up", 0f); if (j["on"] != null && j["on"].AsString() == "water") { float level = waterAt[Cell(c.x, c.y)]; y = (float.IsNaN(level) ? SeaLevel : level) + Num(j, "up", 0f); }
                    var stands = new Vector3(c.x, y, c.y); Vector3 opening; if (made && kind.StartsWith("smoke") && SmokeFrom(j, c, out opening)) stands = opening; // LandSmoke.cs
                    var root = new GameObject("Changed " + id); root.transform.position = stands;
                    if (made) { root.transform.rotation = Quaternion.Euler(0, Num(j, "facing", 0f) + 180f, 0); var by = root.AddComponent<Changed>(); by.place = run["spot"].AsString(); by.id = j["id"].AsString(); by.kind = kind; by.up = Num(j, "up", 0f); continue; }
                    if (plant != null) { Sprout(root, plant, Num(j, "high", 5f), Num(j, "facing", 0f) + 180f, run["spot"].AsString(), j["id"].AsString()); continue; }
                    var go = Come(root, v, Num(j, "facing", 0f) + 180f, run["spot"].AsString(), j["id"].AsString()); // it comes and goes
                    if (v.name == "ferryBell" || v.name == "saucepan" || v.name == "ladderBellSwing") Bell(go.AddComponent<Moving>()); // hung up, it swings
                }
            }
        }

        /// <summary>A plant that is there or not by what the player did, or that moves by the plan ("model": "trees/bamboo", "high" metres). It stands as the land's own do (GardenTile), but no wind bends it: among canes that all stir, the still one has to be still.</summary>
        static void Sprout(GameObject root, string model, float high, float yaw, string place, string id)
        {
            var m = PlantOf(model); var go = new GameObject(model.Substring(model.LastIndexOf('/') + 1)); go.transform.SetParent(root.transform, false); float s = high / Mathf.Max(0.01f, m.box.size.y);
            go.transform.localRotation = Quaternion.Euler(0, yaw, 0); go.transform.localScale = Vector3.one * s;
            for (int i = 0; i < m.meshes.Count; i++)
            {
                var c = new GameObject("mesh", typeof(MeshFilter), typeof(MeshRenderer)); c.transform.SetParent(go.transform, false); var src = m.places[i];
                c.transform.localPosition = src.position - Vector3.up * m.box.min.y; c.transform.localRotation = src.rotation; c.transform.localScale = src.lossyScale; c.GetComponent<MeshFilter>().sharedMesh = m.meshes[i];
                var mats = new Material[m.mats[i].Length]; for (int k = 0; k < mats.Length; k++) mats[k] = Windless(m.mats[i][k]); c.GetComponent<MeshRenderer>().sharedMaterials = mats;
            }
            var col = go.AddComponent<CapsuleCollider>(); col.radius = 0.15f / s; col.height = Mathf.Min(high, 3f) / s; col.center = new Vector3(0, col.height * 0.5f, 0);
            var it = root.AddComponent<Changed>(); it.place = place; it.id = id;
        }

        /// <summary>The same material, with no bend of the trunk and no flutter of the leaves in it (Stir.hlsl).</summary>
        static Material Windless(Material src)
        {
            if (src == null || src.shader.name != "AscendantDao/Snowy") return src; string path = PlantMats + src.name + " windless.mat"; var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(src); AssetDatabase.CreateAsset(m, path); } else { m.shader = src.shader; m.CopyPropertiesFromMaterial(src); }
            m.SetTextureOffset("_DetailAlbedoMap", new Vector2(0f, src.GetTextureOffset("_DetailAlbedoMap").y)); m.SetFloat("_ClearCoatSmoothness", 0f); EditorUtility.SetDirty(m); return m;
        }
    }
}
