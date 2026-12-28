using System.Collections.Generic;
using UnityEngine;
using AscendantDao.Crossplay;

namespace AscendantDao.EditorTools
{
    /// <summary>
    /// The lanes to the new places, laid last. Houses are dealt along every road that touches a town, from one row of dice:
    /// one lane more through a village and each of its houses stood elsewhere, and so did those of every village after it.
    /// So today's roads, houses, farms and fields are laid first, as they always were, and the new lanes then go round them.
    /// </summary>
    public static partial class FoothillsBuilder
    {
        static HashSet<string> OfNew(string what)
        {
            var ids = new HashSet<string>(); if (!HasSpots) return ids;
            foreach (var p in land.plan[Joined].Items) if (p["entries"] != null && p["entries"][what] != null) foreach (var j in p["entries"][what].Items) if (j["id"] != null) ids.Add(j["id"].AsString());
            return ids;
        }
        /// <summary>And the plan's own roads with "late": a road that today's land does not have.</summary>
        static HashSet<string> NewLanes()
        {
            var ids = OfNew("roads"); if (land.plan["roads"] != null) foreach (var j in land.plan["roads"]["list"].Items) if (j["late"] != null) ids.Add(j["id"].AsString());
            return ids;
        }
        /// <summary>What the new places have standing on posts.</summary>
        static HashSet<JsonValue> NewPosts()
        {
            var all = new HashSet<JsonValue>(); if (HasSpots) foreach (var p in land.plan[Joined].Items) if (p["entries"] != null && p["entries"]["posts"] != null) foreach (var j in p["entries"]["posts"].Items) all.Add(j); return all;
        }
        // The lone places of today that the plan holds to their spot ("to" under a metre): no yard and no field is laid there. With more yards round the houses than today's
        // game has, a field lay where the eighth and the ninth well stand, which a side story sends one to.
        static readonly List<Vector3> pinned = new List<Vector3>();
        static void Pinned()
        {
            pinned.Clear(); if (!HasSpots || land.plan["places"] == null) return;
            foreach (var j in land.plan["places"].Items) if (j["exact"] == null && j["to"] != null && Num(j, "to", 9f) < 1f && j["size"] != null) { var c = U(EN(j["near"])); pinned.Add(new Vector3(c.x, c.y, Mathf.Max((float)j["size"].Items[0].Number, (float)j["size"].Items[1].Number) * 0.5f + 1.5f)); } PlotsFree();
        }
        /// <summary>"plotsFree" in a plan: today's plots of land keep the ground they ask for clear of yards and fields too. At Reedmere a yard lay 14 m from one that wants 17.</summary>
        static void PlotsFree()
        {
            var all = land.plan["plotsFree"] == null ? null : TodaysSpots(); if (all == null) return;
            for (int i = 0; i < 12; i++) { var j = all["land_" + Region + "_" + i]; if (j == null) continue; var c = U(EN(j)); pinned.Add(new Vector3(c.x, c.y, 19f)); }
        }
        static bool OnPinned(Vector2 c, Vector2 al, Vector2 inw, float w, float d) { foreach (var p in pinned) { var o = new Vector2(p.x, p.y) - c; if (Mathf.Abs(Vector2.Dot(o, al)) < w * 0.5f + p.z && Mathf.Abs(Vector2.Dot(o, inw)) < d * 0.5f + p.z) return true; } return false; }

