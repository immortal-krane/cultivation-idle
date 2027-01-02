// Deep water and rock, out of a region's own plan (Assets/World/Regions/<region>.json):
//
//   "courses"  { id, points [east, north, half width, water level], join [east, north], walls }: a river where the painting
//              has one and the rough world has not. With a `join` it takes the place of that river's own course above there;
//              without one, the place of the whole river of that name, if the world has it.
//              `walls` makes it a gorge: how far back its sides lean, metres for each metre they climb (0.4 is a cliff).
//              Roads go over a gorge from rim to rim.
//   "mounds"   { at, radius, height or level, ease, late (raised after the villages are laid, with its rice terraces: NewLanes.cs) }: a level floor, that much above the ground there or at that height
//   "gates"    { road, at, model }: a gate standing over a road, square across it
using System.Collections.Generic;
using System.Globalization;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static readonly Dictionary<string, float> walled = new Dictionary<string, float>(); // a river that runs in a gorge, and its lean
        static bool[] gorgeAt; // between a gorge's rims

        static bool[] fallAt; // a named fall's own reach, from its lip to the foot of its pool, bank to bank: nothing is led across it
        static bool Gorge(float x, float z) { return gorgeAt != null && gorgeAt[Cell(x, z)]; }
        static bool Fall(float x, float z) { return fallAt != null && fallAt[Cell(x, z)]; }
        /// <summary>What a road has to bridge: water, or a gorge from rim to rim.</summary>
        static bool Gap(float x, float z) { return WaterHere(x, z) || Gorge(x, z); }

        static string River(string id, List<Vector4> pts)
        {
            var c = CultureInfo.InvariantCulture;
            return "{\"id\":\"" + id + "\",\"points\":[" + string.Join(",", pts.ConvertAll(p => "[" + (ox + p.x / step).ToString("0.0000", c) + "," + (oy - p.y / step).ToString("0.0000", c) + "," + (p.z / step).ToString("0.0000", c) + ",0," + p.w.ToString("0.00", c) + "]").ToArray()) + "]}";
        }

        /// <summary>The plan's own rivers among the world's.</summary>
        static void Courses(List<JsonValue> all)
        {
            walled.Clear(); gorgeAt = null; fallAt = null; var list = land.plan["courses"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                string id = j["id"].AsString(); if (j["walls"] != null) walled[id] = Num(j, "walls", 0.45f);
                // Every 8 m along a smooth line through the plan's points; width and level go evenly from one to the next.
                var given = new List<Vector4>(); foreach (var p in j["points"].Items) { var q = p.Items; given.Add(new Vector4((float)q[0].Number, (float)q[1].Number, (float)q[2].Number, (float)q[3].Number)); }
                for (int t = 0; t < 2; t++) { var r = new List<Vector4> { given[0] }; for (int i = 0; i < given.Count - 1; i++) { r.Add(Vector4.Lerp(given[i], given[i + 1], 0.25f)); r.Add(Vector4.Lerp(given[i], given[i + 1], 0.75f)); } r.Add(given[given.Count - 1]); given = r; }
                var pts = new List<Vector4>(); float carry = 0;
                for (int i = 0; i < given.Count - 1; i++) { float len = Vector2.Distance(given[i], given[i + 1]); for (; carry < len; carry += 8f) pts.Add(Vector4.Lerp(given[i], given[i + 1], carry / len)); carry -= len; }
                pts.Add(given[given.Count - 1]);
                if (j["join"] != null)
                {
                    int at = all.FindIndex(r => r["id"].AsString() == id); if (at < 0) throw new System.Exception("no river " + id + " to join");
                    var join = EN(j["join"]); var own = new List<Vector4>(); foreach (var p in all[at]["points"].Items) { var q = p.Items; own.Add(new Vector4(((float)q[0].Number - ox) * step, (oy - (float)q[1].Number) * step, (float)q[2].Number * step, (float)q[4].Number)); }
                    int near = 0; for (int i = 1; i < own.Count; i++) if (Vector2.Distance(own[i], join) < Vector2.Distance(own[near], join)) near = i;
                    pts.AddRange(own.GetRange(near, own.Count - near)); all[at] = JsonValue.Parse(River(id, pts));
                }
                else { int at = all.FindIndex(r => r["id"].AsString() == id); if (at >= 0) all[at] = JsonValue.Parse(River(id, pts)); else all.Add(JsonValue.Parse(River(id, pts))); }
            }
        }

        /// <summary>How far up a gorge's side one is, 0 at the water and 1 at the rim: beds of rock, each with a steep face and a ledge.</summary>
        static float Ledges(float t, float x, float z)
        {
            t = Mathf.Clamp01(t + 0.2f * (Mathf.PerlinNoise(x / 13f + 4.1f, z / 13f + 8.7f) - 0.5f) * Mathf.Clamp01(t * 4f) * Mathf.Clamp01((1f - t) * 4f)) * 4f; int bed = Mathf.Min(3, (int)t);
            return (bed + Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.1f, 0.72f, t - bed))) / 4f;
        }

        /// <summary>
        /// How far before `at` a floor's rows begin. A row that falls half way between two corners of the ground goes to the even one, and so does the next: every other
        /// corner was left out, and the ground of the beast camp's perch stood in ridges a metre wide and up to seven high. Such rows begin a hand's breadth later.
        /// </summary>
        static float EvenStart(float at, float far) { float f = Mathf.Repeat(at - far, 1f); return Mathf.Abs(f - 0.5f) < 0.02f ? far - 0.06f : far; }

        static readonly List<KeyValuePair<JsonValue, HashSet<int>>> ridged = new List<KeyValuePair<JsonValue, HashSet<int>>>();

        /// <summary>
        /// The rows that a mound of today missed. Filled in at once, the oasis's shore road ended a metre further on, and sixteen farmhouses of the Sands stood elsewhere:
        /// so the ground stays as it was until they all stand, and is evened out then, except under them and under the roads.
        /// </summary>
        static void RidgesNow()
        {
            // A missed row takes the height of the rows beside it: the banks, the paths and the shore have been shaped since, and the mound's own height no longer fits.
            int filled = 0; var by = new[] { 1, -1, FW, -FW };
            foreach (var kv in ridged)
            {
                var m = kv.Key; var had = kv.Value; var c = U(EN(m["at"])); float far = Num(m, "radius", 20) + Num(m, "ease", 20); var near = feet.FindAll(f => (f.c - c).magnitude < far + 30f);
                for (int turn = 0; turn < 2; turn++) // rows first, then what lies between two missed rows and two missed columns
                {
                    var to = new List<KeyValuePair<int, float>>();
                    for (float x = -EvenStart(c.x - X0, far); x <= far; x++)
                        for (float z = -EvenStart(c.y - Z0, far); z <= far; z++)
                        {
                            if (new Vector2(x, z).magnitude >= far) continue; int k = Cell(c.x + x, c.y + z); if (had.Contains(k)) continue; float sum = 0f; int n = 0, wet = 0;
                            foreach (int b in by) if (had.Contains(k + b)) { sum += field[k + b]; n++; if (!float.IsNaN(waterAt[k + b])) wet++; } if (n < 2) continue;
                            var p = new Vector2(X0 + k % FW, Z0 + k / FW); if (roadAt[k] > 0.2f || near.Exists(f => FootDist(f, p) < 1f)) { had.Add(k); continue; }
                            to.Add(new KeyValuePair<int, float>(k, sum / n)); if (wet == 0) waterAt[k] = float.NaN; else if (float.IsNaN(waterAt[k])) foreach (int b in by) if (had.Contains(k + b) && !float.IsNaN(waterAt[k + b]) && waterAt[k + b] > sum / n) waterAt[k] = waterAt[k + b];
                        }
                    foreach (var q in to) { field[q.Key] = q.Value; had.Add(q.Key); filled++; }
                }
            }
            if (filled > 0) report.Add("  ridges of today's mounds evened out after the houses: " + filled + " m2"); ridged.Clear();
        }

        static void Mounds()
        {
            ridged.Clear();
            var list = land.plan["mounds"]; if (list == null) return; var after = FloorsAfter(); bool even = HasSpots && land.plan["newFloors"] != null && land.plan["newFloors"].AsString() == "even"; var evened = even ? SpotFloors() : null;
            foreach (var m in list.Items)
            {
                if (m["late"] != null || after.Contains(m) || even && evened.Contains(m)) continue; // after today's houses (NewLanes.cs)
                var c = U(EN(m["at"])); float r = Num(m, "radius", 20), ease = Num(m, "ease", 20), top = m["level"] != null ? Num(m, "level", 0) : Hat(c.x, c.y) + Num(m, "height", 5), far = r + ease, x0 = EvenStart(c.x - X0, far), z0 = EvenStart(c.y - Z0, far);
                HashSet<int> had = null; if ((after.Count > 0 || !HasSpots) && (x0 != far || z0 != far)) { x0 = z0 = far; had = new HashSet<int>(); ridged.Add(new KeyValuePair<JsonValue, HashSet<int>>(m, had)); }
                for (float x = -x0; x <= far; x++)
                    for (float z = -z0; z <= far; z++)
                    {
                        float d = new Vector2(x, z).magnitude - r; if (d >= ease) continue; int k = Cell(c.x + x, c.y + z); if (had != null) had.Add(k);
                        field[k] = Mathf.Lerp(top, field[k], d <= 0 ? 0 : Mathf.SmoothStep(0, 1, d / ease));
                    }
            }
            if (even) foreach (var kv in EvenFloors(evened)) field[kv.Key] = kv.Value; // "newFloors": "even": before the water, as floors under it must be, but each at its own height
        }

        // ------------------------------------------------------------------ gates

        struct RoadGate { public Vector3 at; public float yaw; public string model; public bool night; /* it has leaves that shut by night (LandNightGates.cs) */ }
        static readonly List<RoadGate> gateways = new List<RoadGate>();

        /// <summary>The road comes back past here on another leg, close enough to run into a gate's post.</summary>
        static bool Doubles(Road r, int at) { for (int i = 0; i < r.pts.Count; i++) if (Mathf.Abs(i - at) > 6 && Vector2.Distance(r.pts[i], r.pts[at]) < 9f) return true; return false; }

        static void Gateways()
        {
            gateways.Clear(); var list = land.plan["gates"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                var r = RoadBy(j["road"].AsString()); if (r == null) { report.Add("    no road for a gate: " + j["road"].AsString()); continue; }
                var near = U(EN(j["at"])); int at = 6; for (int i = 6; i < r.pts.Count - 6; i++) if (Vector2.Distance(r.pts[i], near) < Vector2.Distance(r.pts[at], near)) at = i;
                for (int t = 0; t < 60 && at > 8 && (NearBridge(r.pts[at], 12f) || Vector2.Angle(r.pts[at] - r.pts[at - 5], r.pts[at + 5] - r.pts[at]) > 25f || Doubles(r, at) || Gap(r.pts[at].x, r.pts[at].y) || feet.Exists(f => Vector2.Distance(f.c, r.pts[at]) < Mathf.Max(f.w, f.d) * 0.5f + 10f)); t++) at--; // clear of a bridge's end, of a bend, of the road's next leg up a slope and of any house
                var d = (r.pts[at + 4] - r.pts[at - 4]).normalized; var p = r.pts[at]; var g = new RoadGate { at = new Vector3(p.x, r.prof[at], p.y), yaw = YawOfDir(d), model = j["model"].AsString(), night = j["night"] != null && j["night"].Bool }; gateways.Add(g);
                // Its feet stand on level ground at the road's height, and nothing else is put there.
                // A gate with a guard room in its tower needs it level under the whole tower and before the door at its back.
                var side = new Vector2(-d.y, d.x); if (kitVars == null) { var log = new List<string>(); KitStreet.CopyKit(log); kitVars = KitStreet.LoadVariants(log); }
                bool room = Deep(kitVars.Find(o => o.name == g.model + "Open")); float wide = room ? 8.6f : 7.5f, along = room ? 7.4f : 3f;
                for (float a = -wide - 2f; a <= wide + 2f; a += 0.5f)
                    for (float b = -along; b <= along; b += 0.5f)
                    {
                        var q = p + side * a + d * b; int k = Cell(q.x, q.y); if (!float.IsNaN(waterAt[k]) || roadAt[k] > 0.5f) continue;
                        float off = Mathf.SmoothStep(0, 1, Mathf.Max(Mathf.Abs(a) - wide, room ? Mathf.Abs(b) - 4.6f : Mathf.Abs(b) * 0.8f - 1f) / (room ? 2.8f : 2f));
                        if (room && Mathf.Abs(b) > 1.25f) off = Mathf.Max(off, 1f - Mathf.SmoothStep(0, 1, (Mathf.Abs(a) - 2.4f) / 1.4f)); // beside the road it runs into the road's own slope
                        field[k] = Mathf.Lerp(g.at.y, field[k], off); used[k] = 1;
                    }
                report.Add("  a gate over " + r.name + " at " + (-p.x).ToString("0") + " E, " + (-p.y).ToString("0") + " N");
            }
        }

        static void GateTile(int a, int b)
        {
            PebbleTile(a, b); // LandPebbles.cs
            GameObject root = null;
            foreach (var g in gateways)
            {
                if (!InTile(new Vector2(g.at.x, g.at.z), a, b)) continue; var v = kitVars.Find(o => o.name == g.model); if (v == null) { report.Add("    no model for a gate: " + g.model); continue; }
                if (root == null) root = new GameObject("Gates over the roads"); if (g.night) NightLeaves(g.model, g.at, g.yaw, Vector3.one);
                if (Deep(kitVars.Find(o => o.name == g.model + "Open")) && OpenBuilding(root.transform, new KitPick { f = new Foot { c = new Vector2(g.at.x, g.at.z), yaw = g.yaw, w = v.w, d = v.d, cat = "", model = "kit:" + g.model }, v = v, at = g.at, yaw = g.yaw, sx = 1f, sz = 1f })) continue; // the rooms in its towers
                var go = KitStreet.Place(root.transform, v, kitMat, g.at, g.yaw, false); CameraShape(go.transform, v);
            }
        }
    }
}
