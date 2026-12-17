// Builds the prototype's scenes from shared data, in batch mode:
//   Unity.exe -batchmode -projectPath AscendantDaoSteam -executeMethod AscendantDao.EditorTools.SceneBuilder.BuildAll -quit
//
// Cloudrest: the town exactly as the web walk lays it out (shared/layout/cloudrest.json, exported from
// src/world3d/site.ts), the same model masters (art/models via tools/sync-models.mjs) stood on their
// footprints by the web's own rule (buildingModels.ts fitBuilding), the ground from the walk's own
// heights. Then what is new and only on Steam, each marked PROPOSAL: the road on down the slope, the
// waystation and tea garden (Azure Foothills sheet no. 11), and the road's end at Red Dust's South Gate.
//
// Coordinates: the web is right-handed, Unity left-handed. glTFast mirrors x on import, so a web point
// (x, y, z) stands at (-x, y, z) here and a web turn of r radians about y is -r here.
using System;
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace AscendantDao.EditorTools
{
    public static class SceneBuilder
    {
        const string Models = "Assets/Models/";
        const string Out = "Assets/Scenes/";
        const string Mats = "Assets/Generated/";
        static JsonValue layout;
        static float gridMin, gridStep;
        static int gridSize;
        static float[] heights;
        static readonly Dictionary<string, Material> mats = new Dictionary<string, Material>();
        static readonly List<string> report = new List<string>();

        static Vector3 U(double wx, double y, double wz) { return new Vector3((float)-wx, (float)y, (float)wz); }
        static float Yaw(double webRot) { return (float)(-webRot * Mathf.Rad2Deg); }

        public static void BuildAll()
        {
            Directory.CreateDirectory(Out);
            Directory.CreateDirectory(Mats);
            mats.Clear();
            report.Clear();
            layout = JsonValue.Parse(File.ReadAllText("Assets/StreamingAssets/shared/layout/cloudrest.json"));
            var grid = layout["heightGrid"];
            gridMin = (float)grid["min"].Number;
            gridStep = (float)grid["step"].Number;
            gridSize = (int)grid["size"].Number;
            heights = new float[grid["heights"].Items.Count];
            for (int i = 0; i < heights.Length; i++) heights[i] = (float)grid["heights"].Items[i].Number;
            BuildCloudrest();
            BuildMarsh();
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(Out + "Cloudrest.unity", true), new EditorBuildSettingsScene(Out + "BlackwindBench.unity", true) };
            Directory.CreateDirectory("../out");
            File.WriteAllLines("../out/scene-report.txt", report);
            Debug.Log("[SceneBuilder] built Cloudrest and BlackwindBench; report in unity/out/scene-report.txt");
        }

        // ------------------------------------------------------------------ ground

        /// <summary>The walk's own ground height at a web point; past the walk's edge, the road's slope (PROPOSAL).</summary>
        static float HeightAt(float wx, float wz)
        {
            float max = gridMin + gridStep * (gridSize - 1);
            float cx = Mathf.Clamp(wx, gridMin, max), cz = Mathf.Clamp(wz, gridMin, max);
            float fx = (cx - gridMin) / gridStep, fz = (cz - gridMin) / gridStep;
            int ix = Mathf.Min(gridSize - 2, (int)fx), iz = Mathf.Min(gridSize - 2, (int)fz);
            float tx = fx - ix, tz = fz - iz;
            float h00 = heights[iz * gridSize + ix], h10 = heights[iz * gridSize + ix + 1], h01 = heights[(iz + 1) * gridSize + ix], h11 = heights[(iz + 1) * gridSize + ix + 1];
            float h = Mathf.Lerp(Mathf.Lerp(h00, h10, tx), Mathf.Lerp(h01, h11, tx), tz);
            if (wx <= max) return h;
            // The road on down the slope towards Red Dust (PROPOSAL): a valley along the road, falling
            // gently from where the road leaves the walk, with the walk's edge hills rising either side.
            // (Copying the edge outward alone put a 40 m ridge across the road.)
            float d = wx - max;
            float valley = SeamHeight() - d * 0.02f + Mathf.Sin(wx * 0.045f) * Mathf.Cos(wz * 0.05f) * 0.8f * Mathf.Clamp01(d / 40f);
            float off = Mathf.Abs(wz - RoadZ(wx));
            float w = Mathf.Clamp01(d / 25f) * (1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(45f, 95f, off)));
            return Mathf.Lerp(h, valley, w);
        }

        static readonly float[][] roadLine = { new[] { 100f, 49f }, new[] { 170f, 58f }, new[] { 250f, 72f }, new[] { 310f, 82f }, new[] { 378f, 92f }, new[] { 440f, 100f } };

        /// <summary>Where the road to Red Dust runs (its z) at a web x.</summary>
        static float RoadZ(float wx)
        {
            for (int i = 0; i < roadLine.Length - 1; i++)
                if (wx <= roadLine[i + 1][0]) return Mathf.Lerp(roadLine[i][1], roadLine[i + 1][1], Mathf.InverseLerp(roadLine[i][0], roadLine[i + 1][0], wx));
            return roadLine[roadLine.Length - 1][1];
        }

        /// <summary>The walk's own ground where the road crosses its edge.</summary>
        static float SeamHeight()
        {
            float max = gridMin + gridStep * (gridSize - 1);
            int ix = gridSize - 1, iz = Mathf.Clamp(Mathf.RoundToInt((RoadZ(max) - gridMin) / gridStep), 0, gridSize - 1);
            return heights[iz * gridSize + ix];
        }

        static GameObject Ground(string name, float x0, float x1, float z0, float z1, float step, Material m, Transform parent)
        {
            int nx = Mathf.RoundToInt((x1 - x0) / step) + 1, nz = Mathf.RoundToInt((z1 - z0) / step) + 1;
            var v = new Vector3[nx * nz];
            var uv = new Vector2[v.Length];
            for (int iz = 0; iz < nz; iz++)
                for (int ix = 0; ix < nx; ix++)
                {
                    float wx = x0 + ix * step, wz = z0 + iz * step;
                    v[iz * nx + ix] = U(wx, HeightAt(wx, wz), wz);
                    uv[iz * nx + ix] = new Vector2(wx / 4f, wz / 4f);
                }
            var t = new List<int>();
            for (int iz = 0; iz < nz - 1; iz++)
                for (int ix = 0; ix < nx - 1; ix++)
                {
                    int a = iz * nx + ix, b = a + 1, c = a + nx, d = c + 1;
                    // Mirrored x: this winding faces up.
                    t.Add(a); t.Add(b); t.Add(c);
                    t.Add(b); t.Add(d); t.Add(c);
                }
            var mesh = new Mesh { name = name, indexFormat = IndexFormat.UInt32, vertices = v, uv = uv, triangles = t.ToArray() };
            mesh.RecalculateNormals();
            mesh.RecalculateBounds();
            if (mesh.normals[nx + 1].y < 0) { t.Reverse(); mesh.triangles = t.ToArray(); mesh.RecalculateNormals(); }
            AssetDatabase.CreateAsset(mesh, Mats + name + ".asset");
            var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer), typeof(MeshCollider));
            go.transform.SetParent(parent, false);
            go.GetComponent<MeshFilter>().sharedMesh = mesh;
            go.GetComponent<MeshRenderer>().sharedMaterial = m;
            go.GetComponent<MeshCollider>().sharedMesh = mesh;
            go.isStatic = true;
            return go;
        }

        /// <summary>A paved or worn strip along a web polyline, a few centimetres over the ground.</summary>
        static void Strip(string name, double[][] pts, float width, Material m, Transform parent)
        {
            var v = new List<Vector3>();
            var t = new List<int>();
            for (int s = 0; s < pts.Length - 1; s++)
            {
                var a = new Vector2((float)pts[s][0], (float)pts[s][1]);
                var b = new Vector2((float)pts[s + 1][0], (float)pts[s + 1][1]);
                int n = Mathf.Max(1, Mathf.CeilToInt(Vector2.Distance(a, b)));
                var dir = (b - a).normalized;
                var side = new Vector2(-dir.y, dir.x) * width / 2;
                for (int i = 0; i <= n; i++)
                {
                    var p = Vector2.Lerp(a, b, i / (float)n);
                    var l = p + side;
                    var r = p - side;
                    v.Add(U(l.x, HeightAt(l.x, l.y) + 0.04f, l.y));
                    v.Add(U(r.x, HeightAt(r.x, r.y) + 0.04f, r.y));
                    if (i > 0)
                    {
                        int k = v.Count - 4;
                        t.Add(k); t.Add(k + 2); t.Add(k + 1);
                        t.Add(k + 1); t.Add(k + 2); t.Add(k + 3);
                    }
                }
            }
            var mesh = new Mesh { name = name, indexFormat = IndexFormat.UInt32 };
            mesh.SetVertices(v);
            mesh.SetTriangles(t, 0);
            mesh.RecalculateNormals();
            if (mesh.normals.Length > 0 && mesh.normals[0].y < 0) { t.Reverse(); mesh.SetTriangles(t, 0); mesh.RecalculateNormals(); }
            AssetDatabase.CreateAsset(mesh, Mats + name + ".asset");
            var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer));
            go.transform.SetParent(parent, false);
            go.GetComponent<MeshFilter>().sharedMesh = mesh;
            var mr = go.GetComponent<MeshRenderer>();
            mr.sharedMaterial = m;
            mr.shadowCastingMode = ShadowCastingMode.Off;
            go.isStatic = true;
        }

        // ------------------------------------------------------------------ materials and models

        static Material Mat(string name, Color c, float smooth = 0.15f, bool transparent = false)
        {
            Material m;
            if (mats.TryGetValue(name, out m)) return m;
            m = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = name };
            m.SetColor("_BaseColor", c);
            m.SetFloat("_Smoothness", smooth);
            m.enableInstancing = true;
            if (transparent)
            {
                m.SetFloat("_Surface", 1);
                m.SetFloat("_Blend", 0);
                m.SetOverrideTag("RenderType", "Transparent");
                m.renderQueue = (int)RenderQueue.Transparent;
                m.SetInt("_SrcBlend", (int)BlendMode.SrcAlpha);
                m.SetInt("_DstBlend", (int)BlendMode.OneMinusSrcAlpha);
                m.SetInt("_ZWrite", 0);
                m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            }
            AssetDatabase.CreateAsset(m, Mats + name + ".mat");
            mats[name] = m;
            return m;
        }

