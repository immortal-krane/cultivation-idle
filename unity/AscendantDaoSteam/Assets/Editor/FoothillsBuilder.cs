// Build step 2, the foundations (docs/STEAM-WORLD-MASTERPLAN.md, section 2), for the Azure Foothills:
//
//   Ascendant Dao > World > Build the Foothills tiles
//     The Foothills' 2.56 km square (1,280 m east and west, 1,536 m north and 1,024 m south of the
//     plaza) as 100 tiles of 256 m, each a scene of its own holding a Unity Terrain at 1 m, shaped
//     from the rough world (Built/Rough/heights.bytes, written by the rough world's build) with a fine
//     grain added. Beside them one scene, Foothills.unity, that is always loaded: the coarse ground of
//     the whole world (one mesh a tile inside the square, shown while its tile is out), the sea, the
//     sun, the cultivator with a mount, and the streamer that brings the tiles in and out.
//
//   Ascendant Dao > World > Build the test tile
//     TestTile.unity: one 256 m tile laid out to the building standard (0.5 m grid; a house of 3.6 m
//     bays and 3.2 m storey with a 1.1 x 2.3 m door; a hall of 4 m storey with a 2.2 x 3 m door;
//     a stair of 16 cm rises and 32 cm treads; a ramp of 1 in 6; railings of 1 m; a 2 m alley; bridges
//     of 2.5 m on foot and 4 m for carts), with the cultivator, a townsperson and a mount, to prove doors,
//     stairs and the camera (Bench: -bench testtile).
//
// Everything goes to Assets/World/Built/Foothills/ (ignored by git); change this file and build again.
// Unity x = -east, z = -north (south), as the rest of the Steam world. Tile (a, b) covers x from a*256,
// z from b*256.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Game;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.SceneManagement;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string Out = "Assets/World/Built/Foothills/";
        const string Heights = "Assets/World/Built/Rough/heights.bytes";
        const string Tint = "Assets/World/Built/Rough/tint.png";
        const int Size = 256, Res = 257, Splat = 256;
        // The square, in tiles: x -1280..1280 (east and west), z -1536..1024 (north 1,536 m, south 1,024 m).
        const int A0 = -5, A1 = 4, B0 = -6, B1 = 3;
        const float X0 = A0 * Size, Z0 = B0 * Size;
        const int FW = (A1 - A0 + 1) * Size + 1, FH = (B1 - B0 + 1) * Size + 1; // the 1 m field, samples a side

        static int W, H; static float step, ox, oy;
        static float[] rough; static byte[] flags, rockCover;
        static float[] field; // the finished ground of the square, one sample a metre
        static float lo, hi;
        static readonly List<string> report = new List<string>();

        public static string TileScene(int a, int b) { return Out + "Tiles/T" + a + "_" + b + ".unity"; }

        /// <summary>Every scene the Foothills need in a build, the always-loaded one first.</summary>
        public static List<string> Scenes()
        {
            var list = new List<string> { Out + "Foothills.unity", Out + "TestTile.unity" };
            for (int b = B0; b <= B1; b++) for (int a = A0; a <= A1; a++) list.Add(TileScene(a, b));
            return list;
        }

        [MenuItem("Ascendant Dao/World/Build the Foothills and the test tile")]
        public static void BuildAll()
        {
            Pipeline();
            BuildTiles();
            BuildTestTile();
        }

        // ------------------------------------------------------------------ the rough ground

        static bool LoadRough()
        {
            if (!File.Exists(Heights)) MortalWorld.Build();
            if (!File.Exists(Heights)) { Debug.LogError("[Foothills] no rough heights at " + Heights); return false; }
            using (var r = new BinaryReader(File.OpenRead(Heights)))
            {
                W = r.ReadInt32(); H = r.ReadInt32(); step = r.ReadSingle(); ox = r.ReadSingle(); oy = r.ReadSingle();
                int n = W * H;
                rough = new float[n]; flags = new byte[n]; rockCover = new byte[n];
                for (int k = 0; k < n; k++) rough[k] = r.ReadSingle();
                for (int k = 0; k < n; k++) flags[k] = r.ReadByte();
                for (int k = 0; k < n; k++) rockCover[k] = r.ReadByte();
            }
            return true;
        }

        static float R(int i, int j) { i = Mathf.Clamp(i, 0, W - 1); j = Mathf.Clamp(j, 0, H - 1); return rough[j * W + i]; }

        static float CatmullRom(float p0, float p1, float p2, float p3, float t)
        {
            return 0.5f * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
        }

        /// <summary>The rough ground at a Unity point, smooth between the 16 m samples.</summary>
        static float RoughAt(float x, float z)
        {
            float mi = ox - x / step, mj = oy + z / step;
            int i = Mathf.FloorToInt(mi), j = Mathf.FloorToInt(mj);
            float tx = mi - i, tz = mj - j;
            float r0 = CatmullRom(R(i - 1, j - 1), R(i, j - 1), R(i + 1, j - 1), R(i + 2, j - 1), tx);
            float r1 = CatmullRom(R(i - 1, j), R(i, j), R(i + 1, j), R(i + 2, j), tx);
            float r2 = CatmullRom(R(i - 1, j + 1), R(i, j + 1), R(i + 1, j + 1), R(i + 2, j + 1), tx);
            float r3 = CatmullRom(R(i - 1, j + 2), R(i, j + 2), R(i + 1, j + 2), R(i + 2, j + 2), tx);
            return CatmullRom(r0, r1, r2, r3, tz);
        }

        /// <summary>A map cell's flag or cover, blended between cells (0 to 1).</summary>
        static float Soft(float x, float z, System.Func<int, float> of)
        {
            float mi = ox - x / step, mj = oy + z / step;
            int i = Mathf.Clamp(Mathf.FloorToInt(mi), 0, W - 2), j = Mathf.Clamp(Mathf.FloorToInt(mj), 0, H - 2);
            float tx = Mathf.Clamp01(mi - i), tz = Mathf.Clamp01(mj - j);
            return Mathf.Lerp(Mathf.Lerp(of(j * W + i), of(j * W + i + 1), tx), Mathf.Lerp(of((j + 1) * W + i), of((j + 1) * W + i + 1), tx), tz);
        }

        static float Wet(float x, float z) { return Soft(x, z, k => (flags[k] & 3) != 0 ? 1f : 0f); }
        static float RockCover(float x, float z) { return Soft(x, z, k => rockCover[k] / 255f); }

        static float F(int gx, int gz) { gx = Mathf.Clamp(gx, 0, FW - 1); gz = Mathf.Clamp(gz, 0, FH - 1); return field[gz * FW + gx]; }

        // ------------------------------------------------------------------ the tiles

        [MenuItem("Ascendant Dao/World/Build the Foothills tiles")]
        public static void BuildTiles()
        {
            var t0 = System.DateTime.Now;
            report.Clear();
            if (!LoadRough()) return;
            if (Directory.Exists(Out)) AssetDatabase.DeleteAsset(Out.TrimEnd('/'));
            Directory.CreateDirectory(Out + "Tiles");
            Directory.CreateDirectory(Out + "Far");
            AssetDatabase.Refresh();
            Field();
            float groundBase = Mathf.Floor(lo) - 10f, groundRange = Mathf.Ceil(hi - groundBase) + 20f;
            report.Add("Foothills: " + (A1 - A0 + 1) + " x " + (B1 - B0 + 1) + " tiles of " + Size + " m; ground " + lo.ToString("0.0") + " to " + hi.ToString("0.0") + " m (heights kept from " + groundBase + " m over " + groundRange + " m, " + (groundRange / 65535f * 100f).ToString("0.00") + " cm a step)");

            var layers = Layers();
            waterMat = new Material(Shader.Find("AscendantDao/Water")) { name = "Foothills water" };
            AssetDatabase.CreateAsset(waterMat, Out + "Water.mat");
            LayoutAssets();
            GrassKinds();
            var mat = new Material(Shader.Find("Universal Render Pipeline/Terrain/Lit")) { name = "Foothills ground" };
            AssetDatabase.CreateAsset(mat, Out + "Ground.mat");

            // The always-loaded scene opens first, so each tile can be made beside it and moved into its own scene.
            var main = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            EditorSceneManager.SaveScene(main, Out + "Foothills.unity"); // an untitled scene cannot have others opened beside it
            float biggest = 0; string biggestName = "";
            for (int b = B0; b <= B1; b++)
                for (int a = A0; a <= A1; a++)
                {
                    var s = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Additive);
                    SceneManager.SetActiveScene(s);
                    var terrain = Tile(a, b, groundBase, groundRange, layers, mat, out float rise);
                    GrassTile(terrain, a, b);
                    WaterTile(a, b);
                    LayoutTile(a, b);
                    LanternTile(s);
                    if (rise > biggest) { biggest = rise; biggestName = "T" + a + "_" + b; }
                    EditorSceneManager.SaveScene(s, TileScene(a, b));
                    EditorSceneManager.CloseScene(s, true);
                }
            SceneManager.SetActiveScene(main);
            report.Add("Steepest-rising tile: " + biggestName + ", " + biggest.ToString("0") + " m from its lowest to its highest point");

            var root = new GameObject("Foothills").transform;
            var streamer = new GameObject("Tile streamer").AddComponent<TileStreamer>();
            streamer.transform.SetParent(root, false);
            Far(root, streamer);
            var light = Sky(root, 180f, 4600f);
            var cam = SceneBuilder.MainCamera(root);
            cam.farClipPlane = 8000f;
            // On the east-west avenue just east of the plaza's middle (a building stands at the middle itself), facing east.
            var spawnEn = new Vector2(12f, 0f);
            for (int k = 0; k < 40; k++)
            {
                bool clear = true;
                foreach (var o in feet) if (Vector2.Distance(o.c, U(spawnEn)) < Mathf.Max(o.w, o.d) * 0.5f + 3f) { clear = false; break; }
                if (clear) break;
                spawnEn.x += 2f;
            }
            var su = U(spawnEn);
            var spawn = new Vector3(su.x, F(Mathf.RoundToInt(su.x - X0), Mathf.RoundToInt(su.y - Z0)) + 0.5f, su.y);
            report.Add("Spawn: the plaza avenue at (" + spawnEn.x.ToString("0") + " E, " + spawnEn.y.ToString("0") + " N), facing east");
            var rig = Cultivator(root, cam, spawn, 270f, true);
            light.focus = cam.transform;
            People(root, light, rig.walker.transform);
            rig.streamer = streamer;
            var crowd = root.GetComponentInChildren<Crowd>(); if (crowd != null) SetFeet(crowd);
            AssetDatabase.SaveAssets();
            EditorSceneManager.SaveScene(main, Out + "Foothills.unity");

            Directory.CreateDirectory("../out");
            report.Add("Lanterns: " + lanternPapers + " hang in the town, at " + lanternSpots + " places DayLight can light");
            report.Add("Built in " + (System.DateTime.Now - t0).TotalSeconds.ToString("0") + " s");
            File.WriteAllLines("../out/foothills-report.txt", report);
            Debug.Log("[Foothills] built " + ((A1 - A0 + 1) * (B1 - B0 + 1)) + " tiles; report in unity/out/foothills-report.txt");
        }

        static Terrain Tile(int a, int b, float groundBase, float groundRange, TerrainLayer[] layers, Material mat, out float rise)
        {
            var data = new TerrainData { heightmapResolution = Res };
            data.size = new Vector3(Size, groundRange, Size);
            AssetDatabase.CreateAsset(data, Out + "Tiles/Ground " + a + "_" + b + ".asset");
            data.alphamapResolution = Splat;
            data.terrainLayers = layers;
            int gx0 = a * Size - (int)X0, gz0 = b * Size - (int)Z0;
            var hts = new float[Res, Res];
            float tlo = float.MaxValue, thi = float.MinValue;
            for (int z = 0; z < Res; z++)
                for (int x = 0; x < Res; x++)
                {
                    float y = F(gx0 + x, gz0 + z);
                    tlo = Mathf.Min(tlo, y); thi = Mathf.Max(thi, y);
                    hts[z, x] = Mathf.Clamp01((y - groundBase) / groundRange);
                }
            rise = thi - tlo;
            data.SetHeights(0, 0, hts);
            var paint = new float[Splat, Splat, layers.Length];
            for (int z = 0; z < Splat; z++)
                for (int x = 0; x < Splat; x++)
                {
                    var w = Paint(gx0 + x, gz0 + z);
                    for (int l = 0; l < layers.Length; l++) paint[z, x, l] = w[l];
                }
            data.SetAlphamaps(0, 0, paint);
            EditorUtility.SetDirty(data);
            var go = Terrain.CreateTerrainGameObject(data);
            go.name = "Ground " + a + "," + b;
            go.transform.position = new Vector3(a * Size, groundBase, b * Size);
            go.isStatic = true;
            var t = go.GetComponent<Terrain>();
            t.materialTemplate = mat;
            t.heightmapPixelError = 3;
            t.basemapDistance = 300;
            t.drawInstanced = true;
            t.groupingID = 7;
            t.allowAutoConnect = true;
            t.shadowCastingMode = ShadowCastingMode.On;
            return t;
        }

        // Four layers: Unity's terrain draws a fifth and more in a second pass, which showed as square patches.
        // The Foothills top out about 240 m, below any snow.
        static readonly string[] LayerNames = { "grass", "meadow", "rock", "earth" };
        static readonly string[] LayerColours = { "#66843f", "#97a95c", "#8e9a8c", "#a38a5c" }; // azureFoothills.json: low, mid, high, earth

        /// <summary>The ground's cover at a field sample: grass, a drier meadow in broad patches and up high, rock where steep, earth by water.</summary>
        static float[] Paint(int gx, int gz)
        {
            float x = X0 + gx, z = Z0 + gz, y = F(gx, gz);
            float dx = (F(gx + 1, gz) - F(gx - 1, gz)) / 2f, dz = (F(gx, gz + 1) - F(gx, gz - 1)) / 2f;
            float slope = Mathf.Sqrt(dx * dx + dz * dz);
            // Rock where steep; where the rough world marks rocky ground, on the steeper slopes only, so terraces and shoulders stay green.
            float gravel = gravelAt != null ? gravelAt[gz * FW + gx] : 0f;
            float road = roadAt != null ? roadAt[gz * FW + gx] : 0f;
            // Gravel (beaches and islands) reads as rock grains through earth.
            float rock = Mathf.Max(Mathf.Max(Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.62f, 0.95f, slope)), 0.35f * RockCover(x, z) * Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.4f, 0.75f, slope))), 0.42f * gravel);
            const float snow = 0;
            float soil = soilAt != null ? soilAt[gz * FW + gx] : 0f;
            rock *= (1f - road) * (1f - soil); bool green = greenAt != null && greenAt[gz * FW + gx]; if (green) rock = 0f; // the rice terraces' banks are earth and grass
            float earth = Mathf.Max(Mathf.Max(Mathf.Max(0.9f * bankAt[gz * FW + gx], 0.58f * gravel), Mathf.Max(0.97f * road, soil)), 0.5f * Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.3f, 0.6f, slope)) * (1 - RockCover(x, z))) * (1 - rock - snow);
            if (green) earth = Mathf.Max(0.97f * road, soil); // their steep faces are grown over
            float patch = Mathf.PerlinNoise(x / 90f + 5.1f, z / 90f - 2.2f) * 0.7f + Mathf.PerlinNoise(x / 23f, z / 23f + 9f) * 0.3f;
            float meadow = Mathf.Clamp01(Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.4f, 0.8f, patch)) * 0.45f + Mathf.SmoothStep(0, 1, Mathf.InverseLerp(60f, 140f, y)) * 0.6f) * Mathf.Max(0, 1 - rock - snow - earth);
            float grass = Mathf.Max(0, 1 - rock - snow - earth - meadow);
            return new[] { grass, meadow, rock, earth };
        }

        static TerrainLayer[] Layers()
        {
            var result = new TerrainLayer[LayerNames.Length];
            for (int k = 0; k < LayerNames.Length; k++)
            {
                ColorUtility.TryParseHtmlString(LayerColours[k], out var c);
                var tex = new Texture2D(64, 64, TextureFormat.RGBA32, true) { name = "Foothills " + LayerNames[k], wrapMode = TextureWrapMode.Repeat };
                var px = new Color[64 * 64];
                for (int p = 0; p < px.Length; p++)
                {
                    float n = (Mathf.PerlinNoise((p % 64) * 0.21f + k * 10, (p / 64) * 0.21f) - 0.5f) * 0.1f;
                    px[p] = new Color(Mathf.Clamp01(c.r + n), Mathf.Clamp01(c.g + n), Mathf.Clamp01(c.b + n), 0);
                }
                tex.SetPixels(px); tex.Apply(true);
                AssetDatabase.CreateAsset(tex, Out + "Layer " + LayerNames[k] + ".asset");
                var layer = new TerrainLayer { name = "Foothills " + LayerNames[k], diffuseTexture = tex, tileSize = new Vector2(5, 5), smoothness = 0, metallic = 0 };
                // The earth (roads, the market square, banks) wears the Material Maker packed dirt and gravel, 4 m square.
                const string dirt = "Assets/World/Materials/MaterialMaker/dirtRoad/dirtRoad_";
                var dirtTex = LayerNames[k] == "earth" ? AssetDatabase.LoadAssetAtPath<Texture2D>(dirt + "albedo.png") : null;
                if (dirtTex != null)
                {
                    layer.diffuseTexture = dirtTex; layer.tileSize = new Vector2(4, 4);
                    layer.normalMapTexture = AssetDatabase.LoadAssetAtPath<Texture2D>(dirt + "normal.png");
                    layer.normalScale = 1f;
                    // Terrain reads smoothness from the colour map's alpha unless the layer has a mask map, and the
                    // Material Maker albedo's alpha is 1 (glassy, mirroring the sky): a flat mask, matt and unoccluded.
                    var mask = new Texture2D(4, 4, TextureFormat.RGBA32, false, true) { name = "Foothills earth mask", wrapMode = TextureWrapMode.Repeat };
                    var mp = new Color[16]; for (int q = 0; q < 16; q++) mp[q] = new Color(0f, 1f, 0.5f, 0.06f);
                    mask.SetPixels(mp); mask.Apply(false);
                    AssetDatabase.CreateAsset(mask, Out + "Layer earth mask.asset");
                    layer.maskMapTexture = mask;
                }
                AssetDatabase.CreateAsset(layer, Out + "Layer " + LayerNames[k] + ".terrainlayer");
                result[k] = layer;
            }
            return result;
        }

        // ------------------------------------------------------------------ the coarse ground

        /// <summary>
        /// The whole world's coarse ground: inside the square one mesh a tile (16 m apart, from the same field,
        /// a little below it) for the streamer to hide when its tile comes in; outside it the rough world's own
        /// samples in large pieces, with the square left open. The streamer also keeps the square's coarse heights.
        /// </summary>
        static void Far(Transform root, TileStreamer streamer)
        {
            var farRoot = new GameObject("Coarse ground").transform;
            farRoot.SetParent(root, false);
            var mat = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "Coarse ground" };
            var tint = AssetDatabase.LoadAssetAtPath<Texture2D>(Tint);
            if (tint != null) mat.SetTexture("_BaseMap", tint);
            mat.SetFloat("_Smoothness", 0.05f);
            // The rough world's tint is lighter than the tiles' paint: bring the coarse ground to the tiles'
            // colour, measured over the square, so the edge of the loaded ring does not show.
            if (tint != null)
            {
                var readable = new Texture2D(2, 2);
                readable.LoadImage(File.ReadAllBytes(Tint));
                var px = readable.GetPixels();
                Vector3 tintSum = Vector3.zero, paintSum = Vector3.zero;
                var cols = new Color[LayerColours.Length];
                for (int l = 0; l < cols.Length; l++) ColorUtility.TryParseHtmlString(LayerColours[l], out cols[l]);
                int n = 0;
                for (int gz = 8; gz < FH; gz += 16)
                    for (int gx = 8; gx < FW; gx += 16)
                    {
                        float x = X0 + gx, z = Z0 + gz;
                        int ti = Mathf.Clamp(Mathf.FloorToInt(ox - x / step), 0, W - 1), tj = Mathf.Clamp(Mathf.FloorToInt(oy + z / step), 0, H - 1);
                        var c = px[(H - 1 - tj) * W + ti]; // the tint is stored north up
                        tintSum += new Vector3(c.r, c.g, c.b);
                        var w = Paint(gx, gz);
                        for (int l = 0; l < w.Length; l++) paintSum += w[l] * new Vector3(cols[l].r, cols[l].g, cols[l].b);
                        n++;
                    }
                var k = new Color(paintSum.x / tintSum.x, paintSum.y / tintSum.y, paintSum.z / tintSum.z, 1);
                mat.SetColor("_BaseColor", k);
                report.Add("Coarse ground coloured x" + k.r.ToString("0.00") + ", " + k.g.ToString("0.00") + ", " + k.b.ToString("0.00") + " to meet the tiles' paint");
            }
            AssetDatabase.CreateAsset(mat, Out + "Far/Coarse ground.mat");
            System.Func<float, float, Vector2> uvAt = (x, z) => new Vector2((ox - x / step + 0.5f) / W, 1f - (oy + z / step + 0.5f) / H);

            var tiles = new List<TileStreamer.Tile>();
            const int C = 16; // samples a tile side, 16 m apart
            for (int b = B0; b <= B1; b++)
                for (int a = A0; a <= A1; a++)
                {
                    var verts = new Vector3[(C + 1) * (C + 1)]; var uv = new Vector2[verts.Length];
                    for (int q = 0; q <= C; q++)
                        for (int p = 0; p <= C; p++)
                        {
                            int gx = a * Size - (int)X0 + p * 16, gz = b * Size - (int)Z0 + q * 16;
                            float x = X0 + gx, z = Z0 + gz;
                            verts[q * (C + 1) + p] = new Vector3(x, F(gx, gz), z);
                            uv[q * (C + 1) + p] = uvAt(x, z);
                        }
                    var r = FarPiece("Coarse T" + a + "_" + b, verts, uv, C + 1, C + 1, null, farRoot, mat, 4f);
                    tiles.Add(new TileStreamer.Tile { a = a, b = b, scene = TileScene(a, b), far = r });
                }
            streamer.tiles = tiles.ToArray();

            // Outside the square: the rough samples, 100 steps a piece, the square's own cells left out.
            int si0 = Mathf.RoundToInt(ox - (A1 + 1) * Size / step), si1 = Mathf.RoundToInt(ox - A0 * Size / step);
            int sj0 = Mathf.RoundToInt(oy + B0 * Size / step), sj1 = Mathf.RoundToInt(oy + (B1 + 1) * Size / step);
            const int P = 100;
            int pieces = 0;
            for (int cj = 0; cj < H - 1; cj += P)
                for (int ci = 0; ci < W - 1; ci += P)
                {
                    int nx = Mathf.Min(P, W - 1 - ci) + 1, nz = Mathf.Min(P, H - 1 - cj) + 1;
                    var verts = new Vector3[nx * nz]; var uv = new Vector2[nx * nz];
                    for (int q = 0; q < nz; q++)
                        for (int p = 0; p < nx; p++)
                        {
                            int i = ci + p, j = cj + q;
                            float x = -(i - ox) * step, z = (j - oy) * step;
                            verts[q * nx + p] = new Vector3(x, Mathf.Max(rough[j * W + i], -40f), z);
                            uv[q * nx + p] = new Vector2((i + 0.5f) / W, 1f - (j + 0.5f) / H);
                        }
                    System.Func<int, int, bool> open = (p, q) => { int i = ci + p, j = cj + q; return i >= si0 && i < si1 && j >= sj0 && j < sj1; };
                    if (FarPiece("Coarse world " + ci + "_" + cj, verts, uv, nx, nz, open, farRoot, mat) != null) pieces++;
                }
            report.Add("Coarse ground: " + tiles.Count + " tile pieces in the square, " + pieces + " pieces for the rest of the world");

            // The square's coarse heights, every 16 m, for flight and arrivals.
            int cw = (A1 - A0 + 1) * 16 + 1, ch = (B1 - B0 + 1) * 16 + 1;
            streamer.coarse = new float[cw * ch];
            for (int q = 0; q < ch; q++) for (int p = 0; p < cw; p++) streamer.coarse[q * cw + p] = F(p * 16, q * 16);
            streamer.coarseW = cw; streamer.coarseH = ch; streamer.coarseX0 = X0; streamer.coarseZ0 = Z0; streamer.coarseStep = 16;

            var sea = GameObject.CreatePrimitive(PrimitiveType.Plane);
            sea.name = "Sea"; sea.transform.SetParent(root, false);
            sea.transform.position = new Vector3(-((W - 1) / 2f - ox) * step, -0.2f, ((H - 1) / 2f - oy) * step);
            sea.transform.localScale = new Vector3((W - 1) * step / 10f * 1.2f, 1, (H - 1) * step / 10f * 1.2f);
            var seaMat = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "Sea" };
            ColorUtility.TryParseHtmlString("#2f6f96", out var seaC);
            seaMat.SetColor("_BaseColor", seaC); seaMat.SetFloat("_Smoothness", 0.7f);
            AssetDatabase.CreateAsset(seaMat, Out + "Far/Sea.mat");
            sea.GetComponent<MeshRenderer>().sharedMaterial = seaMat;
            Object.DestroyImmediate(sea.GetComponent<Collider>());
        }

        static Renderer FarPiece(string name, Vector3[] verts, Vector2[] uv, int nx, int nz, System.Func<int, int, bool> open, Transform parent, Material mat, float skirt = 0)
        {
            var tris = new List<int>();
            for (int q = 0; q < nz - 1; q++)
                for (int p = 0; p < nx - 1; p++)
                {
                    if (open != null && open(p, q)) continue;
                    int v0 = q * nx + p, v1 = v0 + 1, v2 = v0 + nx, v3 = v2 + 1;
                    tris.Add(v0); tris.Add(v2); tris.Add(v1); tris.Add(v1); tris.Add(v2); tris.Add(v3);
                }
            if (tris.Count == 0) return null;
            var mesh = new Mesh { name = name, indexFormat = IndexFormat.UInt32 };
            mesh.vertices = verts; mesh.uv = uv; mesh.triangles = tris.ToArray();
            mesh.RecalculateNormals();
            float up = 0; foreach (var nrm in mesh.normals) up += nrm.y;
            if (up < 0) { tris.Reverse(); mesh.triangles = tris.ToArray(); mesh.RecalculateNormals(); }
            if (skirt > 0)
            {
                // A skirt hanging from the piece's edge, both faces, so no gap shows where it meets a finer tile.
                var vs = new List<Vector3>(mesh.vertices); var us = new List<Vector2>(mesh.uv); var ns = new List<Vector3>(mesh.normals);
                var ring = new List<int>();
                for (int p = 0; p < nx - 1; p++) ring.Add(p);
                for (int q = 0; q < nz - 1; q++) ring.Add(q * nx + nx - 1);
                for (int p = nx - 1; p > 0; p--) ring.Add((nz - 1) * nx + p);
                for (int q = nz - 1; q > 0; q--) ring.Add(q * nx);
                for (int k = 0; k < ring.Count; k++)
                {
                    int i0 = ring[k], i1 = ring[(k + 1) % ring.Count], b = vs.Count;
                    vs.Add(verts[i0]); vs.Add(verts[i1]); vs.Add(verts[i0] - Vector3.up * skirt); vs.Add(verts[i1] - Vector3.up * skirt);
                    us.Add(uv[i0]); us.Add(uv[i1]); us.Add(uv[i0]); us.Add(uv[i1]);
                    for (int c = 0; c < 4; c++) ns.Add(Vector3.up);
                    tris.AddRange(new[] { b, b + 2, b + 1, b + 1, b + 2, b + 3, b, b + 1, b + 2, b + 1, b + 3, b + 2 });
                }
                mesh.SetVertices(vs); mesh.SetUVs(0, us); mesh.SetNormals(ns); mesh.SetTriangles(tris, 0);
            }
            mesh.RecalculateBounds();
            AssetDatabase.CreateAsset(mesh, Out + "Far/" + name + ".asset");
            var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer));
            go.transform.SetParent(parent, false);
            go.GetComponent<MeshFilter>().sharedMesh = mesh;
            var r = go.GetComponent<MeshRenderer>();
            r.sharedMaterial = mat;
            r.shadowCastingMode = ShadowCastingMode.Off;
            go.isStatic = true;
            return r;
        }

        // ------------------------------------------------------------------ the cultivator, the sky

        /// <summary>
        /// The cultivator at the building standard's scale (1.8 m: a 2.3 m door clears them), the camera
        /// behind them, and a mount at their side. Walking as the masterplan sets it: 0.3 m steps, 40 degree slopes.
        /// </summary>
        static Rig Cultivator(Transform root, Camera cam, Vector3 at, float facing, bool withMount)
        {
            var player = new GameObject("Cultivator", typeof(CharacterController));
            player.transform.SetParent(root, false);
            player.transform.SetPositionAndRotation(at, Quaternion.Euler(0, facing, 0));
            var cc = player.GetComponent<CharacterController>();
            cc.height = 1.8f; cc.radius = 0.35f; cc.center = new Vector3(0, 0.9f, 0); cc.stepOffset = 0.3f; cc.slopeLimit = 40f; cc.skinWidth = 0.04f;
            var male = SceneBuilder.Animated("player-male", player.transform, 1.8f, "Male");
            var walker = player.AddComponent<Walker>();
            walker.figure = male;
            var jian = SceneBuilder.Model("gear/jian");
            var scab = SceneBuilder.Model("gear/scabbard");
            if (jian != null) { walker.sword = ((GameObject)PrefabUtility.InstantiatePrefab(jian)).transform; walker.sword.SetParent(player.transform, false); }
            if (scab != null) { walker.scabbard = ((GameObject)PrefabUtility.InstantiatePrefab(scab)).transform; walker.scabbard.SetParent(player.transform, false); }
            var follow = cam.gameObject.AddComponent<FollowCamera>();
            follow.target = player.transform;
            follow.height = 1.35f; follow.distance = 5.5f; follow.yaw = facing;
            FramePlayer(follow);
            walker.cam = cam.transform;
            var rig = new GameObject("Rig").AddComponent<Rig>();
            rig.transform.SetParent(root, false);
            rig.walker = walker; rig.follow = follow;
            if (withMount)
            {
                var beast = SceneBuilder.Animated("beasts/chaosQiongqi", root, 1.7f, "Mount (qiongqi, a stand-in)");
                if (beast != null)
                {
                    var mount = beast.transform.parent.gameObject.AddComponent<Mount>();
                    mount.seat = 1.05f; mount.radius = 0.75f; mount.height = 2.85f;
                    mount.transform.SetPositionAndRotation(at + Quaternion.Euler(0, facing, 0) * new Vector3(2.4f, 0, 1.5f), Quaternion.Euler(0, facing, 0));
                    rig.mount = mount;
                }
            }
            return rig;
        }

        // LateUpdate only follows the player in Play mode. Save the same
        // opening view so the Game tab also shows the player after Stop.
        public static void FramePlayer(FollowCamera follow)
        {
            var rotation = Quaternion.Euler(follow.pitch, follow.yaw, 0);
            var focus = follow.target.position + Vector3.up * follow.height;
            follow.transform.SetPositionAndRotation(focus - rotation * Vector3.forward * follow.distance, rotation);
            var camera = follow.GetComponent<Camera>();
            var feet = camera.WorldToViewportPoint(follow.target.position);
            var head = camera.WorldToViewportPoint(follow.target.position + Vector3.up * follow.target.GetComponent<CharacterController>().height);
            if (feet.z <= 0 || feet.y < 0 || head.y > 1 || head.y <= feet.y || Mathf.Abs(feet.x - 0.5f) > 0.05f)
                throw new System.InvalidOperationException("Opening camera must frame the cultivator from head to feet.");
        }

        // ------------------------------------------------------------------ the test tile

        static Material stone, wood, plaster, paving, grassMat;

        static Material Mat(string name, string hex, float smooth = 0.12f)
        {
            ColorUtility.TryParseHtmlString(hex, out var c);
            var m = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = name };
            m.SetColor("_BaseColor", c); m.SetFloat("_Smoothness", smooth);
            AssetDatabase.CreateAsset(m, Out + "Test " + name + ".mat");
            return m;
        }

        static GameObject Box(string name, Transform parent, Vector3 min, Vector3 max, Material m)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cube);
            go.name = name;
            go.transform.SetParent(parent, false);
            go.transform.position = (min + max) / 2f;
            go.transform.localScale = max - min;
            go.GetComponent<MeshRenderer>().sharedMaterial = m;
            go.isStatic = true;
            return go;
        }

        /// <summary>A slab tilted along z: from (x0..x1, y0 at z0) to (y1 at z1), its top surface the slope.</summary>
        static GameObject Slope(string name, Transform parent, float x0, float x1, float z0, float y0, float z1, float y1, float thick, Material m)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cube);
            go.name = name;
            go.transform.SetParent(parent, false);
            float run = z1 - z0, rise = y1 - y0, len = Mathf.Sqrt(run * run + rise * rise);
            var dir = new Vector3(0, rise, run).normalized;
            var up = Vector3.Cross(dir, Vector3.right).normalized;
            if (up.y < 0) up = -up;
            go.transform.rotation = Quaternion.LookRotation(dir, up);
            go.transform.position = new Vector3((x0 + x1) / 2f, (y0 + y1) / 2f, (z0 + z1) / 2f) - up * thick / 2f;
            go.transform.localScale = new Vector3(x1 - x0, thick, len);
            go.GetComponent<MeshRenderer>().sharedMaterial = m;
            go.isStatic = true;
            return go;
        }

        static void Zone(string why, Transform parent, Vector3 centre, Vector3 size)
        {
            var go = new GameObject("No riding: " + why);
            go.transform.SetParent(parent, false);
            go.transform.position = centre;
            var c = go.AddComponent<BoxCollider>();
            c.isTrigger = true; c.size = size;
            go.AddComponent<NoRide>().why = why;
        }

        /// <summary>
        /// A room of walls round a footprint (x0..x1, z0..z1), the door in the front (z0) wall centred at
        /// doorX, a ceiling slab at the storey height, a floor. Walls 0.3 m thick.
        /// </summary>
        static void Building(string name, Transform parent, float x0, float x1, float z0, float z1, float storey, float doorX, float doorW, float doorH)
        {
            var g = new GameObject(name).transform;
            g.SetParent(parent, false);
            const float t = 0.3f, slab = 0.3f;
            float top = storey;
            Box("floor", g, new Vector3(x0, 0, z0), new Vector3(x1, 0.02f, z1), paving);
            Box("back wall", g, new Vector3(x0, 0, z1 - t), new Vector3(x1, top, z1), plaster);
            Box("left wall", g, new Vector3(x0, 0, z0), new Vector3(x0 + t, top, z1), plaster);
            Box("right wall", g, new Vector3(x1 - t, 0, z0), new Vector3(x1, top, z1), plaster);
            Box("front wall, left of the door", g, new Vector3(x0, 0, z0), new Vector3(doorX - doorW / 2, top, z0 + t), plaster);
            Box("front wall, right of the door", g, new Vector3(doorX + doorW / 2, 0, z0), new Vector3(x1, top, z0 + t), plaster);
            Box("over the door", g, new Vector3(doorX - doorW / 2, doorH, z0), new Vector3(doorX + doorW / 2, top, z0 + t), wood);
            Box("ceiling", g, new Vector3(x0, top - slab, z0), new Vector3(x1, top, z1), wood);
            // A low roof over it, so it reads as a building from the street.
            Box("roof", g, new Vector3(x0 - 0.6f, top, z0 - 0.6f), new Vector3(x1 + 0.6f, top + 0.35f, z1 + 0.6f), stone);
            report.Add("  " + name + ": " + (x1 - x0).ToString("0.0") + " x " + (z1 - z0).ToString("0.0") + " m, storey " + storey + " m, inside " + (top - slab).ToString("0.0") + " m to the ceiling; door " + doorW + " x " + doorH + " m");
        }

        static void Railing(string name, Transform parent, Vector3 a, Vector3 b)
        {
            // A 1 m rail: posts every 1.5 m and a top bar, along a level or sloping line.
            var g = new GameObject(name).transform;
            g.SetParent(parent, false);
            float len = Vector3.Distance(a, b);
            int posts = Mathf.Max(2, Mathf.CeilToInt(len / 1.5f) + 1);
            for (int k = 0; k < posts; k++)
            {
                var p = Vector3.Lerp(a, b, k / (float)(posts - 1));
                Box("post", g, p + new Vector3(-0.05f, 0, -0.05f), p + new Vector3(0.05f, 1f, 0.05f), wood);
            }
            var bar = GameObject.CreatePrimitive(PrimitiveType.Cube);
            bar.name = "rail"; bar.transform.SetParent(g, false);
            bar.transform.position = (a + b) / 2f + Vector3.up * 0.98f;
            bar.transform.rotation = Quaternion.LookRotation(b - a, Vector3.up);
            bar.transform.localScale = new Vector3(0.08f, 0.08f, len);
            bar.GetComponent<MeshRenderer>().sharedMaterial = wood;
            bar.isStatic = true;
        }

        [MenuItem("Ascendant Dao/World/Build the test tile")]
        public static void BuildTestTile()
        {
            bool fresh = report.Count == 0;
            if (fresh) report.Clear();
            Directory.CreateDirectory(Out);
            AssetDatabase.Refresh();
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var root = new GameObject("Test tile").transform;
            stone = Mat("stone", "#8d8a82"); wood = Mat("wood", "#6b4428", 0.2f); plaster = Mat("plaster", "#d9d0bd"); paving = Mat("paving", "#a59c8c");
            grassMat = new Material(Shader.Find("AscendantDao/Ground")) { name = "Test ground" };
            ColorUtility.TryParseHtmlString("#66843f", out var g1); ColorUtility.TryParseHtmlString("#7d9448", out var g2);
            grassMat.SetColor("_BaseColor", g1); grassMat.SetColor("_Second", g2); grassMat.SetFloat("_Broad", 18); grassMat.SetFloat("_Grain", 0.12f);
            AssetDatabase.CreateAsset(grassMat, Out + "Test ground.mat");
            var water = Mat("water", "#5fa7b8", 0.8f);
            report.Add("Test tile (one 256 m tile), laid out on the 0.5 m grid:");

            // The ground, open across a stream 8 m wide (z 40 to 48) that the bridges cross.
            Box("ground, near side", root, new Vector3(-128, -2, -128), new Vector3(128, 0, 40), grassMat);
            Box("ground, far side", root, new Vector3(-128, -2, 48), new Vector3(128, 0, 128), grassMat);
            Box("stream bed", root, new Vector3(-128, -3, 40), new Vector3(128, -1.6f, 48), stone);
            var w = Box("stream", root, new Vector3(-128, -1.6f, 40), new Vector3(128, -1.0f, 48), water);
            Object.DestroyImmediate(w.GetComponent<Collider>());

            // A house: two bays of 3.6 m each way, storey 3.2 m, a single door. A hall: three bays by two, storey 4 m, a double door.
            Building("House (single door 1.1 x 2.3)", root, -14f, -6.8f, 0f, 7.2f, 3.2f, -10.4f, 1.1f, 2.3f);
            Building("Hall (double door 2.2 x 3)", root, 2f, 12.8f, 0f, 7.2f, 4.0f, 7.4f, 2.2f, 3.0f);
            Zone("a door", root, new Vector3(-10.4f, 1.5f, -1.4f), new Vector3(3f, 3f, 2.4f));
            Zone("a door", root, new Vector3(7.4f, 1.5f, -1.4f), new Vector3(4f, 3f, 2.4f));

            // A terrace 1.6 m up: ten steps of 16 cm by 32 cm up its front, a ramp of 1 in 6 down its back, railings of 1 m.
            var terr = new GameObject("Terrace, stair and ramp").transform;
            terr.SetParent(root, false);
            Box("terrace", terr, new Vector3(18f, 0, 0), new Vector3(24f, 1.6f, 10f), stone);
            for (int k = 0; k < 10; k++)
                Box("step " + (k + 1), terr, new Vector3(20f, 0, -3.2f + k * 0.32f), new Vector3(22f, (k + 1) * 0.16f, 0f), stone);
            Railing("stair rail, left", terr, new Vector3(19.9f, 0.16f, -3.2f), new Vector3(19.9f, 1.6f, 0f));
            Railing("stair rail, right", terr, new Vector3(22.1f, 0.16f, -3.2f), new Vector3(22.1f, 1.6f, 0f));
            Railing("terrace rail, west", terr, new Vector3(18.05f, 1.6f, 0.1f), new Vector3(18.05f, 1.6f, 9.9f));
            Railing("terrace rail, east", terr, new Vector3(23.95f, 1.6f, 0.1f), new Vector3(23.95f, 1.6f, 9.9f));
            Slope("ramp (1 in 6)", terr, 20f, 22.4f, 10f, 1.6f, 19.6f, 0f, 0.3f, paving);
            Railing("ramp rail, left", terr, new Vector3(19.9f, 1.6f, 10f), new Vector3(19.9f, 0f, 19.6f));
            Railing("ramp rail, right", terr, new Vector3(22.5f, 1.6f, 10f), new Vector3(22.5f, 0f, 19.6f));
            Zone("a stair", root, new Vector3(21f, 0.8f, -4.4f), new Vector3(3f, 2f, 2.2f));
            Zone("a stair", root, new Vector3(21f, 2.4f, 1.1f), new Vector3(3f, 2f, 2.2f));
            report.Add("  stair: 10 steps, 16 cm rise, 32 cm tread, 2 m wide, to a terrace 1.6 m up; ramp 9.6 m long for 1.6 m (1 in 6), 2.4 m wide; railings 1 m");

            // An alley 2 m wide and 12 m long between walls a storey high.
            Box("alley wall, west", root, new Vector3(-22.3f, 0, 10f), new Vector3(-22f, 3.2f, 22f), plaster);
            Box("alley wall, east", root, new Vector3(-20f, 0, 10f), new Vector3(-19.7f, 3.2f, 22f), plaster);
            report.Add("  alley: 2.0 m between walls, 12 m long");

            // Bridges over the stream: 2.5 m on foot, 4 m for carts, railings both sides.
            foreach (var br in new[] { new { name = "Footbridge (2.5 m)", x = -10f, w = 2.5f }, new { name = "Cart bridge (4 m)", x = 10f, w = 4f } })
            {
                var g = new GameObject(br.name).transform;
                g.SetParent(root, false);
                Box("deck", g, new Vector3(br.x - br.w / 2, -0.3f, 37f), new Vector3(br.x + br.w / 2, 0f, 51f), wood);
                Railing("rail, west", g, new Vector3(br.x - br.w / 2 + 0.05f, 0, 39f), new Vector3(br.x - br.w / 2 + 0.05f, 0, 49f));
                Railing("rail, east", g, new Vector3(br.x + br.w / 2 - 0.05f, 0, 39f), new Vector3(br.x + br.w / 2 - 0.05f, 0, 49f));
                report.Add("  " + br.name + ": deck " + br.w + " m wide (" + (br.w - 0.1f).ToString("0.0") + " m between the rails), 14 m long");
            }

            // A townsperson by the house door, solid, as a passer-by would be.
            var folk = SceneBuilder.Animated("townsfolk/townsman", root, 1.75f, "Townsperson");
            if (folk != null)
            {
                var t = folk.transform.parent;
                t.SetPositionAndRotation(new Vector3(-7.6f, 0, -2.2f), Quaternion.Euler(0, 200f, 0));
                var cap = t.gameObject.AddComponent<CapsuleCollider>();
                cap.center = new Vector3(0, 0.88f, 0); cap.height = 1.75f; cap.radius = 0.3f;
            }

            Sky(root, 120f, 900f);
            var cam = SceneBuilder.MainCamera(root);
            Cultivator(root, cam, new Vector3(0, 0.05f, -20f), 0f, true);
            AssetDatabase.SaveAssets();
            EditorSceneManager.SaveScene(scene, Out + "TestTile.unity");
            Directory.CreateDirectory("../out");
            File.WriteAllLines("../out/" + (fresh ? "testtile-report.txt" : "foothills-report.txt"), report);
            Debug.Log("[Foothills] built the test tile");
        }
    }
}
