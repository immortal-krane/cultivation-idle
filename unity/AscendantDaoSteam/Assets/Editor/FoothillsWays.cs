// How Cloudrest's people get about, and the hours it keeps: every person's way home to a door of their own,
// the guards' beats, the disciples' road between the city and the sect, and what covers a stall or a shop
// front when it is shut (Closing.cs). Planned at build time, so the game only walks along the lists.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        // ------------------------------------------------------------------ opening hours

        /// <summary>The hours a stall or shop keeps, by where it stands: one of four sets. The market runs on into the evening.</summary>
        static readonly Vector2[] Trading = { new Vector2(6f, 18.5f), new Vector2(6.5f, 20.25f), new Vector2(7f, 21.25f), new Vector2(7.5f, 22f) };
        static int TradeGroup(KitPick k) { return k.f.use == "late" ? 3 : (int)(Hash01(k.f.c, 21) * 3.999f); }
        static Vector2 Hours(KitPick k) { return Trading[TradeGroup(k)]; }

        static float HeightOf(KitPick k) { return k.v.kit == "stall" || k.v.kit == "land" || k.v.kit == "base" || HasSpots && k.v.kit == "prop" ? 1f : 0.95f + 0.13f * Mathf.Abs(Mathf.Sin(k.f.c.x * 3.17f + k.f.c.y * 1.91f)); } // so a row's eaves and ridges do not line up as one

        /// <summary>Cloths over the wares of shut stalls and boards across shut shops, one mesh a tile for each set of hours.</summary>
        static void ClosingTile(int a, int b)
        {
            Material cloth, boards;
            if (!mmMats.TryGetValue("mm_canopyFabric", out cloth) || !mmMats.TryGetValue("mm_doorsShutters", out boards)) return;
            var sacking = KitMaterial("mm_canopyFabric_b5a585") ?? cloth;
            Closing closing = null; var groups = new List<Closing.Group>();
            for (int g = 0; g < Trading.Length; g++)
            {
                var verts = new List<Vector3>(); var uvs = new List<Vector2>(); var tris = new[] { new List<int>(), new List<int>() };
                foreach (var k in kitPicks)
                {
                    if (k.v == null || k.v.kit != "stall" && k.v.kit != "shop" || !InTile(k.f.c, a, b) || TradeGroup(k) != g || OpenOf(k) != null) continue; // an open shop has boards of its own (FoothillsRooms.cs)
                    var m = Matrix4x4.TRS(k.at, Quaternion.Euler(0, k.yaw, 0), new Vector3(k.sx, HeightOf(k), k.sz));
                    float w = k.v.w, d = k.v.d;
                    if (k.v.kit == "stall") Hull(m, new Vector3(0, 0.62f, d * 0.5f - 0.55f), new Vector2(w - 0.16f, 0.98f), new Vector2(w - 0.62f, 0.5f), 0.74f, 1.1f, verts, uvs, tris[0]);
                    else Hull(m, new Vector3(0, k.v.floor, d * 0.5f + 0.02f), new Vector2(w - 0.3f, 0.07f), new Vector2(w - 0.3f, 0.07f), 2.62f, 2f, verts, uvs, tris[1]);
                }
                if (verts.Count == 0) continue;
                var mesh = new Mesh { name = "Shut " + a + "_" + b + "_" + g };
                mesh.SetVertices(verts); mesh.SetUVs(0, uvs); mesh.subMeshCount = 2; mesh.SetTriangles(tris[0], 0); mesh.SetTriangles(tris[1], 1);
                mesh.RecalculateNormals(); mesh.RecalculateTangents(); mesh.RecalculateBounds();
                AssetDatabase.CreateAsset(mesh, Out + "Tiles/" + mesh.name + ".asset");
                if (closing == null) closing = new GameObject("Shut stalls and shops").AddComponent<Closing>();
                var go = new GameObject("From " + Trading[g].y, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(closing.transform, false);
                go.GetComponent<MeshFilter>().sharedMesh = mesh;
                var r = go.GetComponent<MeshRenderer>(); r.sharedMaterials = new[] { sacking, boards }; r.enabled = false;
                groups.Add(new Closing.Group { covers = r, from = Trading[g].x, until = Trading[g].y + 0.2f });
            }
            if (closing != null) closing.groups = groups.ToArray();
        }

        /// <summary>A box whose top may be smaller than its foot, its faces textured at `size` metres.</summary>
        static void Hull(Matrix4x4 m, Vector3 foot, Vector2 low, Vector2 high, float h, float size, List<Vector3> verts, List<Vector2> uvs, List<int> tris)
        {
            System.Func<float, float, bool, Vector3> c = (x, z, up) => foot + new Vector3(x * (up ? high.x : low.x) * 0.5f, up ? h : 0f, z * (up ? high.y : low.y) * 0.5f);
            System.Action<Vector3, Vector3, Vector3, Vector3> face = (p, q, r, s) =>
            {
                int n = verts.Count; float w = Vector3.Distance(p, q) / size, t = Vector3.Distance(q, r) / size;
                foreach (var v in new[] { p, q, r, s }) verts.Add(m.MultiplyPoint3x4(v));
                uvs.Add(new Vector2(0, 0)); uvs.Add(new Vector2(w, 0)); uvs.Add(new Vector2(w, t)); uvs.Add(new Vector2(0, t));
                tris.AddRange(new[] { n, n + 2, n + 1, n, n + 3, n + 2 });
            };
            face(c(1, 1, false), c(-1, 1, false), c(-1, 1, true), c(1, 1, true));
            face(c(-1, -1, false), c(1, -1, false), c(1, -1, true), c(-1, -1, true));
            face(c(1, -1, false), c(1, 1, false), c(1, 1, true), c(1, -1, true));
            face(c(-1, 1, false), c(-1, -1, false), c(-1, -1, true), c(-1, 1, true));
            face(c(1, 1, true), c(-1, 1, true), c(-1, -1, true), c(1, -1, true));
        }

        // ------------------------------------------------------------------ doors

        sealed class Door { public Vector3 step; public Vector3[] inside; public Foot foot; public int living, room = 6; public bool shop; }
        static readonly List<Door> doors = new List<Door>();
        static readonly List<Door> passedBy = new List<Door>(); // houses out in the land (the new places'), which the first look does not know: it walks only the city, the villages and the farms
        static Dictionary<int, Door> doorAt;
        static Dictionary<int, bool> open;

        /// <summary>The doors people live behind: a house on the street, rooms over a shop, or a compound's gate.</summary>
        static void Doors()
        {
            high = 0; doors.Clear(); passedBy.Clear(); doorAt = new Dictionary<int, Door>(); open = new Dictionary<int, bool>();
            foreach (var k in kitPicks)
            {
                if (k.v == null || k.v.kit != "res" && k.v.kit != "shop" && k.v.kit != "gate") continue;
                if (k.v.kit == "res" && InLot(k.f.c, 0f)) continue; // reached by its compound's gate
                var d = DoorOf(k);
                if (TooHigh(d)) { high++; continue; }
                int cell; Vector2 at = new Vector2(d.step.x, d.step.z);
                if (!InCity(at) && !InSect(at) && !InCountry(at)) { if (k.f.use != "pupils") passedBy.Add(d); continue; } // MoreDoors has them from the second look on; a school's own houses are SchoolPeople's
                if (!NearestOpen(at, 3f, out cell) || doorAt.ContainsKey(cell)) continue;
                doorAt[cell] = d; doors.Add(d);
            }
            SectDoors();
        }

        static int high;
        /// <summary>A sill nearly half a metre or more over the street, where a slope drops away from the house: nobody goes in there.</summary>
        static bool TooHigh(Door d) { return d.inside[0].y - d.step.y > 0.465f; }

        static Door DoorOf(KitPick k)
        {
            float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
            var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x);
            float x = -k.v.doorX * k.sx * (k.mirror ? -1f : 1f), floor = k.at.y + k.v.floor * HeightOf(k);
            var c = k.f.c + side * x;
            System.Func<float, float, Vector3> at = (fwd, y) => { var p = c + n * fwd; return new Vector3(p.x, y, p.y); };
            System.Func<float, Vector3> ground = fwd => { var p = c + n * fwd; return new Vector3(p.x, Hat(p.x, p.y), p.y); };
            var d = new Door { foot = k.f, shop = k.v.kit == "shop" };
            if (k.v.kit == "gate") { d.step = ground(hd + 0.7f); d.inside = new[] { at(hd, floor), at((k.v.wealth == 2 ? 0.85f : 0.25f) * k.sz - hd, floor), ground(-hd - 0.45f) }; } // down the steps let into the back of its floor
            else if (d.shop) { d.step = ground(hd + walk + 0.4f); d.inside = new[] { at(hd + walk - 0.35f, floor), at(hd + 0.2f, floor), at(hd - 2.4f, floor) }; }
            else { d.step = ground(hd + 0.9f); d.inside = new[] { at(hd + 0.3f, floor), at(hd - 0.15f, floor) }; }
            return d;
        }

        // ------------------------------------------------------------------ the ways

        static int perMetre = 1;  // the walkers' grid: whole metres, or halves for those the first look finds no way for
        static bool further;      // the later looks: closer past things, over bridges and stairs, and along the roads between places
        static float furthest = 220f;

        const int WaySide = 32000, WayOff = 4000; // counted from the region's own corner: the world is wider than one grid
        static int WayCell(Vector2 p) { return (Mathf.RoundToInt((p.y - Z0) * perMetre) + WayOff) * WaySide + Mathf.RoundToInt((p.x - X0) * perMetre) + WayOff; }
        static Vector2 WayAt(int c) { return new Vector2(c % WaySide - WayOff, c / WaySide - WayOff) / perMetre + new Vector2(X0, Z0); }

        /// <summary>The height of a bridge's deck or of one of the sect's stairs at `p`, clear of its rails; NaN where there is neither.</summary>
        static float SpanY(Vector2 p)
        {
            foreach (var b in bridgeLog)
            {
                var d = b.b - b.a; float t = Vector2.Dot(p - b.a, d) / Mathf.Max(0.01f, d.sqrMagnitude);
                if (t > 0f && t < 1f && (b.a + d * t - p).magnitude < b.width * 0.5f - 0.75f) return OnRoadOrBridge(p).y;
            }
            foreach (var s in sectSpans)
            {
                var flat = s.b - s.a; float span = flat.magnitude, x = Vector2.Dot(p - s.a, flat / span), off = (s.a + flat / span * x - p).magnitude;
                if (s.kind != "grand" && (x <= 0f && x > -6.5f || x >= span && x < span + 6.5f) && off < 0.9f && Hat(p.x, p.y) > (x <= 0f ? s.ya : s.yb) - 1f) return Hat(p.x, p.y) + 0.05f; // through the gate at its end, as those who walk the bridges go
                if (x <= 0f || x >= span || off > s.width * 0.5f - 0.6f) continue;
                if (s.kind == "chain") { float t = x / span; return DeckTop(s.name, p, Mathf.Lerp(s.ya, s.yb, t) + s.rise * 4f * t * (1 - t)); }
                float tread = (span - s.steps / Flight * s.land) / s.steps, rise = (s.yb - s.ya) / s.steps, at = 0, h = s.ya; // as AlongSpan climbs it
                for (int k = 0; k < s.steps; k += Flight) { int n = Mathf.Min(Flight, s.steps - k); if (x < at + n * tread) return h + rise * Mathf.Min(n, (x - at) / tread + 0.6f); at += n * tread; h += rise * n; if (n == Flight) { at += s.land; if (x < at) return h; } }
                return h;
            }
            return float.NaN;
        }

        static bool ByBush(Vector2 p) { foreach (var g in plantsBy.At(p)) { float x = g.at.x - p.x, z = g.at.z - p.y; if (x * x + z * z < 0.25f) return true; } return false; }

        /// <summary>Whether a straight step would cross a fence.</summary>
        static bool OverRail(Vector2 a, Vector2 b)
        {
            int n = Mathf.Max(1, Mathf.CeilToInt(Vector2.Distance(a, b) / 0.1f));
            for (int i = 0; i <= n; i++) if (ByRail(Vector2.Lerp(a, b, i / (float)n), -0.12f)) return true;
            return false;
        }

        /// <summary>Whether `p` is within `r` of what is solid of a plant or a thing standing among them (GardenTile's colliders).</summary>
        static bool ByTrunk(Vector2 p, float r)
        {
            if (ByWild(p, r)) return true;
            MakeSquares();
            foreach (var g in plantsBy.At(p))
            {
                if (g.height <= 2f && g.model != "nature/rock3" && g.model != DryRock) continue;
                float x = g.at.x - p.x, z = g.at.z - p.y, room = r + (g.model == "trees/bamboo" ? 0.15f : g.model.StartsWith("trees/") ? 0.28f : 0.8f);
                if (x * x + z * z < room * room) return true;
            }
            return false;
        }

        static bool ByDress(Vector2 p, float r)
        {
            foreach (var d in dressBy.At(p)) if (!d.v.name.StartsWith("hang") && FromProp(d, p) < r) return true;
            return false;
        }

        /// <summary>Room for a body and no more, for those who have to squeeze out of a corner.</summary>
        static bool Passable(Vector2 p)
        {
            if (p.x < X0 + 8 || p.y < Z0 + 8 || p.x > X0 + FW - 9 || p.y > Z0 + FH - 9) return false;
            if (!float.IsNaN(SpanY(p))) return true;
            if (WaterHere(p.x, p.y) || OnBridge(p) || Rise(p, 0.5f) > 1.1f || ByRail(p, perMetre == 2 ? 0.14f : 0.3f) || NearBuilding(p, 0.24f)) return false;
            foreach (var s in sectSpans) { var d = s.b - s.a; float t = Vector2.Dot(p - s.a, d) / d.sqrMagnitude; if (t > 0f && t < 1f && (s.a + d * t - p).magnitude < s.width * 0.5f + 0.8f) return false; } // beside a stair, or over the edge of a bridge
            foreach (var b in bridgeLog) { var d = b.b - b.a; float t = Vector2.Dot(p - b.a, d) / Mathf.Max(0.01f, d.sqrMagnitude); if (t > 0f && t < 1f && (b.a + d * t - p).magnitude < b.width * 0.5f + 0.5f) return false; }
            return !NearWall(p, 0.26f) && !ByTrunk(p, 0.26f) && !NearPerson(p, 0.35f) && !ByDress(p, 0.27f);
        }

        /// <summary>Ground somebody can walk over: dry, level, clear of walls, props, plants and people at their posts.</summary>
        /// <summary>In the leg of an arch over the road (LandGorge.cs): the way through is between them, 3.6 m either side of the middle.</summary>
        static bool AtGate(Vector2 p, float r)
        {
            foreach (var g in gateways)
            {
                var d = p - new Vector2(g.at.x, g.at.z); if (d.sqrMagnitude > 484f) continue; var v = kitVars.Find(o => o.name == g.model); if (v == null) continue;
                var f = FwdOf(g.yaw); float along = Mathf.Abs(Vector2.Dot(d, f)), side = Mathf.Abs(d.x * f.y - d.y * f.x);
                if (along < v.d * 0.5f + r && side > 3.6f - r && side < v.w * 0.5f + r) return true;
            }
            return false;
        }

        static bool Open(int c)
        {
            bool is_; if (open.TryGetValue(c, out is_)) return is_;
            var p = WayAt(c);
            is_ = !AtGate(p, 0.3f) && (further ? Passable(p) : (InCity(p) || InSect(p) || InCountry(p)) && !WaterHere(p.x, p.y) && !NearBlocked(p, 0.32f) && !NearPlant(p, 0.25f) && !ByTrunk(p, 0.3f) && !NearPerson(p, 0.4f) && Rise(p, 0.5f) < 0.7f);
            return open[c] = is_;
        }

        static bool NearestOpen(Vector2 p, float within, out int cell)
        {
            float best = float.MaxValue; cell = 0; int r = Mathf.CeilToInt(within * perMetre);
            for (int j = -r; j <= r; j++) for (int i = -r; i <= r; i++)
                {
                    int c = WayCell(p + new Vector2(i, j) / perMetre); float d = Vector2.Distance(WayAt(c), p);
                    if (d >= best || d > within || !Open(c) || OverRail(p, WayAt(c))) continue;
                    if (ByWall(p, WayAt(c))) d += 3f; // the near side of a fence first
                    if (d < best) { best = d; cell = c; }
                }
            return best < float.MaxValue;
        }

        static readonly Dictionary<int, bool> plinth = new Dictionary<int, bool>();

        /// <summary>Right against a building, where its stone foot stands out from the wall: walked only when there is no other room.</summary>
        static bool ByPlinth(int c) { bool is_; if (!plinth.TryGetValue(c, out is_)) plinth[c] = is_ = NearBuilding(WayAt(c), 0.6f); return is_; }

        static readonly Dictionary<int, float> stepAt = new Dictionary<int, float>();

        /// <summary>The height somebody walks at in a cell: the ground, or the bridge or stair over it.</summary>
        static float StepY(int c) { float y; if (!stepAt.TryGetValue(c, out y)) { var p = WayAt(c); y = SpanY(p); if (float.IsNaN(y)) y = Hat(p.x, p.y); stepAt[c] = y; } return y; }

        static bool ClearLine(Vector2 a, Vector2 b)
        {
            int n = Mathf.Max(1, Mathf.CeilToInt(Vector2.Distance(a, b) / 0.4f));
            for (int i = 0; i <= n; i++) { int c = WayCell(Vector2.Lerp(a, b, i / (float)n)); if (!Open(c) || ByPlinth(c)) return false; }
            return true;
        }

        struct Step { public float cost; public int cell; }

        /// <summary>The nearest door with room behind it, at least `least` metres' walk away, and the way there; null when there is none.</summary>
        static List<Vector2> WayHome(Vector2 from, float least, out Door door)
        {
            door = null; int start;
            if (!NearestOpen(from, 3f, out start)) { noWay = "no open ground within 3 m of them"; return null; }
            var cost = new Dictionary<int, float> { { start, 0f } }; var came = new Dictionary<int, int>(); var done = new HashSet<int>();
            var heap = new List<Step> { new Step { cell = start } };
            while (heap.Count > 0)
            {
                // The cheapest step off the heap.
                var top = heap[0]; var last = heap[heap.Count - 1]; heap.RemoveAt(heap.Count - 1);
                if (heap.Count > 0)
                {
                    int i = 0; heap[0] = last;
                    while (true) { int l = i * 2 + 1, s = i; if (l < heap.Count && heap[l].cost < heap[s].cost) s = l; if (l + 1 < heap.Count && heap[l + 1].cost < heap[s].cost) s = l + 1; if (s == i) break; var t = heap[i]; heap[i] = heap[s]; heap[s] = t; i = s; }
                }
                if (!done.Add(top.cell)) continue;
                if (top.cost > furthest) { noWay = "no door with room within " + furthest.ToString("0") + " m"; return null; }
                Door d;
                if (top.cost >= least && doorAt.TryGetValue(top.cell, out d) && d.living < d.room)
                {
                    door = d; d.living++;
                    var cells = new List<Vector2>(); int c = top.cell;
                    while (true) { cells.Add(WayAt(c)); if (c == start) break; c = came[c]; }
                    cells.Reverse();
                    // Straighten it: from each point on to the furthest one in plain sight.
                    var way = new List<Vector2> { cells[0] };
                    for (int i = 0; i < cells.Count - 1;)
                    {
                        int j = i + 1; while (j + 1 < cells.Count && j - i < 40 && ClearLine(cells[i], cells[j + 1]) && !ByWall(cells[i], cells[j + 1]) && !(further && (!float.IsNaN(SpanY(cells[i])) || !float.IsNaN(SpanY(cells[j + 1]))))) j++;
                        way.Add(cells[j]); i = j;
                    }
                    return way;
                }
                var at = WayAt(top.cell);
                for (int dz = -1; dz <= 1; dz++) for (int dx = -1; dx <= 1; dx++)
                    {
                        if (dx == 0 && dz == 0) continue;
                        int c = WayCell(at + new Vector2(dx, dz) / perMetre); if (done.Contains(c) || !Open(c)) continue;
                        if (dx != 0 && dz != 0 && (!Open(WayCell(at + new Vector2(dx, 0) / perMetre)) || !Open(WayCell(at + new Vector2(0, dz) / perMetre)))) continue;
                        if (further && Mathf.Abs(StepY(c) - StepY(top.cell)) > 1.2f) continue; // off a bridge onto what runs beneath it
                        bool paved = roadAt[Cell(at.x + (float)dx / perMetre, at.y + (float)dz / perMetre)] > 0.4f; // streets before grass
                        float g = top.cost + (dx != 0 && dz != 0 ? 1.414f : 1f) / perMetre * (paved ? 1f : further && ByBush(WayAt(c)) ? 4f : 1.7f) * (ByPlinth(c) ? 2f : 1f), old; // and a bush only when there is no other way
                        if (cost.TryGetValue(c, out old) && old <= g) continue;
                        cost[c] = g; came[c] = top.cell;
                        int i = heap.Count; heap.Add(new Step { cost = g, cell = c });
                        while (i > 0 && heap[(i - 1) / 2].cost > heap[i].cost) { var t = heap[i]; heap[i] = heap[(i - 1) / 2]; heap[(i - 1) / 2] = t; i = (i - 1) / 2; }
                    }
            }
            noWay = "shut in: " + done.Count + " steps of open ground and no door on it"; return null;
        }

        static string noWay = ""; static readonly Dictionary<Vector3, string> whyLeft = new Dictionary<Vector3, string>(); // why the last look found somebody no way, by where they stand (Leave renumbers them)

        static readonly Dictionary<int, Vector3[]> leaving = new Dictionary<int, Vector3[]>(); // how somebody gets out from behind a counter
        static readonly Dictionary<int, Door> livesIn = new Dictionary<int, Door>();

        /// <summary>
        /// The later looks' doors: those of the first, with room for a few more, and the houses inside the compounds,
        /// for people who are inside with them.
        /// </summary>
        static void MoreDoors(bool first)
        {
            open = new Dictionary<int, bool>(); plinth.Clear(); stepAt.Clear(); doorAt = new Dictionary<int, Door>();
            if (first)
            {
                foreach (var d in doors) d.room += 8;
                foreach (var k in kitPicks) if (k.v != null && k.v.kit == "res" && InLot(k.f.c, 0f)) { var d = DoorOf(k); if (!TooHigh(d)) doors.Add(d); }
                doors.AddRange(passedBy); report.Add("  homes: " + passedBy.Count + " houses out in the land, away from the villages, are lived in too"); passedBy.Clear();
            }
            foreach (var d in doors) { int cell; if (NearestOpen(new Vector2(d.step.x, d.step.z), 2.5f, out cell) && !doorAt.ContainsKey(cell)) doorAt[cell] = d; }
        }

        /// <summary>Takes out of the town and the villages anybody standing where there is no way in (and whoever was talking to them); how many had no way home.</summary>
        static readonly List<string> tookOut = new List<string>(); // who Leave took out and why, for the report
        static int Leave(List<int> these)
        {
            var go = new HashSet<int>(); int n = 0;
            foreach (int i in these)
            {
                var p = folk[i]; var at = new Vector2(p.path[0].x, p.path[0].z); bool rests = p.act == Crowd.Act.Sit || p.act == Crowd.Act.SitTalk; // a bench by a country road far from any door: nobody sits there, rather than somebody who vanishes at dusk
                string why; bool shut = whyLeft.TryGetValue(p.path[0], out why) && why.StartsWith("shut in") && p.act > Crowd.Act.Play; // at work inside a ring of fences with no way in, wherever that is
                rests |= p.act == Crowd.Act.Lift && why != null && why.StartsWith("no door"); // the same at the jars beside a ruin or a halt far out in the wild
                if (p.act < Crowd.Act.Play || p.act > Crowd.Act.Play && !rests && !shut && !InCity(at) && !InCountry(at)) continue; // children at play with no way home go too, wherever they play
                n++; go.Add(i); if (p.with >= 0) go.Add(p.with);
                if (tookOut.Count < 40) tookOut.Add(lookNames[p.look] + " (" + p.act + ") at " + (-at.x).ToString("0") + " E, " + (-at.y).ToString("0") + " N" + (whyLeft.ContainsKey(p.path[0]) ? " (" + whyLeft[p.path[0]] + ")" : ""));
            }
            var to = new int[folk.Count]; int kept = 0; for (int i = 0; i < folk.Count; i++) to[i] = go.Contains(i) ? -1 : kept++;
            var stay = new List<Crowd.Person>(); for (int i = 0; i < folk.Count; i++) if (to[i] >= 0) { var p = folk[i]; if (p.with >= 0) p.with = to[p.with]; stay.Add(p); }
            folk.Clear(); folk.AddRange(stay); return n;
        }

        static bool Few(List<int> still) { int far = 0; string why; foreach (int i in still) if (!whyLeft.TryGetValue(folk[i].path[0], out why) || !why.StartsWith("shut in")) far++; return far <= 60; } // those Leave takes out do not count; 8 was enough until the new places put whole groups far out: with more left over nobody got the long look

        /// <summary>Everybody's way home, once everybody has their place.</summary>
        static void WaysHome(System.Random rnd)
        {
            perMetre = 1; further = false; furthest = 220f; Doors(); stepped = stuck = 0; propFeet.Clear(); MakeSquares(); standingBy = null; plinth.Clear(); stepAt.Clear(); whyLeft.Clear();
            int none = 0, n = 0; float walked = 0, longest = 0; var all = new List<int>(); for (int i = 0; i < folk.Count; i++) all.Add(i);
            var left = new List<int>(); var found = new List<string>(); int housed = 0;
            // Three looks, each wider than the last. Then, while anybody is still left and the look before found somebody a door: the
            // same again with every house taking eight more. A peak with no dormitory of its own (the Supreme Peak) fills its
            // neighbours' before everybody up there has a bed, and whoever is left over would stand at their post all night.
            // Nobody is given up before the long look (1,100 m) has run once, however many are left: it was kept for the last few, and a land with many far out never had it.
            bool long_ = false; const int looks = 7;
            for (int look_ = 0; look_ < looks; look_++)
            {
            if (look_ > 0)
            {
                bool done = look_ > 3 && n == housed; if (left.Count == 0 || done && long_) break;
                all = left; left = new List<int>(); further = true; perMetre = look_ == 1 ? 2 : 1; long_ |= look_ > 2 && (Few(all) || done || look_ == looks - 1); furthest = look_ == 1 ? 120f : long_ ? 1100f : 480f; // the last few, at work far out on a road, walk to the nearest house however far it is
                if (look_ > 2) foreach (var d in doors) d.room += 8;
                MoreDoors(look_ == 1);
            }
            housed = n;
            foreach (int i in all)
            {
                var p = folk[i]; p.home = new Vector3[0];
                string look = lookNames[p.look]; p.slow = look == "oldMan" || look == "oldWoman" || p.act == Crowd.Act.Stroll;
                if (p.from != p.until)
                {
                    var pts = new List<Vector3> { p.path[0] }; Vector3[] outOf; Door door;
                    if (livesIn.TryGetValue(i, out door))
                    {
                        // A shopkeeper who lives behind the shop: along the walk and in at the way through the counter.
                        pts.AddRange(new[] { door.inside[1], door.inside[2] });
                    }
                    else
                    {
                        if (leaving.TryGetValue(i, out outOf)) pts.AddRange(outOf);
                        var end = pts[pts.Count - 1];
                        var way = WayHome(new Vector2(end.x, end.z), further ? 0f : Rand(rnd, 8f, 45f), out door);
                        if (way == null) { left.Add(i); whyLeft[p.path[0]] = noWay; folk[i] = p; continue; }
                        foreach (var q in way) pts.Add(Along(q));
                        pts.Add(door.step); pts.AddRange(door.inside);
                    }
                    StepRound(pts, livesIn.ContainsKey(i) ? pts.Count : pts.Count - door.inside.Length);
                    p.home = Often(pts);
                    float m = 0; for (int k = 1; k < p.home.Length; k++) m += Vector3.Distance(p.home[k - 1], p.home[k]);
                    walked += m; longest = Mathf.Max(longest, m); n++;
                }
                folk[i] = p;
            }
            found.Add(n + "");
            }
            int moved = Resite(left); n += moved; if (moved > 0) report.Add("    " + moved + " people given another spot near by, with a way home from it: their own was shut in"); // LandMends.cs
            tookOut.Clear(); int sealed_ = Leave(left);
            none = 0; perMetre = 1; further = false;
            var homeless = new List<string>(); // by name and place, so the report says who, not only how many
            for (int i = 0; i < folk.Count; i++) { var p = folk[i]; if (p.from == p.until || p.home.Length > 0) continue; none++; /* counted here, among those who are still there: whoever Leave took out along with the one they were talking to is gone as well */ if (homeless.Count < 60) homeless.Add(lookNames[p.look] + " (" + p.act + ") at " + (-p.path[0].x).ToString("0") + " E, " + (-p.path[0].z).ToString("0") + " N, " + p.path[0].y.ToString("0") + " m" + (whyLeft.ContainsKey(p.path[0]) ? " (" + whyLeft[p.path[0]] + ")" : "")); }
            report.Add("  homes: " + n + " people with a door of their own among " + doors.Count + " (" + high + " more sit too high over the street), on average " + (walked / Mathf.Max(1, n)).ToString("0") + " m away, at most " + longest.ToString("0") + " m; " + none + " with no way home (they leave out of sight; found by each look: " + string.Join(", ", found.ToArray()) + "); " + sealed_ + " taken out of corners nobody could have walked into; " + stepped + " steps round things in the way" + (stuck > 0 ? ", " + stuck + " with no room to" : ""));
            if (homeless.Count > 0) report.Add("    no way home: " + string.Join("; ", homeless.ToArray()));
            if (tookOut.Count > 0) report.Add("    taken out: " + string.Join("; ", tookOut.ToArray()));
        }

        // ------------------------------------------------------------------ round what stands in the way

        static int stepped, stuck;

        /// <summary>How near `p` is to a street prop's foot (0 or less: on it). A banner's or a lantern's arm is overhead: only its post counts.</summary>
        static float FromProp(DressPick d, Vector2 p)
        {
            var r = FootOf(d.v); var n = FwdOf(d.yaw); var q = p - new Vector2(d.at.x, d.at.z);
            float x = Mathf.Abs(Vector2.Dot(q, new Vector2(n.y, -n.x)) - r.center.x) - r.width * 0.5f, z = Mathf.Abs(Vector2.Dot(q, n) - r.center.y) - r.height * 0.5f;
            return x <= 0 && z <= 0 ? Mathf.Max(x, z) : new Vector2(Mathf.Max(0, x), Mathf.Max(0, z)).magnitude;
        }

        static readonly Dictionary<string, Rect> propFeet = new Dictionary<string, Rect>();

        /// <summary>The ground a prop covers, across and along its front, as it was modelled.</summary>
        static Rect FootOf(KitStreet.Variant v)
        {
            Rect r; if (propFeet.TryGetValue(v.name, out r)) return r;
            if (v.name.StartsWith("banner") || v.name.StartsWith("postLantern") || v.name.StartsWith("marketPole")) r = new Rect(-0.13f, -0.13f, 0.26f, 0.26f);
            else
            {
                var b = new Bounds(); bool any = false;
                foreach (var f in v.asset.GetComponentsInChildren<MeshFilter>(true))
                {
                    if (f.sharedMesh == null || f.name.StartsWith("COL_") || f.name.EndsWith("_LOD1") || f.name.EndsWith("_LOD2")) continue;
                    var m = v.asset.transform.worldToLocalMatrix * f.transform.localToWorldMatrix; var o = f.sharedMesh.bounds;
                    for (int i = 0; i < 8; i++) { var c = m.MultiplyPoint3x4(o.center + Vector3.Scale(o.extents, new Vector3((i & 1) * 2 - 1, (i & 2) - 1, (i & 4) / 2 - 1))); if (any) b.Encapsulate(c); else { b = new Bounds(c, Vector3.zero); any = true; } }
                }
                r = any ? new Rect(b.min.x, b.min.z, b.size.x, b.size.z) : new Rect(-v.w * 0.5f, -v.d * 0.5f, v.w, v.d);
            }
            return propFeet[v.name] = r;
        }

        /// <summary>`p`, or the nearest spot beside it where nobody's legs are in a pile of goods or against a pole.</summary>
        static Vector2 OffProps(Vector2 p)
        {
            const float body = 0.32f; var near = new List<DressPick>();
            foreach (var d in dress) if (!d.v.name.StartsWith("hang") && (new Vector2(d.at.x, d.at.z) - p).sqrMagnitude < 16f) near.Add(d);
            for (float r = 0f; r < 1.5f; r += 0.1f)
                for (int k = 0; k < (r == 0f ? 1 : 16); k++)
                {
                    var q = p + new Vector2(Mathf.Cos(k * Mathf.PI / 8f), Mathf.Sin(k * Mathf.PI / 8f)) * r; bool free = true;
                    foreach (var d in near) if (FromProp(d, q) < body) { free = false; break; }
                    if (free && (r == 0f || !ByWall(q, q))) return q;
                }
            return p;
        }

        static DressPick InWay(Vector2 a, Vector2 b, List<DressPick> near, float room)
        {
            int n = Mathf.Max(1, Mathf.CeilToInt(Vector2.Distance(a, b) / 0.1f));
            for (int i = 0; i <= n; i++) { var p = Vector2.Lerp(a, b, i / (float)n); foreach (var d in near) if (FromProp(d, p) < room) return d; }
            return null;
        }

        static readonly Dictionary<long, bool> wallAt = new Dictionary<long, bool>();

        /// <summary>True when a straight walk from `a` to `b` would brush a building, a stall or a yard wall.</summary>
        static bool ByWall(Vector2 a, Vector2 b)
        {
            const float r = 0.2f; int n = Mathf.Max(1, Mathf.CeilToInt(Vector2.Distance(a, b) / 0.2f));
            for (int i = 0; i <= n; i++)
            {
                var at = Vector2.Lerp(a, b, i / (float)n); int x = Mathf.RoundToInt(at.x * 8f), z = Mathf.RoundToInt(at.y * 8f); long key = (x + 100000L) * 1000000L + z + 100000L; bool is_;
                if (!wallAt.TryGetValue(key, out is_))
                {
                    var p = new Vector2(x / 8f, z / 8f);
                    is_ = ByRail(p, r - 0.2f) || ByTrunk(p, r); foreach (var k in picksBy.At(p)) { if (Through(k.f, p, r)) continue; float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var l = PickLocal(k, p); if (Mathf.Abs(l.x) < hw + r && Mathf.Abs(l.y) < hd + r) { is_ = true; break; } }
                    if (!is_) foreach (var w in fencesBy.At(p)) if (InFoot(w, p, r)) { is_ = true; break; }
                    wallAt[key] = is_;
                }
                if (is_) return true;
            }
            return false;
        }

        /// <summary>Bends a walk round the piles, carts, poles and banners in it: the first `count` points are on open ground or a shop's walk.</summary>
        static void StepRound(List<Vector3> pts, int count)
        {
            const float body = 0.27f, room = 0.36f;
            var near = new List<DressPick>(); var outBy = new Dictionary<DressPick, int>(); // somebody on a bench, or at their pile, starts in it: from which point on they are out of it
            foreach (var d in dress)
            {
                if (d.v.name.StartsWith("hang")) continue; int o = 0; while (o < count && FromProp(d, new Vector2(pts[o].x, pts[o].z)) < body) o++; if (o >= count || o > 1 || o == 1 && d.v.name != "teaAwning") continue; // still in it after the first step: as before, left alone
                var c = new Vector2(d.at.x, d.at.z);
                for (int i = 1; i < count; i++) if (SegDist(c, new Vector2(pts[i - 1].x, pts[i - 1].z), new Vector2(pts[i].x, pts[i].z)) < 4f) { near.Add(d); outBy[d] = o; break; }
            }
            if (near.Count == 0) return;
            System.Func<Vector3, Vector2> flat = v => new Vector2(v.x, v.z);
            System.Func<Vector2, Vector3, Vector3> like = (p, v) => v.y - Hat(v.x, v.z) > 0.15f ? new Vector3(p.x, v.y, p.y) : Along(p); // on a shop's walk, or on the ground
            // A turn right beside something moves off it.
            for (int i = 1; i < count; i++)
            {
                var p = flat(pts[i]); bool on = false; foreach (var d in near) if (FromProp(d, p) < body) on = true;
                if (!on) continue;
                for (float r = 0.1f; r < 1.3f && on; r += 0.1f)
                    for (int k = 0; k < 16 && on; k++)
                    {
                        var q = p + new Vector2(Mathf.Cos(k * Mathf.PI / 8f), Mathf.Sin(k * Mathf.PI / 8f)) * r; bool free = true;
                        foreach (var d in near) if (FromProp(d, q) < room) free = false;
                        if (free && !ByWall(q, q)) { pts[i] = like(q, pts[i]); on = false; stepped++; }
                    }
            }
            // A straight piece through something goes by one or two of its corners, the shorter way about.
            int tries = 0;
            for (int i = 1; i < count && tries < 24; i++)
            {
                Vector2 a = flat(pts[i - 1]), b = flat(pts[i]); var d = InWay(a, b, i > 1 ? near : near.FindAll(q => outBy[q] < i), body);
                if (d == null) continue;
                tries++;
                var foot = FootOf(d.v); float hw = foot.width * 0.5f + room, hd = foot.height * 0.5f + room;
                var n = FwdOf(d.yaw); var side = new Vector2(n.y, -n.x); var c = new Vector2(d.at.x, d.at.z) + side * foot.center.x + n * foot.center.y;
                var corner = new[] { c + side * hw + n * hd, c + side * hw - n * hd, c - side * hw - n * hd, c - side * hw + n * hd };
                List<Vector2> best = null; float least = float.MaxValue;
                for (int k = 0; k < 4; k++)
                    for (int way = 0; way < 3; way++)
                    {
                        var via = new List<Vector2> { corner[k] }; if (way > 0) via.Add(corner[(k + (way == 1 ? 1 : 3)) % 4]);
                        float len = 0; bool ok = true; var at = a;
                        for (int m = 0; m <= via.Count && ok; m++) { var to = m < via.Count ? via[m] : b; len += Vector2.Distance(at, to); if (InWay(at, to, new List<DressPick> { d }, body) != null || m < via.Count && ByWall(to, to)) ok = false; else if (ByWall(at, to)) len += 8f; at = to; }
                        // A leg that brushes a wall, or a turn right by the next thing, only when nothing else will do.
                        foreach (var v in via) foreach (var o in near) if (o != d && FromProp(o, v) < body) len += 5f;
                        if (ok && len < least) { least = len; best = via; }
                    }
                if (best == null) { stuck++; continue; }
                for (int m = 0; m < best.Count; m++) { pts.Insert(i + m, like(best[m], pts[i - 1])); count++; }
                stepped++; i--; // and look at the new pieces
            }
        }

        static Vector3 Along(Vector2 p) { float deck = further ? SpanY(p) : float.NaN; if (!float.IsNaN(deck)) return new Vector3(p.x, deck, p.y); return OnGround(p, roadAt[Cell(p.x, p.y)] > 0.5f ? 0.02f : 0f); }

        /// <summary>Points at most 3 m apart, on the ground between those that are (a floor or a step keeps its own height).</summary>
        static Vector3[] Often(List<Vector3> pts)
        {
            var o = new List<Vector3> { pts[0] };
            for (int i = 1; i < pts.Count; i++)
            {
                var a = pts[i - 1]; var b = pts[i]; int n = Mathf.Max(1, Mathf.CeilToInt(Vector3.Distance(a, b) / (InCountry(new Vector2(a.x, a.z)) ? 1.2f : 3f))); // closer on the uneven ground of the villages
                bool up = a.y - Hat(a.x, a.z) > 0.25f, over = b.y - Hat(b.x, b.z) > 0.25f, raised = up && over || (up || over) && Vector3.Distance(a, b) < 6f; // across a raised floor, or down its steps
                for (int k = 1; k <= n; k++) o.Add(k == n ? b : raised ? Vector3.Lerp(a, b, k / (float)n) : Along(Vector2.Lerp(new Vector2(a.x, a.z), new Vector2(b.x, b.z), k / (float)n)));
            }
            return o.ToArray();
        }

        // ------------------------------------------------------------------ beats and journeys


        /// <summary>Guards in pairs, up and down the main streets by day and night.</summary>
        static void Patrols(System.Random rnd)
        {
            int beats = 0;
            foreach (var r in roads)
            {
                if (beats >= 7 || r.kind != "avenue" && !(r.kind == "street" && r.id.StartsWith("city"))) continue;
                foreach (var run in ClearRuns(r, 2f))
                {
                    if (run.Count < 30) continue;
                    bool near = false; foreach (var s in run) if (InKitArea(s[0])) near = true;
                    if (!near || beats >= 7) continue;
                    int len = Mathf.Min(run.Count, 90);
                    var mine = run.GetRange((run.Count - len) / 2, len); float phase = (float)rnd.NextDouble();
                    for (int two = 0; two < 2; two++)
                    {
                        AddPerson("guard", Crowd.Act.Walk, rnd, 0, 0, 0, false, UpAndDown(mine, two * 0.8f, r));
                        var g = folk[folk.Count - 1]; g.phase = phase; folk[folk.Count - 1] = g;
                    }
                    beats++;
                }
            }
        }

        /// <summary>Down one side of a stretch and back up the other; `in_` metres nearer its middle for somebody walking alongside.</summary>
        static Vector3[] UpAndDown(List<Vector2[]> run, float in_, Road r)
        {
            float lift = r.kind == "avenue" ? AvenueLift : r.kind == "street" ? 0.045f : r.id.StartsWith("city") ? 0.035f : 0f;
            var path = new Vector3[run.Count * 2];
            for (int i = 0; i < run.Count; i++)
            {
                var s = run[i]; var mid = (s[0] + s[1]) * 0.5f;
                path[i] = OnGround(s[0] + (mid - s[0]).normalized * in_, lift);
                path[run.Count * 2 - 1 - i] = OnGround(s[1] + (mid - s[1]).normalized * in_, lift);
            }
            return path;
        }

        /// <summary>Disciples on the road between the city's north gate and the sect's, in ones, twos and threes.</summary>
        static void Travellers(System.Random rnd)
        {
            var north = roads.Find(r => r.id == "avenueNorth"); var frost = roads.Find(r => r.id == "frostpeak"); var sect = roads.Find(r => r.id == "sectRoad");
            if (north == null || frost == null || sect == null) { report.Add("  no road to the sect: nobody travels it"); return; }
            var way = new List<Vector2>();
            System.Action<Road, int, int> add = (r, a, b) => { for (int i = a; i != b; i += a < b ? 1 : -1) way.Add(r.pts[i]); way.Add(r.pts[b]); };
            // Out of the plaza's north side, through the gate, up the Frostpeak road, then off on the sect's.
            bool flip = Vector2.Distance(north.pts[0], frost.pts[0]) < Vector2.Distance(north.pts[north.pts.Count - 1], frost.pts[0]);
            add(north, flip ? north.pts.Count - 1 : 0, flip ? 0 : north.pts.Count - 1);
            int turn = 0; float gap = float.MaxValue;
            for (int i = 0; i < frost.pts.Count; i++) { float d = Vector2.Distance(frost.pts[i], sect.pts[0]); if (d < gap) { gap = d; turn = i; } }
            add(frost, 0, turn); add(sect, 0, sect.pts.Count - 1);
            float len = 0; for (int i = 1; i < way.Count; i++) len += Vector2.Distance(way[i - 1], way[i]);
            // It is too far to go there and back in a day. Those who live in the town go out along it and home again, those
            // who live at the sect come down from their end, each as far as their day has time for.
            string[][] bands = { new[] { "merchant", "porter" }, new[] { "monk" }, new[] { "townsman", "townswoman" }, new[] { "scholar" }, new[] { "porter" },
                new[] { "discipleMale", "discipleFemale" }, new[] { "discipleFemale" }, new[] { "discipleMale", "discipleMale", "discipleFemale" }, new[] { "sectElder", "discipleMale" }, new[] { "discipleFemale", "discipleFemale" } };
            const float until = 21.5f, hourly = 60f; // metres in an hour of the day, with the rests they take
            for (int g = 0; g < bands.Length; g++)
            {
                bool town = g < 5; float from = 5f + (g % 5) * 0.8f, far = (until - from) * hourly * 0.5f; var mine = new List<Vector2>(); float gone = 0;
                for (int i = 0; i < way.Count && gone < far; i++) { mine.Add(way[town ? i : way.Count - 1 - i]); if (mine.Count > 1) gone += Vector2.Distance(mine[mine.Count - 1], mine[mine.Count - 2]); }
                for (int m = 0; m < bands[g].Length; m++)
                {
                    var path = new Vector3[mine.Count * 2];
                    for (int i = 0; i < mine.Count; i++)
                    {
                        var dir = (mine[Mathf.Min(i + 1, mine.Count - 1)] - mine[Mathf.Max(0, i - 1)]).normalized; var left = new Vector2(-dir.y, dir.x);
                        float off = 0.7f + 0.75f * (m % 2); var back = dir * (m / 2) * 1.3f;
                        path[i] = OnRoadOrBridge(mine[i] + left * off - back); path[mine.Count * 2 - 1 - i] = OnRoadOrBridge(mine[i] - left * off + back);
                    }
                    // Round whatever stands at the road's edge (a lantern by the sect's gate stood in five disciples' way). Throws no dice.
                    var round = new List<Vector3>(path); StepRound(round, round.Count);
                    AddPerson(bands[g][m], Crowd.Act.Walk, rnd, 0, from, until, false, round.ToArray());
                }
            }
            report.Add("  the road to the sect: " + len.ToString("0") + " m each way" + (gap > 12f ? " (a gap of " + gap.ToString("0") + " m where it leaves the Frostpeak road)" : ""));
        }

        /// <summary>The ground, or the bridge deck over it.</summary>
        static Vector3 OnRoadOrBridge(Vector2 p)
        {
            float y = Hat(p.x, p.y), g = y;
            foreach (var b in beams)
            {
                if (b.size.y > 0.8f || Mathf.Max(b.size.x, b.size.z) < 1.5f || Mathf.Min(b.size.x, b.size.z) < 0.25f) continue; // decks and planks, not rails
                if ((new Vector2(b.c.x, b.c.z) - p).sqrMagnitude > b.size.sqrMagnitude) continue;
                var inv = Quaternion.Inverse(b.rot); var o = inv * (new Vector3(p.x, g + 20f, p.y) - b.c); var d = inv * Vector3.down; float t;
                if (new Bounds(Vector3.zero, b.size).IntersectRay(new Ray(o, d), out t)) { float top = g + 20f - t; if (top > y && top < g + 9f) y = top; }
            }
            return new Vector3(p.x, y, p.y);
        }
    }
}