        /// <summary>
        /// A field's fence ran through the stone of five of Mirage's nine wells: fields are laid before the lone places are set down. The stretch of fence inside a place's
        /// own ground is left out, last of all, so nothing else stands elsewhere for it.
        /// </summary>
        static void RailsOutOfPlaces()
        {
            if (Foothills) return; int cut = 0; var where = new SortedDictionary<string, int>();
            foreach (var f in rails)
            {
                var a = new List<Vector2>(); var b = new List<Vector2>();
                for (int i = 0; i < f.a.Count; i++)
                {
                    float len = Vector2.Distance(f.a[i], f.b[i]); int n = Mathf.Max(1, Mathf.CeilToInt(len / 0.5f)), from = -1; bool any = false;
                    for (int k = 0; k <= n; k++)
                    {
                        var spot = Vector2.Lerp(f.a[i], f.b[i], (k + 0.5f) / n); string name = k < n ? InPlace(spot) ?? (WayThrough(spot, 0.35f) ? "a way" : null) : ""; if (k < n && name != null) { any = true; int had; where.TryGetValue(name, out had); where[name] = had + 1; }
                        if (k < n && name == null) { if (from < 0) from = k; continue; }
                        if (from >= 0 && (k - from) * len / n > 0.9f) { a.Add(Vector2.Lerp(f.a[i], f.b[i], from / (float)n)); b.Add(Vector2.Lerp(f.a[i], f.b[i], k / (float)n)); } from = -1;
                    }
                    if (any) cut++;
                }
                f.a = a; f.b = b;
            }
            rails.RemoveAll(f => f.a.Count == 0);
            foreach (var kv in where) report.Add("    a fence round a field left out for " + (kv.Value * 0.5f).ToString("0.0") + " m where it ran through " + kv.Key);
            report.Add("  field fences: " + cut + " lengths cut where a lone place stands or a way goes through");
        }
        /// <summary>
        /// Whether p lies on a road, a lane or a footpath, or within `r` of its edge. Fields are laid before the ways to the lone places and to the new ones: a fence stood across two
        /// footpaths of Frostpeak, two of the Marsh and three new lanes (28 December). The fence is opened there, and nothing is sown on the way itself (GrowField).
        /// </summary>
        static bool WayThrough(Vector2 p, float r)
        {
            foreach (var w in roads) if (AlongLine(p, w.pts, w.width * 0.5f + r)) return true;
            foreach (var w in walkedWays) if (Trodden(w.Key) && AlongLine(p, w.Value, 0.8f + r)) return true;
            return false;
        }
        static bool AlongLine(Vector2 p, IList<Vector2> l, float r)
        {
            for (int i = 1; i < l.Count; i++) { var a = l[i - 1]; var b = l[i]; if (Mathf.Min(a.x, b.x) - r > p.x || Mathf.Max(a.x, b.x) + r < p.x || Mathf.Min(a.y, b.y) - r > p.y || Mathf.Max(a.y, b.y) + r < p.y) continue; if (SegDist(p, a, b) < r) return true; }
            return false;
        }
        static string InPlace(Vector2 p)
        {
            foreach (var q in places) { var f = q.foot; if (f == null) continue; var o = p - f.c; if (Mathf.Abs(Vector2.Dot(o, Ax(f.yaw))) < f.d * 0.5f + 0.2f && Mathf.Abs(Vector2.Dot(o, Az(f.yaw))) < f.w * 0.5f + 0.2f) return q.name; }
            return null;
        }

        static HashSet<string> NewSites() { return OfNew("sites"); }
        /// <summary>
        /// "newSites": "after" in a plan: the ground of the new villages and yards is levelled with their floors (NewFloors), when all of today stands. Seven such yards in
        /// Red Dust made the Ember road four metres longer, and 82 houses of today stood elsewhere; four in Frostpeak dealt nearly every house of it anew.
        /// </summary>
        static List<JsonValue> SitesOfToday() { var all = new List<JsonValue>(land.plan["sites"].Items); if (SitesAfter()) { var newer = NewSites(); all.RemoveAll(s => s["id"] != null && newer.Contains(s["id"].AsString())); } return all; }
        static bool SitesAfter() { return HasSpots && land.plan["newSites"] != null && land.plan["newSites"].AsString() == "after"; }

