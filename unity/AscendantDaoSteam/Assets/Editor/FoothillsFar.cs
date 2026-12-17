// The land that is far off (docs/STEAM-BUILDING-KITS.md, "The horizon"): the square's coarse ground, shown until a
// tile comes in, and the rest of the Mortal World past the square, from the rough world's 16 m samples with ridges and
// gullies worked into its mountains. Near the square it is finer (8 m), far off coarser (32 m). Each point carries its
// ground colour and its woods, snow line and rock; Shaders/FarLand.shader does the rest.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static float[] farSteep; // the rough world's slope, one a sample
        static Color[] farTint;  // the rough world's tint, north first
        static readonly Color FarWater = new Color(0.235f, 0.47f, 0.585f); // as the rivers look under the sun
        struct FarPoint { public Vector3 at, n; public Color c; public Vector2 land; }

        /// <summary>Metres to the nearest ground that is built at full detail, up to `FarReach` (0 on it).</summary>
        static float Outside(float x, float z)
        {
            int a = Mathf.FloorToInt(x / Size), b = Mathf.FloorToInt(z / Size);
            if (Detailed(a, b)) return 0;
            float best = FarReach; const int R = 4;
            for (int q = -R; q <= R; q++)
                for (int p = -R; p <= R; p++)
                {
                    float dx = Mathf.Max(0, Mathf.Max((a + p) * Size - x, x - (a + p + 1) * Size)), dz = Mathf.Max(0, Mathf.Max((b + q) * Size - z, z - (b + q + 1) * Size)), d = dx * dx + dz * dz;
                    if (d < best * best && Detailed(a + p, b + q)) best = Mathf.Sqrt(d);
                }
            return best;
        }
        const float FarReach = 1024f;
        /// <summary>Whether a tile has full ground: the land being built, or in the world's own build, every land built so far.</summary>
        static bool Detailed(int a, int b) { return builtTiles != null ? builtTiles.Contains(new Vector2Int(a, b)) : Owns(a, b); }
        static HashSet<Vector2Int> builtTiles; // set only while the world scene is made

        static float FarSlope(float x, float z)
        {
            if (farSteep == null || farSteep.Length != W * H)
            {
                farSteep = new float[W * H];
                for (int j = 0; j < H; j++)
                    for (int i = 0; i < W; i++)
                    {
                        float a = R(i + 1, j) - R(i - 1, j), b = R(i, j + 1) - R(i, j - 1);
                        farSteep[j * W + i] = Mathf.Sqrt(a * a + b * b) / (2f * step);
                    }
            }
            return Soft(x, z, k => farSteep[k]);
        }

        /// <summary>The land's height anywhere: the finished ground in the square, the rough world with its mountains' ridges outside.</summary>
        static float FarAt(float x, float z)
        {
            float o = Outside(x, z);
            if (o <= 0) return field == null ? BuiltAt(x, z) : F(Mathf.RoundToInt(x - X0), Mathf.RoundToInt(z - Z0));
            float y = RoughAt(x, z), way = Soft(x, z, k => (flags[k] & 15) != 0 ? 1f : 0f); // rivers, lakes, fords and passes keep their shape
            float steep = Step01(0.15f, 0.7f, FarSlope(x, z)) * Step01(0f, 220f, o) * (1 - way);
            if (steep > 0) y += steep * ((20f + 62f * Step01(60f, 300f, y)) * (Ridged(x / 190f + 7.7f, z / 190f + 2.3f, 4) - 0.62f) * 2f + (5f + 11f * Step01(60f, 300f, y)) * (Ridged(x / 47f + 1.9f, z / 47f - 4.1f, 2) - 0.6f) * 2f);
            return Mathf.Max(y, -40f);
        }

        static FarPoint FarPointAt(float x, float z, float e)
        {
            var f = new FarPoint { at = new Vector3(x, FarAt(x, z), z) };
            f.n = new Vector3(FarAt(x - e, z) - FarAt(x + e, z), 2 * e, FarAt(x, z - e) - FarAt(x, z + e)).normalized;
            float o = Outside(x, z), mi = ox - x / step, mj = oy + z / step;
            int ti = Mathf.Clamp(Mathf.RoundToInt(mi), 0, W - 1), tj = Mathf.Clamp(Mathf.RoundToInt(mj), 0, H - 1);
            var t = farTint[(H - 1 - tj) * W + ti];
            ColorUtility.TryParseHtmlString(LayerColours[0], out var grass); ColorUtility.TryParseHtmlString(LayerColours[1], out var meadow); ColorUtility.TryParseHtmlString(LayerColours[3], out var earth);
            grass = Lent(0, grass, x, z); meadow = Lent(0, meadow, x, z, 1.12f); earth = Lent(1, earth, x, z);
            if (o <= 0 && field != null)
            {
                // In the square: what the tile itself is painted, but not its roads, which are narrower than these steps.
                int gx = Mathf.Clamp(Mathf.RoundToInt(x - X0), 0, FW - 1), gz = Mathf.Clamp(Mathf.RoundToInt(z - Z0), 0, FH - 1);
                var w = Paint(gx, gz); float road = roadAt != null ? roadAt[gz * FW + gx] : 0f, soil = road > 0.15f ? 0f : w[3];
                float sum = w[0] + w[1] + soil; f.c = sum < 0.02f ? grass : (grass * w[0] + meadow * w[1] + earth * soil) / sum;
                if (Wet(x, z) > 0.5f) f.c = FarWater;
                f.c.a = 0; f.land = new Vector2(3000, 0);
                return f;
            }
            float y = f.at.y, patch = Mathf.PerlinNoise(x / 90f + 5.1f, z / 90f - 2.2f) * 0.7f + Mathf.PerlinNoise(x / 23f, z / 23f + 9f) * 0.3f;
            f.c = Color.Lerp(grass, meadow, Mathf.Clamp01(Step01(0.4f, 0.8f, patch) * 0.45f + Step01(60f, 140f, y) * 0.5f));
            // Frostpeak's range carries snow; Soul Valley's needles are dark.
            float frost = Step01(235f, 262f, mi) * Step01(668f, 640f, mi) * Step01(182f, 150f, mj);
            float soul = Step01(252f, 236f, mi) * Step01(178f, 158f, mj);
            float line = Mathf.Lerp(620f, 225f, frost) + 90f * Step01(350f, 60f, o), dark = Mathf.Lerp(Mathf.Lerp(0f, 0.78f, Step01(20f, 350f, o)), 1f, soul);
            f.c = Color.Lerp(f.c, new Color(0.46f, 0.55f, 0.40f), frost * 0.45f * Step01(60f, 400f, o));
            float wood = Mathf.Max(WoodNoise(new Vector2(x, z)), 0.8f * Step01(0.25f, 0.5f, FarSlope(x, z))) * Step01(WildRing * 0.45f, WildRing * 1.05f, o);
            // Sand, the Highlands' bare rock, lava, ash and water keep the rough world's own colour.
            bool water = (flags[tj * W + ti] & 3) != 0, ash = Mathf.Max(t.r, Mathf.Max(t.g, t.b)) < 0.36f && t.r >= t.b, bare = t.r >= t.g && t.r - t.b > 0.15f;
            if (water || ash || bare || y < 0.6f) { f.c = water ? FarWater : t; wood = 0; if (ash) dark = 1f; }
            f.c.a = wood; f.land = new Vector2(line, dark);
            return f;
        }

        static Material FarMaterial() { return Keep(new Material(Shader.Find("AscendantDao/FarLand")) { name = "Far land" }, SharedDir + "Far land.mat"); }

        static void FarTint() { var pic = new Texture2D(2, 2); pic.LoadImage(File.ReadAllBytes(Lands.Rough + "tint.png")); farTint = pic.GetPixels(); Object.DestroyImmediate(pic); farSteep = null; }

        /// <summary>The land's own tiles as they look from afar: one mesh a tile, 16 m apart, a skirt hanging from its edge where it meets a finer one.</summary>
        static void LandFar(LandFile file)
        {
            FarTint(); Directory.CreateDirectory(Out + "Far"); AssetDatabase.Refresh(); long tris = 0;
            file.coarse = new float[file.tiles.Length * 17 * 17];
            for (int i = 0; i < file.tiles.Length; i++)
            {
                int a = file.tiles[i].a, b = file.tiles[i].b;
                file.tiles[i].far = FarPiece("Coarse T" + a + "_" + b, a * Size, b * Size, (a + 1) * Size, (b + 1) * Size, 16f, 4f, Out + "Far/", ref tris);
                for (int q = 0; q < 17; q++) for (int p = 0; p < 17; p++) file.coarse[(i * 17 + q) * 17 + p] = F(a * Size - (int)X0 + p * 16, b * Size - (int)Z0 + q * 16);
            }
            file.farLook = FarMaterial(); farSteep = null; farTint = null;
        }

        static float[] worldCoarse; static int worldCoarseW, worldCoarseH; static float worldCoarseX, worldCoarseZ;
        static float BuiltAt(float x, float z)
        {
            float fx = Mathf.Clamp((x - worldCoarseX) / 16f, 0, worldCoarseW - 1.001f), fz = Mathf.Clamp((z - worldCoarseZ) / 16f, 0, worldCoarseH - 1.001f); int i = (int)fx, j = (int)fz; float u = fx - i, v = fz - j;
            return Mathf.Lerp(Mathf.Lerp(worldCoarse[j * worldCoarseW + i], worldCoarse[j * worldCoarseW + i + 1], u), Mathf.Lerp(worldCoarse[(j + 1) * worldCoarseW + i], worldCoarse[(j + 1) * worldCoarseW + i + 1], u), v);
        }

        /// <summary>The always-loaded far land: every built land's coarse tiles, the rest of the world from its rough shape, and the sea.</summary>
        static void WorldFar(Transform root, TileStreamer streamer, List<LandFile> lands)
        {
            var t0 = System.DateTime.Now; LoadRough(); field = null; FarTint(); long tris = 0;
            var farRoot = new GameObject("Coarse ground").transform; farRoot.SetParent(root, false); var mat = FarMaterial();
            string dir = WorldDir + "Far/"; Directory.CreateDirectory(dir); AssetDatabase.Refresh();

            // The whole world's coarse heights, every 16 m, for flight and arrivals: the rough world, with each built land laid over it.
            worldCoarseW = W; worldCoarseH = H; worldCoarseX = (ox - (W - 1)) * step; worldCoarseZ = -oy * step; worldCoarse = new float[W * H];
            for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) worldCoarse[j * W + i] = rough[j * W + (W - 1 - i)];
            builtTiles = new HashSet<Vector2Int>(); var tiles = new List<TileStreamer.Tile>(); var hearts = new List<TileStreamer.Heart>();
            for (int l = 0; l < lands.Count; l++)
            {
                hearts.Add(new TileStreamer.Heart { id = lands[l].id, title = lands[l].title, scene = lands[l].heart });
                for (int i = 0; i < lands[l].tiles.Length; i++)
                {
                    var t = lands[l].tiles[i]; builtTiles.Add(new Vector2Int(t.a, t.b)); tris += t.far.triangles.Length / 3;
                    tiles.Add(new TileStreamer.Tile { a = t.a, b = t.b, scene = t.scene, land = l, far = FarObject(t.far, farRoot, mat) });
                    int gx = Mathf.RoundToInt((t.a * Size - worldCoarseX) / 16f), gz = Mathf.RoundToInt((t.b * Size - worldCoarseZ) / 16f);
                    for (int q = 0; q < 17; q++) for (int p = 0; p < 17; p++) if (gx + p >= 0 && gx + p < W && gz + q >= 0 && gz + q < H) worldCoarse[(gz + q) * W + gx + p] = lands[l].coarse[(i * 17 + q) * 17 + p];
                }
            }
            streamer.tiles = tiles.ToArray(); streamer.lands = hearts.ToArray();
            streamer.coarse = worldCoarse; streamer.coarseW = W; streamer.coarseH = H; streamer.coarseX0 = worldCoarseX; streamer.coarseZ0 = worldCoarseZ; streamer.coarseStep = 16;

            // The rest of the world, in pieces of 1,280 m lined up with the tiles, cut down to single tiles round what is built.
            float wx0 = worldCoarseX, wx1 = ox * step, wz0 = worldCoarseZ, wz1 = (H - 1 - oy) * step; const float P = 1280f; int pieces = 0;
            System.Action<float, float, float> put = null;
            put = (x, z, size) =>
            {
                float x0 = Mathf.Max(x, wx0), x1 = Mathf.Min(x + size, wx1), z0 = Mathf.Max(z, wz0), z1 = Mathf.Min(z + size, wz1); if (x1 - x0 < 1f || z1 - z0 < 1f) return;
                int a0 = Mathf.FloorToInt(x0 / Size), a1 = Mathf.CeilToInt(x1 / Size) - 1, b0 = Mathf.FloorToInt(z0 / Size), b1 = Mathf.CeilToInt(z1 / Size) - 1, built = 0; float o = float.MaxValue;
                for (int b = b0 - 4; b <= b1 + 4; b++)
                    for (int a = a0 - 4; a <= a1 + 4; a++)
                    {
                        if (!builtTiles.Contains(new Vector2Int(a, b))) continue;
                        if (a >= a0 && a <= a1 && b >= b0 && b <= b1) built++;
                        float nx = Mathf.Max(0, Mathf.Max(a * Size - x1, x0 - (a + 1) * Size)), nz = Mathf.Max(0, Mathf.Max(b * Size - z1, z0 - (b + 1) * Size)); o = Mathf.Min(o, Mathf.Sqrt(nx * nx + nz * nz));
                    }
                if (built == (a1 - a0 + 1) * (b1 - b0 + 1)) return; // all of it is built
                if (built > 0 && size > Size + 1f)
                {
                    int n = Mathf.RoundToInt(size / Size);
                    for (int q = 0; q < n; q++) for (int p = 0; p < n; p++) put(x + p * Size, z + q * Size, Size);
                    return;
                }
                if (size > 700f && o < 1000f) { for (int q = 0; q < 5; q++) for (int p = 0; p < 5; p++) put(x + p * Size, z + q * Size, Size); return; }
                FarObject(FarPiece("Far " + x0.ToString("0") + "_" + z0.ToString("0"), x0, z0, x1, z1, o < 1000f ? 8f : 16f, o < 1000f ? 14f : 40f, dir, ref tris), farRoot, mat); pieces++;
            };
            for (float z = Mathf.Floor(wz0 / P) * P; z < wz1; z += P) for (float x = Mathf.Floor(wx0 / P) * P; x < wx1; x += P) put(x, z, P);
            report.Add("Far land: " + tiles.Count + " built tiles, " + pieces + " pieces for the rest of the world, " + tris.ToString("N0") + " triangles in all (" + (System.DateTime.Now - t0).TotalSeconds.ToString("0") + " s)");

            var sea = GameObject.CreatePrimitive(PrimitiveType.Plane);
            sea.name = "Sea"; sea.transform.SetParent(root, false);
            sea.transform.position = new Vector3(-((W - 1) / 2f - ox) * step, -0.2f, ((H - 1) / 2f - oy) * step);
            sea.transform.localScale = new Vector3((W - 1) * step / 10f * 1.2f, 1, (H - 1) * step / 10f * 1.2f);
            var seaMat = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "Sea" };
            ColorUtility.TryParseHtmlString("#2f6f96", out var seaC);
            seaMat.SetColor("_BaseColor", seaC); seaMat.SetFloat("_Smoothness", 0.7f);
            sea.GetComponent<MeshRenderer>().sharedMaterial = Keep(seaMat, SharedDir + "Sea.mat");
            Object.DestroyImmediate(sea.GetComponent<Collider>());
            farSteep = null; farTint = null; builtTiles = null; worldCoarse = null;
        }

        static Renderer FarObject(Mesh mesh, Transform parent, Material mat)
        {
            var go = new GameObject(mesh.name, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(parent, false);
            go.GetComponent<MeshFilter>().sharedMesh = mesh;
            var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = ShadowCastingMode.Off; go.isStatic = true;
            return r;
        }

        static Mesh FarPiece(string name, float x0, float z0, float x1, float z1, float every, float skirt, string dir, ref long count)
        {
            int nx = Mathf.Max(1, Mathf.CeilToInt((x1 - x0) / every - 0.01f)) + 1, nz = Mathf.Max(1, Mathf.CeilToInt((z1 - z0) / every - 0.01f)) + 1;
            var v = new List<Vector3>(nx * nz); var n = new List<Vector3>(nx * nz); var c = new List<Color>(nx * nz); var l = new List<Vector2>(nx * nz); var t = new List<int>(nx * nz * 6);
            System.Action<FarPoint, float> add = (f, down) => { v.Add(f.at - Vector3.up * down); n.Add(f.n); { var k = f.c.linear; k.a = f.c.a; c.Add(k); } l.Add(f.land); };
            var pts = new FarPoint[nx * nz];
            for (int q = 0; q < nz; q++) for (int p = 0; p < nx; p++) add(pts[q * nx + p] = FarPointAt(Mathf.Min(x0 + p * every, x1), Mathf.Min(z0 + q * every, z1), Mathf.Min(every, 16f) * 0.75f), 0);
            for (int q = 0; q < nz - 1; q++)
                for (int p = 0; p < nx - 1; p++)
                {
                    int a = q * nx + p, b = a + 1, d = a + nx, e = d + 1;
                    // Split along the diagonal that bends least, so ridges run clean.
                    if (Mathf.Abs(v[a].y - v[e].y) < Mathf.Abs(v[b].y - v[d].y)) t.AddRange(new[] { a, d, e, a, e, b }); else t.AddRange(new[] { a, d, b, b, d, e });
                }
            // A skirt, both faces, so no gap shows where a piece meets one of another fineness.
            var ring = new List<int>();
            for (int p = 0; p < nx - 1; p++) ring.Add(p);
            for (int q = 0; q < nz - 1; q++) ring.Add(q * nx + nx - 1);
            for (int p = nx - 1; p > 0; p--) ring.Add((nz - 1) * nx + p);
            for (int q = nz - 1; q > 0; q--) ring.Add(q * nx);
            int s0 = v.Count; foreach (int k in ring) add(pts[k], skirt);
            for (int k = 0; k < ring.Count; k++)
            {
                int k1 = (k + 1) % ring.Count, a = ring[k], b = ring[k1], d = s0 + k, e = s0 + k1;
                t.AddRange(new[] { a, d, b, b, d, e, a, b, d, b, e, d });
            }
            var mesh = new Mesh { name = name, indexFormat = v.Count > 65000 ? IndexFormat.UInt32 : IndexFormat.UInt16 };
            mesh.SetVertices(v); mesh.SetNormals(n); mesh.SetColors(c); mesh.SetUVs(0, l); mesh.SetTriangles(t, 0); mesh.RecalculateBounds(); mesh.UploadMeshData(false);
            AssetDatabase.CreateAsset(mesh, dir + name + ".asset"); count += t.Count / 3;
            return mesh;
        }
    }
}