/// <summary>Ground that varies across the world (Shaders/Ground.shader): two colours in broad patches, grain, and paving if asked.</summary>
        static Material GroundMat(string name, Color a, Color b, float broad, float grain, float stones)
        {
            Material m;
            if (mats.TryGetValue(name, out m)) return m;
            m = new Material(Shader.Find("AscendantDao/Ground")) { name = name };
            m.SetColor("_BaseColor", a);
            m.SetColor("_Second", b);
            m.SetFloat("_Broad", broad);
            m.SetFloat("_Grain", grain);
            m.SetFloat("_Stones", stones);
            AssetDatabase.CreateAsset(m, Mats + name + ".mat");
            mats[name] = m;
            return m;
        }

        internal static GameObject Model(string path)
        {
            var go = AssetDatabase.LoadAssetAtPath<GameObject>(Models + path + ".gltf");
            if (go == null) report.Add("missing model " + path);
            return go;
        }

        internal static Bounds BoundsOf(GameObject instance)
        {
            var rs = instance.GetComponentsInChildren<Renderer>();
            if (rs.Length == 0) return new Bounds(instance.transform.position, Vector3.one);
            var b = rs[0].bounds;
            foreach (var r in rs) b.Encapsulate(r.bounds);
            return b;
        }

        /// <summary>A model stood on a piece's footprint by the web's rule (buildingModels.ts fitBuilding).</summary>
        internal static GameObject Building(string model, double x, double y, double z, double rot, double w, double d, double eaves, Transform parent, out Vector3 fitted)
        {
            fitted = Vector3.zero;
            var prefab = Model("buildings/" + model);
            var root = new GameObject(model);
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(U(x, y, z), Quaternion.Euler(0, Yaw(rot), 0));
            if (prefab == null) return root;
            var inst = (GameObject)PrefabUtility.InstantiatePrefab(prefab);
            inst.transform.position = Vector3.zero;
            var box = BoundsOf(inst);
            float sx = (float)((w + eaves) / Mathf.Max(1e-6f, box.size.x));
            float sz = Mathf.Min(sx, (float)((d + eaves) / Mathf.Max(1e-6f, box.size.z)));
            float sy = (sx + sz) / 2;
            inst.transform.SetParent(root.transform, false);
            inst.transform.localScale = new Vector3(sx, sy, sz);
            inst.transform.localPosition = new Vector3(-box.center.x * sx, -box.min.y * sy, -box.center.z * sz);
            fitted = new Vector3(box.size.x * sx, box.size.y * sy, box.size.z * sz);
            foreach (var t in root.GetComponentsInChildren<Transform>()) t.gameObject.isStatic = true;
            return root;
        }

        /// <summary>A model scaled to a height, standing on the ground at a web point.</summary>
        static GameObject Prop(string path, double wx, double wz, float height, float yaw, Transform parent, string name = null)
        {
            var prefab = Model(path);
            var root = new GameObject(name ?? Path.GetFileName(path));
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(U(wx, HeightAt((float)wx, (float)wz), wz), Quaternion.Euler(0, yaw, 0));
            if (prefab == null) return root;
            var inst = (GameObject)PrefabUtility.InstantiatePrefab(prefab);
            inst.transform.position = Vector3.zero;
            var box = BoundsOf(inst);
            float s = height / Mathf.Max(0.01f, box.size.y);
            inst.transform.SetParent(root.transform, false);
            inst.transform.localScale = Vector3.one * s;
            inst.transform.localPosition = new Vector3(-box.center.x * s, -box.min.y * s, -box.center.z * s);
            return root;
        }

        internal static GameObject Block(string name, Vector3 centre, Vector3 size, float yaw, Material m, Transform parent, bool solid = true)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cube);
            go.name = name;
            go.transform.SetParent(parent, false);
            go.transform.SetPositionAndRotation(centre, Quaternion.Euler(0, yaw, 0));
            go.transform.localScale = size;
            go.GetComponent<MeshRenderer>().sharedMaterial = m;
            if (!solid) UnityEngine.Object.DestroyImmediate(go.GetComponent<BoxCollider>());
            go.isStatic = true;
            return go;
        }

        internal static Figure Animated(string path, Transform parent, float height, string name)
        {
            var prefab = Model(path);
            var root = new GameObject(name);
            root.transform.SetParent(parent, false);
            if (prefab == null) return null;
            var inst = (GameObject)PrefabUtility.InstantiatePrefab(prefab);
            inst.transform.position = Vector3.zero;
            var box = BoundsOf(inst);
            float s = height / Mathf.Max(0.01f, box.size.y);
            inst.transform.SetParent(root.transform, false);
            inst.transform.localScale = Vector3.one * s;
            inst.transform.localPosition = new Vector3(-box.center.x * s, -box.min.y * s, -box.center.z * s);
            FigureLook.Dress(inst, path);
            var fig = inst.AddComponent<Figure>();
            var clips = new List<AnimationClip>();
            foreach (var o in AssetDatabase.LoadAllAssetsAtPath(Models + path + ".gltf")) if (o is AnimationClip c && !c.name.StartsWith("__preview")) clips.Add(c);
            fig.clips = clips.ToArray();
            // No bones, no clips: moved by code, as the web walk moves its beasts.
            if (clips.Count == 0) inst.AddComponent<BeastMotion>().height = height;
            report.Add(path + ": " + clips.Count + " clips, scaled " + s.ToString("0.000") + " to " + height + " m (model " + box.size.y.ToString("0.00") + " m tall)");
            return fig;
        }

        static Spot MakeSpot(string id, string title, SpotKind kind, Vector3 at, float facing, Transform parent, string leadsTo = null, bool fastTravel = false, bool steamOnly = false, string region = "azureFoothills", float reach = 2.6f)
        {
            var go = new GameObject("Spot " + id);
            go.transform.SetParent(parent, false);
            go.transform.position = at;
            var s = go.AddComponent<Spot>();
            s.id = id; s.title = title; s.kind = kind; s.facing = facing; s.leadsTo = leadsTo; s.fastTravel = fastTravel; s.steamOnly = steamOnly; s.regionId = region; s.reach = reach;
            return s;
        }

        // ------------------------------------------------------------------ light and sky

        static void Dawn(Transform parent, float sunYaw, float sunPitch, Color sun, float intensity, Color fog, float fogDensity)
        {
            var light = new GameObject("Sun", typeof(Light));
            light.transform.SetParent(parent, false);
            light.transform.rotation = Quaternion.Euler(sunPitch, sunYaw, 0);
            var l = light.GetComponent<Light>();
            l.type = LightType.Directional;
            l.color = sun;
            l.intensity = intensity;
            l.shadows = LightShadows.Soft;
            RenderSettings.sun = l;
            var sky = new Material(Shader.Find("Skybox/Procedural")) { name = "Sky" };
            sky.SetFloat("_SunSize", 0.035f);
            sky.SetFloat("_AtmosphereThickness", 1.15f);
            sky.SetColor("_SkyTint", new Color(0.55f, 0.6f, 0.72f));
            sky.SetColor("_GroundColor", new Color(0.42f, 0.40f, 0.36f));
            sky.SetFloat("_Exposure", 1.2f);
            AssetDatabase.CreateAsset(sky, Mats + "Sky-" + parent.name + ".mat");
            RenderSettings.skybox = sky;
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.62f, 0.62f, 0.68f);
            RenderSettings.ambientEquatorColor = new Color(0.55f, 0.50f, 0.44f);
            RenderSettings.ambientGroundColor = new Color(0.26f, 0.25f, 0.22f);
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogColor = fog;
            RenderSettings.fogDensity = fogDensity;
            // A soft fill from behind the camera's usual side, so a back-lit dawn figure keeps its face (as the web's camera-side fill).
            var fill = new GameObject("Fill", typeof(Light));
            fill.transform.SetParent(parent, false);
            fill.transform.rotation = Quaternion.Euler(25, sunYaw + 160, 0);
            var f = fill.GetComponent<Light>();
            f.type = LightType.Directional;
            f.color = new Color(0.62f, 0.68f, 0.82f);
            f.intensity = 0.35f;
            f.shadows = LightShadows.None;
            var vol = new GameObject("Grade", typeof(Volume));
            vol.transform.SetParent(parent, false);
            var v = vol.GetComponent<Volume>();
            v.isGlobal = true;
            var profile = ScriptableObject.CreateInstance<VolumeProfile>();
            var tone = profile.Add<Tonemapping>(true);
            tone.mode.Override(TonemappingMode.ACES);
            var bloom = profile.Add<Bloom>(true);
            bloom.intensity.Override(0.35f);
            bloom.threshold.Override(1.1f);
            var col = profile.Add<ColorAdjustments>(true);
            col.postExposure.Override(0.25f);
            col.saturation.Override(6f);
            AssetDatabase.CreateAsset(profile, Mats + "Grade-" + parent.name + ".asset");
            v.sharedProfile = profile;
        }

        internal static Camera MainCamera(Transform parent)
        {
            var go = new GameObject("Main Camera", typeof(Camera), typeof(AudioListener));
            go.tag = "MainCamera";
            go.transform.SetParent(parent, false);
            var cam = go.GetComponent<Camera>();
            cam.nearClipPlane = 0.2f;
            cam.farClipPlane = 900f;
            cam.fieldOfView = 55f;
            var data = go.AddComponent<UniversalAdditionalCameraData>();
            data.renderPostProcessing = true;
            data.antialiasing = AntialiasingMode.SubpixelMorphologicalAntiAliasing;
            return cam;
        }

        static ParticleSystem StrikeEffect(Transform parent)
        {
            var go = new GameObject("Sword qi", typeof(ParticleSystem));
            go.transform.SetParent(parent, false);
            var ps = go.GetComponent<ParticleSystem>();
            ps.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            var main = ps.main;
            main.playOnAwake = false;
            main.loop = false;
            main.duration = 0.4f;
            main.startLifetime = 0.45f;
            main.startSpeed = 9f;
            main.startSize = 0.22f;
            main.startColor = new Color(0.75f, 0.95f, 1f, 1f);
            main.maxParticles = 200;
            var em = ps.emission;
            em.rateOverTime = 0;
            em.SetBursts(new[] { new ParticleSystem.Burst(0, 90) });
            var shape = ps.shape;
            shape.shapeType = ParticleSystemShapeType.Cone;
            shape.angle = 22;
            shape.radius = 0.2f;
            var col = ps.colorOverLifetime;
            col.enabled = true;
            var g = new Gradient();
            g.SetKeys(new[] { new GradientColorKey(new Color(0.85f, 1f, 1f), 0), new GradientColorKey(new Color(0.3f, 0.7f, 1f), 1) }, new[] { new GradientAlphaKey(1, 0), new GradientAlphaKey(0, 1) });
            col.color = g;
            var mat = new Material(Shader.Find("Universal Render Pipeline/Particles/Unlit")) { name = "Sword qi" };
            mat.SetFloat("_Surface", 1);
            mat.SetFloat("_Blend", 2); // additive
            mat.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            mat.renderQueue = (int)RenderQueue.Transparent;
            mat.SetColor("_BaseColor", new Color(0.7f, 0.95f, 1f, 1f));
            AssetDatabase.CreateAsset(mat, Mats + "SwordQi-" + parent.name + ".mat");
            go.GetComponent<ParticleSystemRenderer>().sharedMaterial = mat;
            return ps;
        }

        // ------------------------------------------------------------------ Cloudrest

        static void BuildCloudrest()
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var world = new GameObject("Cloudrest").transform;
            // Dawn from the east (web +x is Unity -x): low, warm, long shadows down the street.
            Dawn(world, sunYaw: 95, sunPitch: 14, sun: new Color(1f, 0.80f, 0.60f), intensity: 1.55f, fog: new Color(0.80f, 0.79f, 0.76f), fogDensity: 0.0042f);
            var grass = GroundMat("Grass", new Color(0.31f, 0.43f, 0.22f), new Color(0.43f, 0.47f, 0.25f), 18, 0.14f, 0);
            var stone = GroundMat("Paving", new Color(0.53f, 0.52f, 0.49f), new Color(0.47f, 0.46f, 0.43f), 9, 0.08f, 0.9f);
            var earth = GroundMat("Earth", new Color(0.47f, 0.39f, 0.29f), new Color(0.40f, 0.33f, 0.24f), 7, 0.16f, 0);
            var plaster = Mat("Plaster", new Color(0.90f, 0.87f, 0.80f));
            var wood = Mat("Wood", new Color(0.42f, 0.26f, 0.16f), 0.3f);
            var tile = Mat("Roof tile", new Color(0.23f, 0.27f, 0.31f), 0.35f);
            var wallStone = Mat("Wall stone", new Color(0.55f, 0.54f, 0.50f));

            var ground = new GameObject("Ground").transform;
            ground.SetParent(world, false);
            float edge = gridMin + gridStep * (gridSize - 1);
            Ground("Cloudrest ground", gridMin, edge, gridMin, edge, gridStep, grass, ground);
            Ground("Red Dust road ground (PROPOSAL)", edge, 420, -60, 200, 2, grass, ground);

            // The streets the walk paves (streets.ts): the market street from the arrival to the cliff, the
            // ways to the venues' doors, and the road east to Red Dust.
            var spawn = layout["spawn"];
            double sx = spawn["x"].Number, sz = spawn["z"].Number;
            Strip("Market street", new[] { new[] { sx, sz + 6 }, new[] { 0.0, 0.0 }, new[] { 0.0, -36.0 } }, 6f, stone, ground);
            var doors = new Dictionary<string, JsonValue>();
            foreach (var d in layout["doors"].Items) if (d["venue"] != null && d["venue"].AsString() != null) doors[d["venue"].AsString()] = d;
            foreach (var venue in new[] { "restaurant", "teahouse", "auction" })
            {
                JsonValue d;
                if (!doors.TryGetValue(venue, out d)) continue;
                Strip("Way to the " + venue, new[] { new[] { d["x"].Number * 0.35, d["z"].Number * 0.85 }, new[] { d["x"].Number, d["z"].Number } }, 3f, stone, ground);
            }
            var red = Place("The road to Red Dust Crossroads");
            double rx = red == null ? 100 : red["x"].Number, rz = red == null ? 49 : red["z"].Number;
            Strip("Road to Red Dust", new[] { new[] { sx, sz }, new[] { 40.0, 46.0 }, new[] { rx, rz } }, 3.6f, earth, ground);
            Strip("Road down the slope (PROPOSAL)", new[] { new[] { rx, rz }, new[] { 170.0, 58.0 }, new[] { 250.0, 72.0 }, new[] { 310.0, 82.0 }, new[] { 378.0, 92.0 } }, 4f, earth, ground);

            // The town's pieces: models where the web has them, the rest as plain blocks (marked).
            var near = new GameObject("Buildings near the arrival").transform;
            near.SetParent(world, false);
            var far = new List<Transform>();
            double eaves = layout["eaves"].Number;
            int models = 0, blocks = 0, solids = 0;
            foreach (var p in layout["pieces"].Items)
            {
                string kind = p["kind"].AsString();
                string model = p["model"]?.AsString();
                double x = p["x"].Number, y = p["y"].Number, z = p["z"].Number, rot = p["rot"].Number, w = p["w"].Number, d = p["d"].Number;
                float dist = Vector2.Distance(new Vector2((float)x, (float)z), new Vector2((float)sx, (float)sz));
                var parent = dist < 70 ? near : Cell(world, far, x, z);
                GameObject go;
                if (model != null)
                {
                    Vector3 fitted;
                    go = Building(model, x, y, z, rot, w, d, eaves, parent, out fitted);
                    models++;
                    var venue = p["venue"]?.AsString();
                    if (venue == "restaurant" || venue == "teahouse") report.Add(venue + ": footprint " + w.ToString("0.0") + " x " + d.ToString("0.0") + " m, model fitted " + fitted.x.ToString("0.0") + " x " + fitted.z.ToString("0.0") + " x " + fitted.y.ToString("0.0") + " m tall");
                }
                else if (kind == "post" || kind == "stairs") { go = new GameObject(kind); go.transform.SetParent(parent, false); go.transform.SetPositionAndRotation(U(x, y, z), Quaternion.Euler(0, Yaw(rot), 0)); }
                else
                {
                    float h = kind.StartsWith("terrace") ? 2.4f : kind.StartsWith("gallery") ? 3.2f : kind == "footbridge" ? 0.6f : 1.5f;
                    var m = kind.StartsWith("gallery") ? wood : kind == "array" ? stone : wallStone;
                    go = Block(kind + " (block)", U(x, y + h / 2, z), new Vector3((float)w, h, (float)d), Yaw(rot), m, parent, false);
                    blocks++;
                }
                if (p["solid"] != null && p["solid"].Bool && kind != "footbridge")
                {
                    var c = go.AddComponent<BoxCollider>();
                    c.center = new Vector3(0, 2, 0);
                    c.size = new Vector3((float)w, 4, (float)d);
                    solids++;
                }
            }
            report.Add("Cloudrest: " + models + " pieces drawn by their models, " + blocks + " as plain blocks, " + solids + " solid");

            // Trees: the walk's grove (pines), with the planted ones as the map paints them.
            var pines = new[] { "trees/greenPine", "trees/greenPineTall", "trees/tallPine", "trees/huangshanPine" };
            var pineHeights = new[] { 8.5f, 10.5f, 9.5f, 7.5f };
            int ti = 0;
            foreach (var t in layout["trees"].Items)
            {
                double x = t["x"].Number, z = t["z"].Number;
                if (Math.Abs(x) > 148 || Math.Abs(z) > 148) continue;
                int k = (int)(Math.Abs(x * 7.3 + z * 3.1)) % pines.Length;
                Prop(pines[k], x, z, pineHeights[k] * (0.85f + 0.3f * ((ti++ * 37) % 10) / 10f), (float)((x * 13 + z * 7) % 360), Cell(world, far, x, z));
            }
            foreach (var t in layout["planted"].Items)
            {
                var model = t["model"]?.AsString();
                if (model == null) continue;
                double x = t["x"].Number, z = t["z"].Number;
                float scale = (float)(t["scale"]?.AsNumber() ?? 1);
                Prop("trees/" + model, x, z, 7f * scale, 0, Cell(world, far, x, z));
            }
            report.Add("Cloudrest: " + ti + " grove trees");

            // ---- The Steam road (PROPOSAL): the waystation and tea garden, then the road's end at Red Dust.
            var road = new GameObject("Red Dust road (Steam, PROPOSAL)").transform;
            road.SetParent(world, false);
            far.Add(road);
            Vector3 dummy;
            double wsx = 250, wsz = 76;
            Building("inn", wsx, HeightAt((float)wsx, (float)wsz + 9), wsz + 9, Math.PI, 13, 10, eaves, road, out dummy).AddComponent<BoxCollider>().size = new Vector3(13, 6, 10);
            Building("stall", wsx - 9, HeightAt((float)wsx - 9, (float)wsz + 1), wsz + 1, Math.PI / 2, 3.5, 2.3, eaves, road, out dummy);
            Building("villageWell", wsx + 7, HeightAt((float)wsx + 7, (float)wsz - 3), wsz - 3, 0, 3, 3, eaves, road, out dummy);
            Building("hut", wsx + 14, HeightAt((float)wsx + 14, (float)wsz + 8), wsz + 8, Math.PI, 7, 6, eaves, road, out dummy).AddComponent<BoxCollider>().size = new Vector3(7, 5, 6);
            for (int i = 0; i < 4; i++) Building("fieldPlot", wsx - 6 + i * 7, HeightAt((float)(wsx - 6 + i * 7), (float)wsz - 16), wsz - 16, 0, 6, 9, 0, road, out dummy);
            for (int i = 0; i < 6; i++) Prop("nature/bush", wsx - 8 + i * 4.5, wsz - 23, 1.1f, i * 40, road);
            for (int i = 0; i < 3; i++) Building("lantern", wsx - 4 + i * 6, HeightAt((float)(wsx - 4 + i * 6), (float)wsz + 3.5f), wsz + 3.5, 0, 0.6, 0.6, 0, road, out dummy);
            double gx = 384, gz = 96;
            Building("gatehouse", gx, HeightAt((float)gx, (float)gz), gz, -Math.PI / 2, 20, 9, eaves, road, out dummy);
            Building("memorialArch", gx - 26, HeightAt((float)gx - 26, (float)gz - 4), gz - 4, -Math.PI / 2, 10, 2.5, eaves, road, out dummy);
            Building("greatPagoda", gx + 34, HeightAt((float)gx + 34, (float)gz - 22), gz - 22, -Math.PI / 2, 16, 16, eaves, road, out dummy);
            Building("greatPagoda", gx + 34, HeightAt((float)gx + 34, (float)gz + 26), gz + 26, -Math.PI / 2, 16, 16, eaves, road, out dummy);
            foreach (var side in new[] { -1, 1 })
                Block("Red Dust wall (block)", U(gx + 2, HeightAt((float)gx + 2, (float)gz + side * 40) + 4, gz + side * 40), new Vector3(4, 8, 60), 0, wallStone, road);
            for (int i = 0; i < 40; i++)
            {
                double x = 160 + (i * 53) % 200, z = 10 + (i * 97) % 150;
                if (Math.Abs(z - (58 + (x - 160) * 0.16)) < 12) continue;
                Prop(pines[i % pines.Length], x, z, pineHeights[i % pines.Length], i * 33, road);
            }

            // ---- Interiors: the restaurant and the teahouse, entered by their doors.
            Interior(world, "restaurant", "the Restaurant", new Vector3(600, 0, 0), plaster, wood, tile, "townsfolk/host");
            Interior(world, "teahouse", "the Teahouse", new Vector3(600, 0, 60), plaster, wood, tile, "townsfolk/teaMaster");

            // ---- Spots.
            var spots = new GameObject("Spots").transform;
            spots.SetParent(world, false);
            // ---- The cave abode (roadmap stage 62): the website's own main hall, by the same ids.
            AbodeRoom(world, new Vector3(600, 0, 120), plaster, wood, tile);
            // PROPOSAL: its way in stands by the south gate until the abode has a place on the map.
            {
                double ax = sx + 7, az = sz + 3;
                var at = U(ax, HeightAt((float)ax, (float)az), az);
                Block("Abode marker (PROPOSAL)", at + new Vector3(0, 1.1f, 0), new Vector3(0.7f, 2.2f, 0.5f), 0, wood, world);
                MakeSpot("abode:door", "your cave abode", SpotKind.Door, at + new Vector3(0, 0.1f, -1.2f), 0, spots, leadsTo: "abode:inside", steamOnly: true, reach: 2.2f);
            }
            float facing = Yaw(spawn["facing"].Number);
            MakeSpot("arrival", "Cloudrest Town", SpotKind.Arrival, U(sx, HeightAt((float)sx, (float)sz) + 0.1, sz), facing, spots, fastTravel: true, reach: 4);
            foreach (var venue in new[] { "restaurant", "teahouse" })
            {
                JsonValue d;
                if (!doors.TryGetValue(venue, out d)) continue;
                double dx = d["x"].Number, dz = d["z"].Number;
                // Face away from the building: from its piece's middle out through the door.
                JsonValue piece = null;
                foreach (var p in layout["pieces"].Items) if (p["venue"]?.AsString() == venue) piece = p;
                float face = piece == null ? 0 : Mathf.Atan2(-(float)(dx - piece["x"].Number), (float)(dz - piece["z"].Number)) * Mathf.Rad2Deg;
                MakeSpot(venue + ":door", d["name"].AsString(), SpotKind.Door, U(dx, HeightAt((float)dx, (float)dz) + 0.1, dz), face, spots, leadsTo: venue + ":inside", reach: (float)d["r"].Number);
                if (piece != null)
                {
                    // Doorway, collision and prompt must agree: how far the prompt point is from the solid footprint's front.
                    var c = U(piece["x"].Number, 0, piece["z"].Number);
                    var doorPt = U(dx, 0, dz);
                    float toFront = Vector3.Distance(c, doorPt) - (float)piece["d"].Number / 2;
                    report.Add(venue + " door: prompt point " + toFront.ToString("0.00") + " m outside the solid footprint's front, reach " + d["r"].Number + " m");
                }
            }
            if (red != null) MakeSpot("road:redDustWaystone", "The road to Red Dust Crossroads", SpotKind.Landmark, U(rx, HeightAt((float)rx, (float)rz) + 0.1, rz), -90, spots, reach: 6);
            MakeSpot("waystation:yard", "The Red Dust road waystation", SpotKind.Arrival, U(wsx, HeightAt((float)wsx, (float)wsz) + 0.1, wsz), -90, spots, fastTravel: true, steamOnly: true, reach: 7);
            var keeper = MakeSpot("waystation:keeper", "the waystation keeper", SpotKind.Keeper, U(wsx + 2, HeightAt((float)wsx + 2, (float)wsz + 3) + 0.1, wsz + 3), 0, spots, steamOnly: true, reach: 3f);
            keeper.commission = "waystationTea";
            MakeSpot("road:redDustGate", "Red Dust Crossroads, the South Gate", SpotKind.Arrival, U(gx - 34, HeightAt((float)gx - 34, (float)gz) + 0.1, gz), -90, spots, fastTravel: true, steamOnly: true, reach: 8);
            // The keeper himself.
            var oldMan = Animated("townsfolk/oldMan", road, 2.2f, "Waystation keeper");
            if (oldMan != null) { oldMan.transform.parent.position = U(wsx + 2, HeightAt((float)wsx + 2, (float)wsz + 4.2f), wsz + 4.2); oldMan.transform.parent.rotation = Quaternion.Euler(0, 180, 0); }
            JsonValue rd;
            if (doors.TryGetValue("restaurant", out rd))
            {
                var host = Animated("townsfolk/host", near, 2.25f, "Restaurant host");
                if (host != null) host.transform.parent.position = U(rd["x"].Number - 2.2, HeightAt((float)rd["x"].Number - 2.2f, (float)rd["z"].Number + 1), rd["z"].Number + 1);
            }
            int folk = 0;
            foreach (var f in new[] { "townsfolk/stallholder", "townsfolk/townsman", "townsfolk/townswoman", "townsfolk/stallholder" })
            {
                double fx = (folk % 2 == 0 ? -1 : 1) * 4.2, fz = (folk < 2 ? -4 : 4);
                var fig = Animated(f, near, 2.2f, "Townsfolk " + folk);
                if (fig != null) { fig.transform.parent.position = U(fx, HeightAt((float)fx, (float)fz), fz); fig.transform.parent.rotation = Quaternion.Euler(0, folk % 2 == 0 ? 90 : -90, 0); }
                folk++;
            }

            // ---- The cultivator, their sword, their companions, the camera.
            var player = new GameObject("Cultivator", typeof(CharacterController));
            player.transform.SetParent(world, false);
            player.transform.position = U(sx, HeightAt((float)sx, (float)sz) + 0.1, sz);
            var cc = player.GetComponent<CharacterController>();
            cc.height = 2.2f; cc.radius = 0.4f; cc.center = new Vector3(0, 1.1f, 0); cc.stepOffset = 0.45f; cc.slopeLimit = 50;
            var male = Animated("player-male", player.transform, 2.35f, "Male");
            var female = Animated("player-female", player.transform, 2.35f, "Female");
            var walker = player.AddComponent<Walker>();
            walker.figure = male;
            var jian = Model("gear/jian");
            var scab = Model("gear/scabbard");
            if (jian != null) walker.sword = ((GameObject)PrefabUtility.InstantiatePrefab(jian)).transform;
            if (scab != null) walker.scabbard = ((GameObject)PrefabUtility.InstantiatePrefab(scab)).transform;
            if (walker.sword) walker.sword.SetParent(male != null ? male.transform : player.transform, false);
            if (walker.scabbard) walker.scabbard.SetParent(male != null ? male.transform : player.transform, false);
            var cam = MainCamera(world);
            var follow = cam.gameObject.AddComponent<FollowCamera>();
            follow.target = player.transform;
            walker.cam = cam.transform;
            var comps = new List<Companion>();
            var species = new List<string>();
            foreach (var c in new[] { new { id = "chaosQiongqi", h = 2.0f }, new { id = "cloudFox", h = 0.9f } })
            {
                var fig = Animated("beasts/" + c.id, world, c.h, "Companion " + c.id);
                if (fig == null) continue;
                var comp = fig.transform.parent.gameObject.AddComponent<Companion>();
                comp.owner = player.transform;
                comp.figure = fig;
                comp.transform.position = player.transform.position + new Vector3(1.6f, 0, -1.4f);
                comps.Add(comp);
                species.Add(c.id);
            }
            var route = new GameObject("Route").AddComponent<Route>();
            route.transform.SetParent(world, false);
            route.walker = walker;
            route.followCamera = follow;
            route.maleFigure = male != null ? male.transform.parent.gameObject : null;
            route.femaleFigure = female != null ? female.transform.parent.gameObject : null;
            route.companions = comps.ToArray();
            route.companionSpecies = species.ToArray();
            route.strikeEffect = StrikeEffect(world);
            var distant = new List<GameObject>();
            foreach (var t in far) distant.Add(t.gameObject);
            route.distant = distant.ToArray();
            report.Add("Cloudrest: " + near.childCount + " pieces in the first frame, " + far.Count + " groups of scenery after it");
            EditorSceneManager.SaveScene(scene, Out + "Cloudrest.unity");
        }

        static JsonValue Place(string name)
        {
            foreach (var p in layout["places"].Items) if (p["name"].AsString() == name) return p;
            return null;
        }

        /// <summary>The scenery group of a 60 m cell, switched on after the first frame.</summary>
        static Transform Cell(Transform world, List<Transform> far, double x, double z)
        {
            string name = "Scenery " + Math.Floor(x / 60) + "," + Math.Floor(z / 60);
            foreach (var t in far) if (t.name == name) return t;
            var go = new GameObject(name);
            go.transform.SetParent(world, false);
            go.transform.position = U(Math.Floor(x / 60) * 60 + 30, 0, Math.Floor(z / 60) * 60 + 30);
            far.Add(go.transform);
            return go.transform;
        }

        static void Interior(Transform world, string venue, string title, Vector3 at, Material plaster, Material wood, Material tile, string keeper)
        {
            var room = new GameObject("Inside " + title).transform;
            room.SetParent(world, false);
            room.position = at;
            float w = 14, d = 11, h = 4.2f;
            Block("Floor", at + new Vector3(0, -0.1f, 0), new Vector3(w, 0.2f, d), 0, wood, room);
            Block("Ceiling", at + new Vector3(0, h, 0), new Vector3(w, 0.2f, d), 0, tile, room);
            Block("Back wall", at + new Vector3(0, h / 2, d / 2), new Vector3(w, h, 0.3f), 0, plaster, room);
            Block("Front wall left", at + new Vector3(-w / 2 + 2.5f, h / 2, -d / 2), new Vector3(5, h, 0.3f), 0, plaster, room);
            Block("Front wall right", at + new Vector3(w / 2 - 2.5f, h / 2, -d / 2), new Vector3(5, h, 0.3f), 0, plaster, room);
            Block("Lintel", at + new Vector3(0, h - 0.6f, -d / 2), new Vector3(4, 1.2f, 0.3f), 0, wood, room);
            Block("Left wall", at + new Vector3(-w / 2, h / 2, 0), new Vector3(0.3f, h, d), 0, plaster, room);
            Block("Right wall", at + new Vector3(w / 2, h / 2, 0), new Vector3(0.3f, h, d), 0, plaster, room);
            for (int i = -2; i <= 2; i += 2)
                Block("Beam", at + new Vector3(i * 2.4f, h - 0.35f, 0), new Vector3(0.3f, 0.3f, d), 0, wood, room, false);
            var tables = new[] { new Vector3(-3.5f, 0, 1.5f), new Vector3(3.5f, 0, 1.5f), new Vector3(-3.5f, 0, -1.8f), new Vector3(3.5f, 0, -1.8f) };
            foreach (var t in tables)
            {
                Place(room, "furniture/lowTable", at + t, 0.55f, 0);
                Place(room, "furniture/cushion", at + t + new Vector3(0, 0, 1.1f), 0.25f, 180);
                Place(room, "furniture/cushion", at + t + new Vector3(0, 0, -1.1f), 0.25f, 0);
            }
            Place(room, "furniture/screen", at + new Vector3(0, 0, d / 2 - 0.8f), 2.2f, 0);
            Place(room, venue == "restaurant" ? "furniture/stove" : "furniture/shelf", at + new Vector3(w / 2 - 1.2f, 0, d / 2 - 1.2f), 1.6f, -90);
            Place(room, "furniture/plant", at + new Vector3(-w / 2 + 1, 0, d / 2 - 1), 1.3f, 0);
            foreach (var x in new[] { -4f, 0f, 4f })
            {
                var l = new GameObject("Lantern light", typeof(Light));
                l.transform.SetParent(room, false);
                l.transform.position = at + new Vector3(x, h - 0.9f, 0.5f);
                var light = l.GetComponent<Light>();
                light.type = LightType.Point;
                light.color = new Color(1f, 0.74f, 0.45f);
                light.intensity = 6f;
                light.range = 9f;
                Place(room, "furniture/lantern", at + new Vector3(x, h - 1.4f, 0.5f), 0.7f, 0, true);
            }
            var fig = Animated(keeper, room, 2.25f, "Keeper");
            if (fig != null) { fig.transform.parent.position = at + new Vector3(0, 0, d / 2 - 2.2f); fig.transform.parent.rotation = Quaternion.Euler(0, 180, 0); }
            var spots = new GameObject("Spots").transform;
            spots.SetParent(room, false);
            MakeSpot(venue + ":inside", title, SpotKind.Inside, at + new Vector3(0, 0.1f, -0.8f), 0, spots, reach: 0.5f);
            MakeSpot(venue + ":exit", title, SpotKind.Door, at + new Vector3(0, 0.1f, -d / 2 + 0.6f), 180, spots, leadsTo: venue + ":door", reach: 1.2f);
        }

        /// <summary>
        /// The cave abode's main hall: the website's room (shared/layout/abode.json: 14 by 10 m, the door in
        /// the near wall), a template of every furniture kind at its real size, and the Abode that stands
        /// them where the save says when the game opens. A kind with no model here yet is a plain block of
        /// its footprint, and is named in the report.
        /// </summary>
        static void AbodeRoom(Transform world, Vector3 at, Material plaster, Material wood, Material tile)
        {
            var shared = JsonValue.Parse(File.ReadAllText("Assets/StreamingAssets/shared/layout/abode.json"));
            float w = (float)shared["room"]["w"].Number, d = (float)shared["room"]["d"].Number, h = (float)shared["room"]["h"].Number;
            float ez = (float)shared["room"]["entry"]["z"].Number;
            var room = new GameObject("Inside your cave abode").transform;
            room.SetParent(world, false);
            room.position = at;
            Block("Floor", at + new Vector3(0, -0.1f, 0), new Vector3(w, 0.2f, d), 0, wood, room);
            Block("Ceiling", at + new Vector3(0, h, 0), new Vector3(w, 0.2f, d), 0, tile, room);
            Block("Back wall", at + new Vector3(0, h / 2, d / 2), new Vector3(w, h, 0.3f), 0, plaster, room);
            Block("Front wall left", at + new Vector3(-w / 2 + 2.5f, h / 2, -d / 2), new Vector3(5, h, 0.3f), 0, plaster, room);
            Block("Front wall right", at + new Vector3(w / 2 - 2.5f, h / 2, -d / 2), new Vector3(5, h, 0.3f), 0, plaster, room);
            Block("Lintel", at + new Vector3(0, h - 0.6f, -d / 2), new Vector3(4, 1.2f, 0.3f), 0, wood, room);
            Block("Left wall", at + new Vector3(-w / 2, h / 2, 0), new Vector3(0.3f, h, d), 0, plaster, room);
            Block("Right wall", at + new Vector3(w / 2, h / 2, 0), new Vector3(0.3f, h, d), 0, plaster, room);
            foreach (var x in new[] { -4f, 0f, 4f })
            {
                var l = new GameObject("Lantern light", typeof(Light));
                l.transform.SetParent(room, false);
                l.transform.position = at + new Vector3(x, h - 0.9f, 0.5f);
                var light = l.GetComponent<Light>();
                light.type = LightType.Point;
                light.color = new Color(1f, 0.74f, 0.45f);
                light.intensity = 6f;
                light.range = 9f;
            }
            // One of each kind, switched off, far below the floor: Abode.cs copies them into place.
            var store = new GameObject("Furniture templates").transform;
            store.SetParent(room, false);
            var kinds = new List<string>();
            var templates = new List<GameObject>();
            foreach (var kind in shared["furniture"].Keys)
            {
                var def = shared["furniture"][kind];
                float fh = (float)def["h"].Number;
                GameObject t;
                if (File.Exists(Models + "furniture/" + kind + ".gltf"))
                {
                    Place(store, "furniture/" + kind, at, fh, 0);
                    t = store.GetChild(store.childCount - 1).gameObject;
                }
                else
                {
                    t = new GameObject(kind);
                    t.transform.SetParent(store, false);
                    t.transform.position = at;
                    var b = Block(kind + " (no model yet)", at + new Vector3(0, fh / 2, 0), new Vector3((float)def["w"].Number, fh, (float)def["d"].Number), 0, wood, t.transform, def["solid"].Bool);
                    b.isStatic = false;
                    report.Add("abode: no model for furniture kind " + kind + ", drawn as a block");
                }
                t.name = kind;
                foreach (var tr in t.GetComponentsInChildren<Transform>()) tr.gameObject.isStatic = false;
                t.SetActive(false);
                kinds.Add(kind);
                templates.Add(t);
            }
            var abode = room.gameObject.AddComponent<Abode>();
            abode.room = room;
            abode.kinds = kinds.ToArray();
            abode.templates = templates.ToArray();
            var spots = new GameObject("Spots").transform;
            spots.SetParent(room, false);
            MakeSpot("abode:inside", "Your cave abode", SpotKind.Inside, at + new Vector3(0, 0.1f, ez + 0.6f), 0, spots, steamOnly: true, reach: 0.5f);
            MakeSpot("abode:exit", "Your cave abode", SpotKind.Door, at + new Vector3(0, 0.1f, -d / 2 + 0.6f), 180, spots, leadsTo: "abode:door", steamOnly: true, reach: 1.2f);
            MakeSpot("abode:look", "Look over your hall", SpotKind.Look, at + new Vector3(0, 0.1f, -1.4f), 0, spots, steamOnly: true, reach: 1.6f);
        }

        static void Place(Transform parent, string path, Vector3 at, float height, float yaw, bool hanging = false)
        {
            var prefab = Model(path);
            if (prefab == null) return;
            var inst = (GameObject)PrefabUtility.InstantiatePrefab(prefab);
            inst.transform.position = Vector3.zero;
            var box = BoundsOf(inst);
            float s = height / Mathf.Max(0.01f, box.size.y);
            var root = new GameObject(Path.GetFileName(path));
            root.transform.SetParent(parent, false);
            root.transform.SetPositionAndRotation(at, Quaternion.Euler(0, yaw, 0));
            inst.transform.SetParent(root.transform, false);
            inst.transform.localScale = Vector3.one * s;
            inst.transform.localPosition = new Vector3(-box.center.x * s, -box.min.y * s, -box.center.z * s);
            if (hanging) foreach (var r in inst.GetComponentsInChildren<Renderer>()) r.shadowCastingMode = ShadowCastingMode.Off;
        }

        // ------------------------------------------------------------------ Blackwind Marsh (performance test area)

        static void BuildMarsh()
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var world = new GameObject("BlackwindBench").transform;
            Dawn(world, sunYaw: 220, sunPitch: 18, sun: new Color(0.95f, 0.72f, 0.62f), intensity: 1.2f, fog: new Color(0.52f, 0.55f, 0.50f), fogDensity: 0.012f);
            var mud = GroundMat("Marsh mud", new Color(0.29f, 0.27f, 0.21f), new Color(0.22f, 0.24f, 0.18f), 10, 0.18f, 0);
            var water = Mat("Marsh water", new Color(0.07f, 0.10f, 0.09f, 0.82f), 0.92f, true);
            var planks = Mat("Planks", new Color(0.36f, 0.27f, 0.18f), 0.2f);
            var g = GameObject.CreatePrimitive(PrimitiveType.Plane);
            g.name = "Mud";
            g.transform.SetParent(world, false);
            g.transform.localScale = new Vector3(16, 1, 16);
            g.GetComponent<MeshRenderer>().sharedMaterial = mud;
            var wtr = GameObject.CreatePrimitive(PrimitiveType.Plane);
            wtr.name = "Black water";
            wtr.transform.SetParent(world, false);
            wtr.transform.position = new Vector3(0, 0.12f, 0);
            wtr.transform.localScale = new Vector3(9, 1, 9);
            wtr.GetComponent<MeshRenderer>().sharedMaterial = water;
            var rnd = new System.Random(7);
            // Foliage: reeds and marsh plants, as the marsh walk scatters them.
            var plants = new[] { "nature/fern", "nature/plant", "nature/bush", "nature/flowers" };
            var foliage = new GameObject("Foliage").transform;
            foliage.SetParent(world, false);
            for (int i = 0; i < 1800; i++)
            {
                float x = (float)(rnd.NextDouble() * 140 - 70), z = (float)(rnd.NextDouble() * 140 - 70);
                Place(foliage, plants[i % plants.Length], new Vector3(x, 0, z), 0.5f + (float)rnd.NextDouble() * 0.9f, (float)rnd.NextDouble() * 360);
            }
            for (int i = 0; i < 40; i++)
            {
                float x = (float)(rnd.NextDouble() * 120 - 60), z = (float)(rnd.NextDouble() * 120 - 60);
                Place(foliage, i % 3 == 0 ? "trees/willow" : "trees/deadTree", new Vector3(x, 0, z), 6 + (float)rnd.NextDouble() * 3, (float)rnd.NextDouble() * 360);
            }
            for (int i = 0; i < 8; i++)
            {
                float a = i * Mathf.PI / 4;
                Place(world, "buildings/stiltHut", new Vector3(Mathf.Sin(a) * 30, 0, Mathf.Cos(a) * 30), 6.5f, -a * Mathf.Rad2Deg + 180);
                Block("Plank walk", new Vector3(Mathf.Sin(a) * 19, 0.45f, Mathf.Cos(a) * 19), new Vector3(1.6f, 0.15f, 18), a * Mathf.Rad2Deg, planks, world);
            }
            // Companions, the cultivator and a foe, as a fight in the marsh would have them.
            var you = Animated("player-male", world, 2.35f, "Cultivator");
            if (you != null) { you.transform.parent.position = new Vector3(0, 0.15f, 0); you.transform.parent.rotation = Quaternion.Euler(0, 30, 0); }
            var tiger = Animated("beasts/chaosQiongqi", world, 2.0f, "Companion qiongqi");
            if (tiger != null) tiger.transform.parent.position = new Vector3(2.2f, 0.15f, -1.2f);
            var fox = Animated("beasts/cloudFox", world, 0.9f, "Companion fox");
            if (fox != null) fox.transform.parent.position = new Vector3(-1.8f, 0.15f, -1.5f);
            var toad = Animated("monsters/marshToad", world, 2.4f, "Marsh toad");
            if (toad != null) { toad.transform.parent.position = new Vector3(2, 0.15f, 7); toad.transform.parent.rotation = Quaternion.Euler(0, 200, 0); }
            var fx = StrikeEffect(world);
            fx.transform.position = new Vector3(0.8f, 1.2f, 2.5f);
            var cam = MainCamera(world);
            var orbit = cam.gameObject.AddComponent<BenchOrbit>();
            orbit.centre = Vector3.zero;
            EditorSceneManager.SaveScene(scene, Out + "BlackwindBench.unity");
            report.Add("BlackwindBench: 1800 foliage, 40 trees, 8 stilt huts, water, 3 figures and a foe, one combat effect");
        }
    }
}