        // What the new places' levelled ground added or took, on the shaping grid (FoothillsGround.cs). A road looks for the easiest way over the
        // ground: with a new place's shelf beside it the mining road ran another way, and a farm, its barn and a store went with it.
        static float[] newGround; static int newGroundWide; static bool asToday;
        static float NewGround(Vector2 p)
        {
            if (newGround == null) return 0f; int gh = newGround.Length / newGroundWide; float fx = Mathf.Clamp((p.x - X0) / G, 0f, newGroundWide - 1.001f), fz = Mathf.Clamp((p.y - Z0) / G, 0f, gh - 1.001f);
            int i = (int)fx, j = (int)fz, k = j * newGroundWide + i; float u = fx - i, v = fz - j;
            return Mathf.Lerp(Mathf.Lerp(newGround[k], newGround[k + 1], u), Mathf.Lerp(newGround[k + newGroundWide], newGround[k + newGroundWide + 1], u), v);
        }

        /// <summary>The level floors of the new places, where the plan says "newFloors": "after".</summary>
        static HashSet<JsonValue> FloorsAfter()
        {
            return HasSpots && land.plan["newFloors"] != null && land.plan["newFloors"].AsString() == "after" ? SpotFloors(true) : new HashSet<JsonValue>();
        }
        static HashSet<JsonValue> SpotFloors(bool shelves = false)
        {
            var all = new HashSet<JsonValue>();
            foreach (var p in land.plan[Joined].Items) if (p["entries"] != null && p["entries"]["mounds"] != null) foreach (var m in p["entries"]["mounds"].Items) if (m["late"] == null) all.Add(m);
            // And the plan's own with "after": the shelves of the sea fort and the cliff pagoda dealt three villages of the Isles anew, a dry bed in the Sands made a road two metres shorter and four farms went.
            if (shelves && land.plan["mounds"] != null) foreach (var m in land.plan["mounds"].Items) if (m["after"] != null) all.Add(m);
            return all;
        }

        /// <summary>
        /// The heights that a number of level floors give the ground, whatever their order. Made one after the other, the slope of a wide floor ran over a small one beside
        /// it: a stilt house of the beast camp had its ground seven metres too high. Now each keeps its own height up to its edge, and where two meet, the bank between them
        /// is 3 m wide and lies on the line where both edges are as near.
        /// </summary>
        static Dictionary<int, float> EvenFloors(HashSet<JsonValue> which)
        {
            const float Bank = 3f; var near = new Dictionary<int, List<Vector3>>(); var to = new Dictionary<int, float>(); // by cell: metres from a floor's edge (less than 0 on it), its height, how much of it reaches here
            foreach (var m in land.plan["mounds"].Items)
            {
                if (!which.Contains(m)) continue; var c = U(EN(m["at"])); float r = Num(m, "radius", 20), ease = Num(m, "ease", 20), far = r + ease, top = m["level"] != null ? Num(m, "level", 0) : Hat(c.x, c.y) + Num(m, "height", 5);
                for (float x = -EvenStart(c.x - X0, far); x <= far; x++)
                    for (float z = -EvenStart(c.y - Z0, far); z <= far; z++)
                    {
                        float d = new Vector2(x, z).magnitude - r; if (d >= ease) continue; int k = Cell(c.x + x, c.y + z);
                        List<Vector3> l; if (!near.TryGetValue(k, out l)) near[k] = l = new List<Vector3>(); l.Add(new Vector3(d, top, 1f - (d <= 0f ? 0f : Mathf.SmoothStep(0, 1, d / ease))));
                    }
            }
            foreach (var kv in near)
            {
                float least = float.MaxValue, most = 0f, sum = 0f, h = 0f; foreach (var f in kv.Value) { least = Mathf.Min(least, f.x); most = Mathf.Max(most, f.z); }
                foreach (var f in kv.Value) { float g = Mathf.Max(0f, 1f - (f.x - least) / Bank); g *= g * f.z; sum += g; h += g * f.y; }
                if (sum > 1e-5f) to[kv.Key] = Mathf.Lerp(field[kv.Key], h / sum, most);
            }
            return to;
        }

