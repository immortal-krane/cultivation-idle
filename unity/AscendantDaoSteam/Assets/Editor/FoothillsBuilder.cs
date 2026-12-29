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
        const int Size = Lands.Size, Res = 257, Splat = 256;

        static int W, H; static float step, ox, oy;
        static float[] rough; static byte[] flags, rockCover;
        static float[] field; // the finished ground of the square, one sample a metre
        static float lo, hi;
        static readonly List<string> report = new List<string>();

        [MenuItem("Ascendant Dao/World/Build the Foothills and the test tile")]
        public static void BuildAll()
        {
            BuildLand("azureFoothills");
            BuildWorld();
            BuildTestTile();
        }

        // ------------------------------------------------------------------ the rough ground

        static void LoadRough()
        {
            var w = Lands.World;
            W = w.W; H = w.H; step = w.step; ox = w.ox; oy = w.oy; rough = w.height; flags = w.flags; rockCover = w.rock; PrepareCoast();
        }

        static float R(int i, int j) { i = Mathf.Clamp(i, 0, W - 1); j = Mathf.Clamp(j, 0, H - 1); return landRough[j * W + i]; }

        static float CatmullRom(float p0, float p1, float p2, float p3, float t)
        {
            return 0.5f * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
        }

        /// <summary>The rough ground at a Unity point, smooth between the 16 m samples, with the sea's edge drawn properly (LandCoast.cs).</summary>
        static float RoughAt(float x, float z)
        {
            float mi = ox - x / step, mj = oy + z / step;
            int i = Mathf.FloorToInt(mi), j = Mathf.FloorToInt(mj);
            float tx = mi - i, tz = mj - j;
            float r0 = CatmullRom(R(i - 1, j - 1), R(i, j - 1), R(i + 1, j - 1), R(i + 2, j - 1), tx);
            float r1 = CatmullRom(R(i - 1, j), R(i, j), R(i + 1, j), R(i + 2, j), tx);
            float r2 = CatmullRom(R(i - 1, j + 1), R(i, j + 1), R(i + 1, j + 1), R(i + 2, j + 1), tx);
            float r3 = CatmullRom(R(i - 1, j + 2), R(i, j + 2), R(i + 1, j + 2), R(i + 2, j + 2), tx);
            float d = Shore(x, z, out float cliff); return ByTheSea(CatmullRom(r0, r1, r2, r3, tz), d, cliff);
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
                    float y = TileGround(gx0 + x, gz0 + z); // LandWater.cs
                    tlo = Mathf.Min(tlo, y); thi = Mathf.Max(thi, y);
                    hts[z, x] = Mathf.Clamp01((y - groundBase) / groundRange);
                }
            rise = thi - tlo;
            data.SetHeights(0, 0, hts);
            var paint = new float[Splat, Splat, layers.Length]; int rocky = 0;
            for (int z = 0; z < Splat; z++)
                for (int x = 0; x < Splat; x++)
                {
                    var w = Paint(gx0 + x, gz0 + z);
                    for (int l = 0; l < layers.Length; l++) paint[z, x, l] = w[l];
                    if (w[2] > 0.5f) rocky++;
                }
            data.SetAlphamaps(0, 0, paint);
            EditorUtility.SetDirty(data);
            var go = Terrain.CreateTerrainGameObject(data);
            go.name = "Ground " + a + "," + b;
            go.transform.position = new Vector3(a * Size, groundBase, b * Size);
            go.isStatic = true;
            var t = go.GetComponent<Terrain>();
            t.materialTemplate = mat;
            var mid = new Vector2((a + 0.5f) * Size, (b + 0.5f) * Size);
            t.heightmapPixelError = terraces.Exists(k => Mathf.Max(Mathf.Abs(k.c.x - mid.x) - k.rx, Mathf.Abs(k.c.y - mid.y) - k.rx) < Size * 0.5f) ? 1 : 3; // rice terraces are kept sharper: far off, the smoothed ground came up through their water in saw teeth
            t.basemapDistance = rocky > Splat * Splat / 50 ? 1200 : 300; // the small picture used far off has no worked-out rock
            t.drawInstanced = true;
            t.groupingID = 7;
            t.allowAutoConnect = true;
            t.shadowCastingMode = ShadowCastingMode.On;
            return t;
        }

        // Four layers: Unity's terrain draws a fifth and more in a second pass, which showed as square patches.
        // The Foothills top out about 240 m, below any snow.
        static readonly string[] LayerNames = { "grass", "meadow", "rock", "earth" };
        static readonly string[] LayerColours = { "#66843f", "#97a95c", "#7c867b", "#a38a5c" }; // azureFoothills.json: low, mid, high (a little darker, as the painting and the far range), earth

        static bool[] specks; // where a steep spot is too small to be painted as rock

        /// <summary>How far the ground is rock for being steep (0 to 1); where the rough world marks rocky ground, on the steeper slopes only, so terraces and shoulders stay green.</summary>
        static float SteepRock(int gx, int gz)
        {
            float dx = (F(gx + 1, gz) - F(gx - 1, gz)) / 2f, dz = (F(gx, gz + 1) - F(gx, gz - 1)) / 2f, slope = Mathf.Sqrt(dx * dx + dz * dz);
            if (slope <= 0.4f) return 0f;
            return Mathf.Max(Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.62f, 0.95f, slope)), 0.35f * RockCover(X0 + gx, Z0 + gz) * Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.4f, 0.75f, slope)));
        }

        /// <summary>
        /// A land that asks for it ("look": "specks", in square metres) has no rock painted on steep spots smaller than that:
        /// a few metres of bank beside a road are a dark smear on the sand, not a rock. A spot that runs on into another land is left.
        /// </summary>
        static void Specks()
        {
            specks = null; var look = land.plan["look"]; float least = look == null ? 0f : Num(look, "specks", 0f); if (least <= 0f) return;
            var seen = new bool[FW * FH]; var small = new bool[FW * FH]; var part = new List<int>(); int parts = 0, cells = 0;
            for (int k = 0; k < seen.Length; k++) seen[k] = SteepRock(k % FW, k / FW) <= 0.05f; // what is no rock need not be looked at
            for (int from = 0; from < seen.Length; from++)
            {
                if (seen[from]) continue;
                part.Clear(); part.Add(from); seen[from] = true;
                for (int i = 0; i < part.Count; i++)
                    for (int dz = -1; dz <= 1; dz++)
                        for (int dx = -1; dx <= 1; dx++)
                        {
                            int x = part[i] % FW + dx, z = part[i] / FW + dz; if (x < 0 || z < 0 || x >= FW || z >= FH) continue;
                            int q = z * FW + x; if (!seen[q]) { seen[q] = true; part.Add(q); }
                        }
                if (part.Count >= least || part.Exists(k => !land.own.Contains(new Vector2Int(A0 + k % FW / Size, B0 + k / FW / Size)))) continue;
                foreach (int k in part) small[k] = true; parts++; cells += part.Count;
            }
            specks = small; report.Add("  look: " + parts + " steep spots smaller than " + least + " m2 are not painted as rock (" + (cells / 10000f).ToString("0.0") + " ha)");
        }

        /// <summary>The ground's cover at a field sample: grass, a drier meadow in broad patches and up high, rock where steep, earth by water.</summary>
        static float[] Paint(int gx, int gz)
        {
            float x = X0 + gx, z = Z0 + gz, y = F(gx, gz);
            float dx = (F(gx + 1, gz) - F(gx - 1, gz)) / 2f, dz = (F(gx, gz + 1) - F(gx, gz - 1)) / 2f;
            float slope = Mathf.Sqrt(dx * dx + dz * dz);
            float gravel = gravelAt != null ? gravelAt[gz * FW + gx] : 0f;
            float road = roadAt != null ? roadAt[gz * FW + gx] : 0f;
            // Gravel (beaches and islands) reads as rock grains through earth.
            float rock = Mathf.Max(specks != null && specks[gz * FW + gx] ? 0f : SteepRock(gx, gz), 0.42f * gravel);
            const float snow = 0;
            float soil = soilAt != null ? soilAt[gz * FW + gx] : 0f;
            if (hasCity && InCity(new Vector2(x, z))) soil = Mathf.Max(soil, 0.3f + 0.4f * Mathf.PerlinNoise(x / 11f + 3.7f, z / 11f + 8.1f)); // look lane: a city's ground is trodden
            rock *= (1f - road) * (1f - soil); bool green = greenAt != null && greenAt[gz * FW + gx]; if (green) rock = 0f; // the rice terraces' banks are earth and grass
            float earth = Mathf.Max(Mathf.Max(Mathf.Max(0.9f * bankAt[gz * FW + gx], 0.58f * gravel), Mathf.Max(0.97f * road, soil)), 0.5f * Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.3f, 0.6f, slope)) * (1 - RockCover(x, z))) * (1 - rock - snow);
            if (green) earth = Mathf.Max(0.97f * road, soil); // their steep faces are grown over
            float patch = Mathf.PerlinNoise(x / 90f + 5.1f, z / 90f - 2.2f) * 0.7f + Mathf.PerlinNoise(x / 23f, z / 23f + 9f) * 0.3f;
            float meadow = Mathf.Clamp01(Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.4f, 0.8f, patch)) * 0.45f + Mathf.SmoothStep(0, 1, Mathf.InverseLerp(60f, 140f, y)) * 0.6f) * Mathf.Max(0, 1 - rock - snow - earth);
            // Under the trees the grass is thin: needles, leaves and bare soil.
            if (woodAt != null && !green) { float shade = 0.34f * woodAt[gz * FW + gx] * Mathf.Max(0, 1 - rock - earth); earth += shade; meadow = Mathf.Max(0, meadow - shade); }
            LooseOver(gz * FW + gx, ref meadow, ref rock, ref earth); // LandLoose.cs
            float grass = Mathf.Max(0, 1 - rock - snow - earth - meadow);
            return new[] { grass, meadow, rock, earth };
        }

        static TerrainLayer[] Layers()
        {
            var result = new TerrainLayer[LayerNames.Length];
            for (int k = 0; k < LayerNames.Length; k++)
            {
                ColorUtility.TryParseHtmlString(LayerColours[k], out var c);
                var tex = new Texture2D(64, 64, TextureFormat.RGBA32, true) { name = land.title + " " + LayerNames[k], wrapMode = TextureWrapMode.Repeat };
                var px = new Color[64 * 64];
                for (int p = 0; p < px.Length; p++)
                {
                    float n = (Mathf.PerlinNoise((p % 64) * 0.21f + k * 10, (p / 64) * 0.21f) - 0.5f) * 0.1f;
                    px[p] = new Color(Mathf.Clamp01(c.r + n), Mathf.Clamp01(c.g + n), Mathf.Clamp01(c.b + n), 0);
                }
                tex.SetPixels(px); tex.Apply(true);
                AssetDatabase.CreateAsset(tex, Out + "Layer " + LayerNames[k] + ".asset");
                var layer = new TerrainLayer { name = land.title + " " + LayerNames[k], diffuseTexture = tex, tileSize = new Vector2(5, 5), smoothness = 0, metallic = 0 };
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
                    var mask = new Texture2D(4, 4, TextureFormat.RGBA32, false, true) { name = "earth mask", wrapMode = TextureWrapMode.Repeat };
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
            var female = withMount ? SceneBuilder.Animated("player-female", player.transform, 1.8f, "Female") : null;
            if (female != null) female.transform.parent.gameObject.SetActive(false); // SaveKeeper puts on the one the save names
            var walker = player.AddComponent<Walker>();
            walker.figure = male;
            var jian = SceneBuilder.Model("gear/jian");
            var scab = SceneBuilder.Model("gear/scabbard");
            if (jian != null) { walker.sword = ((GameObject)PrefabUtility.InstantiatePrefab(jian)).transform; walker.sword.SetParent(player.transform, false); }
            if (scab != null) { walker.scabbard = ((GameObject)PrefabUtility.InstantiatePrefab(scab)).transform; walker.scabbard.SetParent(player.transform, false); }
            string trail = "Assets/Settings/Sword trail.mat"; var light = AssetDatabase.LoadAssetAtPath<Material>(trail);
            if (light == null) { light = new Material(Shader.Find("AscendantDao/SwordTrail")); AssetDatabase.CreateAsset(light, trail); }
            player.AddComponent<SwordFlight>().light = light;
            string signs = "Assets/Settings/Qi.mat"; var qi = AssetDatabase.LoadAssetAtPath<Material>(signs);
            if (qi == null) { qi = new Material(Shader.Find("AscendantDao/Qi")); AssetDatabase.CreateAsset(qi, signs); }
            player.AddComponent<QiSigns>().qi = qi;
            var follow = cam.gameObject.AddComponent<FollowCamera>();
            follow.target = player.transform;
            follow.height = 1.35f; follow.distance = 5.5f; follow.yaw = facing;
            FramePlayer(follow);
            walker.cam = cam.transform;
            string marked = "Assets/Settings/Marks.mat"; var ink = AssetDatabase.LoadAssetAtPath<Material>(marked);
            if (ink == null) { ink = new Material(Shader.Find("AscendantDao/Marks")) { renderQueue = 2505 }; AssetDatabase.CreateAsset(ink, marked); }
            player.AddComponent<Marks>().ink = ink;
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
            AssetDatabase.CreateAsset(m, SharedDir + "Test " + name + ".mat");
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
            Directory.CreateDirectory(SharedDir);
            AssetDatabase.Refresh();
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var root = new GameObject("Test tile").transform;
            stone = Mat("stone", "#8d8a82"); wood = Mat("wood", "#6b4428", 0.2f); plaster = Mat("plaster", "#d9d0bd"); paving = Mat("paving", "#a59c8c");
            grassMat = new Material(Shader.Find("AscendantDao/Ground")) { name = "Test ground" };
            ColorUtility.TryParseHtmlString("#66843f", out var g1); ColorUtility.TryParseHtmlString("#7d9448", out var g2);
            grassMat.SetColor("_BaseColor", g1); grassMat.SetColor("_Second", g2); grassMat.SetFloat("_Broad", 18); grassMat.SetFloat("_Grain", 0.12f);
            AssetDatabase.CreateAsset(grassMat, SharedDir + "Test ground.mat");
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

            Sky(root, 120f, 900f, new DayLight.Swatch[0]);
            var cam = SceneBuilder.MainCamera(root);
            Cultivator(root, cam, new Vector3(0, 0.05f, -20f), 0f, true);
            AssetDatabase.SaveAssets();
            EditorSceneManager.SaveScene(scene, TestTileScene);
            Directory.CreateDirectory("../out");
            WriteReport(fresh ? "testtile" : "mortal-world");
            Debug.Log("[Foothills] built the test tile");
        }
    }
}
