// The sea's edge. The rough world draws its coast in a few straight lines, a step down from level ground; here it is given
// bays and headlands, beaches that shelve into the water, cliffs where the land runs out high, and harbours cut into it.
//
// It is worked out where the rough ground is read (RoughAt), from places in the world and nothing else, so two regions and
// the land seen far off always agree about it. What is wanted where is in Assets/World/Shores.json:
//
//   "harbours" [{ at, mouth ([east, north], the sea's end), radius (of its basin), gap (half the width of the way in) }]
//   "cliffs"   [{ at, radius }]   the land stands up from the sea there, however low it lies
//   "beaches"  [{ at, radius }]   and there it never does
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const float ShoreReach = 330f; // how far from the sea the land is the coast's to shape
        const float SeaFloor = -40f;

        struct Harbour { public Vector2 at, mouth; public float radius, gap; }
        struct Stretch { public Vector2 at; public float radius; }

        static float[] seaAway;   // metres to the sea's edge in the rough world, less than nothing in the sea
        static float[] shoreRoom; // how much room there is for bays: 1 on the mainland, little on a small island
        static float[] landRough; // the rough ground, carried on out under the sea, so its last step is not in it
        static Lands coastOf;     // the world these were worked out for
        static readonly List<Harbour> harbours = new List<Harbour>();
        static readonly List<Stretch> cliffs = new List<Stretch>(), beaches = new List<Stretch>();

        static void ReadShores()
        {
            harbours.Clear(); cliffs.Clear(); beaches.Clear();
            const string file = "Assets/World/Shores.json"; if (!File.Exists(file)) return;
            var d = JsonValue.Parse(File.ReadAllText(file));
            if (d["harbours"] != null) foreach (var h in d["harbours"].Items) harbours.Add(new Harbour { at = EN(h["at"]), mouth = EN(h["mouth"]), radius = Num(h, "radius", 100), gap = Num(h, "gap", 25) });
            if (d["cliffs"] != null) foreach (var c in d["cliffs"].Items) cliffs.Add(new Stretch { at = EN(c["at"]), radius = Num(c, "radius", 200) });
            if (d["beaches"] != null) foreach (var c in d["beaches"].Items) beaches.Add(new Stretch { at = EN(c["at"]), radius = Num(c, "radius", 200) });
        }

        /// <summary>The distances to the sea over the whole rough world, and the land's heights carried out past its edge.</summary>
        static void PrepareCoast()
        {
            ReadShores();
            if (coastOf == Lands.World && seaAway != null) return;
            coastOf = Lands.World; int n = W * H;
            var sea = new bool[n]; for (int k = 0; k < n; k++) sea[k] = rough[k] < 0f && (flags[k] & 3) == 0;
            int[] toLand, toSea; float[] fromLand = Nearest(sea, false, out toLand), fromSea = Nearest(sea, true, out toSea);
            seaAway = new float[n]; landRough = (float[])rough.Clone(); shoreRoom = new float[n];
            for (int k = 0; k < n; k++) seaAway[k] = (sea[k] ? 0.5f - fromLand[k] : fromSea[k] - 0.5f) * step;

            // How far inland each island's middle lies says how big a bite the sea may take out of it.
            var seen = new bool[n]; var queue = new Queue<int>(); var isle = new List<int>();
            for (int s = 0; s < n; s++)
            {
                if (sea[s] || seen[s]) continue;
                isle.Clear(); seen[s] = true; queue.Enqueue(s); float inland = 0;
                while (queue.Count > 0)
                {
                    int k = queue.Dequeue(), i = k % W, j = k / W; isle.Add(k); inland = Mathf.Max(inland, seaAway[k]);
                    if (i > 0 && !sea[k - 1] && !seen[k - 1]) { seen[k - 1] = true; queue.Enqueue(k - 1); }
                    if (i < W - 1 && !sea[k + 1] && !seen[k + 1]) { seen[k + 1] = true; queue.Enqueue(k + 1); }
                    if (j > 0 && !sea[k - W] && !seen[k - W]) { seen[k - W] = true; queue.Enqueue(k - W); }
                    if (j < H - 1 && !sea[k + W] && !seen[k + W]) { seen[k + W] = true; queue.Enqueue(k + W); }
                }
                float room = Mathf.Clamp01(inland / 320f); foreach (int k in isle) shoreRoom[k] = room;
            }
            for (int k = 0; k < n; k++) if (sea[k] && toLand[k] >= 0) { shoreRoom[k] = shoreRoom[toLand[k]]; landRough[k] = Mathf.Max(1f, rough[toLand[k]]); }
            Calm(landRough, sea, 6); Calm(shoreRoom, null, 4); Calm(seaAway, null, 2);
        }

        /// <summary>For every cell the nearest whose sea-ness is `want`, and how many cells away (two sweeps, each carrying the nearest along).</summary>
        static float[] Nearest(bool[] sea, bool want, out int[] from)
        {
            int n = W * H; var d = new float[n]; var at = new int[n];
            for (int k = 0; k < n; k++) { bool is_ = sea[k] == want; at[k] = is_ ? k : -1; d[k] = is_ ? 0f : 1e9f; }
            System.Action<int, int, int, int> take = (k, i, j, o) =>
            {
                int t = at[o]; if (t < 0) return;
                float dx = t % W - i, dy = t / W - j, e = Mathf.Sqrt(dx * dx + dy * dy); if (e < d[k]) { d[k] = e; at[k] = t; }
            };
            for (int turn = 0; turn < 2; turn++)
            {
                for (int j = 0; j < H; j++)
                {
                    for (int i = 0; i < W; i++) { int k = j * W + i; if (i > 0) take(k, i, j, k - 1); if (j > 0) { take(k, i, j, k - W); if (i > 0) take(k, i, j, k - W - 1); if (i < W - 1) take(k, i, j, k - W + 1); } }
                    for (int i = W - 2; i >= 0; i--) { int k = j * W + i; take(k, i, j, k + 1); }
                }
                for (int j = H - 1; j >= 0; j--)
                {
                    for (int i = W - 1; i >= 0; i--) { int k = j * W + i; if (i < W - 1) take(k, i, j, k + 1); if (j < H - 1) { take(k, i, j, k + W); if (i > 0) take(k, i, j, k + W - 1); if (i < W - 1) take(k, i, j, k + W + 1); } }
                    for (int i = 1; i < W; i++) { int k = j * W + i; take(k, i, j, k - 1); }
                }
            }
            from = at; return d;
        }

        /// <summary>Softened over its neighbours, everywhere or only where `only` says.</summary>
        static void Calm(float[] v, bool[] only, int times)
        {
            var was = new float[v.Length];
            for (int t = 0; t < times; t++)
            {
                System.Array.Copy(v, was, v.Length);
                for (int j = 1; j < H - 1; j++)
                    for (int i = 1; i < W - 1; i++)
                    {
                        int k = j * W + i; if (only != null && !only[k]) continue;
                        v[k] = (was[k] * 4 + (was[k - 1] + was[k + 1] + was[k - W] + was[k + W]) * 2 + was[k - W - 1] + was[k - W + 1] + was[k + W - 1] + was[k + W + 1]) / 16f;
                    }
            }
        }

        static float Wander(Vector2 en, float over, float seed) { return Mathf.PerlinNoise(en.x / over + seed, en.y / over + seed * 1.7f) * 2f - 1f; }

        /// <summary>How far a place (Unity's x, z) is from the sea's edge as it is drawn, less than nothing in the sea; and how much of a cliff stands there.</summary>
        static float Shore(float x, float z, out float cliff)
        {
            cliff = 0f; if (seaAway == null) return 9999f;
            float d = Soft(x, z, k => seaAway[k]); if (d > ShoreReach || d < -ShoreReach) return d;
            var en = new Vector2(-x, -z); float room = Soft(x, z, k => shoreRoom[k]);
            float bays = room * (74f * Wander(en, 430f, 311.7f) + 30f * Wander(en, 128f, 57.3f)), ragged = Mathf.Max(0.35f, room) * 5f * Wander(en, 29f, 91.1f);
            d += bays - 14f * room + ragged;
            cliff = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.08f, 0.34f, Wander(en, 540f, 431.9f) + 0.5f * Wander(en, 170f, 23.7f) + 0.25f * bays / 100f));
            foreach (var c in cliffs) cliff = Mathf.Max(cliff, 1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.7f, 1f, Vector2.Distance(en, c.at) / c.radius)));
            foreach (var b in beaches) cliff *= Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.75f, 1.05f, Vector2.Distance(en, b.at) / b.radius));
            foreach (var h in harbours)
            {
                // A round basin and a narrow way out of it, the points either side of that way standing high.
                var way = h.mouth - h.at; float along = Mathf.Clamp01(Vector2.Dot(en - h.at, way) / way.sqrMagnitude);
                float basin = Vector2.Distance(en, h.at) - h.radius + 0.5f * ragged, gap = Vector2.Distance(en, h.at + way * along) - h.gap;
                float bowl = Mathf.Min(basin, gap); if (bowl > 260f) continue;
                cliff = Mathf.Lerp(cliff, 0f, 1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(40f, 130f, basin)));
                d = Mathf.Min(d, bowl);
            }
            return d;
        }

        /// <summary>The ground by the sea: `land` is what it would be with no sea near.</summary>
        static float ByTheSea(float land, float d, float cliff)
        {
            if (d > ShoreReach) return land;
            if (d <= 0f)
            {
                float a = -d, shelf = -(0.02f + 0.032f * a) - 0.09f * Mathf.Max(0f, a - 38f), deep = -2.4f * Mathf.SmoothStep(0, 1, a / 5f) - 0.11f * a;
                return Mathf.Max(SeaFloor, Mathf.Lerp(shelf, deep, cliff) - 0.12f * Mathf.Max(0f, a - 170f));
            }
            float sand = 0.05f + 0.062f * Mathf.Min(d, 26f) + 0.02f * Mathf.Max(0f, d - 26f); // the beach, then the back of it
            float open = Mathf.Lerp(Mathf.Min(sand, Mathf.Max(land, sand * 0.6f)), land, Mathf.SmoothStep(0, 1, Mathf.InverseLerp(28f, 130f, d)));
            float top = land + 9f * (1f - Mathf.SmoothStep(0, 1, d / 190f)), high = Mathf.Lerp(0.4f, top, Mathf.SmoothStep(0, 1, d / 11f));
            return Mathf.Lerp(open, high, cliff);
        }

        /// <summary>How much of a place is the beach's sand (1 at the water, 0 up among the grass).</summary>
        static float SandAt(float x, float z)
        {
            if (seaAway == null) return 0f; float d = Shore(x, z, out float cliff); if (d > 70f || d < -120f) return 0f;
            float ragged = 9f * Wander(new Vector2(-x, -z), 21f, 17.9f);
            return (1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(22f, 46f, d + ragged))) * (1f - cliff);
        }

        /// <summary>The beaches laid bare in the near ground: sand, with nothing growing in it.</summary>
        static void Sands()
        {
            for (int gz = 0; gz < FH; gz++)
                for (int gx = 0; gx < FW; gx++)
                {
                    int k = gz * FW + gx; if (field[k] > 6f || field[k] < -14f) continue;
                    float sand = SandAt(X0 + gx, Z0 + gz); if (sand > soilAt[k]) soilAt[k] = 0.97f * sand;
                }
        }

        /// <summary>A coast's own sand ("look"."sand") over the pictures of the land's colours, along the sea only.</summary>
        static void PaintSands(Vector4[][] looks)
        {
            var w = Lands.World; LoadRough();
            for (int l = 0; l < looks.Length; l++)
            {
                string file = "Assets/World/Regions/" + w.ids[l] + ".json"; if (looks[l] == null) continue;
                var h = JsonValue.Parse(File.ReadAllText(file))["look"]["sand"]; if (h == null) continue; var c = Hex(h.AsString()).linear; var sand = new Vector4(c.r, c.g, c.b, 1);
                for (int j = 0; j < w.H; j++)
                    for (int i = 0; i < w.W; i++)
                    {
                        int k = j * w.W + i; if (w.region[k] != l) continue; float x = (w.ox - i) * w.step, z = (j - w.oy) * w.step, d = Shore(x, z, out float cliff); if (d > 80f || d < -300f) continue;
                        float here = (1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(44f, 80f, d))) * (1f - cliff); // blended sums, not yet divided by their shares
                        tints[1][k] = Vector4.Lerp(tints[1][k], sand, here); tints[2][k] = Vector4.Lerp(tints[2][k], sand, here * 0.8f);
                    }
            }
        }

        /// <summary>The open sea: water of the same kind as the tiles' own, everywhere but on them, and on past the edge of the world.</summary>
        static void PutSea(Transform root)
        {
            var v = new List<Vector3>(); var tris = new List<int>(); const float Past = 9000f;
            System.Action<float, float, float, float> quad = (x0, z0, x1, z1) =>
            {
                if (x1 - x0 < 1f || z1 - z0 < 1f) return; int k = v.Count;
                v.Add(new Vector3(x0, SeaLevel, z0)); v.Add(new Vector3(x0, SeaLevel, z1)); v.Add(new Vector3(x1, SeaLevel, z1)); v.Add(new Vector3(x1, SeaLevel, z0)); tris.AddRange(new[] { k, k + 1, k + 2, k, k + 2, k + 3 });
            };
            float wx0 = (ox - (W - 1)) * step, wx1 = ox * step, wz0 = -oy * step, wz1 = (H - 1 - oy) * step;
            for (int b = Mathf.FloorToInt(wz0 / Size); b * Size < wz1; b++)
                for (int a = Mathf.FloorToInt(wx0 / Size); a * Size < wx1; a++)
                {
                    if (builtTiles.Contains(new Vector2Int(a, b))) continue; bool wet = false;
                    for (int q = 0; q <= 8 && !wet; q++) for (int p = 0; p <= 8 && !wet; p++) wet = FarAt((a + p / 8f) * Size, (b + q / 8f) * Size) < 2f;
                    if (wet) quad(Mathf.Max(wx0, a * Size), Mathf.Max(wz0, b * Size), Mathf.Min(wx1, (a + 1) * Size), Mathf.Min(wz1, (b + 1) * Size));
                }
            quad(wx0 - Past, wz0 - Past, wx0, wz1 + Past); quad(wx1, wz0 - Past, wx1 + Past, wz1 + Past); quad(wx0, wz0 - Past, wx1, wz0); quad(wx0, wz1, wx1, wz1 + Past);
            var mesh = new Mesh { name = "Sea", indexFormat = UnityEngine.Rendering.IndexFormat.UInt32 }; mesh.SetVertices(v); mesh.SetNormals(v.ConvertAll(_ => Vector3.up)); mesh.SetUVs(0, v.ConvertAll(_ => Vector2.zero)); mesh.SetTriangles(tris, 0); mesh.RecalculateBounds(); AssetDatabase.CreateAsset(mesh, WorldDir + "Far/Sea.asset");
            var go = new GameObject("Sea", typeof(MeshFilter), typeof(MeshRenderer)) { isStatic = true }; go.transform.SetParent(root, false); go.GetComponent<MeshFilter>().sharedMesh = mesh;
            var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = Keep(new Material(Shader.Find("AscendantDao/Water")) { name = "Sea" }, SharedDir + "Sea.mat"); r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
        }
    }
}