        /// <summary>
        /// Venom Jungle's new places bring some 180 level floors. Made before the water and the roads, they turned the camp's river and the old war road by a
        /// metre or two, and every village after that was dealt anew; the sect's hall found no level ground. So they are made when all of today stands. The
        /// ground under today's houses, roads and water stays, and a floor runs out to it over 4 m.
        /// </summary>
        static void NewFloors()
        {
            var all = FloorsAfter(); if (all.Count == 0) return; int moved = 0, dry = 0; var to = new Dictionary<int, float>();
            var even = EvenFloors(all);
            foreach (var m in land.plan["mounds"].Items)
            {
                if (!all.Contains(m)) continue; var c = U(EN(m["at"])); float r = Num(m, "radius", 20), ease = Num(m, "ease", 20), far = r + ease; bool heap = m["why"] != null && m["why"].AsString().StartsWith("firm ground for "); // an islet heaped up in open water (scripts/spots-layout.py): Keelrest lay six metres under the sea
                var near = feet.FindAll(f => !f.aloft && Vector2.Distance(f.c, c) < far + 30f); var ways = new List<Vector3>(); foreach (var w in roads) foreach (var p in w.pts) if (Vector2.Distance(p, c) < far + 12f) ways.Add(new Vector3(p.x, p.y, w.width * 0.5f + 0.6f));
                for (float x = -EvenStart(c.x - X0, far); x <= far; x++)
                    for (float z = -EvenStart(c.y - Z0, far); z <= far; z++)
                    {
                        float d = new Vector2(x, z).magnitude - r; if (d >= ease) continue; int k = Cell(c.x + x, c.y + z); float now; if (to.ContainsKey(k) || !even.TryGetValue(k, out now) || !heap && !float.IsNaN(waterAt[k]) || roadAt[k] > 0.2f) continue; var q = new Vector2(X0 + k % FW, Z0 + k / FW);
                        float free = 4f; foreach (var w in ways) free = Mathf.Min(free, Vector2.Distance(new Vector2(w.x, w.y), q) - w.z); foreach (var f in near) free = Mathf.Min(free, FootDist(f, q) - 0.8f); if (free <= 0f) continue;
                        to[k] = Mathf.Lerp(field[k], now, Mathf.SmoothStep(0, 1, free / 4f));
                    }
            }
            foreach (var kv in to) { if (Mathf.Abs(field[kv.Key] - kv.Value) > 0.02f) moved++; field[kv.Key] = kv.Value; if (kv.Value > waterAt[kv.Key] + 0.05f) { waterAt[kv.Key] = float.NaN; dry++; } } // on dry ground there is no number to compare with, and nothing changes
            report.Add("  level floors of the new places, made after today's houses and roads: " + all.Count + ", " + moved + " m2" + (dry > 0 ? ", " + dry + " m2 of it heaped up out of the water" : ""));
        }

        /// <summary>After today's lone places and their footpaths too: a lane laid before them bent the path that ends where it begins, and one came to stand against a seat stone.</summary>
        /// <summary>A land laid out and not built: nothing is written but the footprints and the report, to see in a minute or two what moves today's houses.</summary>
        public static void TryLayout(string id, string file)
        {
            report.Clear(); Take(id); LoadRough(); tints = null; ReadEdges(); Field();
            var l = new List<string>(); foreach (var f in feet) l.Add(f.use + "|" + (f.model ?? "") + "|" + (-f.c.x).ToString("0.0") + "|" + (-f.c.y).ToString("0.0")); l.Add(""); l.AddRange(report); System.IO.File.WriteAllLines(file, l.ToArray());
        }

        static System.Action lanesDue;
        static void LanesNow() { SeaNow(); var due = lanesDue; lanesDue = null; if (due != null) due(); }

        // ------------------------------------------------------------------ a hill that comes to a land with villages

        // While a late hill looks for its terraces: 1, only where nothing lies; 2, over a field too, which then gives way.
        static int terraceOver;
        static bool TakenBefore(Vector2 p)
        {
            if (terraceOver == 0) return false; int u = used[Cell(p.x, p.y)]; if (u == 1 || u != 0 && terraceOver == 1) return true;
            return roadAt[Cell(p.x, p.y)] > 0.2f || feet.Exists(f => (f.c - p).sqrMagnitude < 900f && InFoot(f, p, 5f));
        }

