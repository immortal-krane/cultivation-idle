// Build step 3, the layout (docs/STEAM-WORLD-MASTERPLAN.md 3 and 5): roads, bridges, the city's streets and
// walls, and temporary building footprints in every settlement, from foothills.json ("roads", "layout").
//
// Each road finds its way between its points on a 4 m grid over the finished ground (keeping under its
// kind's grade where it can, round water, cliffs and the inside of the city), is smoothed, given an even
// profile (cut and fill balanced, never steeper than its grade, high enough over water for a bridge), and
// its bed is cut level across with embankments of about 1 in 1.5. Where it crosses water it is a bridge.
// The footprints are boxes with a pitched roof to the building standard, each on a small levelled pad.
// They are there to judge scale and layout before the Blender kits replace them.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class Road { public string id, name, kind; public float width, grade; public List<Vector2> pts = new List<Vector2>(); public float[] prof; public bool[] bank; }
        sealed class Foot { public Vector2 c; public float yaw, w, d, y, height, roof, lift; public string cat; public Foot lot; public bool fixedY, round, path; public Vector2 door, doorTo; public string model; public int face; /* what its inside is for, where the plan says */ public string use; /* up in a tree: the ground under it is let be */ public bool aloft; }

        static readonly List<Road> roads = new List<Road>();
        static readonly List<Foot> feet = new List<Foot>();
        static readonly List<Foot> walls = new List<Foot>();
        static float[] roadAt;
        static Mesh roofMesh;
        static Dictionary<string, Material> layoutMats;

        static Vector2 U(Vector2 en) { return new Vector2(-en.x, -en.y); }

        static float Hat(float x, float z)
        {
            float fx = Mathf.Clamp(x - X0, 0, FW - 1.001f), fz = Mathf.Clamp(z - Z0, 0, FH - 1.001f);
            int i = (int)fx, j = (int)fz; float u = fx - i, v = fz - j;
            return Mathf.Lerp(Mathf.Lerp(field[j * FW + i], field[j * FW + i + 1], u), Mathf.Lerp(field[(j + 1) * FW + i], field[(j + 1) * FW + i + 1], u), v);
        }

        static int Cell(float x, float z) { return Mathf.Clamp(Mathf.RoundToInt(z - Z0), 0, FH - 1) * FW + Mathf.Clamp(Mathf.RoundToInt(x - X0), 0, FW - 1); }
        static bool WaterHere(float x, float z) { return !float.IsNaN(waterAt[Cell(x, z)]); }

        static Rect cityBox; static bool hasCity; // a walled city (LandCity.cs); other lands' towns are sites
        static bool InCity(Vector2 p) { return cityBox.Contains(new Vector2(-p.x, -p.y)) && (!wheel || InWheel(p)); }

        // ------------------------------------------------------------------ the whole layout

        static void Layout(JsonValue fh)
        {
            roads.Clear(); feet.Clear(); walls.Clear(); beams.Clear(); lots.Clear(); fences.Clear(); tally.Clear(); bridgeLog.Clear(); stages.Clear(); ForgetVillages();
            roadAt = new float[FW * FH];
            var rnd = new System.Random(11);
            var kinds = fh["roads"]["kinds"];
            JsonValue citySite = null;
            var sites = new Dictionary<string, JsonValue>();
            foreach (var st in fh["sites"].Items) { sites[st["id"].AsString()] = st; if (st["box"] != null) citySite = st; }
            hasCity = ShapeCity(fh["layout"]["city"], citySite);

            // The roads between places.
            asToday = true; // today's roads choose their way by today's ground (NewLanes.cs)
            var late = NewLanes(); // the lanes of the new places wait until today's houses stand (NewLanes.cs)
            foreach (var rj in fh["roads"]["list"].Items)
            {
                if (late.Contains(rj["id"].AsString())) continue;
                var k = kinds[rj["kind"].AsString()];
                var r = new Road { id = rj["id"].AsString(), name = rj["name"].AsString(), kind = rj["kind"].AsString(), width = Num(k, "width", 4), grade = Num(k, "grade", 0.125f) };
                var wp = new List<Vector2>(); foreach (var p in rj["points"].Items) wp.Add(U(EN(p)));
                bool straight = rj["straight"] != null && rj["straight"].Bool;
                bool cityRoad = r.kind == "avenue";
                for (int i = 0; i < wp.Count - 1; i++)
                {
                    var leg = straight ? new List<Vector2> { wp[i], wp[i + 1] } : RouteRound(r.id, wp[i], wp[i + 1], r.grade, cityRoad);
                    if (r.pts.Count > 0) leg.RemoveAt(0);
                    r.pts.AddRange(leg);
                }
                roads.Add(r);
            }
            // The city's streets, lanes and alleys (FoothillsCity.cs).
            var lay = fh["layout"]; var city = lay["city"];
            if (hasCity) CityStreets(city, rnd);
            // Each town's own streets, shaped by its form (FoothillsSettle.cs).
            foreach (var tj in lay["towns"].Items) TownStreets(tj, sites[tj["site"].AsString()], rnd);

            Trails(lay["towns"], sites);
            PickTerraces(sites); // a hillside of rice by the farming village (FoothillsFields.cs)

            // Smooth, profile and cut each road; then find its bridges.
            int bridgeCount = 0; float roadLength = 0;
            float flow = Num(fh["roads"], "flow", 0); var nodes = new List<Vector2>(); if (flow > 0) foreach (var r in roads) if (!r.id.StartsWith("city")) { nodes.Add(r.pts[0]); nodes.Add(r.pts[r.pts.Count - 1]); }
            foreach (var r in roads)
            {
                r.pts = Resample(Chaikin(r.pts, r.kind == "avenue" || r.kind == "street" && r.id.StartsWith("city") ? 0 : 3), 2f);
                if (flow > 0 && r.kind != "avenue" && !r.id.StartsWith("city")) for (int turn = 0; turn < 2; turn++) r.pts = Resample(Flow(r.pts, flow, nodes), 2f);
                // A road never ends in water: it stops at the edge.
                while (r.pts.Count > 2 && WaterHere(r.pts[r.pts.Count - 1].x, r.pts[r.pts.Count - 1].y)) r.pts.RemoveAt(r.pts.Count - 1);
                while (r.pts.Count > 2 && WaterHere(r.pts[0].x, r.pts[0].y)) r.pts.RemoveAt(0);
                r.prof = Profile(r);
                bridgeCount += Bridges(r);
                Cut(r);
                roadLength += (r.pts.Count - 1) * 2f;
            }
            MeetRoads(); // the neighbours' halves of them (LandPlaces.cs)
            GrandStair(lay["stair"], sectData);
            Climbs(); // stairs and bridges up among the peaks (LandClimb.cs)
            StepWays(); // the steps up to the new places (LandDug.cs)
            report.Add("Roads: " + roads.Count + " (" + (roadLength / 1000f).ToString("0.0") + " km), " + bridgeCount + " bridges");
            foreach (var r in roads)
                if (!r.id.StartsWith("city") && !r.id.Contains("Street"))
                    report.Add("  " + r.name + ": " + ((r.pts.Count - 1) * 2f).ToString("0") + " m, " + r.width + " m wide, steepest " + (Steepest(r) * 100f).ToString("0") + "% (limit " + (r.grade * 100f).ToString("0") + "%)");

            // The footprints.
            int before = feet.Count;
            if (hasCity)
            {
            Walls(city);
            before = feet.Count;
            CityPlan(city, rnd);
            report.Add("Footprints: the city, " + (feet.Count - before) + " buildings (market stalls among them) in " + lots.Count + " walled compounds and along the streets, " + fences.Count + " pieces of yard wall (the masterplan's count: about " + (int)Num(city, "count", 227) + ")");
            before = feet.Count;
            GateSuburbs(city, sites, rnd);
            BridgeSuburb(sites, rnd);
            report.Add("  outside the wall: " + (feet.Count - before) + " buildings in the gate and bridge suburbs");
            }
            foreach (var tj in lay["towns"].Items)
            {
                var st = sites[tj["site"].AsString()];
                int want = (int)Num(tj, "count", 20);
                int first = feet.Count, got = TownFeet(tj, st, want, rnd);
                Settled(st, first);
                report.Add("  " + st["name"].AsString() + ": " + got + " of " + want);
            }
            Shrines();
            if (sectData != null) SectFeet(fh, lay["sect"]);
            int countryFrom = feet.Count, country = Countryside((int)Num(lay, "countryside", 32), sites, rnd);
            report.Add("  countryside: " + country + " of " + (int)Num(lay, "countryside", 32));
            report.Add("  in all: " + feet.Count + " footprints, " + walls.Count + " pieces of city wall and towers");
            Villages(countryFrom); // what each village and farm lives by (FoothillsVillages.cs)
            asToday = false; LateHills(sites); lanesDue = () => { RidgesNow(); ShoresNow(); LateDunes(); LateSoil(); NewFloors(); if (FloorsAfter().Count > 0) MarshShores(); LayNewLanes(fh["roads"], late); }; // NewLanes.cs: laid within Places(), after today's own and before the first new one
            ditchKept.Clear(); ditchWet.Clear(); Ditches(false); // LandStands.cs
            Gateways(); gateways.AddRange(stairGates); // over the roads (LandGorge.cs) and the long stairs
            PickFlats(); // flooded rice on level ground (LandWater.cs)
            Places(); LanesNow(); // the altar, the caves, the camps, the ferry: the lone places between them (FoothillsPlaces.cs)
            Pads();
            HousePaths();
            VillageGround();
            TrailHeads(); // LandWays.cs
            ReserveSites(); // quiet seats, herbs and ore, hunting grounds, banks (FoothillsSites.cs)
            LateFlats(); // rice by the long roads, when everything else has its ground (LandWater.cs)
            foreach (var kv in tally) report.Add("  " + kv.Key + ": " + kv.Value);
        }

        // ------------------------------------------------------------------ routing

        static readonly int[,] Moves = { { 1, 0 }, { 0, 1 }, { -1, 0 }, { 0, -1 }, { 1, 1 }, { 1, -1 }, { -1, 1 }, { -1, -1 }, { 2, 1 }, { 1, 2 }, { -1, 2 }, { -2, 1 }, { -2, -1 }, { -1, -2 }, { 1, -2 }, { 2, -1 } };

        static bool[] shun; // ground a late path keeps off: yards, fields, buildings (FoothillsPlaces.cs)

        static List<Vector3> stands; // the houses of the other new places, middle and half width: a new place's own lane goes round them (the track to Whistling Canes ran through the ruins of Low Water)

        /// <summary>Route(), and for the lane of a new place round whatever the layouts put down elsewhere. The land's own roads go as they always did.</summary>
        static List<Vector2> RouteRound(string id, Vector2 a, Vector2 b, float grade, bool mayEnterCity)
        {
            var joined = land.plan != null ? land.plan[Joined] : null; if (joined == null) return Route(a, b, grade, mayEnterCity);
            System.Func<JsonValue, bool> owns = p => p["entries"] != null && p["entries"]["roads"] != null && p["entries"]["roads"].Items.Exists(r => r["id"].AsString() == id);
            if (!joined.Items.Exists(p => owns(p))) return Route(a, b, grade, mayEnterCity);
            stands = new List<Vector3>();
            foreach (var p in joined.Items) if (p["entries"] != null && !owns(p) && p["entries"]["places"] != null) foreach (var j in p["entries"]["places"].Items)
                    {
                        if (j["size"] == null || j["near"] == null) continue; var c = U(EN(j["near"])); float half = Mathf.Max((float)j["size"].Items[0].Number, (float)j["size"].Items[1].Number) * 0.6f + 2f;
                        if (half < 14f && Vector2.Distance(c, a) > half + 4f && Vector2.Distance(c, b) > half + 4f) stands.Add(new Vector3(c.x, c.y, half)); // a wall or a great hall is laid with its way through
                    }
            try { return Route(a, b, grade, mayEnterCity); } finally { stands = null; }
        }

        /// <summary>The cheapest way from a to b on a 4 m grid: length, plus climbing beyond the grade, water, cliffs, the city.</summary>
        static List<Vector2> Route(Vector2 a, Vector2 b, float grade, bool mayEnterCity)
        {
            const int C = 4;
            float margin = 350f;
            float xa = Mathf.Max(X0, Mathf.Min(a.x, b.x) - margin), xb = Mathf.Min(X0 + FW - 1, Mathf.Max(a.x, b.x) + margin);
            float za = Mathf.Max(Z0, Mathf.Min(a.y, b.y) - margin), zb = Mathf.Min(Z0 + FH - 1, Mathf.Max(a.y, b.y) + margin);
            int nx = Mathf.FloorToInt((xb - xa) / C) + 1, nz = Mathf.FloorToInt((zb - za) / C) + 1;
            System.Func<int, Vector2> pos = id => new Vector2(xa + (id % nx) * C, za + (id / nx) * C);
            int start = Mathf.Clamp(Mathf.RoundToInt((a.y - za) / C), 0, nz - 1) * nx + Mathf.Clamp(Mathf.RoundToInt((a.x - xa) / C), 0, nx - 1);
            int goal = Mathf.Clamp(Mathf.RoundToInt((b.y - za) / C), 0, nz - 1) * nx + Mathf.Clamp(Mathf.RoundToInt((b.x - xa) / C), 0, nx - 1);
            var hgt = new float[nx * nz]; var wet = new bool[nx * nz]; var deep = new bool[nx * nz]; var city = new bool[nx * nz]; var fall = new bool[nx * nz];
            for (int id = 0; id < hgt.Length; id++) { var p = pos(id); hgt[id] = Hat(p.x, p.y) - (asToday ? NewGround(p) : 0f); wet[id] = WaterHere(p.x, p.y); fall[id] = Fall(p.x, p.y); deep[id] = !fall[id] && Gorge(p.x, p.y); city[id] = InCity(p); }
            var g = new float[nx * nz]; var came = new int[nx * nz]; var done = new bool[nx * nz];
            for (int i = 0; i < g.Length; i++) { g[i] = float.MaxValue; came[i] = -1; }
            var heap = new MinHeap();
            g[start] = 0; heap.Push(start, Vector2.Distance(pos(start), pos(goal)));
            while (heap.Count > 0)
            {
                int cur = heap.Pop();
                if (done[cur]) continue;
                done[cur] = true;
                if (cur == goal) break;
                int cx = cur % nx, cz = cur / nx;
                for (int m = 0; m < 16; m++)
                {
                    int x2 = cx + Moves[m, 0], z2 = cz + Moves[m, 1];
                    if (x2 < 0 || z2 < 0 || x2 >= nx || z2 >= nz) continue;
                    int nb = z2 * nx + x2;
                    if (done[nb]) continue;
                    float len = C * Mathf.Sqrt(Moves[m, 0] * Moves[m, 0] + Moves[m, 1] * Moves[m, 1]);
                    float slope = deep[nb] || deep[cur] ? 0f : Mathf.Abs(hgt[nb] - hgt[cur]) / len; // a bridge goes over, whatever lies under it
                    float c = len * (1f + 2f * slope / grade);
                    if (slope > grade) c += len * 30f * (slope / grade - 1f);
                    if (slope > 1f) c += len * 200f;
                    if (shun != null) { var q = pos(nb); var h = (q + pos(cur)) * 0.5f; if (shun[Cell(q.x, q.y)] || shun[Cell(h.x, h.y)]) c += len * 150f; }
                    if (stands != null) { var q = pos(nb); if (stands.Exists(s => (s.x - q.x) * (s.x - q.x) + (s.y - q.y) * (s.y - q.y) < s.z * s.z)) c += len * 40f; }
                    if (deep[nb]) c += 70f; else if (wet[nb]) c += 120f;
                    if (fall[nb]) c += len * 150f; // a named fall is looked at, not bridged: its walls are no gorge to go over from rim to rim, and its pool is no ford
                    if (city[nb] && !mayEnterCity) c += len * 8f;
                    float ng = g[cur] + c;
                    if (ng < g[nb]) { g[nb] = ng; came[nb] = cur; heap.Push(nb, ng + Vector2.Distance(pos(nb), pos(goal))); }
                }
            }
            var path = new List<Vector2>();
            if (came[goal] < 0 && goal != start) { path.Add(a); path.Add(b); return path; }
            for (int id = goal; id >= 0; id = came[id]) path.Add(pos(id));
            path.Reverse();
            path[0] = a; path[path.Count - 1] = b;
            return path;
        }

        sealed class MinHeap
        {
            readonly List<int> ids = new List<int>(); readonly List<float> keys = new List<float>();
            public int Count { get { return ids.Count; } }
            public void Push(int id, float key)
            {
                ids.Add(id); keys.Add(key);
                int i = ids.Count - 1;
                while (i > 0) { int p = (i - 1) / 2; if (keys[p] <= keys[i]) break; Swap(i, p); i = p; }
            }
            public int Pop()
            {
                int top = ids[0], last = ids.Count - 1;
                Swap(0, last); ids.RemoveAt(last); keys.RemoveAt(last);
                int i = 0;
                while (true)
                {
                    int l = 2 * i + 1, r = l + 1, s = i;
                    if (l < ids.Count && keys[l] < keys[s]) s = l;
                    if (r < ids.Count && keys[r] < keys[s]) s = r;
                    if (s == i) break;
                    Swap(i, s); i = s;
                }
                return top;
            }
            void Swap(int a, int b) { int t = ids[a]; ids[a] = ids[b]; ids[b] = t; float k = keys[a]; keys[a] = keys[b]; keys[b] = k; }
        }

        /// <summary>A line drawn smooth over so many metres; its ends, and the nodes it passes through, stay where they are.</summary>
        static List<Vector2> Flow(List<Vector2> p, float over, List<Vector2> nodes)
        {
            int n = p.Count, wide = Mathf.Max(1, Mathf.RoundToInt(over / 12f)); var reach = new int[n]; for (int i = 0; i < n; i++) reach[i] = Mathf.Min(wide, Mathf.Min(i, n - 1 - i));
            foreach (var at in nodes)
            {
                int best = -1; float d = 4f; for (int i = 0; i < n; i++) { float e = Vector2.Distance(p[i], at); if (e < d) { d = e; best = i; } }
                if (best >= 0) for (int i = Mathf.Max(0, best - wide); i <= Mathf.Min(n - 1, best + wide); i++) reach[i] = Mathf.Min(reach[i], Mathf.Abs(i - best));
            }
            for (int pass = 0; pass < 3; pass++)
            {
                var q = new List<Vector2>(n); for (int i = 0; i < n; i++) { var sum = Vector2.zero; for (int k = -reach[i]; k <= reach[i]; k++) sum += p[i + k]; q.Add(sum / (2 * reach[i] + 1)); }
                p = q;
            }
            return p;
        }

        static List<Vector2> Chaikin(List<Vector2> p, int times)
        {
            for (int t = 0; t < times && p.Count > 2; t++)
            {
                var q = new List<Vector2> { p[0] };
                for (int i = 0; i < p.Count - 1; i++) { q.Add(Vector2.Lerp(p[i], p[i + 1], 0.25f)); q.Add(Vector2.Lerp(p[i], p[i + 1], 0.75f)); }
                q.Add(p[p.Count - 1]);
                p = q;
            }
            return p;
        }

        static List<Vector2> Resample(List<Vector2> p, float step)
        {
            var q = new List<Vector2> { p[0] };
            float carry = 0;
            for (int i = 0; i < p.Count - 1; i++)
            {
                float len = Vector2.Distance(p[i], p[i + 1]);
                float s = step - carry;
                while (s <= len) { q.Add(Vector2.Lerp(p[i], p[i + 1], s / len)); s += step; }
                carry = len - (s - step);
            }
            if (Vector2.Distance(q[q.Count - 1], p[p.Count - 1]) > step * 0.3f) q.Add(p[p.Count - 1]);
            return q;
        }

        // ------------------------------------------------------------------ profile and cutting

        /// <summary>
        /// The road's heights: the ground smoothed, lifted over water for a bridge, then made even: the mean of the
        /// highest and the lowest profile that keep within the grade (cut and fill balanced).
        /// </summary>
        static float[] Profile(Road r)
        {
            int n = r.pts.Count; const float ds = 2f;
            var h = new float[n]; var clear = new float[n];
            for (int i = 0; i < n; i++)
            {
                h[i] = Hat(r.pts[i].x, r.pts[i].y);
                clear[i] = float.MinValue;
                for (float o = -r.width * 0.5f - 2f; o <= r.width * 0.5f + 2f; o += 1f)
                {
                    var dir = (r.pts[Mathf.Min(n - 1, i + 1)] - r.pts[Mathf.Max(0, i - 1)]).normalized;
                    var q = r.pts[i] + new Vector2(-dir.y, dir.x) * o;
                    float w = waterAt[Cell(q.x, q.y)];
                    if (!float.IsNaN(w)) clear[i] = Mathf.Max(clear[i], w + (r.id == "placelake" && n - 1 - i < 12 || lateLane && !WaterHere(r.pts[i].x, r.pts[i].y) ? 0.6f : 2.4f)); // a new lane that runs dry beside water stays low: where it met a boardwalk it stood in a hump two metres high, and the boards ended under it. // a bridge's room over the water; but the last of the way to a lake's stone walk comes down to its slabs (OverTheWater), or it ends on a ridge above them
                }
            }
            for (int i = 0; i < n; i++) // over a gorge: from the one rim to the other
            {
                if (!Gorge(r.pts[i].x, r.pts[i].y)) continue;
                int e = i; while (e < n && Gorge(r.pts[e].x, r.pts[e].y)) e++;
                float from = h[Mathf.Max(0, i - 1)], to = e < n ? h[e] : from; if (i == 0) from = to;
                for (int q = i; q < e; q++) h[q] = Mathf.Lerp(from, to, (q - i + 1f) / (e - i + 1f)); i = e;
            }
            int win = Mathf.Max(3, Mathf.RoundToInt(r.width * 1.5f / ds));
            var sm = new float[n];
            for (int i = 0; i < n; i++) { float s = 0; int c = 0; for (int q = Mathf.Max(0, i - win); q <= Mathf.Min(n - 1, i + win); q++) { s += h[q]; c++; } sm[i] = Mathf.Max(s / c, clear[i]); }
            if (n > 1) { sm[0] = h[0]; sm[n - 1] = h[n - 1]; }
            float g = r.grade * ds;
            var up = (float[])sm.Clone(); var lo = (float[])sm.Clone(); var cl = (float[])clear.Clone();
            for (int i = 1; i < n; i++) { up[i] = Mathf.Min(up[i], up[i - 1] + g); lo[i] = Mathf.Max(lo[i], lo[i - 1] - g); cl[i] = Mathf.Max(cl[i], cl[i - 1] - g); }
            for (int i = n - 2; i >= 0; i--) { up[i] = Mathf.Min(up[i], up[i + 1] + g); lo[i] = Mathf.Max(lo[i], lo[i + 1] - g); cl[i] = Mathf.Max(cl[i], cl[i + 1] - g); }
            var prof = new float[n];
            for (int i = 0; i < n; i++) prof[i] = Mathf.Max((up[i] + lo[i]) * 0.5f, cl[i]);
            // Inside the city wall a street follows its own ground, and keeps the even profile only within 35 m
            // of a stretch too steep for its grade: otherwise a stream's bank would sink a street a hundred
            // metres away below the houses on either side.
            var steepAt = new List<int>();
            for (int i = 0; i < n - 1; i++) if (Mathf.Abs(sm[i + 1] - sm[i]) > g || clear[i] > float.MinValue) steepAt.Add(i);
            for (int i = 0; i < n; i++)
            {
                if (!InCity(r.pts[i])) continue;
                float d = float.MaxValue; foreach (int s in steepAt) d = Mathf.Min(d, Mathf.Abs(i - s) * ds);
                float keep = 1f - Mathf.SmoothStep(0f, 1f, (d - 10f) / 25f);
                prof[i] = Mathf.Max(Mathf.Lerp(sm[i], prof[i], keep), cl[i]);
            }
            if (Footpath(r)) Meet(r, h, clear, prof);
            return prof;
        }

        /// <summary>A path trodden to a place, after the roads are laid.</summary>
        static bool Footpath(Road r) { return r.id.StartsWith("place"); }

        /// <summary>A footpath keeps to the ground at both ends and wherever it is on a road already laid, easing to its own line between: no step to climb where they meet.</summary>
        static void Meet(Road r, float[] h, float[] clear, float[] prof)
        {
            int n = r.pts.Count; var sum = new float[n]; var share = new float[n]; var hold = new float[n];
            for (int j = 0; j < n; j++)
            {
                if (clear[j] > float.MinValue || j > 0 && j < n - 1 && roadAt[Cell(r.pts[j].x, r.pts[j].y)] < 0.8f) continue;
                float off = h[j] - prof[j], reach = Mathf.Max(10f, Mathf.Abs(off) / 0.2f); int far = Mathf.CeilToInt(reach / 2f);
                for (int i = Mathf.Max(0, j - far); i <= Mathf.Min(n - 1, j + far); i++)
                {
                    float d = Mathf.Abs(i - j) * 2f, f = 1f - d / reach; if (f <= 0f || clear[i] > float.MinValue) continue;
                    float w = f / (d + 0.01f); sum[i] += off * w; share[i] += w; hold[i] = Mathf.Max(hold[i], f);
                }
            }
            for (int i = 0; i < n; i++) if (share[i] > 0f) prof[i] += sum[i] / share[i] * hold[i];
        }

        static float Steepest(Road r)
        {
            float s = 0;
            for (int i = 1; i < r.pts.Count; i++) s = Mathf.Max(s, Mathf.Abs(Trod(r, i) - Trod(r, i - 1)) / 2f);
            return s;
        }

        /// <summary>The height a foot is at on a road's point: over a bridge its deck, not the bed beneath it.</summary>
        static float Trod(Road r, int i)
        {
            foreach (var o in bridgeLog)
            {
                if (o.road != r.id) continue; var d = o.b - o.a; float t = Vector2.Dot(r.pts[i] - o.a, d) / Mathf.Max(1e-4f, d.sqrMagnitude);
                if (t >= 0f && t <= 1f && (o.a + d * t - r.pts[i]).sqrMagnitude < 1f) return o.Deck(t);
            }
            return r.prof[i];
        }

        /// <summary>Cuts the road's bed: level across, embankments of about 1 in 1.5; never into water.</summary>
        static void Cut(Road r)
        {
            int n = r.pts.Count; float hw = r.width * 0.5f; bool laid = Footpath(r);
            var best = new Dictionary<int, Vector2>(); // cell -> (distance, height)
            var onBank = new HashSet<int>(); // cells whose nearest stretch runs along the water's edge
            for (int i = 0; i < n - 1; i++)
            {
                Vector2 a = r.pts[i], b = r.pts[i + 1];
                float reach = hw + 16f;
                int x0 = Mathf.Max(0, Mathf.FloorToInt(Mathf.Min(a.x, b.x) - reach - X0)), x1 = Mathf.Min(FW - 1, Mathf.CeilToInt(Mathf.Max(a.x, b.x) + reach - X0));
                int z0 = Mathf.Max(0, Mathf.FloorToInt(Mathf.Min(a.y, b.y) - reach - Z0)), z1 = Mathf.Min(FH - 1, Mathf.CeilToInt(Mathf.Max(a.y, b.y) + reach - Z0));
                var ab = b - a; float abl = Mathf.Max(1e-6f, ab.sqrMagnitude);
                for (int gz = z0; gz <= z1; gz++)
                    for (int gx = x0; gx <= x1; gx++)
                    {
                        var q = new Vector2(X0 + gx, Z0 + gz);
                        float t = Mathf.Clamp01(Vector2.Dot(q - a, ab) / abl);
                        float d = Vector2.Distance(q, a + ab * t);
                        if (d > reach) continue;
                        int k = gz * FW + gx;
                        Vector2 cur;
                        if (best.TryGetValue(k, out cur) && cur.x <= d) continue;
                        best[k] = new Vector2(d, Mathf.Lerp(r.prof[i], r.prof[i + 1], t));
                        if (r.bank != null && (r.bank[i] || r.bank[i + 1])) onBank.Add(k); else onBank.Remove(k);
                    }
            }
            foreach (var kv in best)
            {
                int k = kv.Key; float d = kv.Value.x, y = kv.Value.y;
                if (gorgeAt != null && gorgeAt[k]) continue; // a bridge's, not a bank's
                if (laid && roadAt[k] > 0.8f) continue; // the road it meets keeps its bed
                if (!float.IsNaN(waterAt[k]))
                {
                    // Along the water's edge the road is built up as a bank; elsewhere water is never filled.
                    if (!onBank.Contains(k) || d >= hw + 1.5f) continue;
                    waterAt[k] = float.NaN; bankAt[k] = 1f;
                }
                float ground = field[k];
                float sh = Mathf.Min(1.5f + 1.5f * Mathf.Abs(ground - y), 16f);
                if (d < hw) field[k] = y;
                else if (d < hw + sh) field[k] = Mathf.Lerp(y, ground, Mathf.SmoothStep(0, 1, (d - hw) / sh));
                else continue;
                roadAt[k] = Mathf.Max(roadAt[k], 1f - Mathf.SmoothStep(0, 1, (d - hw + 0.5f) / 1.5f));
            }
        }

        /// <summary>
        /// Where the road crosses water: a deck from bank to bank at the road's height. Where it only runs along the
        /// water's edge (dry ground close on one side), it is marked to be built up as a bank instead.
        /// </summary>
        static int Bridges(Road r)
        {
            int n = r.pts.Count, count = 0;
            r.bank = new bool[n];
            for (int i = 0; i < n; i++)
            {
                if (!Gap(r.pts[i].x, r.pts[i].y)) continue;
                int i1 = i; while (i1 < n - 1 && Gap(r.pts[i1 + 1].x, r.pts[i1 + 1].y)) i1++;
                int m = (i + i1) / 2;
                var dir = (r.pts[Mathf.Min(n - 1, m + 1)] - r.pts[Mathf.Max(0, m - 1)]).normalized; var nrm = new Vector2(-dir.y, dir.x);
                bool across = true;
                foreach (int side in new[] { -1, 1 })
                    for (float o = 1f; o <= 5f; o += 1f) { var q = r.pts[m] + nrm * side * o; if (!Gap(q.x, q.y)) across = false; }
                // A short wet stretch is a crossing whatever its angle: building it up would dam a stream.
                if (!across && (i1 - i + 1) * 2f > 14f)
                {
                    for (int q = i; q <= i1; q++) r.bank[q] = true;
                    report.Add("  " + r.name + ": built up as a bank along the water for " + ((i1 - i + 1) * 2) + " m at (" + (-r.pts[i].x).ToString("0") + " E, " + (-r.pts[i].y).ToString("0") + " N)");
                    i = i1;
                    continue;
                }
                int a = Mathf.Max(0, i - 3), b = Mathf.Min(n - 1, i1 + 3);
                count += Crossing(r, a, b);
                i = i1 + 3;
            }
            return count;
        }

        // ------------------------------------------------------------------ footprints

        static Vector2 Ax(float yaw) { float a = yaw * Mathf.Deg2Rad; return new Vector2(Mathf.Cos(a), -Mathf.Sin(a)); }
        static Vector2 Az(float yaw) { float a = yaw * Mathf.Deg2Rad; return new Vector2(Mathf.Sin(a), Mathf.Cos(a)); }

        static Vector2[] Corners(Foot f, float grow)
        {
            var ex = Ax(f.yaw) * (f.d * 0.5f + grow); var ez = Az(f.yaw) * (f.w * 0.5f + grow);
            return new[] { f.c + ex + ez, f.c + ex - ez, f.c - ex - ez, f.c - ex + ez };
        }

        static bool Overlap(Foot a, Foot b, float margin)
        {
            if (Vector2.Distance(a.c, b.c) > (Mathf.Max(a.w, a.d) + Mathf.Max(b.w, b.d)) * 0.75f + margin) return false;
            var ca = Corners(a, margin * 0.5f); var cb = Corners(b, margin * 0.5f);
            foreach (var axis in new[] { Ax(a.yaw), Az(a.yaw), Ax(b.yaw), Az(b.yaw) })
            {
                float a0 = float.MaxValue, a1 = float.MinValue, b0 = float.MaxValue, b1 = float.MinValue;
                foreach (var p in ca) { float s = Vector2.Dot(p, axis); a0 = Mathf.Min(a0, s); a1 = Mathf.Max(a1, s); }
                foreach (var p in cb) { float s = Vector2.Dot(p, axis); b0 = Mathf.Min(b0, s); b1 = Mathf.Max(b1, s); }
                if (a1 < b0 || b1 < a0) return false;
            }
            return true;
        }

        /// <summary>Whether a footprint can stand here: clear of roads, water, other buildings, and on ground it can be levelled on.</summary>
        static bool Fits(Foot f, float maxRise, float margin = 2f)
        {
            float lo = float.MaxValue, hi = float.MinValue;
            var ex = Ax(f.yaw); var ez = Az(f.yaw);
            for (float u = -0.5f; u <= 0.5f; u += 0.25f)
                for (float v = -0.5f; v <= 0.5f; v += 0.25f)
                {
                    var p = f.c + ex * (u * f.d) + ez * (v * f.w);
                    int k = Cell(p.x, p.y);
                    if (roadAt[k] > 0.25f || !float.IsNaN(waterAt[k])) return false;
                    if (p.x < X0 + 4 || p.y < Z0 + 4 || p.x > X0 + FW - 5 || p.y > Z0 + FH - 5) return false;
                    float y = field[k]; lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y);
                }
            if (hi - lo > maxRise) return false;
            foreach (var o in feet) if (Overlap(f, o, margin)) return false;
            foreach (var o in walls) if (Overlap(f, o, 3f)) return false;
            foreach (var o in lots) if (Overlap(f, o, Mathf.Min(margin, 1f))) return false;
            return true;
        }

        static float Bays(System.Random rnd, int lo, int hi) { return 3.6f * rnd.Next(lo, hi + 1); }

        static Foot House(System.Random rnd, string style)
        {
            switch (style)
            {
                case "shop": return new Foot { w = Bays(rnd, 2, 3), d = Bays(rnd, 2, 3), height = 6.4f };
                case "hall": { int st = rnd.Next(1, 3); return new Foot { w = Bays(rnd, 3, 6), d = Bays(rnd, 2, 4), height = 4f * st }; }
                case "farm": return new Foot { w = Bays(rnd, 3, 4), d = Bays(rnd, 2, 2), height = 3.2f };
                default: { int st = rnd.NextDouble() < 0.3 ? 2 : 1; return new Foot { w = Bays(rnd, 2, 4), d = Bays(rnd, 2, 3), height = 3.2f * st }; }
            }
        }

        /// <summary>
        /// Buildings along roads, both sides, facing them, a second row behind where the first is full. Places are
        /// tried in a shuffled order across every road, so a count spreads over the whole place rather than
        /// filling the first streets.
        /// </summary>
        static int Frontage(List<Road> along, System.Func<Vector2, bool> inside, int want, System.Func<Vector2, string> cat, System.Random rnd, string style)
        {
            int got = 0;
            for (int row = 0; row < 2 && got < want; row++)
            {
                var spots = new List<Vector3>(); // road, sample, side
                for (int ri = 0; ri < along.Count; ri++)
                    for (int i = 1; i < along[ri].pts.Count - 1; i += 2) { spots.Add(new Vector3(ri, i, 1)); spots.Add(new Vector3(ri, i, -1)); }
                for (int i = spots.Count - 1; i > 0; i--) { int j = rnd.Next(i + 1); var t = spots[i]; spots[i] = spots[j]; spots[j] = t; }
                foreach (var sp in spots)
                {
                    if (got >= want) break;
                    var r = along[(int)sp.x]; int i = (int)sp.y; int side = (int)sp.z;
                    var dir = (r.pts[i + 1] - r.pts[i - 1]).normalized; var nrm = new Vector2(-dir.y, dir.x);
                    var f = House(rnd, cat(r.pts[i]) == "shop" ? "shop" : style);
                    float back = r.width * 0.5f + 2f + f.d * 0.5f + row * (f.d + 5f);
                    f.c = r.pts[i] + nrm * side * back;
                    if (!inside(f.c)) continue;
                    f.yaw = Mathf.Atan2(dir.x, dir.y) * Mathf.Rad2Deg;
                    f.cat = cat(f.c);
                    if (!Fits(f, 3f)) continue;
                    f.roof = f.d * 0.35f;
                    f.path = true; f.door = f.c - nrm * side * (f.d * 0.5f); f.doorTo = r.pts[i] + nrm * side * (r.width * 0.5f);
                    feet.Add(f); got++;
                }
            }
            return got;
        }

        /// <summary>The city wall: pieces following the ground, gates where the avenues pass, towers at the corners.</summary>
        static void Walls(JsonValue city)
        {
            var wj = city["wall"]; float hgt = Num(wj, "height", 9), thick = Num(wj, "thick", 5), gate = Num(wj, "gate", 14), tower = Num(wj, "tower", 11);
            Vector2[] ring = cityRing, gates = cityGates;
            for (int s = 0; s < ring.Length; s++)
            {
                Vector2 a = ring[s], b = ring[(s + 1) % ring.Length];
                var along = (b - a).normalized; var outward = new Vector2(-along.y, along.x);
                if (Vector2.Dot(outward, (a + b) * 0.5f - cityBox.center) < 0) outward = -outward;
                // A gate on this side: the wall runs up to its bastions (the gate's model is 36 m wide) and on from the far one.
                Vector2 from = a; bool gated = false;
                foreach (var g in gates)
                {
                    float at = Vector2.Dot(g - a, along);
                    if (at <= 0 || at >= Vector2.Distance(a, b) || Vector2.Distance(a + along * at, g) > 1f) continue;
                    float half = gate * 0.5f + tower - 0.5f; gated = true;
                    WallRun(a, a + along * (at - half), outward, hgt, thick); from = a + along * (at + half);
                }
                WallRun(gated ? from : a, b, outward, hgt, thick);
                // The corner's tower, its front to the country.
                var corner = (ring[s] - cityBox.center).normalized; var before = (ring[s] - ring[(s + ring.Length - 1) % ring.Length]).normalized;
                var bisect = (before - along).normalized; if (Vector2.Dot(bisect, corner) < 0) bisect = -bisect;
                var front = U(bisect); var ut = U(ring[s]);
                walls.Add(Named(new Foot { c = ut, yaw = Mathf.Atan2(-front.y, front.x) * Mathf.Rad2Deg, w = tower, d = tower, y = Hat(ut.x, ut.y), height = hgt + 5f, roof = 3f, cat = "wall" }, WallModel("CornerTower"), bisect));
            }
            Bastions(ring, gates, Num(city, "bastionEvery", 90), hgt, thick, tower, gate);
            foreach (var g in gates)
            {
                var ug = U(g); float gy = Hat(ug.x, ug.y);
                foreach (int side in new[] { -1, 1 })
                {
                    var off = AlongGate(g) * side * (gate * 0.5f + tower * 0.5f);
                    var ut = U(g + off);
                    walls.Add(new Foot { c = ut, yaw = YawOf(AlongGate(g)), w = tower, d = tower, y = gy - 1f, height = hgt + 4f, roof = 3f, cat = "wall", model = Drawn }); // the gate's model has its bastions
                }
            }
        }

    }
}
