// What a kit piece says of itself beyond its walls (`points`, `rods`, `perches`: art/blender/steamkit, KitStreet.cs), put to use in the new
// places of a land: the wheels, bells, gates and cars that move (Scripts/Game/Moving.cs), the lamps, the ropes, the iron rods and the
// perches. Only a land with new places switched on has any of it. Known pieces get their parts by themselves (Known). A layout may also say:
//
//   an "at" (or a point of a "walk" or a "line") as { "on": "<a model's or a place's id>", "point": "seat", "nth": 0 }: that point of the
//             piece as it stands, its height and its way of facing with it. `nth`: the second, third... nearest of that model
//   "moves"   [{ model, at, facing, up, how: turns|swings|rows|bobs|carries|opens, axis: x|y|z, much, seconds, rest, to, ride, against, when }]
//   "ropes"   [{ from, to, sag }], each end as an "at" above, or [E, N, height over the ground]
//   and a ride: "car": "<model>", to say which car it has when the piece it stands by does not
//
// More of this is in docs/world-plan/night/UNITY.md.
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class Mover { public string model; public Vector3 at; public float yaw; public System.Action<Moving> how; }
        sealed class RideLine { public string key, kind, car; public Vector3 a, b; public bool Lift { get { return kind == "lift"; } } public float Off(Vector3 p) { return Mathf.Min(Level2(a, p), Level2(b, p)); } }
        sealed class Tip { public Vector3 at; public float yaw, size; public string bird; }
        static readonly List<Mover> parts = new List<Mover>(); static readonly List<Vector3> partLamps = new List<Vector3>(), partRods = new List<Vector3>(); static readonly List<Tip> perches = new List<Tip>();
        static readonly List<KeyValuePair<Vector3, Vector3>> ropeEnds = new List<KeyValuePair<Vector3, Vector3>>(); static readonly List<float> ropeSags = new List<float>();
        static readonly SortedDictionary<string, int> unmade = new SortedDictionary<string, int>(); // models that something of the new places wants and the kit has not got: told once, by SpotsOn
        static LandPlan partsFor;

        static float Level2(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static void Unmade(string model) { int n; unmade.TryGetValue(model, out n); unmade[model] = n + 1; }

        /// <summary>A point of a piece as it stands in the world, and the way it faces. `feet`: where one stands to be at it, where the piece says.</summary>
        static Vector3 PointAt(KitPick p, KitStreet.KitPoint q, out float yaw, bool feet = false)
        {
            float f = q.face * Mathf.Deg2Rad; var way = Quaternion.Euler(0, p.yaw, 0) * new Vector3((p.mirror ? 1f : -1f) * Mathf.Sin(f), 0, Mathf.Cos(f)); yaw = Mathf.Atan2(way.x, way.z) * Mathf.Rad2Deg; return feet && q.stand != null && q.stand.Length > 2 ? OfPick(p, q.stand[0], q.stand[1], q.stand[2]) : OfPick(p, q.x, q.y, q.z);
        }
        static Vector3 OfPick(KitPick p, float x, float y, float z) { return Matrix4x4.TRS(p.at, Quaternion.Euler(0, p.yaw, 0), new Vector3(p.mirror ? -p.sx : p.sx, HeightOf(p), p.sz)).MultiplyPoint3x4(ToUnity(x, y, z)); }
        static KitStreet.KitPoint PointOf(KitStreet.Variant v, string name) { return v.sockets == null || v.sockets.points == null ? null : System.Array.Find(v.sockets.points, q => q.name == name); }
        static Vector3 InPart(KitStreet.Variant v, string name) { var q = PointOf(v, name); return q == null ? Vector3.zero : ToUnity(q.x, q.y, q.z); }

        // ------------------------------------------------------------ places named by a point

        /// <summary>Every { on, point } in the runs of the new places becomes a place on the map with a height and a way of facing, once the pieces stand.</summary>
        static void Pointed(JsonValue run)
        {
            float wide; var middle = School.Middle(Plain(run), out wide); string id = run["spot"].AsString();
            Points(run, id, middle);
        }
        /// <summary>The run without what is not a pair of numbers yet, so that its middle can be told.</summary>
        static JsonValue Plain(JsonValue run) { var kept = run.DeepCopy(); Strip(kept); return kept; }
        static bool IsPoint(JsonValue j) { return j != null && j.IsObject && j.Has("on") && j.Has("point"); }
        static void Strip(JsonValue j)
        {
            if (j.IsObject) foreach (string k in j.Keys.ToList()) { if (IsPoint(j[k]) || j[k].IsArray && j[k].Items.Exists(IsPoint)) j.Remove(k); else Strip(j[k]); }
            else if (j.IsArray) { j.Items.RemoveAll(q => q.IsObject && (IsPoint(q["at"]) || q["line"] != null && q["line"].IsArray && q["line"].Items.Exists(IsPoint))); foreach (var q in j.Items) Strip(q); }
        }
        static void Points(JsonValue j, string id, Vector3 middle, bool feet = true)
        {
            if (j.IsArray) { foreach (var q in j.Items) Points(q, id, middle, feet); return; }
            if (!j.IsObject) return;
            foreach (string k in j.Keys.ToList())
            {
                var v = j[k]; Vector3 at; float yaw;
                if (IsPoint(v))
                {
                    if (!Find(v, id, middle, feet && k == "at", out at, out yaw)) { j.Remove(k); continue; }
                    j[k] = Pair(at); if (k != "at") j[k].Items.Add(JsonValue.Of(System.Math.Round(at.y - Hat(at.x, at.z), 2))); /* the end of a rope, or where a part goes: with its height */ if (k == "at") { if (j["up"] == null) j["up"] = JsonValue.Of(System.Math.Round(Mathf.Max(0f, at.y - Hat(at.x, at.z)), 2)); if (j["facing"] == null) j["facing"] = JsonValue.Of(System.Math.Round(Mathf.Repeat(yaw + 180f, 360f), 1)); }
                }
                else if (v.IsArray && v.Items.Exists(IsPoint))
                {
                    // A way or a line, some of it by points. A ride has a height for each; a way has one for all, which stays the plan's.
                    var ups = new List<float>(); for (int i = 0; i < v.Items.Count; i++) ups.Add(j["up"] != null && j["up"].IsArray && i < j["up"].Items.Count ? (float)j["up"].Items[i].Number : 0f);
                    for (int i = 0; i < v.Items.Count; i++) if (IsPoint(v.Items[i])) { if (!Find(v.Items[i], id, middle, feet, out at, out yaw)) { v.Items.RemoveAt(i); ups.RemoveAt(i--); continue; } v.Items[i] = Pair(at); ups[i] = Mathf.Max(0f, at.y - Hat(at.x, at.z)); }
                    if (k == "line") { var list = JsonValue.NewArray(); foreach (float u in ups) list.Items.Add(JsonValue.Of(System.Math.Round(u, 2))); j["up"] = list; }
                }
                else Points(v, id, middle, feet && k != "moves" && k != "motions" && k != "ropes" && k != "rides" && k != "changed"); // a part of a machine is at the point itself, a person before it
            }
        }
        static JsonValue Pair(Vector3 at) { var a = JsonValue.NewArray(); a.Items.Add(JsonValue.Of(System.Math.Round(-at.x, 2))); a.Items.Add(JsonValue.Of(System.Math.Round(-at.z, 2))); return a; }

        static bool Find(JsonValue j, string id, Vector3 middle, bool feet, out Vector3 at, out float yaw)
        {
            string on = j["on"].AsString() ?? "", point = j["point"].AsString() ?? ""; int nth = (int)Num(j, "nth", 0f); at = Vector3.zero; yaw = 0f;
            var place = places.Find(p => p.id == on); var from = kitPicks.Where(p => p.v != null && (place != null ? p.f == place.foot : p.v.name == on)); if (middle != Vector3.zero) from = from.OrderBy(p => Level2(p.at, middle));
            var pick = from.Skip(nth).FirstOrDefault(); var q = pick != null ? PointOf(pick.v, point) : null;
            if (q == null) { report.Add("    " + id + ": " + (pick == null ? "no " + on + " stands" : on + " has no point " + point) + ": left out"); return false; }
            at = PointAt(pick, q, out yaw, feet); return true;
        }

        // ------------------------------------------------------------ what moves by itself

        static List<RideLine> RideLines()
        {
            var list = new List<RideLine>();
            foreach (var run in SpotRuns()) if (run["rides"] != null) foreach (var j in run["rides"].Items)
                    {
                        var line = j["line"]; if (line == null || line.Items.Count < 2) continue; int n = line.Items.Count; var up = j["up"]; System.Func<int, Vector3> at = i => OnGround(U(EN(line.Items[i])), up != null && i < up.Items.Count ? (float)up.Items[i].Number : 0f);
                        list.Add(new RideLine { key = run["spot"].AsString() + "." + j["id"].AsString(), kind = j["kind"] != null ? j["kind"].AsString() : "lift", car = j["car"] != null ? j["car"].AsString() : null, a = at(0), b = at(n - 1) });
                    }
            return list;
        }

        static void FindParts()
        {
            if (partsFor == land) return; partsFor = land; parts.Clear(); partLamps.Clear(); partRods.Clear(); perches.Clear(); ropeEnds.Clear(); ropeSags.Clear(); downs.Clear(); if (!HasSpots || kitVars == null) return;
            foreach (var run in SpotRuns()) { Days(run); CrowdInside(run); Pointed(run); } FindDowns(); // LandInsides.cs
            var rides = RideLines(); var cars = new HashSet<string>();
            foreach (var p in kitPicks)
            {
                if (p.v != null && p.v.name == "glassBedFrame") Add("glassBedPanes", p.at, p.yaw, m => { m.much = 0f; }); if (p.v == null || p.v.sockets == null) continue; string m = p.v.name;
                foreach (var t in KitStreet.Rows(m, "rods")) partRods.Add(OfPick(p, t[0], t[1], t[2]));
                foreach (var t in KitStreet.Rows(m, "perches")) perches.Add(new Tip { at = OfPick(p, t[0], t[1], t[2]), yaw = p.yaw, size = t.Length > 3 ? t[3] : 1.5f, bird = m.StartsWith("beastMountainGate") || m.StartsWith("beastDragonNest") ? "thunderEagle" : Hash01(p.f.c, 83) < 0.4f ? "highlandVulture" : "cloudCrane" });
                if (p.v.sockets.points == null) continue; if (m.EndsWith("Open")) m = m.Substring(0, m.Length - 4);
                var ride = rides.Where(r => r.Off(p.at) < 24f).OrderBy(r => r.Off(p.at)).FirstOrDefault();
                foreach (var q in p.v.sockets.points) { float yaw; var at = PointAt(p, q, out yaw); if (q.name.StartsWith("lamp") || q.name.StartsWith("light")) partLamps.Add(at); else Known(p, m, q.name, at, yaw, ride); }
                if (ride != null && cars.Add(ride.key)) if (!CarFor(p, m, ride)) cars.Remove(ride.key);
            }
            foreach (var r in rides) if (r.car != null && !cars.Contains(r.key)) { var way = r.b - r.a; way.y = 0f; Car(r, r.car, r.a, way.sqrMagnitude > 1f ? Mathf.Atan2(way.x, way.z) * Mathf.Rad2Deg : 0f, false, r.a, r.a); }
            Strung("ropeFerryPost", "ropeFerryTower", 160f, 0.9f, "rope"); Strung("goodsStation", "goodsPylon", 220f, 2.2f, "rope0", "rope1");
            foreach (var run in SpotRuns()) Asked(run);
            // One that the layout has put down as a piece of its own stays, and is not put down twice.
            parts.RemoveAll(t => kitPicks.Exists(p => p.v != null && p.v.name == t.model && (p.at - t.at).sqrMagnitude < 9f));
            if (parts.Count + partLamps.Count + partRods.Count + perches.Count + ropeEnds.Count > 0) report.Add("Of the new places' pieces: " + parts.Count + " parts that move, " + partLamps.Count + " lamps, " + ropeEnds.Count + " ropes, " + partRods.Count + " iron rods, " + perches.Count + " perches");
        }

        /// <summary>The parts of the pieces that have some (docs/world-plan/night/MODELS-NORTH.md, SECTS-A.md). A wheel or a drum goes round with the ride beside it, and stands still where there is none.</summary>
        static void Known(KitPick p, string holder, string point, Vector3 at, float yaw, RideLine ride)
        {
            bool lift = holder == "cliffLiftHead" || holder == "basketLiftHead", rope = lift || holder == "ropeFerryPost" || holder == "ropeFerryTower" || holder == "goodsStation" || holder == "drumStand" || holder == "levelSluice"; string key = ride != null ? ride.key : "";
            if (rope && point.StartsWith("wheel")) Add("ropeWheel", at, yaw, m => { m.how = Moving.How.Turns; m.axis = Vector3.right; m.ride = key; m.much = key.Length > 0 ? 80f : 0f; m.against = point == "wheel1"; }); // 80 degrees a metre: a wheel of 0.72 m to its groove
            else if (rope && point == "drum") Add("ropeDrum", at, yaw, m => { m.how = Moving.How.Turns; m.axis = Vector3.right; m.ride = key; m.much = key.Length > 0 ? 130f : 0f; });
            else if (holder == "sightingRingStand" && point == "ring") Add("sightingRing", at, yaw, m => { m.how = Moving.How.Turns; m.axis = Vector3.right; m.much = 1.5f; });
            else if (holder == "whiskerCase" && point == "glass") Add("whiskerGlass", at, yaw, m => { m.much = 0f; }); // it stays where it is
            else if (holder == "ladderBell" && point == "bell") Add("ladderBellSwing", at, yaw, Bell);
            else if (holder == "poisonRaft" && point == "sweep") Add("raftSweep", at, yaw, m => { m.how = Moving.How.Swings; m.axis = Vector3.up; m.much = 5f; m.seconds = 8f; });
            else if (holder == "floatingBarrow" && point == "rudder") Add("barrowRudder", at, yaw, m => { m.how = Moving.How.Swings; m.axis = Vector3.up; m.much = 4f; m.seconds = 13f; });
            else if (holder == "clayOarsman" && point == "hands") Add("barrowOar", at, yaw, m => { m.how = Moving.How.Rows; m.axis = Vector3.up; m.much = 13f; m.seconds = 4.2f; });
            else if (holder == "levelSluice" && point == "gate")
            {
                // Down, until something the player did there raises it: whatever is changed at that place and is called a gate or a sluice.
                float skip; var top = PointOf(p.v, "raise"); var to = top != null ? PointAt(p, top, out skip) : at + Vector3.up * 2.4f; string place = "", when = "";
                foreach (var run in SpotRuns()) if (run["changed"] != null) foreach (var j in run["changed"].Items) { string id = j["id"].AsString() ?? "", low = id.ToLowerInvariant(); if ((low.Contains("gate") || low.Contains("sluice")) && j["at"] != null && Vector2.Distance(U(EN(j["at"])), p.f.c) < 40f) { place = run["spot"].AsString(); when = id; } }
                Add("levelSluiceGate", at, yaw, m => { m.how = Moving.How.Opens; m.from = at; m.to = to; m.seconds = 9f; m.place = place; m.when = when; });
            }
        }
        static void Bell(Moving m) { m.how = Moving.How.Swings; m.axis = Vector3.right; m.much = 2.5f; m.seconds = 3.1f; }
        static void Add(string model, Vector3 at, float yaw, System.Action<Moving> how) { parts.Add(new Mover { model = model, at = at, yaw = yaw, how = how }); }

        /// <summary>The car of the ride that a piece stands at, and the one that goes against it where the piece has two.</summary>
        static bool CarFor(KitPick p, string holder, RideLine r)
        {
            string model = r.car ?? (r.Lift && holder == "cliffLiftHead" ? "cliffLiftCar" : r.Lift && holder == "basketLiftHead" ? "basketLiftBasket" : r.kind == "cable" && (holder == "ropeFerryPost" || holder == "ropeFerryTower") ? "ropeFerryDeck" : r.kind == "cable" && holder == "goodsStation" ? "goodsRopeCar" : null);
            if (model == null) return false; bool low = r.a.y < r.b.y; var bottom = low ? r.a : r.b; float yaw = p.yaw; if (!r.Lift) { var way = r.b - r.a; yaw = Mathf.Atan2(way.x, way.z) * Mathf.Rad2Deg; }
            // Two cars on one rope, only where it goes straight up.
            var other = holder == "cliffLiftHead" && Level2(r.a, r.b) < 4f ? PointOf(p.v, "car1Top") : null; Vector3 high = Vector3.zero; if (other != null) { float skip; high = PointAt(p, other, out skip); }
            var down = new Vector3(high.x, bottom.y, high.z); return Car(r, model, r.a, yaw, other != null, low ? high : down, low ? down : high);
        }

        static bool Car(RideLine r, string model, Vector3 at, float yaw, bool two, Vector3 from, Vector3 to)
        {
            var v = kitVars.Find(k => k.name == model); if (v == null) { Unmade(model); return false; }
            Vector3 stand = InPart(v, "ride"), hang = InPart(v, "hang"); var own = Quaternion.Euler(0, yaw, 0) * stand; string key = r.key;
            Add(model, at - own, yaw, m => { m.how = Moving.How.Car; m.ride = key; m.stand = stand; m.hang = hang; });
            if (two) { var lift = Vector3.up * stand.y; Add(model, from - lift, yaw, m => { m.how = Moving.How.Car; m.against = true; m.ride = key; m.stand = stand; m.hang = hang; m.from = from - lift; m.to = to - lift; }); }
            return true;
        }

        /// <summary>A rope from each piece of a kind to the nearest of its kind that has none from it yet.</summary>
        static void Strung(string one, string two, float most, float sag, params string[] names)
        {
            var all = kitPicks.Where(p => p.v != null && (p.v.name == one || p.v.name == two)).ToList(); if (all.Count < 2) return;
            // From one end of the row, always on to the nearest that is left.
            while (all.Count > 1)
            {
                var at = all.OrderByDescending(p => all.Max(q => Level2(p.at, q.at))).First(); all.Remove(at);
                while (true)
                {
                    var next = all.OrderBy(q => Level2(q.at, at.at)).FirstOrDefault(); if (next == null || Level2(next.at, at.at) > most) break; all.Remove(next);
                    var a = names.Select(n => Named(at, n)).ToArray(); var b = names.Select(n => Named(next, n)).ToArray(); float skip = 0f;
                    if (names.Length == 2 && Vector3.Distance(a[0], b[0]) + Vector3.Distance(a[1], b[1]) > Vector3.Distance(a[0], b[1]) + Vector3.Distance(a[1], b[0]) + skip) { var t = b[0]; b[0] = b[1]; b[1] = t; } // the next one is turned the other way
                    for (int i = 0; i < names.Length; i++) { ropeEnds.Add(new KeyValuePair<Vector3, Vector3>(a[i], b[i])); ropeSags.Add(sag); }
                    at = next;
                }
            }
        }
        static Vector3 Named(KitPick p, string point) { float skip; var q = PointOf(p.v, point); return q != null ? PointAt(p, q, out skip) : p.at + Vector3.up * 3f; }

        /// <summary>What the layout itself asks for.</summary>
        static void Asked(JsonValue run)
        {
            if (run["moves"] != null) foreach (var j in run["moves"].Items)
                {
                    if (j["at"] == null || j["model"] == null) continue; string model = j["model"].AsString(), how = j["how"] != null ? j["how"].AsString() : "", axis = j["axis"] != null ? j["axis"].AsString() : "x"; var at = Asking(j["at"], Num(j, "up", 0f)); var to = j["to"] != null ? Asking(j["to"], Num(j, "upTo", Num(j, "up", 0f))) : at;
                    Moving.How way; if (!System.Enum.TryParse(how, true, out way) || way == Moving.How.Car) { report.Add("    " + run["spot"].AsString() + ": " + model + " moves in no known way: " + how); continue; }
                    string ride = j["ride"] != null ? run["spot"].AsString() + "." + j["ride"].AsString() : "", when = j["when"] != null ? j["when"].AsString() : "", place = run["spot"].AsString(); bool against = j["against"] != null && j["against"].Bool;
                    Add(model, at, Num(j, "facing", 0f) + 180f, m => { m.how = way; m.axis = axis == "y" ? Vector3.up : axis == "z" ? Vector3.forward : Vector3.right; m.much = Num(j, "much", way == Moving.How.Bobs ? 0.06f : 6f); m.seconds = Num(j, "seconds", 5f); m.rest = Num(j, "rest", 6f); m.from = at; m.to = to; m.ride = ride; m.against = against; m.place = place; m.when = when; });
                }
            if (run["ropes"] != null) foreach (var j in run["ropes"].Items) if (j["from"] != null && j["to"] != null) { ropeEnds.Add(new KeyValuePair<Vector3, Vector3>(Asking(j["from"], Num(j, "up", 2f)), Asking(j["to"], Num(j, "up", 2f)))); ropeSags.Add(Num(j, "sag", 0.6f)); }
        }
        static Vector3 Asking(JsonValue at, float up) { return OnGround(U(EN(at)), at.Items.Count > 2 ? (float)at.Items[2].Number : up); }

        // ------------------------------------------------------------ into a tile

        static void PartTile(int a, int b)
        {
            if (!HasSpots) return; FindParts(); System.Func<Vector3, bool> inside = p => InTile(new Vector2(p.x, p.z), a, b); DownTile(inside); PitTile(inside); var corner = new Vector3((a + 0.5f) * Size, 0f, (b + 0.5f) * Size);
            foreach (var t in parts)
            {
                if (!inside(t.at)) continue; var v = kitVars.Find(k => k.name == t.model); if (v == null) { Unmade(t.model); continue; }
                var root = new GameObject("Moving " + t.model); root.transform.SetPositionAndRotation(t.at, Quaternion.Euler(0, t.yaw, 0)); Loose(KitStreet.Place(root.transform, v, kitMat, t.at, t.yaw, false)); t.how(root.AddComponent<Moving>());
            }
            var lamps = partLamps.Where(inside).Select(p => new Vector4(p.x, p.y, p.z, 1f)).ToArray(); if (lamps.Length > 0) new GameObject("Lanterns of the new places").AddComponent<LanternSet>().at = lamps;
            var rods = partRods.Where(inside).ToArray(); if (rods.Length > 0) { var go = new GameObject("Iron rods"); go.transform.position = corner; go.AddComponent<Rods>().tips = rods; }
            var tips = perches.Where(t => inside(t.at)).ToList(); if (tips.Count > 0) { var go = new GameObject("Perches"); go.transform.position = corner; var it = go.AddComponent<Perched>(); it.at = tips.Select(t => new Vector4(t.at.x, t.at.y, t.at.z, t.size)).ToArray(); it.faces = tips.Select(t => t.yaw).ToArray(); it.birds = tips.Select(t => t.bird).ToArray(); }
            Rope rope = null; var ends = new List<Vector3>(); var sags = new List<float>();
            for (int i = 0; i < ropeEnds.Count; i++) if (inside(ropeEnds[i].Key)) { if (rope == null) { rope = new GameObject("Ropes").AddComponent<Rope>(); rope.transform.position = ropeEnds[i].Key; } ends.Add(ropeEnds[i].Key); ends.Add(ropeEnds[i].Value); sags.Add(ropeSags[i]); }
            if (rope != null) { rope.ends = ends.ToArray(); rope.sags = sags.ToArray(); }
        }

        /// <summary>It moves: so it is part of no still batch, and there is nothing of it to run into.</summary>
        static void Loose(GameObject go) { foreach (var t in go.GetComponentsInChildren<Transform>(true)) t.gameObject.isStatic = false; foreach (var c in go.GetComponentsInChildren<Collider>(true)) Object.DestroyImmediate(c); }
    }
}