        /// <summary>
        /// The plan's mounds with "late". A hill raised before the villages turned a footpath of Dyke End, and with it every house of that village and of the
        /// three after it. So it is raised when they all stand; the ground under today's houses and roads stays, and the terraces get dice of their own.
        /// </summary>
        static void LateHills(Dictionary<string, JsonValue> sites)
        {
            var list = land.plan["mounds"]; if (list == null) return;
            foreach (var m in list.Items)
            {
                if (m["late"] == null) continue; var c = U(EN(m["at"])); float r = Num(m, "radius", 20), ease = Num(m, "ease", 20), far = r + ease, top = Hat(c.x, c.y) + Num(m, "height", 5); int n = Mathf.CeilToInt(far) * 2 + 1, moved = 0;
                var near = feet.FindAll(f => Vector2.Distance(f.c, c) < far + 30f); var ways = new List<Vector2>(); foreach (var w in roads) foreach (var p in w.pts) if (Vector2.Distance(p, c) < far + 20f) ways.Add(p);
                var to = new float[n * n];
                for (int j = 0; j < n; j++) for (int i = 0; i < n; i++)
                    {
                        var p = c + new Vector2(i - n / 2, j - n / 2); int k = Cell(p.x, p.y); to[j * n + i] = field[k]; float d = Vector2.Distance(p, c) - r; if (d >= ease || !float.IsNaN(waterAt[k])) continue;
                        float free = 16f; foreach (var w in ways) free = Mathf.Min(free, Vector2.Distance(w, p) - 3f); foreach (var f in near) free = Mathf.Min(free, Vector2.Distance(f.c, p) - (f.w + f.d) * 0.5f - 1f);
                        to[j * n + i] = Mathf.Lerp(field[k], Mathf.Lerp(top, field[k], d <= 0 ? 0 : Mathf.SmoothStep(0, 1, d / ease)), Mathf.SmoothStep(0, 1, free / 16f)); moved++;
                    }
                for (int j = 0; j < n; j++) for (int i = 0; i < n; i++) { var p = c + new Vector2(i - n / 2, j - n / 2); field[Cell(p.x, p.y)] = to[j * n + i]; }
                report.Add("  a hill raised after the villages: " + (-c.x).ToString("0") + " E, " + (-c.y).ToString("0") + " N, " + moved + " m2");

                JsonValue by = null; float least = 310f; foreach (var st in sites.Values) if (st["at"] != null && KindOf(st) == "farming") { float d = Vector2.Distance(U(EN(st["at"])), c); if (d < least) { least = d; by = st; } }
                if (by == null) continue; int had = terraces.Count;
                try { for (terraceOver = 1; terraceOver <= 2 && terraces.Count == had; terraceOver++) PickTerraces(by); } finally { terraceOver = 0; }
                if (terraces.Count == had) continue; var t = terraces[had];
                var gone = fields.FindAll(f => { for (int a = -2; a <= 2; a++) for (int b = -2; b <= 2; b++) if (InTerraces(f.c + f.al * (f.w * a * 0.25f) + f.inw * (f.d * b * 0.25f), 1f)) return true; return false; });
                foreach (var f in gone)
                {
                    fields.Remove(f); rails.RemoveAll(x => Vector2.Distance(x.Middle, f.c) < 3f); Take(f.c, f.al, f.inw, f.w + 0.6f, f.d + 0.6f, 0);
                    for (float a = -f.w * 0.5f; a <= f.w * 0.5f; a += 0.5f) for (float b = -f.d * 0.5f; b <= f.d * 0.5f; b += 0.5f) { var p = f.c + f.al * a + f.inw * b; soilAt[Cell(p.x, p.y)] = 0f; }
                }
                if (gone.Count > 0) { System.Array.Clear(railAt, 0, railAt.Length); foreach (var x in rails) x.Mark(); }
                var rnd = new System.Random(6217); int homes = 0; lateRaise = true;
                for (int i = 0; i < 3; i++)
                {
                    var s = RuralSize[FarmHouses[i * 2]]; var f = Raise(FarmHouses[i * 2], "home", s.x, s.y, 3.6f, t.c, t.rx * 0.7f, t.rx + 26f, 2.6f, rnd, null, p => (t.c - p).normalized); if (f == null) continue;
                    f.model = Drawn + OfCountry(f, FarmHouses[i * 2]); steads.Add(f); Yarded(f, "stead", rnd); homes++;
                }
                lateRaise = false; report.Add("  its rice terraces: " + gone.Count + " fields of today gave way, " + homes + " farmhouses by them");
            }
        }

