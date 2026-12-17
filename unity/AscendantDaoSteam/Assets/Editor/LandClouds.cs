// Basins of cloud, out of a region's own plan (Assets/World/Regions/<region>.json):
//
//   "clouds"   { level, depth, basins: [{ at, half [east, north], turn, depth, easy }] }: hollows sunk into the land, `depth`
//              metres below what stood there, peaks and all, so whatever was high still stands out of them; cloud lies in
//              them up to `level`. `easy` is how gently the gentlest of its sides run down, in metres; others are cliffs.
//
// The hollows are dug with the region's own ground. The cloud belongs to the joined world, so it is seen from any region.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        struct Hollow { public Vector2 at, half; public float turn, depth, easy; }

        static List<Hollow> Hollows(JsonValue plan)
        {
            var list = new List<Hollow>(); var c = plan["clouds"]; if (c == null) return list;
            foreach (var j in c["basins"].Items)
                list.Add(new Hollow { at = U(EN(j["at"])), half = EN(j["half"]), turn = Num(j, "turn", 0), depth = Num(j, "depth", Num(c, "depth", 60)), easy = Num(j, "easy", 130) });
            return list;
        }

        /// <summary>How far into a hollow a place is: 0 at its rim, 1 on its floor. Its outline wanders, and each side has a slope of its own.</summary>
        static float Into(Hollow h, float x, float z)
        {
            float a = h.turn * Mathf.Deg2Rad, c = Mathf.Cos(a), s = Mathf.Sin(a), dx = x - h.at.x, dz = z - h.at.y;
            var q = new Vector2((dx * c + dz * s) / h.half.x, (dz * c - dx * s) / h.half.y); float m = q.magnitude; if (m > 1.2f) return 0;
            float inward = (1f - m) * Mathf.Min(h.half.x, h.half.y) + (Mathf.PerlinNoise(x / 47f + 3.7f, z / 47f + 9.1f) - 0.5f) * 46f + (Mathf.PerlinNoise(x / 15f + 21.3f, z / 15f + 5.9f) - 0.5f) * 12f;
            float lean = Mathf.Lerp(26f, h.easy, Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.4f, 0.6f, Mathf.PerlinNoise(x / 160f + 7.7f, z / 160f + 1.3f))));
            return Mathf.Clamp01(inward / lean);
        }

        /// <summary>Digs them, before anything is built up out of them.</summary>
        static void DigHollows()
        {
            float keep = Num(land.plan, "edgeKeep", 96);
            foreach (var h in Hollows(land.plan))
            {
                float far = Mathf.Max(h.half.x, h.half.y) * 1.2f, floor = float.MaxValue;
                for (float x = Mathf.Max(X0, Mathf.Floor(h.at.x - far)); x <= Mathf.Min(X0 + FW - 1, h.at.x + far); x++)
                    for (float z = Mathf.Max(Z0, Mathf.Floor(h.at.y - far)); z <= Mathf.Min(Z0 + FH - 1, h.at.y + far); z++)
                    {
                        float t = Into(h, x, z); if (t <= 0f) continue; t *= EdgeFade(x, z, keep); int k = Cell(x, z); if (t <= 0f || !float.IsNaN(waterAt[k])) continue;
                        field[k] -= h.depth * Mathf.Lerp(t, Ledges(t, x, z), 0.35f); floor = Mathf.Min(floor, field[k]);
                    }
                report.Add("  a hollow of cloud at " + (-h.at.x).ToString("0") + " E, " + (-h.at.y).ToString("0") + " N: " + h.half.x * 2f + " by " + h.half.y * 2f + " m, its floor down to " + floor.ToString("0") + " m");
            }
        }

        /// <summary>The cloud over every built region that has some: where it lies, for the shaders, and the sheets themselves.</summary>
        static void PutClouds(Transform root, List<LandFile> lands)
        {
            var w = Lands.World; var px = new Color[w.W * w.H]; var basins = new List<CloudSea.Basin>(); var made = new List<KeyValuePair<Hollow, float>>();
            foreach (var l in lands)
            {
                JsonValue plan; if (!PlansByLand().TryGetValue(l.id, out plan) || plan["clouds"] == null) continue; float level = Num(plan["clouds"], "level", 90);
                foreach (var h in Hollows(plan)) { made.Add(new KeyValuePair<Hollow, float>(h, level)); basins.Add(new CloudSea.Basin { middle = h.at, half = h.half, turn = h.turn, level = level }); }
            }
            if (made.Count == 0) return;
            for (int j = 0; j < w.H; j++) for (int i = 0; i < w.W; i++)
                {
                    float x = (w.ox - i) * w.step, z = (j - w.oy) * w.step, cover = 0, level = 0; // its east is -x, its rows run south
                    foreach (var m in made) { float t = Into(m.Key, x, z); if (t > cover) { cover = t; level = m.Value; } }
                    px[j * w.W + (w.W - 1 - i)] = new Color(level / 512f, 0, 0, cover);
                }
            var map = new Texture2D(w.W, w.H, TextureFormat.RGBAHalf, false, true) { name = "Land clouds", wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear }; map.SetPixels(px); map.Apply(false, true); AssetDatabase.CreateAsset(map, WorldDir + "Land clouds.asset");
            var mat = new Material(Shader.Find("AscendantDao/CloudSea")) { name = "Cloud sea" }; AssetDatabase.CreateAsset(mat, WorldDir + "Cloud sea.mat");
            var group = new GameObject("Cloud sea"); group.transform.SetParent(root, false); group.SetActive(false); var sea = group.AddComponent<CloudSea>(); sea.basins = basins.ToArray(); sea.map = map;
            for (int b = 0; b < made.Count; b++)
            {
                // One sheet a hollow, 10 m a square; the lowest skin first, so that each is drawn over the one below it.
                const float S = 10f; var h = made[b].Key; float far = Mathf.Max(h.half.x, h.half.y) * 1.2f; int n = Mathf.CeilToInt(far * 2f / S); var at = new Dictionary<int, int>(); var v = new List<Vector3>(); var uv = new List<Vector2>(); var tri = new List<int>();
                for (int skin = 0; skin < 3; skin++)
                {
                    at.Clear();
                    System.Func<int, int, int> corner = (i, j) =>
                    {
                        int key = j * (n + 1) + i, got; if (at.TryGetValue(key, out got)) return got;
                        at[key] = v.Count; v.Add(new Vector3(h.at.x - far + i * S, made[b].Value, h.at.y - far + j * S)); uv.Add(new Vector2(skin, 0)); return v.Count - 1;
                    };
                    for (int j = 0; j < n; j++) for (int i = 0; i < n; i++)
                        {
                            float x = h.at.x - far + i * S, z = h.at.y - far + j * S;
                            if (Into(h, x, z) + Into(h, x + S, z) + Into(h, x, z + S) + Into(h, x + S, z + S) <= 0f) continue;
                            bool other = false; for (int o = 0; o < b && !other; o++) other = Into(made[o].Key, x + S * 0.5f, z + S * 0.5f) > 0.4f; if (other) continue; // two hollows run together: one sheet
                            int p = corner(i, j), q = corner(i + 1, j), r = corner(i, j + 1), s = corner(i + 1, j + 1); tri.AddRange(new[] { p, r, q, q, r, s });
                        }
                }
                var mesh = new Mesh { name = "Cloud sea " + b, indexFormat = UnityEngine.Rendering.IndexFormat.UInt32 }; mesh.SetVertices(v); mesh.SetUVs(0, uv); mesh.SetTriangles(tri, 0); mesh.RecalculateBounds(); var bounds = mesh.bounds; bounds.Expand(new Vector3(0, 50, 0)); mesh.bounds = bounds;
                AssetDatabase.CreateAsset(mesh, WorldDir + "Cloud sea " + b + ".asset");
                var go = new GameObject("Sheet " + b); go.transform.SetParent(group.transform, false); go.AddComponent<MeshFilter>().sharedMesh = mesh; var r0 = go.AddComponent<MeshRenderer>(); r0.sharedMaterial = mat; r0.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r0.receiveShadows = false;
            }
            group.SetActive(true); report.Add("Seas of cloud: " + made.Count + " basins");
        }
    }
}
