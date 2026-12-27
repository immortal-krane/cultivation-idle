// The building kits' test street (art/blender/steamkit): a 220 m street of shops and houses made from the
// residential and market kits, with a small market square of stalls, built into its own scene so the
// Foothills and Cloudrest's layout stay as they are.
//
//   Ascendant Dao > World > Build the kit test street
//   AscendantDao.exe -bench kitstreet -out <dir>     (after BuildPlayer.World)
//
// Each kit GLB holds <name>_LOD0, _LOD1 and _LOD2 and COL_* boxes. Every building gets the one shared
// material (the kit atlas), a LODGroup and box colliders from the COL boxes.
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.SceneManagement;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static class KitStreet
    {
        public const string ScenePath = "Assets/World/Built/KitStreet/KitStreet.unity";
        const string Models = "Assets/Models/steam/kit/";
        internal const string Built = "Assets/World/Built/KitStreet/";
        const float Street = 7f;

        internal sealed class Variant { public string name, kit; public float w, d; public int wealth, storeys; public GameObject asset; /* the way in, across the front (Blender x) and the floor there */ public float doorX, floor; /* a stall's cover, and the height of its edge */ public string form; public float eave; /* a building one can go into, and its room (FoothillsRooms.cs) */ public KitSockets sockets; }

        [MenuItem("Ascendant Dao/World/Build the kit test street")]
        public static void Build()
        {
            var report = new List<string>();
            CopyKit(report);
            var variants = LoadVariants(report);
            if (variants.Count == 0) { Debug.LogError("[KitStreet] no kit models: run art/blender/steamkit/build.py first"); return; }
            var mat = SharedMaterial();

            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var sun = new GameObject("Sun").AddComponent<Light>();
            sun.type = LightType.Directional; sun.intensity = 1.25f; sun.shadows = LightShadows.Soft;
            sun.color = new Color(1f, 0.96f, 0.88f);
            sun.transform.rotation = Quaternion.Euler(48, -35, 0);
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.62f, 0.7f, 0.8f);
            RenderSettings.ambientEquatorColor = new Color(0.55f, 0.57f, 0.55f);
            RenderSettings.ambientGroundColor = new Color(0.32f, 0.3f, 0.26f);
            var camGo = new GameObject("Main Camera") { tag = "MainCamera" };
            var cam = camGo.AddComponent<Camera>();
            cam.farClipPlane = 3000; cam.nearClipPlane = 0.2f;
            cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = new Color(0.66f, 0.77f, 0.86f);
            camGo.transform.SetPositionAndRotation(new Vector3(-8, 1.7f, 0), Quaternion.Euler(4, 90, 0));

            Flat("Ground", new Vector3(110, -0.02f, 0), new Vector2(500, 300), new Color(0.42f, 0.5f, 0.32f));
            Flat("Street", new Vector3(110, 0, 0), new Vector2(230, Street), new Color(0.62f, 0.6f, 0.55f));
            Flat("Market square", new Vector3(110, 0.005f, 0), new Vector2(40, 26), new Color(0.6f, 0.58f, 0.53f));

            var root = new GameObject("Kit street").transform;
            var rnd = new System.Random(7);
            var shops = variants.Where(v => v.kit == "shop" && !Opens(v)).ToList();
            var homes = variants.Where(v => v.kit == "res" && !Opens(v)).ToList();
            var stalls = variants.Where(v => v.kit == "stall").ToList();
            int placed = 0;
            // South side: a row of shops wall to wall, broken at the square.
            placed += Row(root, shops, rnd, mat, -1, 0, 220, 0f, 0.3f, true);
            // North side: houses with lanes between them.
            placed += Row(root, homes, rnd, mat, 1, 0, 220, 1.2f, 3.5f, false);
            // The square: three rows of stalls.
            for (int r = 0; r < 3; r++)
                for (float x = 94; x < 128; x += 4.2f)
                {
                    var v = stalls[rnd.Next(stalls.Count)];
                    Place(root, v, mat, new Vector3(x, 0, -6f + r * 5.5f), rnd.Next(2) == 0 ? 0 : 180, rnd.Next(2) == 0);
                    placed++;
                }

            int lod0 = 0, lod1 = 0, lod2 = 0;
            foreach (var g in root.GetComponentsInChildren<LODGroup>())
            {
                var lods = g.GetLODs();
                lod0 += Tris(lods, 0); lod1 += Tris(lods, 1); lod2 += Tris(lods, 2);
            }
            report.Add("placed " + placed + " kit buildings: triangles at full detail " + lod0.ToString("N0") + ", at LOD1 " + lod1.ToString("N0") + ", at LOD2 " + lod2.ToString("N0"));
            report.Add("materials on the buildings: " + root.GetComponentsInChildren<MeshRenderer>().SelectMany(r => r.sharedMaterials).Distinct().Count());

            Directory.CreateDirectory(Built);
            EditorSceneManager.SaveScene(scene, ScenePath);
            File.WriteAllLines("../out/kitstreet-report.txt", report);
            foreach (var l in report) Debug.Log("[KitStreet] " + l);
        }

        static int Tris(LOD[] lods, int i)
        {
            if (i >= lods.Length) return 0;
            int n = 0;
            foreach (var r in lods[i].renderers) { var f = r.GetComponent<MeshFilter>(); if (f && f.sharedMesh) n += (int)(f.sharedMesh.GetIndexCount(0) / 3); }
            return n;
        }

        internal static void CopyKit(List<string> report)
        {
            var src = Path.GetFullPath("../../art/models/steam/kit");
            if (!Directory.Exists(src)) return;
            Directory.CreateDirectory(Models);
            int n = 0;
            foreach (var f in Directory.GetFiles(src))
            {
                var to = Path.Combine(Models, Path.GetFileName(f));
                if (!File.Exists(to) || File.GetLastWriteTimeUtc(to) < File.GetLastWriteTimeUtc(f)) { File.Copy(f, to, true); n++; }
            }
            AssetDatabase.Refresh();
            foreach (var sheet in Directory.GetFiles(Models, "steamKit*.png")) // the shared sheet, and each later region's own (KitSheets.cs)
            {
                var ti = AssetImporter.GetAtPath(Models + Path.GetFileName(sheet)) as TextureImporter;
                if (ti == null || ti.anisoLevel == 4 && ti.mipmapEnabled && ti.maxTextureSize == 4096) continue;
                ti.sRGBTexture = true; ti.mipmapEnabled = true; ti.anisoLevel = 4; ti.maxTextureSize = 4096;
                ti.textureCompression = TextureImporterCompression.CompressedHQ;
                ti.SaveAndReimport();
            }
            report.Add("kit files copied in: " + n);
        }

        internal static List<Variant> LoadVariants(List<string> report)
        {
            var list = new List<Variant>();
            var json = Models + "kit.json";
            if (!File.Exists(json)) return list;
            var kit = JsonUtility.FromJson<KitJson>(File.ReadAllText(json));
            foreach (var v in kit.variants)
            {
                if (v.sockets != null && v.sockets.points != null) foreach (var q in v.sockets.points) if (q.at != null && q.at.Length > 2) { q.x = q.at[0]; q.y = q.at[1]; q.z = q.at[2]; }
                var asset = AssetDatabase.LoadAssetAtPath<GameObject>(Models + v.name + ".glb");
                if (asset == null) { report.Add("missing model " + v.name); continue; }
                list.Add(new Variant { name = v.name, kit = v.kit, w = v.w, d = v.d, wealth = v.wealth, storeys = v.storeys, asset = asset,
                    doorX = v.sockets != null && v.sockets.doors != null && v.sockets.doors.Length > 0 ? v.sockets.doors[0].x : 0f,
                    floor = v.sockets != null && v.sockets.doors != null && v.sockets.doors.Length > 0 ? v.sockets.doors[0].z : 0f,
                    sockets = v.sockets, form = v.sockets != null ? v.sockets.form : null, eave = v.sockets != null ? v.sockets.eave : 0f });
            }
            report.Add("kit variants: " + list.Count + " (atlas squares " + kit.atlasSlots + ")");
            return list;
        }

        [System.Serializable] sealed class KitJson { public int atlasSlots; public KitVariant[] variants; }
        [System.Serializable] sealed class KitVariant { public string name, kit; public float w, d; public int storeys, wealth; public KitSockets sockets; }
        /// <summary>The version of a building with a real doorway: FoothillsRooms.cs puts it in its closed one's place.</summary>
        internal static bool Opens(Variant v) { return v.name.EndsWith("Open"); }

        [System.Serializable] internal sealed class KitSockets { public KitDoor[] doors; public string form; public float eave, roofTop; /* an open building's floors, from the ground up */ public float[] storeys; public KitBox[] boxes; public KitSpot[] spots; public KitLight[] lights; /* a room: what its building is for, where that is no home or shop */ public string use; /* an open building whose inside is not centred */ public KitBox[] within; /* a great building's ways in, rooms and hallways (GreatInsides.cs) */ public KitInside[] insides; /* named places on it, for people, seats, lamps, ropes and moving parts (LandParts.cs) */ public KitPoint[] points; /* what can be used on it or in the room */ public KitThing[] things; }
        /// <summary>`face`: as a KitWay's. A seat's point is where one sits, a rope's where it is made fast, a wheel's its axle.</summary>
        [System.Serializable] internal sealed class KitPoint { public string name; public float x, y, z, face; /* the later sets write it so, and `stand`: where the feet go */ public float[] at, stand; }
        /// <summary>`at`: the thing itself; `stand`: where the feet go; `face`: the way one looks then, as a spot's.</summary>
        [System.Serializable] internal sealed class KitThing { public string id, verb; public float[] at, stand; public float face; }
        static Dictionary<string, JsonValue> nested; static System.DateTime nestedOf;
        /// <summary>A model's `rods` (the tips of its iron rods: x, y, z) or `perches` (x, y, z and how large a beast it is for) or `smoke` (its chimneys: x, y, z) or `windows` (x, y, z, width, height, which way it looks): rows in a list, which Unity's own reader passes over. Empty where it has none.</summary>
        internal static List<float[]> Rows(string model, string what)
        {
            var list = new List<float[]>(); string path = Models + "kit.json"; if (!File.Exists(path)) return list;
            if (nested == null || nestedOf != File.GetLastWriteTimeUtc(path))
            {
                nested = new Dictionary<string, JsonValue>(); nestedOf = File.GetLastWriteTimeUtc(path);
                foreach (var v in JsonValue.Parse(File.ReadAllText(path))["variants"].Items) { var s = v["sockets"]; if (s != null && s.IsObject && (s.Has("rods") || s.Has("perches") || s.Has("smoke") || s.Has("windows"))) nested[v["name"].AsString()] = s; }
            }
            JsonValue of; if (nested.TryGetValue(model, out of) && of.Has(what)) foreach (var row in of[what].Items) list.Add(row.Items.ConvertAll(n => (float)n.Number).ToArray());
            return list;
        }
        /// <summary>One inside of a great building: its room model's number, its hours (none: always open), its boxes from wall to wall (they overlap where one walks from one to the next), its ways in; or, `joined`, where a neighbour's hallway comes in.</summary>
        [System.Serializable] internal sealed class KitInside { public int room; public string kind, use; public float from, until; public bool joined; public KitBox[] within; public KitWay[] doors; public KitWay entry; }
        /// <summary>`face`: which way it opens, 0 the front, 90 the drawing's +x side, 180 the back, 270 its -x side. `step`: how far out one stands before it.</summary>
        [System.Serializable] internal sealed class KitWay { public float x, y, z, w, h, face, step; public string leaf; }
        [System.Serializable] internal sealed class KitBox { public float x0, y0, z0, x1, y1, z1; }
        [System.Serializable] internal sealed class KitSpot { public string act, look, id, kind; public float x, y, z, face; public float[] way; }
        [System.Serializable] internal sealed class KitLight { public float x, y, z, reach; /* not a lamp: the sky's own light */ public bool day; }
        [System.Serializable] internal sealed class KitDoor { public float x, y, z, w, h; }

        internal static Material SharedMaterial()
        {
            Directory.CreateDirectory(Built);
            var path = Built + "steamKit.mat";
            var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(Shader.Find("Universal Render Pipeline/Lit")); AssetDatabase.CreateAsset(m, path); }
            m.SetTexture("_BaseMap", AssetDatabase.LoadAssetAtPath<Texture2D>(Models + "steamKitAtlas.png"));
            m.SetColor("_BaseColor", Color.white);
            m.SetFloat("_Smoothness", 0.08f);
            m.SetFloat("_Metallic", 0f);
            // The paper of every lattice window, lit from inside at evening (DayLight raises the colour from black).
            var lit = WindowGlow(Models + "steamKitAtlas.png", Models + "kit.json", Built + "steamKitGlow.png");
            if (lit != null) { m.SetTexture("_EmissionMap", lit); m.SetColor("_EmissionColor", new Color(0.01f, 0.01f, 0.01f)); m.EnableKeyword("_EMISSION"); m.globalIlluminationFlags = MaterialGlobalIlluminationFlags.RealtimeEmissive; }
            m.enableInstancing = true;
            EditorUtility.SetDirty(m);
            return m;
        }

        /// <summary>The atlas again at a quarter size, black but for the paper in its window and lantern pictures.</summary>
        internal static Texture2D WindowGlow(string atlas, string list, string path)
        {
            if (!File.Exists(atlas) || !File.Exists(list)) return null; path = path.Replace("Glow.png", "Glow3.png"); // 3: the poor houses' barred windows glow as well, in every colour of wood (hmBars and the colour, homes.py), so the older pictures are not used again
            if (!File.Exists(path) || File.GetLastWriteTimeUtc(path) < File.GetLastWriteTimeUtc(atlas))
            {
                var src = new Texture2D(2, 2, TextureFormat.RGB24, false);
                src.LoadImage(File.ReadAllBytes(atlas));
                const int step = 4; int n = src.width / step;
                var from = src.GetPixels32(); var to = new Color32[n * n];
                for (int i = 0; i < to.Length; i++) to[i] = new Color32(0, 0, 0, 255);
                foreach (System.Text.RegularExpressions.Match hit in System.Text.RegularExpressions.Regex.Matches(File.ReadAllText(list), "\"(kitLattice|kitLatticeRich|kitBars|hmBars\\w+|lanternPaper\\w+)\":\\s*\\[\\s*(\\d+),\\s*(\\d+),\\s*(\\d+)"))
                {
                    int x0 = int.Parse(hit.Groups[2].Value), y0 = int.Parse(hit.Groups[3].Value), size = int.Parse(hit.Groups[4].Value);
                    for (int y = y0; y < y0 + size; y += step)
                        for (int x = x0; x < x0 + size; x += step)
                        {
                            int r = 0, g = 0, b = 0;
                            for (int v = 0; v < step; v++) for (int u = 0; u < step; u++) { var c = from[(y + v) * src.width + x + u]; r += c.r; g += c.g; b += c.b; }
                            r /= step * step; g /= step * step; b /= step * step;
                            if (hit.Groups[1].Value.Contains("Bars")) { float gap = 0.62f * (1f - Mathf.InverseLerp(48f, 72f, Mathf.Max(r, g))); to[y / step * n + x / step] = new Color32((byte)(230f * gap), (byte)(196f * gap), (byte)(140f * gap), 255); continue; } // a poor house has no paper: a small light in the dark behind the bars
                            float paper = Mathf.InverseLerp(90f, 170f, Mathf.Max(r, g)); // the wood between stays dark
                            to[y / step * n + x / step] = new Color32((byte)(r * paper), (byte)(g * paper), (byte)(b * paper), 255);
                        }
                }
                var made = new Texture2D(n, n, TextureFormat.RGB24, false);
                made.SetPixels32(to);
                File.WriteAllBytes(path, made.EncodeToPNG());
                Object.DestroyImmediate(src); Object.DestroyImmediate(made);
                AssetDatabase.ImportAsset(path);
            }
            return AssetDatabase.LoadAssetAtPath<Texture2D>(path);
        }

        static void Flat(string name, Vector3 at, Vector2 size, Color c)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Quad);
            go.name = name;
            go.transform.SetPositionAndRotation(at, Quaternion.Euler(90, 0, 0));
            go.transform.localScale = new Vector3(size.x, size.y, 1);
            var m = new Material(Shader.Find("Universal Render Pipeline/Lit")) { color = c };
            m.SetFloat("_Smoothness", 0.05f);
            go.GetComponent<MeshRenderer>().sharedMaterial = m;
        }

        /// <summary>A row of buildings along one side of the street, fronts to it. side -1 south, +1 north.</summary>
        static int Row(Transform root, List<Variant> pool, System.Random rnd, Material mat, int side, float x0, float x1, float gapMin, float gapMax, bool shops)
        {
            int n = 0;
            float x = x0;
            while (x < x1)
            {
                if (x > 88 && x < 132) { x = 132; continue; } // the square
                var v = pool[rnd.Next(pool.Count)];
                // Richer buildings are fewer.
                if (v.wealth == 2 && rnd.NextDouble() < 0.5) v = pool[rnd.Next(pool.Count)];
                float front = Street / 2 + (shops ? 1.3f : 0.35f) + 0.4f;
                float z = side * (front + v.d / 2);
                Place(root, v, mat, new Vector3(x + v.w / 2 + 0.35f, 0, z), side < 0 ? 0 : 180, rnd.Next(2) == 0);
                x += v.w + 0.7f + gapMin + (float)rnd.NextDouble() * (gapMax - gapMin);
                n++;
            }
            return n;
        }

        /// <summary>Clear glass, a little green, for the few pieces that are nothing but panes.</summary>
        static Material Glass()
        {
            var path = Built + "steamGlass.mat"; var m = AssetDatabase.LoadAssetAtPath<Material>(path); if (m != null) return m;
            m = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "steamGlass", enableInstancing = true, renderQueue = (int)UnityEngine.Rendering.RenderQueue.Transparent }; m.SetColor("_BaseColor", new Color(0.80f, 0.90f, 0.87f, 0.16f)); m.SetFloat("_Smoothness", 0.92f); m.SetFloat("_Metallic", 0f);
            m.SetFloat("_Surface", 1f); m.SetFloat("_Blend", 0f); m.SetOverrideTag("RenderType", "Transparent"); m.SetFloat("_SrcBlend", (float)UnityEngine.Rendering.BlendMode.SrcAlpha); m.SetFloat("_DstBlend", (float)UnityEngine.Rendering.BlendMode.OneMinusSrcAlpha); m.SetFloat("_ZWrite", 0f); m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            Directory.CreateDirectory(Built); AssetDatabase.CreateAsset(m, path); return m;
        }

        /// <summary>The material for a kit part's own material name (the Material Maker ones), or null for the atlas.</summary>
        internal static System.Func<string, Material> Resolve;

        /// <summary>The look a land gives a piece (its plan's "wears"), or null: same size, same name, so whatever asks for the piece by name still finds it.</summary>
        internal static System.Func<string, Variant> Wears;

        internal static GameObject Place(Transform root, Variant v, Material mat, Vector3 at, float yaw, bool mirror)
        {
            var worn = Wears != null ? Wears(v.name) : null; var go = (GameObject)PrefabUtility.InstantiatePrefab((worn ?? v).asset, root);
            PrefabUtility.UnpackPrefabInstance(go, PrefabUnpackMode.Completely, InteractionMode.AutomatedAction);
            go.name = v.name; bool clear = v.name == "whiskerGlass" || v.name == "glassBedPanes"; if (clear) mat = Glass(); // panes to look through
            go.transform.SetPositionAndRotation(at, Quaternion.Euler(0, yaw, 0));
            if (mirror) go.transform.localScale = new Vector3(-1, 1, 1);
            go.isStatic = true;
            var lods = new List<LOD>();
            float[] cut = { 0.16f, 0.045f, 0.008f };
            foreach (Transform c in go.GetComponentsInChildren<Transform>(true))
            {
                if (c.name.StartsWith("COL_"))
                {
                    var f = c.GetComponent<MeshFilter>();
                    if (f && f.sharedMesh)
                    {
                        if (c.name.Contains("_RAMP")) { var mc = c.gameObject.AddComponent<MeshCollider>(); mc.convex = true; mc.sharedMesh = f.sharedMesh; } // a stair's slope
                        else if (c.name.Contains("_MESH")) c.gameObject.AddComponent<MeshCollider>().sharedMesh = f.sharedMesh; // a shape no boxes could give, stood on as it is
                        else { var b = f.sharedMesh.bounds; var bc = c.gameObject.AddComponent<BoxCollider>(); bc.center = b.center; bc.size = b.size; }
                        Object.DestroyImmediate(c.GetComponent<MeshRenderer>());
                        Object.DestroyImmediate(f);
                    }
                    continue;
                }
                var r = c.GetComponent<MeshRenderer>();
                if (r == null) continue;
                // Each part its own material: the shared atlas, or (near models) a Material Maker material by its name.
                var own = r.sharedMaterials; var mats = new Material[own.Length];
                for (int i = 0; i < own.Length; i++) mats[i] = (own[i] != null && Resolve != null && !clear ? Resolve(own[i].name) : null) ?? mat;
                r.sharedMaterials = mats; if (clear) r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                c.gameObject.isStatic = true;
                // Past 65,535 points the pack joins a mesh with short point numbers and draws its last parts between the wrong points (the
                // Mother Tree's timbers, 2026-12-23; long numbers in the model did not help). Such a one stands by itself.
                var shape = c.GetComponent<MeshFilter>();
                if (shape != null && shape.sharedMesh != null && shape.sharedMesh.vertexCount > 65535)
                    GameObjectUtility.SetStaticEditorFlags(c.gameObject, GameObjectUtility.GetStaticEditorFlags(c.gameObject) & ~StaticEditorFlags.BatchingStatic);
                int k = c.name.EndsWith("_LOD0") ? 0 : c.name.EndsWith("_LOD1") ? 1 : c.name.EndsWith("_LOD2") ? 2 : -1;
                if (k < 0 && v.kit == "prop") k = 0; // a prop is one model, and its file names it without the LOD
                if (k < 0) continue;
                while (lods.Count <= k) lods.Add(new LOD(cut[lods.Count], new Renderer[0]));
                lods[k] = new LOD(cut[k], lods[k].renderers.Concat(new Renderer[] { r }).ToArray());
            }
            if (lods.Count > 0)
            {
                if (lods.Count < 3) lods[lods.Count - 1] = new LOD(v.kit == "prop" ? 0.01f : 0.02f, lods[lods.Count - 1].renderers); // stalls and props: no far model
                if (v.kit == "stall" && lods.Count > 1) lods[0] = new LOD(0.34f, lods[0].renderers); // a market has two hundred: their wares in full within about 20 m
                if (v.form == "bridge" && lods.Count == 3) { lods[0] = new LOD(0.5f, lods[0].renderers); lods[1] = new LOD(0.16f, lods[1].renderers); } // long models: by their own size they would never leave the near one
                var g = go.AddComponent<LODGroup>();
                g.SetLODs(lods.ToArray());
                g.RecalculateBounds();
            }
            return go;
        }
    }
}