        static bool lateRaise; // a house that comes after the yards and fields: it keeps off them and their fences
        static bool OffYards(Foot f)
        {
            var ex = Ax(f.yaw); var ez = Az(f.yaw);
            for (float a = -f.d * 0.5f - 1f; a <= f.d * 0.5f + 1f; a += 0.6f) for (float b = -f.w * 0.5f - 1f; b <= f.w * 0.5f + 1f; b += 0.6f) { var p = f.c + ex * a + ez * b; if (used[Cell(p.x, p.y)] != 0 || ByRail(p, 0.5f)) return false; }
            return true;
        }

        /// <summary>A path laid after the roads were smoothed and cut: it is finished here.</summary>
        static void LatePath(Road r)
        {
            r.pts = Resample(Chaikin(r.pts, 3), 2f);
            while (r.pts.Count > 2 && WaterHere(r.pts[r.pts.Count - 1].x, r.pts[r.pts.Count - 1].y)) r.pts.RemoveAt(r.pts.Count - 1);
            r.prof = Profile(r); Bridges(r); Cut(r);
        }

        /// <summary>Neither in a house or right against one, nor in a yard, a field or by a fence.</summary>
        static bool FreeOfToday(Vector2 p) { return used[Cell(p.x, p.y)] == 0 && !ByRail(p, 0.8f) && !feet.Exists(f => (f.c - p).sqrMagnitude < 900f && InFoot(f, p, 1f)); }

        /// <summary>Where a lane begins: its own point, or where a farm of today stands there, the nearest free piece of a road within 40 m (the lane to Hoofmarsh Stud ran through a farmhouse).</summary>
        static Vector2 OffHouses(Vector2 p)
        {
            if (!ByRail(p, 1.6f) && !feet.Exists(f => f.cat != "shrine" && (f.c - p).sqrMagnitude < 900f && InFoot(f, p, 1f))) return p; float best = 40f; var at = p; // a boardwalk's end is where it should be: one lane was led across the river beside the crossing it came to
            foreach (var r in roads) if (r.kind != "trail") foreach (var q in r.pts) { float d = Vector2.Distance(p, q); if (d >= best || !FreeOfToday(q) || ByRail(q, 1.6f)) continue; bool wet = false; for (float t = 0f; t <= 1f; t += 0.05f) { var m = Vector2.Lerp(p, q, t); wet |= WaterHere(m.x, m.y); } if (!wet) { best = d; at = q; } }
            return at;
        }

        const float EdgeRoom = 6f;
        static bool ByEdge(Vector2 p) { for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) if (!Owns(p + new Vector2(a, b) * EdgeRoom)) return true; return false; }
        /// <summary>A lane keeps off the land's edge as well: two from Venom Jungle ran over a corner of the Battlefield, and where that is not built there is nothing to walk on.</summary>
        static void ShunEdge()
        {
            for (int a = A0; a <= A1; a++) for (int b = B0; b <= B1; b++)
                {
                    if (!Owns(a, b)) continue;
                    for (int u = -1; u <= 1; u++) for (int v = -1; v <= 1; v++)
                        {
                            if (Owns(a + u, b + v)) continue; float x0 = a * Size + (u > 0 ? Size - EdgeRoom : 0f), x1 = a * Size + (u < 0 ? EdgeRoom : Size), z0 = b * Size + (v > 0 ? Size - EdgeRoom : 0f), z1 = b * Size + (v < 0 ? EdgeRoom : Size);
                            for (float x = x0; x <= x1; x++) for (float z = z0; z <= z1; z++) shun[Cell(x, z)] = true;
                        }
                }
        }

