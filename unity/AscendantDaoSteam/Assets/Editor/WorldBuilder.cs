// Builds the Steam Mortal World from data, layer by layer (notes: Decisions 2026-12-11):
//   Assets/World/world.json             the tile grid every region shares
//   Assets/World/Regions/<id>.json      a region: its core from the web walk, the land round it read from the
//                                       world map (layer 1), its roads, rivers, mountains and cliffs (layer 2)
// into Assets/World/Built/ (ignored by git): one Unity Terrain per 256 m tile, the rivers' water, and the scene
// MortalWorld.unity. Nothing in Built/ is edited by hand: change the data and build again (menu Ascendant Dao >
// World > Build ground, or -executeMethod AscendantDao.EditorTools.WorldBuilder.BuildGround).
//
// Coordinates: the web walk's metres from Cloudrest's square, x east and z south. Unity mirrors x
// (Unity x = -web x), as SceneBuilder does, so the web's own layout drops onto this ground unchanged.
// Inside the core's keep radius nothing here touches the web's ground.
using System;
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static class WorldBuilder
    {
        const string Data = "Assets/World/";
        const string Out = "Assets/World/Built/";

        /// <summary>A line through the land (a road, a river, a ridge, a cliff), resampled every few metres.</summary>
        sealed class Line
        {
            public string id, name;
            public Vector2[] p;      // web x, z
            public float[] h;        // a road's grade, a river's water
            public float[] half;     // a river's half width
            public float[] depth;    // a river's depth
            public float width, height, rise, face;
            public Vector2 high;     // a cliff: a point on its high side
            public float reach;      // how far from the line it changes the land
        }

        /// <summary>A building or thing standing outside the town, on its own levelled pad.</summary>
        sealed class Structure
        {
            public string id, model, why;
            public Vector2 at, face; public bool faceSet;
            public float w, d, y;
            public bool pad = true;
            public bool byRiver; // stands at the water's edge of the nearest river, facing it
        }

        /// <summary>Where a road crosses a river: the bridge's middle, the road's way across, its height at the banks.</summary>
        sealed class Crossing
        {
            public string road, river;
            public Vector2 at, dir;
            public float h;
        }

        /// <summary>One region: the web walk's own heights at its core, the world map's land round it, and what runs through it.</summary>
        sealed class Region
        {
            public string id, name;
            public int i0, j0, i1, j1;
            public float keep, join;
            public float gridMin, gridStep;
            public int gridSize;
            public float[] grid;
            public WalkLand walk; // Assets/Scripts/Core/WalkLand.cs
            public readonly List<Vector4> points = new List<Vector4>(); // x, z, lift, hills
            public readonly Dictionary<string, Color> colours = new Dictionary<string, Color>();
            public readonly List<Line> roads = new List<Line>(), rivers = new List<Line>(), ranges = new List<Line>(), cliffs = new List<Line>();
            public readonly List<Vector4> peaks = new List<Vector4>(); // x, z, height, radius
            // Layer 3.
            public bool town;
            public string bridgeModel; public float bridgeBank, bridgeLength;
            public string waystoneModel; public float waystoneW, waystoneD, waystoneFromEnd;
            public readonly List<Structure> structures = new List<Structure>();
            public readonly List<Crossing> bridges = new List<Crossing>();

            // The finished land, one sample a metre over the whole region, in web coordinates.
            public int ox, oz, nx, nz;        // web x, z of sample 0; samples across
            public float[] height, road, bank;

            public float Core(float wx, float wz)
            {
                float max = gridMin + gridStep * (gridSize - 1);
                float fx = (Mathf.Clamp(wx, gridMin, max) - gridMin) / gridStep, fz = (Mathf.Clamp(wz, gridMin, max) - gridMin) / gridStep;
                int ix = Mathf.Min(gridSize - 2, (int)fx), iz = Mathf.Min(gridSize - 2, (int)fz);
                float tx = fx - ix, tz = fz - iz;
                float h00 = grid[iz * gridSize + ix], h10 = grid[iz * gridSize + ix + 1], h01 = grid[(iz + 1) * gridSize + ix], h11 = grid[(iz + 1) * gridSize + ix + 1];
                return Mathf.Lerp(Mathf.Lerp(h00, h10, tx), Mathf.Lerp(h01, h11, tx), tz);
            }

            /// <summary>
            /// Layer 1: the walk's own terraced hills carried on outward (the same land the web would draw
            /// there), scaled by how hilly the map is there and lifted or lowered to the map's level.
            /// </summary>
            public float Land(float wx, float wz)
            {
                float lift = 0, hills = 0, sum = 0;
                foreach (var p in points)
                {
                    float dx = wx - p.x, dz = wz - p.y;
                    float w = 1f / (dx * dx + dz * dz + 400f);
                    w *= w; // inverse fourth power: each point holds its own ground, blending between
                    lift += p.z * w; hills += p.w * w; sum += w;
                }
                return lift / sum + hills / sum * (float)walk.Terraced(wx, wz);
            }

            /// <summary>0 inside the web's ground, 1 past where it joins the new land.</summary>
            public float Ring(float wx, float wz)
            {
                return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(keep, join, Mathf.Sqrt(wx * wx + wz * wz)));
            }

            /// <summary>Layer 1 alone: the web's ground in the core, easing into the map's land.</summary>
            public float Ground(float wx, float wz)
            {
                float k = Ring(wx, wz);
                if (k <= 0) return Core(wx, wz);
                if (k >= 1) return Land(wx, wz);
                return Mathf.Lerp(Core(wx, wz), Land(wx, wz), k);
            }

            public int Index(int gx, int gz) { return gz * nx + gx; }

            /// <summary>The finished height at a web point, read from the samples.</summary>
            public float At(float wx, float wz)
            {
                float fx = Mathf.Clamp(wx - ox, 0, nx - 1.001f), fz = Mathf.Clamp(wz - oz, 0, nz - 1.001f);
                int ix = (int)fx, iz = (int)fz;
                float tx = fx - ix, tz = fz - iz;
                return Mathf.Lerp(Mathf.Lerp(height[Index(ix, iz)], height[Index(ix + 1, iz)], tx), Mathf.Lerp(height[Index(ix, iz + 1)], height[Index(ix + 1, iz + 1)], tx), tz);
            }

            public float Sample(float[] map, float wx, float wz)
            {
                int ix = Mathf.Clamp(Mathf.RoundToInt(wx - ox), 0, nx - 1), iz = Mathf.Clamp(Mathf.RoundToInt(wz - oz), 0, nz - 1);
                return map[Index(ix, iz)];
            }
        }

        static int tile, heightmapRes, splatRes;
        static float groundBase, groundRange;
        static readonly List<string> report = new List<string>();

        [MenuItem("Ascendant Dao/World/Build ground")]
        public static void BuildGround()
        {
            report.Clear();
            var world = JsonValue.Parse(File.ReadAllText(Data + "world.json"));
            tile = (int)world["tile"].Number;
            heightmapRes = (int)world["heightmap"].Number;
            splatRes = (int)world["splatmap"].Number;
            groundBase = (float)world["groundBase"].Number;
            groundRange = (float)world["groundRange"].Number;

            if (Directory.Exists(Out)) AssetDatabase.DeleteAsset(Out.TrimEnd('/'));
            Directory.CreateDirectory(Out);
            AssetDatabase.Refresh();

            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var root = new GameObject("Mortal World");
            var ground = new GameObject("Ground").transform;
            ground.SetParent(root.transform, false);
            var water = new GameObject("Water").transform;
            water.SetParent(root.transform, false);

            var tiles = new Dictionary<Vector2Int, Terrain>();
            Region first = null;
            foreach (var idv in world["regions"].Items)
            {
                var region = Load(idv.AsString());
                first = first ?? region;
                Shape(region);
                Pads(region);
                var material = TerrainMaterial(region);
                var layers = Layers(region);
                for (int j = region.j0; j <= region.j1; j++)
                    for (int i = region.i0; i <= region.i1; i++)
                        tiles[new Vector2Int(i, j)] = Tile(region, i, j, layers, material, ground);
                Water(region, water);
                Build(region, root.transform);
            }
            // Neighbours, so the tiles' levels of detail meet without cracks: left is -x, top is +z.
            foreach (var kv in tiles)
            {
                Terrain Get(int di, int dj) { return tiles.TryGetValue(kv.Key + new Vector2Int(di, dj), out var t) ? t : null; }
                kv.Value.SetNeighbors(Get(-1, 0), Get(0, 1), Get(1, 0), Get(0, -1));
            }

            Sun(root.transform, first);
            LookingNorth(root.transform, first);
            AssetDatabase.SaveAssets();
            EditorSceneManager.SaveScene(scene, Out + "MortalWorld.unity");
            Directory.CreateDirectory("../out");
            File.WriteAllLines("../out/world-report.txt", report);
            Debug.Log("[WorldBuilder] built the ground: " + tiles.Count + " tiles; report in unity/out/world-report.txt");
        }

        // ------------------------------------------------------------------ data

        static Vector2[] Points(JsonValue list)
        {
            var pts = new Vector2[list.Items.Count];
            for (int k = 0; k < pts.Length; k++) pts[k] = new Vector2((float)list.Items[k].Items[0].Number, (float)list.Items[k].Items[1].Number);
            return pts;
        }

        static Region Load(string id)
        {
            var d = JsonValue.Parse(File.ReadAllText(Data + "Regions/" + id + ".json"));
            var r = new Region { id = id, name = d["name"].AsString() };
            r.i0 = (int)d["tiles"]["from"].Items[0].Number; r.j0 = (int)d["tiles"]["from"].Items[1].Number;
            r.i1 = (int)d["tiles"]["to"].Items[0].Number; r.j1 = (int)d["tiles"]["to"].Items[1].Number;
            var core = d["core"];
            r.keep = (float)core["keep"].Number; r.join = (float)core["join"].Number;
            var layout = JsonValue.Parse(File.ReadAllText("Assets/StreamingAssets/" + core["layout"].AsString()));
            var g = layout["heightGrid"];
            r.gridMin = (float)g["min"].Number; r.gridStep = (float)g["step"].Number; r.gridSize = (int)g["size"].Number;
            r.grid = new float[g["heights"].Items.Count];
            for (int k = 0; k < r.grid.Length; k++) r.grid[k] = (float)g["heights"].Items[k].Number;
            var n = d["walkLand"];
            r.walk = new WalkLand { seed = (int)n["seed"].Number, amp = n["amp"].Number, scale = n["scale"].Number, terrace = n["terrace"].Number, warp = n["warp"].Number };
            foreach (var p in d["points"].Items)
                r.points.Add(new Vector4((float)p["x"].Number, (float)p["z"].Number, (float)p["lift"].Number, (float)p["hills"].Number));
            // The core's own edge joins the new land: points just outside it, at the walk's height there,
            // so the land beyond starts where the walk's ground stops instead of where the map's points say.
            for (int a = 0; a < 36; a++)
            {
                float ang = a * Mathf.PI * 2f / 36f, rr = r.join + 4f;
                float kx = Mathf.Cos(ang) * r.keep, kz = Mathf.Sin(ang) * r.keep;
                r.points.Add(new Vector4(Mathf.Cos(ang) * rr, Mathf.Sin(ang) * rr, r.Core(kx, kz) - (float)r.walk.Terraced(kx, kz), 1f));
            }
            foreach (var key in d["colours"].Keys)
                if (ColorUtility.TryParseHtmlString(d["colours"][key].AsString(), out var c)) r.colours[key] = c;

            var l2 = d["layer2"];
            if (l2?.Kind == JsonKind.Object)
            {
                foreach (var v in l2["roads"].Items)
                {
                    var line = new Line { id = v["id"].AsString(), name = v["to"].AsString(), width = (float)v["width"].Number, p = Smooth(Points(v["points"]), 4f) };
                    line.height = (float)v["start"].Items[2].Number; // the web road's own height where it ends
                    r.roads.Add(line);
                }
                foreach (var v in l2["rivers"].Items)
                {
                    var line = new Line { id = v["id"].AsString(), name = v["name"].AsString(), p = Smooth(Points(v["points"]), 4f) };
                    float w0 = (float)v["halfWidth"].Items[0].Number, w1 = (float)v["halfWidth"].Items[1].Number;
                    float d0 = (float)v["depth"].Items[0].Number, d1 = (float)v["depth"].Items[1].Number;
                    line.half = new float[line.p.Length]; line.depth = new float[line.p.Length];
                    for (int k = 0; k < line.p.Length; k++)
                    {
                        float t = k / (float)(line.p.Length - 1);
                        line.half[k] = Mathf.Lerp(w0, w1, t); line.depth[k] = Mathf.Lerp(d0, d1, t);
                    }
                    line.height = (float)v["lowest"].Number;
                    r.rivers.Add(line);
                }
                foreach (var v in l2["ranges"].Items)
                    r.ranges.Add(new Line { id = v["id"].AsString(), height = (float)v["height"].Number, width = (float)v["width"].Number, p = Smooth(Points(v["points"]), 8f) });
                foreach (var v in l2["peaks"].Items)
                    r.peaks.Add(new Vector4((float)v["x"].Number, (float)v["z"].Number, (float)v["height"].Number, (float)v["radius"].Number));
                foreach (var v in l2["cliffs"].Items)
                    r.cliffs.Add(new Line { id = v["id"].AsString(), rise = (float)v["rise"].Number, face = (float)v["face"].Number, p = Smooth(Points(v["points"]), 4f), high = new Vector2((float)v["high"].Items[0].Number, (float)v["high"].Items[1].Number) });
            }
            var l3 = d["layer3"];
            if (l3?.Kind == JsonKind.Object)
            {
                r.town = l3["town"]?.Kind == JsonKind.Bool && l3["town"].Bool;
                r.bridgeModel = l3["bridge"]["model"].AsString(); r.bridgeBank = (float)l3["bridge"]["bank"].Number; r.bridgeLength = (float)l3["bridge"]["length"].Number;
                r.waystoneModel = l3["waystone"]["model"].AsString(); r.waystoneW = (float)l3["waystone"]["w"].Number; r.waystoneD = (float)l3["waystone"]["d"].Number; r.waystoneFromEnd = (float)l3["waystone"]["fromEnd"].Number;
                foreach (var v in l3["structures"].Items)
                {
                    var st = new Structure { id = v["id"].AsString(), model = v["model"].AsString(), why = v["why"].AsString(), at = new Vector2((float)v["x"].Number, (float)v["z"].Number), w = (float)v["w"].Number, d = (float)v["d"].Number };
                    if (v["pad"]?.Kind == JsonKind.Bool) st.pad = v["pad"].Bool;
                    if (v["byRiver"]?.Kind == JsonKind.Bool) st.byRiver = v["byRiver"].Bool;
                    if (v["face"]?.Kind == JsonKind.Array) { st.face = new Vector2((float)v["face"].Items[0].Number, (float)v["face"].Items[1].Number); st.faceSet = true; }
                    r.structures.Add(st);
                }
            }
            report.Add(id + ": tiles " + r.i0 + "," + r.j0 + " to " + r.i1 + "," + r.j1 + ", " + (r.i1 - r.i0 + 1) * tile + " by " + (r.j1 - r.j0 + 1) * tile + " m; the web's ground kept to " + r.keep + " m, joined by " + r.join + " m; " + d["points"].Items.Count + " map points; " + r.roads.Count + " roads, " + r.rivers.Count + " rivers, " + r.ranges.Count + " ranges, " + r.peaks.Count + " peaks, " + r.cliffs.Count + " cliffs");
            return r;
        }

        /// <summary>A drawn line made smooth (Chaikin, twice) and resampled every <paramref name="step"/> metres.</summary>
        static Vector2[] Smooth(Vector2[] pts, float step)
        {
            var cur = new List<Vector2>(pts);
            for (int pass = 0; pass < 2; pass++)
            {
                var next = new List<Vector2> { cur[0] };
                for (int k = 0; k < cur.Count - 1; k++)
                {
                    next.Add(Vector2.Lerp(cur[k], cur[k + 1], 0.25f));
                    next.Add(Vector2.Lerp(cur[k], cur[k + 1], 0.75f));
                }
                next.Add(cur[cur.Count - 1]);
                cur = next;
            }
            var res = new List<Vector2> { cur[0] };
            float carry = 0;
            for (int k = 0; k < cur.Count - 1; k++)
            {
                float len = Vector2.Distance(cur[k], cur[k + 1]);
                float t = step - carry;
                while (t <= len) { res.Add(Vector2.Lerp(cur[k], cur[k + 1], t / len)); t += step; }
                carry = len - (t - step);
            }
            if (Vector2.Distance(res[res.Count - 1], cur[cur.Count - 1]) > 0.5f) res.Add(cur[cur.Count - 1]);
            return res.ToArray();
        }


        // ------------------------------------------------------------------ shaping the land

        /// <summary>
        /// Every metre of the region, in order: the ground (layer 1); mountains and cliffs raised past the
        /// web's ground; rivers carved, each finding its own fall downhill; roads graded on top. Nothing
        /// inside the core's keep radius changes.
        /// </summary>
        static void Shape(Region r)
        {
            r.ox = -(r.i1 * tile + tile / 2); // web x = -Unity x: the region's west edge is the highest tile's Unity edge
            r.oz = r.j0 * tile - tile / 2;
            r.nx = (r.i1 - r.i0 + 1) * tile + 1;
            r.nz = (r.j1 - r.j0 + 1) * tile + 1;
            int count = r.nx * r.nz;
            r.height = new float[count]; r.road = new float[count]; r.bank = new float[count];
            var ring = new float[count];
            for (int gz = 0; gz < r.nz; gz++)
                for (int gx = 0; gx < r.nx; gx++)
                {
                    float wx = r.ox + gx, wz = r.oz + gz;
                    int k = r.Index(gx, gz);
                    ring[k] = r.Ring(wx, wz);
                    r.height[k] = r.Ground(wx, wz);
                }

            // Mountains: ridges with a craggy top, stone pillars, and cliffs up to a plateau.
            var lift = new float[count];
            foreach (var m in r.ranges)
            {
                m.reach = m.width;
                Stamp(r, m, (k, d, seg, t) =>
                {
                    float f = Mathf.Clamp01(1f - d / m.width);
                    if (f <= 0) return;
                    int gx = k % r.nx, gz = k / r.nx;
                    float crag = 0.55f + 0.45f * Ridged((r.ox + gx) * 0.011f, (r.oz + gz) * 0.011f, 3);
                    lift[k] = Mathf.Max(lift[k], m.height * Mathf.Pow(f, 1.6f) * crag);
                });
            }
            foreach (var pk in r.peaks)
            {
                int x0 = Mathf.Max(0, (int)(pk.x - pk.w - r.ox)), x1 = Mathf.Min(r.nx - 1, (int)(pk.x + pk.w - r.ox) + 1);
                int z0 = Mathf.Max(0, (int)(pk.y - pk.w - r.oz)), z1 = Mathf.Min(r.nz - 1, (int)(pk.y + pk.w - r.oz) + 1);
                for (int gz = z0; gz <= z1; gz++)
                    for (int gx = x0; gx <= x1; gx++)
                    {
                        float wx = r.ox + gx, wz = r.oz + gz;
                        float jag = 1f + 0.25f * (Mathf.PerlinNoise(wx * 0.05f + pk.x, wz * 0.05f) - 0.5f);
                        float f = Mathf.Clamp01(1f - Vector2.Distance(new Vector2(wx, wz), new Vector2(pk.x, pk.y)) / (pk.w * jag));
                        // Steep sides and a rounded top: a stone pillar, not a cone.
                        float h = pk.z * Mathf.SmoothStep(0, 1, Mathf.Pow(f, 0.7f));
                        int k = r.Index(gx, gz);
                        lift[k] = Mathf.Max(lift[k], h);
                    }
            }
            foreach (var c in r.cliffs)
            {
                // Which side of the cliff each metre is on, over the whole region: the line runs edge to edge.
                for (int gz = 0; gz < r.nz; gz++)
                    for (int gx = 0; gx < r.nx; gx++)
                    {
                        var q = new Vector2(r.ox + gx, r.oz + gz);
                        float best = float.MaxValue; int seg = 0;
                        for (int s = 0; s < c.p.Length - 1; s++)
                        {
                            float d = SegDist(q, c.p[s], c.p[s + 1], out _);
                            if (d < best) { best = d; seg = s; }
                        }
                        Vector2 a = c.p[seg], b = c.p[seg + 1];
                        bool high = Mathf.Sign(Cross(b - a, q - a)) == Mathf.Sign(Cross(b - a, c.high - a));
                        float side = high ? best : -best;
                        float jag = (Mathf.PerlinNoise(q.x * 0.06f, q.y * 0.06f) - 0.5f) * c.face;
                        lift[r.Index(gx, gz)] += c.rise * Mathf.SmoothStep(0, 1, Mathf.InverseLerp(-c.face / 2, c.face / 2, side + jag));
                    }
            }
            for (int k = 0; k < count; k++) r.height[k] += lift[k] * ring[k];

            // Rivers: the water finds its way down; the bed is cut under it, the banks slope to the land.
            var riverNear = new float[count];
            for (int k = 0; k < count; k++) riverNear[k] = float.MaxValue;
            foreach (var v in r.rivers)
            {
                v.h = new float[v.p.Length];
                float last = float.MaxValue;
                for (int k = 0; k < v.p.Length; k++)
                {
                    float g = r.At(v.p[k].x, v.p[k].y);
                    last = Mathf.Max(v.height, Mathf.Min(last, g - 1.0f));
                    v.h[k] = last;
                }
                // Smoothed, still never rising downstream.
                for (int pass = 0; pass < 4; pass++)
                    for (int k = 1; k < v.p.Length - 1; k++) v.h[k] = Mathf.Min(v.h[k - 1], (v.h[k - 1] + v.h[k] + v.h[k + 1]) / 3f);
                const float bankWidth = 14f;
                v.reach = v.half[v.half.Length - 1] + bankWidth;
                var near = new float[count]; var nearHalf = new float[count]; var nearWater = new float[count]; var nearDepth = new float[count];
                for (int k = 0; k < count; k++) near[k] = float.MaxValue;
                Stamp(r, v, (k, d, seg, t) =>
                {
                    if (d >= near[k]) return;
                    near[k] = d;
                    nearHalf[k] = Mathf.Lerp(v.half[seg], v.half[seg + 1], t);
                    nearWater[k] = Mathf.Lerp(v.h[seg], v.h[seg + 1], t);
                    nearDepth[k] = Mathf.Lerp(v.depth[seg], v.depth[seg + 1], t);
                });
                for (int k = 0; k < count; k++)
                {
                    float d = near[k], hw = nearHalf[k], wh = nearWater[k];
                    if (d > hw + bankWidth || ring[k] <= 0) continue;
                    float g = r.height[k], h;
                    // The bed under the water; the banks slope back up to the land.
                    if (d < hw) h = Mathf.Min(g, wh - nearDepth[k] * (1f - (d / hw) * (d / hw)));
                    else h = Mathf.Min(g, Mathf.Lerp(wh + 0.35f, g, Mathf.SmoothStep(0, 1, (d - hw) / bankWidth)));
                    // A low lip at the water's edge, so the water never spills over lower land beside it.
                    if (d >= hw && d < hw + 3f) h = Mathf.Max(h, wh + 0.3f);
                    r.height[k] = Mathf.Lerp(g, h, ring[k]);
                    r.bank[k] = Mathf.Max(r.bank[k], (1f - Mathf.SmoothStep(0, 1, (d - hw) / 6f)) * ring[k]);
                    riverNear[k] = Mathf.Min(riverNear[k], d - hw);
                }
                report.Add("  river " + v.id + ": " + (int)Length(v.p) + " m, water from " + v.h[0].ToString("0.0") + " m down to " + v.h[v.h.Length - 1].ToString("0.0") + " m");
            }

            // Roads: each graded smooth from where the web's road ends; the report gives the steepest stretch.
            foreach (var rd in r.roads)
            {
                rd.h = new float[rd.p.Length];
                // The land under the road, but not the riverbed: across a river the road holds the banks' height for a bridge.
                var wet = new bool[rd.p.Length];
                for (int k = 0; k < rd.p.Length; k++) { rd.h[k] = r.At(rd.p[k].x, rd.p[k].y); wet[k] = r.Sample(riverNear, rd.p[k].x, rd.p[k].y) < 8f; }
                for (int k = 0; k < rd.p.Length; k++)
                {
                    if (!wet[k]) continue;
                    int a0 = k, a1 = k;
                    while (a0 > 0 && wet[a0]) a0--;
                    while (a1 < rd.p.Length - 1 && wet[a1]) a1++;
                    for (int q = a0 + 1; q < a1; q++) rd.h[q] = Mathf.Lerp(rd.h[a0], rd.h[a1], (q - a0) / (float)(a1 - a0));
                    k = a1;
                }
                rd.h[0] = rd.height;
                // Smoothed over about 60 m, so a road rides the land's swell, not every terrace step.
                for (int pass = 0; pass < 60; pass++)
                {
                    for (int k = 1; k < rd.p.Length - 1; k++) rd.h[k] = (rd.h[k - 1] + 2 * rd.h[k] + rd.h[k + 1]) / 4f;
                    int e = rd.p.Length - 1; // the far end is free: it eases in with the rest, the next region's road meets it
                    rd.h[e] = (rd.h[e - 1] + rd.h[e]) / 2f;
                }
                rd.reach = rd.width / 2 + 6f;
                var near = new float[count];
                for (int k = 0; k < count; k++) near[k] = float.MaxValue;
                var at = new float[count];
                Stamp(r, rd, (k, d, seg, t) =>
                {
                    if (d < near[k]) { near[k] = d; at[k] = Mathf.Lerp(rd.h[seg], rd.h[seg + 1], t); }
                });
                for (int k = 0; k < count; k++)
                {
                    if (near[k] == float.MaxValue) continue;
                    float w = (1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(rd.width / 2, rd.width / 2 + 5f, near[k]))) * ring[k];
                    // A road does not dam a river: there it stops at the bank, for a bridge (layer 3).
                    if (riverNear[k] < 3f) w = 0;
                    if (w <= 0) continue;
                    r.height[k] += (at[k] - r.height[k]) * w;
                    r.road[k] = Mathf.Max(r.road[k], (1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(rd.width / 2 - 0.4f, rd.width / 2 + 1.2f, near[k]))) * ring[k]);
                }
                float steep = 0; Vector2 steepAt = rd.p[0];
                for (int k = 1; k < rd.p.Length; k++)
                {
                    float g = Mathf.Abs(rd.h[k] - rd.h[k - 1]) / Mathf.Max(0.5f, Vector2.Distance(rd.p[k], rd.p[k - 1]));
                    if (g > steep) { steep = g; steepAt = rd.p[k]; }
                }
                report.Add("  road to " + rd.name + ": " + (int)Length(rd.p) + " m, from " + rd.h[0].ToString("0.0") + " m to " + rd.h[rd.h.Length - 1].ToString("0.0") + " m, steepest 1 in " + (steep > 0 ? (1f / steep).ToString("0.0") : "-") + " at " + steepAt.x.ToString("0") + ", " + steepAt.y.ToString("0"));
                // Where its line crosses a river's line, a bridge (layer 3).
                foreach (var v in r.rivers)
                    for (int a = 0; a < rd.p.Length - 1; a++)
                        for (int b = 0; b < v.p.Length - 1; b++)
                        {
                            if (!Intersect(rd.p[a], rd.p[a + 1], v.p[b], v.p[b + 1], out float t)) continue;
                            var c = new Crossing { road = rd.name, river = v.name, at = Vector2.Lerp(rd.p[a], rd.p[a + 1], t), dir = (rd.p[a + 1] - rd.p[a]).normalized, h = Mathf.Lerp(rd.h[a], rd.h[a + 1], t) };
                            r.bridges.Add(c);
                            report.Add("    a bridge over " + v.name + " at " + c.at.x.ToString("0") + ", " + c.at.y.ToString("0") + ", deck ends at " + c.h.ToString("0.0") + " m");
                        }
                // A waystone near its far end, beside it on the right going out, facing it.
                if (r.waystoneModel != null)
                {
                    float want = Length(rd.p) - r.waystoneFromEnd, run = 0;
                    for (int a = 0; a < rd.p.Length - 1; a++)
                    {
                        float len = Vector2.Distance(rd.p[a], rd.p[a + 1]);
                        if (run + len < want) { run += len; continue; }
                        var q = Vector2.Lerp(rd.p[a], rd.p[a + 1], (want - run) / len);
                        var dir = (rd.p[a + 1] - rd.p[a]).normalized;
                        var right = new Vector2(-dir.y, dir.x);
                        r.structures.Add(new Structure { id = "waystone." + rd.id, model = r.waystoneModel, why = "the way to " + rd.name, at = q + right * (rd.width / 2 + 2.2f), face = q, faceSet = true, w = r.waystoneW, d = r.waystoneD, pad = false });
                        break;
                    }
                }
            }
        }

        /// <summary>Layer 3's ground: each structure on a level pad, eased into the land round it; never on a road or a riverbank.</summary>
        static void Pads(Region r)
        {
            // Those that stand by a river go to its nearest water's edge, on the side they were drawn.
            foreach (var st in r.structures)
            {
                if (!st.byRiver) continue;
                float bd = float.MaxValue; Vector2 at = st.at, mid = st.at; float half = 0;
                foreach (var v in r.rivers)
                    for (int k = 0; k < v.p.Length - 1; k++)
                    {
                        float d = SegDist(st.at, v.p[k], v.p[k + 1], out float t);
                        if (d < bd) { bd = d; mid = Vector2.Lerp(v.p[k], v.p[k + 1], t); half = Mathf.Lerp(v.half[k], v.half[k + 1], t); }
                    }
                var outward = (st.at - mid).normalized;
                st.at = mid + outward * (half + st.d * 0.3f); // the front stilts stand in the shallows
                st.face = mid; st.faceSet = true; st.pad = false;
            }
            foreach (var st in r.structures)
            {
                float reach = Mathf.Max(st.w, st.d) / 2 + 1.5f, ease = 5f;
                if (!st.pad) { st.y = r.At(st.at.x, st.at.y); continue; }
                float sum = 0; int n = 0;
                for (float dz = -st.d / 2; dz <= st.d / 2; dz += 1f)
                    for (float dx = -st.w / 2; dx <= st.w / 2; dx += 1f) { sum += r.At(st.at.x + dx, st.at.y + dz); n++; }
                st.y = sum / Mathf.Max(1, n);
                int x0 = Mathf.Max(0, (int)(st.at.x - reach - ease - r.ox)), x1 = Mathf.Min(r.nx - 1, (int)(st.at.x + reach + ease - r.ox) + 1);
                int z0 = Mathf.Max(0, (int)(st.at.y - reach - ease - r.oz)), z1 = Mathf.Min(r.nz - 1, (int)(st.at.y + reach + ease - r.oz) + 1);
                for (int gz = z0; gz <= z1; gz++)
                    for (int gx = x0; gx <= x1; gx++)
                    {
                        int k = r.Index(gx, gz);
                        float dist = Vector2.Distance(new Vector2(r.ox + gx, r.oz + gz), st.at);
                        float w = (1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(reach, reach + ease, dist))) * (1f - r.road[k]) * (1f - r.bank[k]) * r.Ring(r.ox + gx, r.oz + gz);
                        r.height[k] = Mathf.Lerp(r.height[k], st.y, w);
                    }
                report.Add("  " + st.id + " (" + st.model + ") at " + st.at.x.ToString("0") + ", " + st.at.y.ToString("0") + ", on a pad at " + st.y.ToString("0.0") + " m: " + st.why);
            }
            foreach (var st in r.structures) if (!st.pad) { st.y = r.At(st.at.x, st.at.y); report.Add("  " + st.id + " (" + st.model + ") at " + st.at.x.ToString("0") + ", " + st.at.y.ToString("0") + ": " + st.why); }
        }

        static bool Intersect(Vector2 a, Vector2 b, Vector2 c, Vector2 d, out float t)
        {
            t = 0;
            Vector2 r = b - a, s = d - c;
            float den = Cross(r, s);
            if (Mathf.Abs(den) < 1e-6f) return false;
            t = Cross(c - a, s) / den;
            float u = Cross(c - a, r) / den;
            return t >= 0 && t <= 1 && u >= 0 && u <= 1;
        }

        static float Cross(Vector2 a, Vector2 b) { return a.x * b.y - a.y * b.x; }

        static float Length(Vector2[] p) { float s = 0; for (int k = 1; k < p.Length; k++) s += Vector2.Distance(p[k - 1], p[k]); return s; }

        static float Ridged(float x, float z, int octaves)
        {
            float v = 0, a = 0.5f, f = 1, norm = 0;
            for (int o = 0; o < octaves; o++) { v += (1f - Mathf.Abs(Mathf.PerlinNoise(x * f + 13.1f * o, z * f - 7.7f * o) * 2f - 1f)) * a; norm += a; a *= 0.5f; f *= 2.1f; }
            return v / norm;
        }

        static float SegDist(Vector2 q, Vector2 a, Vector2 b, out float t)
        {
            Vector2 ab = b - a;
            t = Mathf.Clamp01(Vector2.Dot(q - a, ab) / Mathf.Max(1e-6f, ab.sqrMagnitude));
            return Vector2.Distance(q, a + ab * t);
        }

        /// <summary>For every sample within a line's reach: its distance to each segment near it, which segment, and where along it.</summary>
        static void Stamp(Region r, Line l, Action<int, float, int, float> each)
        {
            float m = l.reach;
            for (int s = 0; s < l.p.Length - 1; s++)
            {
                Vector2 a = l.p[s], b = l.p[s + 1];
                int x0 = Mathf.Max(0, Mathf.FloorToInt(Mathf.Min(a.x, b.x) - m - r.ox)), x1 = Mathf.Min(r.nx - 1, Mathf.CeilToInt(Mathf.Max(a.x, b.x) + m - r.ox));
                int z0 = Mathf.Max(0, Mathf.FloorToInt(Mathf.Min(a.y, b.y) - m - r.oz)), z1 = Mathf.Min(r.nz - 1, Mathf.CeilToInt(Mathf.Max(a.y, b.y) + m - r.oz));
                for (int gz = z0; gz <= z1; gz++)
                    for (int gx = x0; gx <= x1; gx++)
                    {
                        float d = SegDist(new Vector2(r.ox + gx, r.oz + gz), a, b, out float t);
                        if (d <= m) each(r.Index(gx, gz), d, s, t);
                    }
            }
        }

        // ------------------------------------------------------------------ tiles

        /// <summary>One 256 m tile of ground, read from the region's samples. Unity x = -web x.</summary>
        static Terrain Tile(Region region, int i, int j, TerrainLayer[] layers, Material material, Transform parent)
        {
            float x0 = i * tile - tile / 2f, z0 = j * tile - tile / 2f;
            var data = new TerrainData { heightmapResolution = heightmapRes };
            data.size = new Vector3(tile, groundRange, tile);
            // Saved as an asset before it is filled: paint set on an unsaved TerrainData is lost when it is saved.
            AssetDatabase.CreateAsset(data, Out + "Ground " + i + "," + j + ".asset");
            data.alphamapResolution = splatRes;
            data.terrainLayers = layers;
            var h = new float[heightmapRes, heightmapRes];
            float lo = float.MaxValue, hi = float.MinValue;
            for (int z = 0; z < heightmapRes; z++)
                for (int x = 0; x < heightmapRes; x++)
                {
                    float ux = x0 + x * tile / (float)(heightmapRes - 1), uz = z0 + z * tile / (float)(heightmapRes - 1);
                    float y = region.At(-ux, uz);
                    lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y);
                    h[z, x] = Mathf.Clamp01((y - groundBase) / groundRange);
                }
            data.SetHeights(0, 0, h);

            var a = new float[splatRes, splatRes, layers.Length];
            for (int z = 0; z < splatRes; z++)
                for (int x = 0; x < splatRes; x++)
                {
                    float ux = x0 + (x + 0.5f) * tile / splatRes, uz = z0 + (z + 0.5f) * tile / splatRes;
                    var w = Paint(region, -ux, uz);
                    for (int l = 0; l < layers.Length; l++) a[z, x, l] = w[l];
                }
            data.SetAlphamaps(0, 0, a);
            EditorUtility.SetDirty(data);

            var go = UnityEngine.Terrain.CreateTerrainGameObject(data);
            go.name = "Ground " + i + "," + j;
            go.transform.SetParent(parent, false);
            go.transform.position = new Vector3(x0, groundBase, z0);
            go.isStatic = true;
            var t = go.GetComponent<Terrain>();
            t.materialTemplate = material;
            t.heightmapPixelError = 4;
            t.basemapDistance = 400;
            t.drawInstanced = true;
            t.groupingID = 1;
            report.Add("  Ground " + i + "," + j + ": " + lo.ToString("0.0") + " to " + hi.ToString("0.0") + " m");
            return t;
        }

        static readonly string[] LayerKeys = { "low", "mid", "high", "peak", "earth", "road" };

        /// <summary>The ground's paint at a web point: grass low and high, bare earth on riverbanks, rock where steep, snow up high, roads.</summary>
        static float[] Paint(Region r, float wx, float wz)
        {
            const float e = 1.5f;
            float y = r.At(wx, wz);
            float dx = (r.At(wx + e, wz) - r.At(wx - e, wz)) / (2 * e), dz = (r.At(wx, wz + e) - r.At(wx, wz - e)) / (2 * e);
            float slope = Mathf.Sqrt(dx * dx + dz * dz); // rise over run
            float road = r.Sample(r.road, wx, wz);
            float rock = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.7f, 1.1f, slope)) * (1 - road);
            float peak = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(140f, 175f, y)) * (1 - rock - road);
            float high = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(22f, 50f, y)) * Mathf.Max(0, 1 - rock - peak - road);
            float earth = r.Sample(r.bank, wx, wz) * 0.85f * Mathf.Max(0, 1 - rock - peak - high - road);
            float low = Mathf.Max(0, 1 - rock - peak - high - earth - road);
            return new[] { low, high, rock, peak, earth, road };
        }

        /// <summary>The ground's colours as terrain layers: plain tinted squares, as the web walk paints its ground by colour.</summary>
        static TerrainLayer[] Layers(Region r)
        {
            var result = new TerrainLayer[LayerKeys.Length];
            for (int k = 0; k < LayerKeys.Length; k++)
            {
                var c = r.colours.TryGetValue(LayerKeys[k], out var cc) ? cc : Color.grey;
                var tex = new Texture2D(64, 64, TextureFormat.RGBA32, true) { name = r.id + " " + LayerKeys[k], wrapMode = TextureWrapMode.Repeat };
                var px = new Color[64 * 64];
                for (int p = 0; p < px.Length; p++)
                {
                    // A little grain so a slope reads as ground, not flat paint.
                    float n = (Mathf.PerlinNoise((p % 64) * 0.21f + k * 10, (p / 64) * 0.21f) - 0.5f) * 0.08f;
                    // Alpha is the terrain shader's smoothness: none, or the grass shines like wet paint.
                    px[p] = new Color(Mathf.Clamp01(c.r + n), Mathf.Clamp01(c.g + n), Mathf.Clamp01(c.b + n), 0);
                }
                tex.SetPixels(px); tex.Apply(true);
                AssetDatabase.CreateAsset(tex, Out + r.id + "-" + LayerKeys[k] + ".asset");
                var layer = new TerrainLayer { name = r.id + " " + LayerKeys[k], diffuseTexture = tex, tileSize = new Vector2(6, 6), smoothness = 0, metallic = 0 };
                AssetDatabase.CreateAsset(layer, Out + r.id + "-" + LayerKeys[k] + ".terrainlayer");
                result[k] = layer;
            }
            return result;
        }

        static Material TerrainMaterial(Region r)
        {
            var shader = Shader.Find("Universal Render Pipeline/Terrain/Lit");
            var m = new Material(shader) { name = "Ground" };
            AssetDatabase.CreateAsset(m, Out + "Ground.mat");
            return m;
        }

        /// <summary>Each river's water: a ribbon along its course at the water's height, falling as the river falls.</summary>
        static void Water(Region r, Transform parent)
        {
            if (r.rivers.Count == 0) return;
            var m = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "River water" };
            m.SetColor("_BaseColor", r.colours.TryGetValue("water", out var wc) ? wc : new Color(0.37f, 0.65f, 0.72f));
            m.SetFloat("_Smoothness", 0.75f);
            AssetDatabase.CreateAsset(m, Out + "River water.mat");
            foreach (var v in r.rivers)
            {
                var verts = new List<Vector3>();
                var tris = new List<int>();
                for (int k = 0; k < v.p.Length; k++)
                {
                    Vector2 dir = (v.p[Mathf.Min(k + 1, v.p.Length - 1)] - v.p[Mathf.Max(k - 1, 0)]).normalized;
                    Vector2 side = new Vector2(-dir.y, dir.x) * (v.half[k] + 0.6f);
                    Vector2 a = v.p[k] + side, b = v.p[k] - side;
                    verts.Add(new Vector3(-a.x, v.h[k], a.y));
                    verts.Add(new Vector3(-b.x, v.h[k], b.y));
                    if (k > 0)
                    {
                        int q = verts.Count - 4;
                        tris.AddRange(new[] { q, q + 2, q + 1, q + 1, q + 2, q + 3 });
                    }
                }
                var mesh = new Mesh { name = v.id, indexFormat = IndexFormat.UInt32 };
                mesh.SetVertices(verts);
                mesh.SetTriangles(tris, 0);
                mesh.RecalculateNormals();
                if (mesh.normals[0].y < 0) { tris.Reverse(); mesh.SetTriangles(tris, 0); mesh.RecalculateNormals(); }
                mesh.RecalculateBounds();
                AssetDatabase.CreateAsset(mesh, Out + "Water " + v.id + ".asset");
                var go = new GameObject(v.name, typeof(MeshFilter), typeof(MeshRenderer));
                go.transform.SetParent(parent, false);
                go.GetComponent<MeshFilter>().sharedMesh = mesh;
                go.GetComponent<MeshRenderer>().sharedMaterial = m;
                go.isStatic = true;
            }
        }

        // ------------------------------------------------------------------ layer 3: what stands on the land

        static Vector3 U(float wx, float y, float wz) { return new Vector3(-wx, y, wz); }

        /// <summary>The town's pieces as the web lays them, the bridges, and every structure outside the town.</summary>
        static void Build(Region r, Transform root)
        {
            var built = new GameObject("Buildings").transform;
            built.SetParent(root, false);
            var stoneMat = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "Block stone" };
            stoneMat.SetColor("_BaseColor", new Color(0.55f, 0.54f, 0.50f)); stoneMat.SetFloat("_Smoothness", 0.1f);
            var woodMat = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "Block wood" };
            woodMat.SetColor("_BaseColor", new Color(0.42f, 0.26f, 0.16f)); woodMat.SetFloat("_Smoothness", 0.2f);
            AssetDatabase.CreateAsset(stoneMat, Out + "Block stone.mat");
            AssetDatabase.CreateAsset(woodMat, Out + "Block wood.mat");

            if (r.town)
            {
                // Exactly the web walk's town: its pieces stand at the web's own heights, on the web's own ground.
                var layout = JsonValue.Parse(File.ReadAllText("Assets/StreamingAssets/shared/layout/cloudrest.json"));
                var town = new GameObject(r.name + ": the town").transform;
                town.SetParent(built, false);
                double eaves = layout["eaves"].Number;
                int models = 0, blocks = 0;
                foreach (var p in layout["pieces"].Items)
                {
                    string kind = p["kind"].AsString(), model = p["model"]?.AsString();
                    double x = p["x"].Number, y = p["y"].Number, z = p["z"].Number, rot = p["rot"].Number, w = p["w"].Number, d = p["d"].Number;
                    GameObject go;
                    if (model != null) { go = SceneBuilder.Building(model, x, y, z, rot, w, d, eaves, town, out _); models++; }
                    else if (kind == "post" || kind == "stairs") continue;
                    else
                    {
                        float h = kind.StartsWith("terrace") ? 2.4f : kind.StartsWith("gallery") ? 3.2f : kind == "footbridge" ? 0.6f : 1.5f;
                        go = SceneBuilder.Block(kind + " (block)", U((float)x, (float)y + h / 2, (float)z), new Vector3((float)w, h, (float)d), (float)(-rot * Mathf.Rad2Deg), kind.StartsWith("gallery") ? woodMat : stoneMat, town, false);
                        blocks++;
                    }
                    if (p["solid"] != null && p["solid"].Kind == JsonKind.Bool && p["solid"].Bool && kind != "footbridge")
                    {
                        var c = go.AddComponent<BoxCollider>();
                        c.center = new Vector3(0, 2, 0);
                        c.size = new Vector3((float)w, 4, (float)d);
                    }
                }
                report.Add("  the town: " + models + " pieces drawn by their models, " + blocks + " as plain blocks (the web's terrace walls, galleries and footbridges, not yet modelled)");
            }

            var bridges = new GameObject("Bridges").transform;
            bridges.SetParent(built, false);
            foreach (var c in r.bridges)
            {
                var go = Standing(r.bridgeModel, c.at, c.h - r.bridgeBank, c.dir, 1f, bridges, "Bridge over " + c.river + " (" + c.road + " road)");
                foreach (var mf in go.GetComponentsInChildren<MeshFilter>()) mf.gameObject.AddComponent<MeshCollider>().sharedMesh = mf.sharedMesh;
            }

            var outside = new GameObject("Outside the town").transform;
            outside.SetParent(built, false);
            foreach (var st in r.structures)
            {
                var face = st.faceSet ? st.face : NearestRoad(r, st.at);
                // Footprint plus the web's eaves, as the town's buildings are fitted (buildingModels.ts fitBuilding).
                var go = Fitted(st.model, st.at, st.y, face - st.at, st.w + (st.pad ? 2f : 0f), st.d + (st.pad ? 2f : 0f), outside, st.id);
                if (st.pad)
                {
                    var bc = go.AddComponent<BoxCollider>();
                    bc.center = new Vector3(0, 2, 0); bc.size = new Vector3(st.w, 4, st.d);
                }
            }
        }

        static Vector2 NearestRoad(Region r, Vector2 q)
        {
            Vector2 best = q + Vector2.up; float bd = float.MaxValue;
            foreach (var rd in r.roads)
                for (int k = 0; k < rd.p.Length - 1; k++)
                {
                    float d = SegDist(q, rd.p[k], rd.p[k + 1], out float t);
                    if (d < bd) { bd = d; best = Vector2.Lerp(rd.p[k], rd.p[k + 1], t); }
                }
            return best;
        }

        /// <summary>Yaw (Unity degrees) turning a model's front (+Z in Unity: Blender's -Y) towards a web direction.</summary>
        static float Facing(Vector2 webDir)
        {
            return Mathf.Atan2(-webDir.x, webDir.y) * Mathf.Rad2Deg;
        }

        /// <summary>A model at its own size, its base at y, turned so its length (+Z) runs along a web direction.</summary>
        static GameObject Standing(string model, Vector2 at, float y, Vector2 along, float scale, Transform parent, string name)
        {
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(U(at.x, y, at.y), Quaternion.Euler(0, Facing(along), 0));
            var prefab = SceneBuilder.Model(model);
            if (prefab == null) { report.Add("  missing model " + model); return root; }
            var inst = (GameObject)PrefabUtility.InstantiatePrefab(prefab);
            inst.transform.position = Vector3.zero;
            var box = SceneBuilder.BoundsOf(inst);
            inst.transform.SetParent(root.transform, false);
            inst.transform.localScale = Vector3.one * scale;
            inst.transform.localPosition = new Vector3(-box.center.x * scale, -box.min.y * scale, -box.center.z * scale);
            foreach (var t in root.GetComponentsInChildren<Transform>()) t.gameObject.isStatic = true;
            return root;
        }

        /// <summary>A building model fitted to a footprint by the web's rule (SceneBuilder.Building), its front towards a web direction.</summary>
        static GameObject Fitted(string model, Vector2 at, float y, Vector2 front, float w, float d, Transform parent, string name)
        {
            var go = SceneBuilder.Building(model, at.x, y, at.y, 0, w, d, 0, parent, out _);
            go.name = name;
            go.transform.rotation = Quaternion.Euler(0, Facing(front), 0);
            return go;
        }

        static void Sun(Transform root, Region r)
        {
            var sun = new GameObject("Sun", typeof(Light)).GetComponent<Light>();
            sun.transform.SetParent(root, false);
            sun.type = LightType.Directional;
            sun.intensity = 1.3f;
            sun.shadows = LightShadows.Soft;
            sun.transform.rotation = Quaternion.Euler(42f, 150f, 0f);
            RenderSettings.sun = sun;
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.62f, 0.72f, 0.82f);
            RenderSettings.ambientEquatorColor = new Color(0.55f, 0.6f, 0.52f);
            RenderSettings.ambientGroundColor = new Color(0.32f, 0.33f, 0.28f);
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.Linear;
            RenderSettings.fogColor = new Color(0.81f, 0.88f, 0.9f);
            RenderSettings.fogStartDistance = 250f;
            RenderSettings.fogEndDistance = 1400f;
        }

        /// <summary>A camera over the village, looking north at the sect's shelf and the land beyond.</summary>
        static void LookingNorth(Transform root, Region r)
        {
            var cam = new GameObject("Main Camera", typeof(Camera), typeof(AudioListener)).GetComponent<Camera>();
            cam.transform.SetParent(root, false);
            cam.tag = "MainCamera";
            cam.farClipPlane = 3000f;
            cam.transform.position = new Vector3(0, r.At(0, 260) + 120f, 260f);
            cam.transform.rotation = Quaternion.Euler(22f, 180f, 0f);
        }
    }
}
