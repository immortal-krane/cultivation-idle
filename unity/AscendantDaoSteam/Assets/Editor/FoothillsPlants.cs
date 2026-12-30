// The planting plan (FoothillsGarden.cs) into the tiles: the plant models with quieter greens, garden paths in
// setts, and grass as terrain details on the bare ground of every tile.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class PlantModel { public Bounds box; public List<Mesh> meshes = new List<Mesh>(); public List<Transform> places = new List<Transform>(); public List<Material[]> mats = new List<Material[]>(); }

        const string PlantMats = "Assets/World/Materials/Plants/";
        static readonly Dictionary<string, PlantModel> plantModels = new Dictionary<string, PlantModel>();
        static bool[] grassOff; // 1 m cells where no grass grows: under buildings, walls, garden paths and ponds
        static DetailPrototype[] grassKinds;

        static PlantModel PlantOf(string name)
        {
            // The Steam game's own plum goes by its own name: lands built before it keep the old mesh, and the size they wrote down for it (steamkit/trees.py).
            if (name == "trees/plumBlossom") name = "trees/plumTree";
            if (name == "trees/huangshanPine") name = "trees/cloudPine"; // the same with the Cloud Pine (steamkit/cloudpine.py): the woods and the woodcutter's tree go on asking for it by the old name
            PlantModel m;
            if (plantModels.TryGetValue(name, out m)) return m;
            bool ofKit = name.StartsWith("kit/"); var mine = ofKit ? AnyVariant(name.Substring(4)) : null; // LandStands.cs
            var asset = ofKit ? (mine == null ? null : mine.asset) : AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Models/" + (name == "trees/blossom" || name == "trees/wisteriaBloom" ? "trees/twisted" : name == "nature/bushGreen" ? "nature/bush" : name == "nature/bushWild" || name == "nature/bushDry" ? "nature/bushFlowers" : name == "trees/greenPineDark" ? "trees/greenPineTall" : name == DryRock ? "nature/rock3" : name) + ".gltf");
            if (asset == null) { report.Add("    missing plant model " + name + " (run unity/tools/sync-models.mjs)"); plantModels[name] = null; return null; }
            m = new PlantModel(); bool first = true;
            System.IO.Directory.CreateDirectory(PlantMats);
            foreach (var mf in asset.GetComponentsInChildren<MeshFilter>(true))
            {
                var r = mf.GetComponent<MeshRenderer>(); if (r == null || mf.sharedMesh == null) continue; if (ofKit && (mf.name.StartsWith("COL_") || mf.name.EndsWith("_LOD1") || mf.name.EndsWith("_LOD2"))) continue;
                if (first) { m.box = r.bounds; first = false; } else m.box.Encapsulate(r.bounds);
                m.meshes.Add(mf.sharedMesh); m.places.Add(mf.transform);
                var own = r.sharedMaterials; var mats = new Material[own.Length];
                for (int i = 0; i < own.Length; i++) mats[i] = ofKit ? (own[i] != null ? KitMaterial(own[i].name) : null) ?? kitMat : PlantMaterial(name, own[i], mf.sharedMesh.colors32.Length > 0);
                OwnStones(name, mats, m.meshes.Count); // LandLoose.cs
                if (name == DryRock) DryStones(mats); // LandStones.cs
                m.mats.Add(mats);
            }
            float foot; if (Buried.TryGetValue(name, out foot) && m.box.min.y < foot) m.box.min = new Vector3(m.box.min.x, foot, m.box.min.z);
            float bend; if (Bends.TryGetValue(name, out bend)) foreach (var mats in m.mats) foreach (var mat in mats) if (mat != null && mat.shader.name == "AscendantDao/Snowy") { mat.SetTextureScale("_DetailAlbedoMap", new Vector2(m.box.size.y, 1f)); mat.SetTextureOffset("_DetailAlbedoMap", new Vector2(bend, m.box.min.y)); EditorUtility.SetDirty(mat); } // Stir.hlsl
            plantModels[name] = m;
            return m;
        }
        /// <summary>How far a tree's top goes in a gale, as a share of its height. What is not named stands still: stones, lotus, a wisteria on its frame.</summary>
        static readonly Dictionary<string, float> Bends = new Dictionary<string, float>
        {
            { "trees/greenPine", 0.03f }, { "trees/greenPineTall", 0.03f }, { "trees/greenPineDark", 0.03f }, { "trees/huangshanPine", 0.022f }, { "trees/cloudPine", 0.022f }, { "trees/tallPine", 0.022f }, { "trees/roundLeaf", 0.028f },
            { "trees/roundLeafTall", 0.028f }, { "trees/twisted", 0.022f }, { "trees/twistedTall", 0.022f }, { "trees/redTwisted", 0.022f }, { "trees/blossom", 0.022f }, { "trees/wisteriaBloom", 0.022f },
            { "trees/banyan", 0.012f }, { "trees/deadTree", 0.012f }, { "trees/bamboo", 0.07f }, { "trees/willow", 0.025f }, { "trees/plumBlossom", 0.022f }, { "trees/plumTree", 0.022f },
            { "trees/seaPalm", 0.045f }, { "trees/datePalm", 0.04f }, { "trees/fanPalm", 0.045f }, { "trees/jungleGiant", 0.008f }, { "nature/reedClump", 0.1f }, { "trees/saxaul", 0.03f }, { "trees/desertPoplar", 0.03f },
        };

        /// <summary>Models with roots that go on under the ground, and the height in the model that stands on it. Any other stands on its lowest point.</summary>
        static readonly Dictionary<string, float> Buried = new Dictionary<string, float> { { "trees/jungleGiant", -1.02f } };

        /// <summary>A plant's own material, its leaves' bright green brought down to the city's quieter colours.</summary>
        static Material PlantMaterial(string model, Material src, bool painted)
        {
            if (src == null || !src.HasProperty("baseColorFactor") || model.StartsWith("buildings/")) return src;
            string path = PlantMats + model.Substring(model.LastIndexOf('/') + 1) + " " + src.name + ".mat";
            var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(src); AssetDatabase.CreateAsset(m, path); } else { m.shader = src.shader; m.CopyPropertiesFromMaterial(src); }
            string hex;
            if (src.name.StartsWith("Leaves") && LeafColours.TryGetValue(model, out hex))
            {
                // Their own leaf pictures are one flat colour: kept as a shape only, and the colour given here.
                Color c; ColorUtility.TryParseHtmlString(hex, out c);
                m.SetColor("baseColorFactor", c);
                m.SetTexture("baseColorTexture", LeafShape(src.GetTexture("baseColorTexture")));
            }
            if (model == "trees/huangshanPine") m.SetColor("baseColorFactor", new Color(0.93f, 0.97f, 0.68f)); // its painted needles are blue-green
            Snowy(m, src.name.StartsWith("Bark")); if (model == "trees/willow") m.SetFloat("_ClearCoatSmoothness", 0.16f); // its streamers swing, its trunk does not (Snowy.shader)
            if (model.StartsWith("nature/bush")) m.SetFloat("_ClearCoatMask", 2f); // goes whole before the player, never cut open (Through.hlsl, Bush)
            m.SetFloat("_DetailNormalMapScale", src.name.StartsWith("Bark") || model == "trees/deadTree" ? 2f : 1f); // bark, all of it: moss lies on its north side in green lands (Bark.hlsl)
            m.SetFloat("_DetailAlbedoMapScale", painted ? 2f : 1f); // a plant coloured corner by corner: the shader reads those colours
            EditorUtility.SetDirty(m);
            return m;
        }

        /// <summary>The same plant in the shader that lets snow lie on it.</summary>
        static void Snowy(Material m, bool bark)
        {
            var pic = m.GetTexture("baseColorTexture"); Vector2 scale = m.GetTextureScale("baseColorTexture"), off = m.GetTextureOffset("baseColorTexture"); var colour = m.GetColor("baseColorFactor");
            float rough = m.GetFloat("roughnessFactor"), cut = m.GetFloat("alphaCutoff"); bool leaf = m.IsKeywordEnabled("_ALPHATEST_ON"); int queue = m.renderQueue;
            m.shader = Shader.Find("AscendantDao/Snowy");
            m.SetTexture("_BaseMap", pic); m.SetTextureScale("_BaseMap", scale); m.SetTextureOffset("_BaseMap", off); m.SetColor("_BaseColor", colour); m.SetFloat("_Metallic", 0f); m.SetFloat("_Smoothness", 1f - rough);
            m.SetFloat("_Cull", 0f); m.SetFloat("_ClearCoatMask", 1f); m.SetFloat("_ClearCoatSmoothness", leaf && !bark ? 0.05f : 0f); // leaves stir; a trunk whose bark is a cut-out picture (the green pines, the round-leaf trees) does not, and stays whole before the player
             m.SetFloat("_AlphaClip", leaf ? 1f : 0f); m.SetFloat("_Cutoff", cut); if (leaf) m.EnableKeyword("_ALPHATEST_ON"); else m.DisableKeyword("_ALPHATEST_ON"); m.renderQueue = queue;
        }

        static readonly Dictionary<string, string> LeafColours = new Dictionary<string, string>
        {
            { "trees/roundLeaf", "#6f8a4c" }, { "trees/roundLeafTall", "#65824a" }, { "trees/twisted", "#7a8f52" }, { "trees/twistedTall", "#7a8f52" },
            { "trees/greenPine", "#587a55" }, { "trees/greenPineTall", "#51714f" },
            { "trees/redTwisted", "#9c4632" }, { "trees/blossom", "#e6b6bf" }, { "trees/wisteriaBloom", "#a795c2" },
            { "trees/greenPineDark", "#3d5f49" }, { "nature/bushGreen", "#62793f" }, { "nature/bushWild", "#70864a" }, { "nature/bushDry", "#a3986a" }, // the gardens' bush is a red one
        };

        /// <summary>A leaf picture's outline with its colour taken out, its small copies keeping as much leaf as the full one.</summary>
        static Texture2D LeafShape(Texture src)
        {
            string from = AssetDatabase.GetAssetPath(src), to = PlantMats + System.IO.Path.GetFileNameWithoutExtension(from) + " shape.png";
            if (!System.IO.File.Exists(to))
            {
                var t = new Texture2D(2, 2, TextureFormat.RGBA32, false); t.LoadImage(System.IO.File.ReadAllBytes(from));
                var px = t.GetPixels32(); for (int i = 0; i < px.Length; i++) px[i] = new Color32(255, 255, 255, px[i].a);
                t.SetPixels32(px); System.IO.File.WriteAllBytes(to, t.EncodeToPNG()); Object.DestroyImmediate(t);
                AssetDatabase.ImportAsset(to);
                var ti = (TextureImporter)AssetImporter.GetAtPath(to);
                ti.maxTextureSize = 1024; ti.mipmapEnabled = true; ti.mipMapsPreserveCoverage = true; ti.alphaTestReferenceValue = 0.2f; ti.textureCompression = TextureImporterCompression.CompressedHQ;
                ti.SaveAndReimport();
            }
            return AssetDatabase.LoadAssetAtPath<Texture2D>(to);
        }

        /// <summary>The plants and garden paths of one tile (its pots, ponds and kerbs go in with the street props).</summary>
        static void GardenTile(int a, int b)
        {
            GameObject root = null;
            foreach (var p in plants)
            {
                if (!InTile(new Vector2(p.at.x, p.at.z), a, b)) continue;
                var m = PlantOf(p.model); if (m == null || m.meshes.Count == 0) continue;
                if (root == null) root = new GameObject("Plants");
                var go = new GameObject(p.model.Substring(p.model.LastIndexOf('/') + 1)); go.transform.SetParent(root.transform, false);
                float s = p.height / Mathf.Max(0.01f, m.box.size.y);
                go.transform.SetPositionAndRotation(p.at, Quaternion.Euler(0, p.yaw, 0)); go.transform.localScale = Vector3.one * s;
                bool tall = p.height > 2f; var rs = new List<Renderer>();
                for (int i = 0; i < m.meshes.Count; i++)
                {
                    var c = new GameObject("mesh", typeof(MeshFilter), typeof(MeshRenderer)); c.transform.SetParent(go.transform, false);
                    var src = m.places[i];
                    // The model's own middle stays on the spot (a tree's trunk); its lowest point goes to the ground.
                    c.transform.localPosition = src.position - Vector3.up * m.box.min.y; c.transform.localRotation = src.rotation; c.transform.localScale = src.lossyScale;
                    c.GetComponent<MeshFilter>().sharedMesh = m.meshes[i];
                    var r = c.GetComponent<MeshRenderer>(); r.sharedMaterials = m.mats[i]; r.shadowCastingMode = p.height > 0.9f ? ShadowCastingMode.On : ShadowCastingMode.Off;
                    rs.Add(r);
                }
                var g = go.AddComponent<LODGroup>(); g.SetLODs(new[] { new LOD(tall ? 0.014f : 0.016f, rs.ToArray()) }); g.RecalculateBounds();
                if (tall || p.model == "nature/rock3" || p.model == DryRock)
                {
                    var col = go.AddComponent<CapsuleCollider>();
                    col.radius = (p.model == "trees/bamboo" ? 0.15f : tall && p.model.StartsWith("trees/") ? 0.28f : 0.8f) / s;
                    col.height = Mathf.Min(p.height, 3f) / s; col.center = new Vector3(0, col.height * 0.5f, 0);
                }
            }
            Material setts;
            if (!mmMats.TryGetValue("mm_alleyPaving", out setts)) return;
            GameObject paths = null; int n = 0;
            foreach (var g in gardenPaths)
            {
                n++;
                if (!InTile(g.pts[0], a, b)) continue;
                if (paths == null) { paths = new GameObject("Garden paths"); paths.isStatic = true; }
                Ribbon(paths.transform, "garden " + n, g.pts, g.half, 0.03f, 2f, setts);
            }
        }

        // ------------------------------------------------------------------ grass

        static void GrassMask()
        {
            grassOff = new bool[FW * FH];
            foreach (var f in feet) MaskFoot(f, 0.35f);
            foreach (var f in fences) MaskFoot(f, 0.1f);
            foreach (var f in walls) MaskFoot(f, 0.2f);
            foreach (var k in kitPicks)
            {
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
                MaskBox(k.f.c, FwdOf(k.yaw), hw, 0, hd + walk);
            }
            foreach (var g in gardenPaths) foreach (var p in g.pts) MaskBox(p, new Vector2(0, 1), g.half, -g.half, g.half);
            foreach (var d in dress) MaskBox(new Vector2(d.at.x, d.at.z), FwdOf(d.yaw), d.v.w * 0.42f, -d.v.d * 0.42f, d.v.d * 0.42f);
            DugMask(); TerraceMask(); // LandDug.cs, LandTerraces.cs
        }

        static void MaskFoot(Foot f, float grow) { MaskBox(f.c, Az(f.yaw), f.d * 0.5f + grow, -f.w * 0.5f - grow, f.w * 0.5f + grow); }

        static void MaskBox(Vector2 c, Vector2 fwd, float halfAcross, float from, float to)
        {
            var side = new Vector2(fwd.y, -fwd.x);
            for (float x = -halfAcross; x <= halfAcross + 0.01f; x += 0.5f) for (float z = from; z <= to + 0.01f; z += 0.5f) { var p = c + side * x + fwd * z; grassOff[Cell(p.x, p.y)] = true; }
        }

        /// <summary>The grass tufts as terrain details (Shaders/Grass.shader): their blades lit as the ground is (normals up), darker at the root.</summary>
        static void GrassKinds()
        {
            grassKinds = null;
            plantModels.Clear();
            if (PropVariant("grassA") == null) return;
            var ramp = new Texture2D(4, 32, TextureFormat.RGBA32, true) { name = "Grass blade shade", wrapMode = TextureWrapMode.Clamp };
            for (int j = 0; j < 32; j++) for (int i = 0; i < 4; i++) { float v = Mathf.Min(1f, Mathf.Lerp(0.74f, 1.12f, j / 31f)); ramp.SetPixel(i, j, new Color(v, v, v * 0.94f, 1)); }
            ramp.Apply(true); AssetDatabase.CreateAsset(ramp, Out + "Grass shade.asset");
            var list = new List<DetailPrototype>(); string[] names = { "grassA", "grassB" }; // the lush grass and the drier meadow
            for (int k = 0; k < 2; k++)
            {
                Mesh src = null; foreach (var mf in PropVariant(names[k]).asset.GetComponentsInChildren<MeshFilter>(true)) src = mf.sharedMesh;
                var v = src.vertices; var nrm = new Vector3[v.Length]; var uv = new Vector2[v.Length];
                for (int i = 0; i < v.Length; i++) { nrm[i] = Vector3.up; uv[i] = new Vector2(0.5f, Mathf.Clamp01(v[i].y / src.bounds.max.y)); }
                var mesh = new Mesh { name = names[k], vertices = v, normals = nrm, uv = uv, triangles = src.triangles }; mesh.RecalculateBounds();
                AssetDatabase.CreateAsset(mesh, Out + names[k] + " mesh.asset");
                Color c; ColorUtility.TryParseHtmlString(LayerColours[k], out c); c = Lent(0, c, U(land.town).x, U(land.town).y, k == 0 ? 1f : 1.12f);
                var mat = new Material(Shader.Find("AscendantDao/Grass")) { name = names[k], enableInstancing = true, renderQueue = 2510 };
                mat.SetColor("_BaseColor", c); mat.SetFloat("_Bright", k == 0 ? 1f : 1.12f); mat.SetFloat("_Far", GrassFar);
                AssetDatabase.CreateAsset(mat, Out + names[k] + ".mat");
                var go = new GameObject(names[k], typeof(MeshFilter), typeof(MeshRenderer)); go.GetComponent<MeshFilter>().sharedMesh = mesh;
                var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = ShadowCastingMode.Off;
                var prefab = PrefabUtility.SaveAsPrefabAsset(go, Out + names[k] + ".prefab"); Object.DestroyImmediate(go);
                list.Add(new DetailPrototype { prototype = prefab, usePrototypeMesh = true, renderMode = DetailRenderMode.VertexLit, useInstancing = true, minWidth = 0.85f, maxWidth = 1.7f, minHeight = 0.75f, maxHeight = 1.75f, noiseSpread = 0.35f, healthyColor = Color.white, dryColor = Color.white, density = 1f, alignToGround = 0.6f });
            }
            // The same two again, low: they stand where the grass ends (Core/GrassEdge.cs). Last, for NearGrass.cs thickens the first two only.
            for (int k = 0; k < 2; k++) list.Add(new DetailPrototype(list[k]) { minWidth = 0.6f, maxWidth = 1.15f, minHeight = 0.28f, maxHeight = 0.75f });
            grassKinds = list.ToArray();
        }

        const float GrassFar = 72f; // metres at which the last tufts are gone

        static void GrassTile(Terrain t, int a, int b)
        {
            if (grassKinds == null || grassOff == null) return;
            var data = t.terrainData;
            int n = (int)Size, gx0 = (int)(a * Size) - (int)X0, gz0 = (int)(b * Size) - (int)Z0;
            data.SetDetailResolution(n, 32);
            data.SetDetailScatterMode(DetailScatterMode.InstanceCountMode);
            data.detailPrototypes = grassKinds;
            // A cave's floor runs back further than its foot (places.py): no blades through it. Not in grassOff, which also says where trees may stand.
            var mouths = kitPicks.FindAll(k => k.v != null && Leads(k.v.name));
            var lush = new int[n, n]; var dry = new int[n, n]; var lowLush = new int[n, n]; var lowDry = new int[n, n]; float blades = land.plan["look"] != null ? Num(land.plan["look"], "blades", 1f) : 1f;
            // Where none can grow, a few metres past the tile as well: the edge runs on across it.
            const int rim = GrassEdge.Wide + 1; int wide = n + 2 * rim; var shut = new bool[wide * wide]; var greens = new float[wide * wide]; var meadow = new float[wide * wide];
            for (int z = 0; z < wide; z++)
                for (int x = 0; x < wide; x++)
                {
                    // A cell reaches to the next samples: none of its corners may be road, building or water.
                    int gx = Mathf.Clamp(gx0 + x - rim, 1, FW - 3), gz = Mathf.Clamp(gz0 + z - rim, 1, FH - 3), c = z * wide + x; bool open = true;
                    for (int q = 0; q < 4 && open; q++) { int k = (gz + q / 2) * FW + gx + q % 2; open = !grassOff[k] && soilAt[k] <= 0.3f && roadAt[k] <= 0.2f && float.IsNaN(waterAt[k]); }
                    if (open && mouths.Count > 0) { var here = new Vector2(X0 + gx + 0.5f, Z0 + gz + 0.5f); open = !mouths.Exists(k => { var to = here - k.f.c; var f = FwdOf(k.yaw); float back = -Vector2.Dot(to, f); return back > -3f && back < 7.5f && Mathf.Abs(to.x * f.y - to.y * f.x) < 3f; }); }
                    if (open) { var w = Paint(gx, gz); greens[c] = w[0] + w[1]; meadow[c] = w[1]; open = greens[c] >= 0.55f; }
                    shut[c] = !open;
                }
            var edge = GrassEdge.Distance(shut, wide, wide);
            for (int z = 0; z < n; z++)
                for (int x = 0; x < n; x++)
                {
                    int c = (z + rim) * wide + x + rim; if (shut[c]) continue; int gx = Mathf.Clamp(gx0 + x, 1, FW - 3), gz = Mathf.Clamp(gz0 + z, 1, FH - 3); float green = greens[c];
                    var p = new Vector2(X0 + gx, Z0 + gz);
                    float stand = BladesAt(p, blades); int count = Mathf.Clamp(Mathf.RoundToInt((Mathf.PerlinNoise(p.x / 7f + 103f, p.y / 7f + 108f) * 4.6f + Mathf.PerlinNoise(p.x / 31f + 57f, p.y / 31f + 12f) * 2.4f) * green * stand + Hash01(p, 21) * 0.9f - 0.75f - 0.8f * (1f - stand)), 0, 6);
                    int tall, small; GrassEdge.Share(count, edge[c], Mathf.PerlinNoise(p.x / 2.7f + 41f, p.y / 2.7f + 17f), Hash01(p, 23), out tall, out small);
                    bool drier = Hash01(p, 22) < meadow[c] * 0.9f; (drier ? dry : lush)[z, x] = tall; (drier ? lowDry : lowLush)[z, x] = small;
                }
            data.SetDetailLayer(0, 0, 0, lush); data.SetDetailLayer(0, 0, 1, dry); data.SetDetailLayer(0, 0, 2, lowLush); data.SetDetailLayer(0, 0, 3, lowDry);
            t.detailObjectDistance = GrassFar; t.detailObjectDensity = 1f;
            EditorUtility.SetDirty(data);
        }

        /// <summary>The day, seen from inside a cave: no light falls on it, the hour gives it its colour (FoothillsLight.Swatches).</summary>
        static Material CaveSky(string name)
        {
            System.IO.Directory.CreateDirectory(MMDir + "own"); string path = MMDir + "own/" + name + ".mat"; var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(Shader.Find("Universal Render Pipeline/Unlit")); AssetDatabase.CreateAsset(m, path); }
            m.SetColor("_BaseColor", DayOutside); EditorUtility.SetDirty(m); mmMats[name] = m; return m;
        }

        static readonly Color DayOutside = new Color(1.15f, 1.3f, 1.42f);

        /// <summary>A cavern's walls or its floor, in the colour its name ends in (build.py CAVE). Red ground is dry, and what is called so: little water, no moss.</summary>
        static Material CaveRock(string name)
        {
            System.IO.Directory.CreateDirectory(MMDir + "own"); string path = MMDir + "own/" + name + ".mat"; var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(Shader.Find("AscendantDao/Cave")); AssetDatabase.CreateAsset(m, path); }
            Color c; ColorUtility.TryParseHtmlString("#" + name.Substring(name.LastIndexOf('_') + 1), out c); bool dry = c.r > c.g * 1.4f || name.Contains("_dry_");
            m.SetColor("_BaseColor", c); m.SetFloat("_Floor", name.StartsWith("own_caveFloor_") ? 1f : 0f); m.SetFloat("_Damp", dry ? 0.12f : 0.7f); m.SetFloat("_Moss", dry ? 0f : 0.6f);
            EditorUtility.SetDirty(m); mmMats[name] = m; return m;
        }

        /// <summary>The kit materials Unity makes itself: a pond's still water (and the grass, if a tuft is ever placed as a prop).</summary>
        static Material OwnMaterial(string name)
        {
            if (name == "own_caveSky") return CaveSky(name);
            if (name.StartsWith("own_caveRock_") || name.StartsWith("own_caveFloor_")) return CaveRock(name);
            System.IO.Directory.CreateDirectory(MMDir + "own");
            string path = MMDir + "own/" + name + ".mat"; bool crop = name.StartsWith("own_crop_"), paddy = name == "own_paddyWater", water = paddy || name == "own_pondWater";
            var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(Shader.Find("Universal Render Pipeline/Lit")); AssetDatabase.CreateAsset(m, path); }
            Color c; ColorUtility.TryParseHtmlString(crop ? "#" + name.Substring(9) : paddy ? "#4c5f55" : water ? "#2f4843" : "#66843f", out c);
            m.SetColor("_BaseColor", c); m.SetFloat("_Smoothness", water ? 0.9f : 0f);
            if (crop)
            {
                // As the grass: darker at the root, both sides seen, no shine, and out of the depth the ink lines are drawn from.
                m.SetTexture("_BaseMap", AssetDatabase.LoadAssetAtPath<Texture2D>(Out + "Grass shade.asset")); m.SetFloat("_Cull", 0f); m.doubleSidedGI = true;
                m.SetFloat("_SpecularHighlights", 0f); m.EnableKeyword("_SPECULARHIGHLIGHTS_OFF"); m.SetFloat("_EnvironmentReflections", 0f); m.EnableKeyword("_ENVIRONMENTREFLECTIONS_OFF");
            }
            EditorUtility.SetDirty(m);
            mmMats[name] = m;
            return m;
        }
    }
}