        static bool lateLane; // a lane to a new place is being laid (Profile, FoothillsLayout.cs)
        static void LayNewLanes(JsonValue plan, HashSet<string> late)
        {
            if (late.Count == 0) return; lateLane = true; int laid = 0, over = 0; float length = 0f;
            report.Add("Lanes to the new places, round the houses that stand:");
            foreach (var rj in plan["list"].Items)
            {
                if (!late.Contains(rj["id"].AsString())) continue; var k = plan["kinds"][rj["kind"].AsString()];
                var r = new Road { id = rj["id"].AsString(), name = rj["name"].AsString(), kind = rj["kind"].AsString(), width = Num(k, "width", 4), grade = Num(k, "grade", 0.125f) };
                var wp = new List<Vector2>(); foreach (var p in rj["points"].Items) wp.Add(U(EN(p))); bool straight = rj["straight"] != null && rj["straight"].Bool;
                stillLevel = float.NaN; Shun(); ShunEdge(); // yards, fields and houses, those of the lanes before this one too
                foreach (int e in new[] { 0, wp.Count - 1 }) wp[e] = OffHouses(wp[e]); for (int i = wp.Count - 2; i > 0; i--) if (ByEdge(wp[i])) wp.RemoveAt(i);
                foreach (var p in wp) for (int dx = -4; dx <= 4; dx++) for (int dz = -4; dz <= 4; dz++) { var q = new Vector2(p.x + dx, p.y + dz); if (FreeOfToday(q) && Owns(q)) shun[Cell(q.x, q.y)] = false; }
                for (int i = 0; i < wp.Count - 1; i++)
                {
                    var leg = straight ? new List<Vector2> { wp[i], wp[i + 1] } : RouteRound(r.id, wp[i], wp[i + 1], r.grade, false);
                    if (r.pts.Count > 0) leg.RemoveAt(0); r.pts.AddRange(leg);
                }
                shun = null;
                r.pts = Resample(Chaikin(r.pts, 3), 2f); // no "flow": it would swing the lane back into the yards it goes round
                while (r.pts.Count > 2 && WaterHere(r.pts[r.pts.Count - 1].x, r.pts[r.pts.Count - 1].y)) r.pts.RemoveAt(r.pts.Count - 1);
                while (r.pts.Count > 2 && WaterHere(r.pts[0].x, r.pts[0].y)) r.pts.RemoveAt(0);
                if (r.pts.Exists(p => !Owns(p))) report.Add("    " + r.name + " LEAVES THE LAND at " + (-r.pts.Find(p => !Owns(p)).x).ToString("0") + " E, " + (-r.pts.Find(p => !Owns(p)).y).ToString("0") + " N");
                r.prof = Profile(r); int bridges = Bridges(r); Cut(r); roads.Add(r); laid++; over += bridges; length += (r.pts.Count - 1) * 2f;
                int hit = 0; foreach (var p in r.pts) foreach (var f in feet) if (InFoot(f, p, 0.4f)) { hit++; break; }
                report.Add("  " + r.name + ": " + ((r.pts.Count - 1) * 2f).ToString("0") + " m, " + r.width + " m wide, steepest " + (Steepest(r) * 100f).ToString("0") + "% (limit " + (r.grade * 100f).ToString("0") + "%)" + (hit > 0 ? ", " + hit + " OF ITS POINTS UNDER A HOUSE OF TODAY" : ""));
            }
            lateLane = false; if (beds.Count > 0) CutBeds(); // the steps keep their own ground where a lane was cut beside them (LandDug.cs)
            report.Add("  in all " + laid + " lanes, " + (length / 1000f).ToString("0.0") + " km, " + over + " bridges");
        }
    }
}
