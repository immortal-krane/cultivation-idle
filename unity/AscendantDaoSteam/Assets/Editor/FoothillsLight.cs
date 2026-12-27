// Light and air for the Foothills (docs/STEAM-BUILDING-KITS.md, "Light and air"): the sun, shade, haze and
// sky by day and by evening (DayLight changes between them), the picture's grade, where each tile's lanterns
// hang, and what the two drawing presets need for it.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static DayLight Sky(Transform root, float hazeFrom, float hazeTo, DayLight.Swatch[] glows)
        {
            var sun = new GameObject("Sun", typeof(Light)).GetComponent<Light>();
            sun.transform.SetParent(root, false);
            sun.type = LightType.Directional;
            sun.shadows = LightShadows.Soft;
            RenderSettings.sun = sun;
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.Linear;

            var sky = AssetDatabase.LoadAssetAtPath<Material>(SharedDir + "Sky.mat");
            if (sky == null) { sky = new Material(Shader.Find("AscendantDao/Sky")) { name = "Sky" }; AssetDatabase.CreateAsset(sky, SharedDir + "Sky.mat"); }
            RenderSettings.skybox = sky;

            var profile = AssetDatabase.LoadAssetAtPath<VolumeProfile>(SharedDir + "Grade.asset");
            if (profile == null)
            {
                profile = ScriptableObject.CreateInstance<VolumeProfile>();
                AssetDatabase.CreateAsset(profile, SharedDir + "Grade.asset");
                var tone = profile.Add<Tonemapping>(); tone.mode.Override(TonemappingMode.Neutral);
                var bloom = profile.Add<Bloom>(); bloom.intensity.Override(0.4f); bloom.threshold.Override(1.05f); bloom.scatter.Override(0.62f);
                var col = profile.Add<ColorAdjustments>(); col.postExposure.Override(0f); col.contrast.Override(8f); col.saturation.Override(-4f);
                foreach (var c in profile.components) AssetDatabase.AddObjectToAsset(c, profile); // else the grade is empty once saved
                EditorUtility.SetDirty(profile);
            }
            var v = new GameObject("Grade", typeof(Volume)).GetComponent<Volume>();
            v.transform.SetParent(root, false);
            v.isGlobal = true; v.sharedProfile = profile;

            new GameObject("Breeze").AddComponent<Breeze>().transform.SetParent(root, false);
            var light = new GameObject("Day light").AddComponent<DayLight>();
            light.transform.SetParent(root, false);
            light.sun = sun; light.sky = sky; light.grade = v;
            light.hazeFrom = hazeFrom; light.hazeTo = hazeTo; // the hours themselves are in DayHours.cs
            light.swatches = glows;
            light.Apply(0f);
            EditorUtility.SetDirty(sky);
            return light;
        }

        /// <summary>What glows or shines by its own colour, not by the sun: lantern paper, window paper and water.</summary>
        static DayLight.Swatch[] Swatches()
        {
            var list = new List<DayLight.Swatch>();
            foreach (var kv in mmMats)
                if (kv.Key.StartsWith(SheetPrefix) && kv.Value != null) list.Add(new DayLight.Swatch { material = kv.Value, property = "_EmissionColor", day = new Color(0.01f, 0.01f, 0.01f), evening = new Color(1.5f, 0.82f, 0.36f) });
                else if (kv.Key.StartsWith("glow_") && kv.Value != null)
                {
                    var c = kv.Value.GetColor("_EmissionColor");
                    list.Add(new DayLight.Swatch { material = kv.Value, property = "_EmissionColor", day = c, evening = new Color(c.r * 5.6f, c.g * 4f, c.b * 3.2f) });
                }
            if (kitMat != null) list.Add(new DayLight.Swatch { material = kitMat, property = "_EmissionColor", day = new Color(0.01f, 0.01f, 0.01f), evening = new Color(1.5f, 0.82f, 0.36f) });
            Material sky; if (mmMats.TryGetValue("own_caveSky", out sky) && sky != null) list.Add(new DayLight.Swatch { material = sky, property = "_BaseColor", day = DayOutside, evening = new Color(0.07f, 0.09f, 0.18f), sky = true });
            return list.ToArray();
        }

        /// <summary>The land's own water, which follows the day with it (Land.cs).</summary>
        static DayLight.Swatch[] WaterSwatches()
        {
            var list = new List<DayLight.Swatch>(); if (waterMat == null) return list.ToArray();
            foreach (var p in new[] { "_Shallow", "_Deep" }) { var c = waterMat.GetColor(p); list.Add(new DayLight.Swatch { material = waterMat, property = p, day = c, evening = new Color(c.r * 0.28f, c.g * 0.3f, c.b * 0.42f, c.a) }); }
            list.Add(new DayLight.Swatch { material = waterMat, property = "_Sky", day = waterMat.GetColor("_Sky"), evening = new Color(0.34f, 0.33f, 0.44f) });
            return list.ToArray();
        }

        static int lanternSpots, lanternPapers;

        /// <summary>A fire in an open bowl lights what stands round it after dark like any lantern. (A forge's flame has its coals for that.)</summary>
        static bool Bowl(MeshRenderer mr) { var g = mr.GetComponentInParent<LODGroup>(); return g != null && (g.name.StartsWith("campBrazier") || g.name.StartsWith("postCresset") || g.name.StartsWith("beastFireBasket")); }

        /// <summary>Where a tile's lanterns hang, from the glowing paper in its near models, those within 2 m of each other as one.</summary>
        static void LanternTile(UnityEngine.SceneManagement.Scene scene)
        {
            var papers = new List<Vector3>();
            foreach (var root in scene.GetRootGameObjects())
                foreach (var mr in root.GetComponentsInChildren<MeshRenderer>(true))
                {
                    var mats = mr.sharedMaterials; Mesh mesh = null; Vector3[] verts = null;
                    for (int i = 0; i < mats.Length; i++)
                    {
                        if (mats[i] == null || !mats[i].name.StartsWith("glow_") && !(mats[i].name == "own_flame" && Bowl(mr))) continue;
                        if (mesh == null) { mesh = mr.GetComponent<MeshFilter>().sharedMesh; verts = mesh.vertices; }
                        if (i >= mesh.subMeshCount) continue;
                        // The paper's corners gathered into lanterns: no two hang within half a metre.
                        var sums = new List<Vector4>();
                        foreach (var t in mesh.GetTriangles(i))
                        {
                            var p = mr.transform.TransformPoint(verts[t]); int k = 0;
                            for (; k < sums.Count; k++) if (((Vector3)sums[k] / sums[k].w - p).sqrMagnitude < 0.25f) break;
                            var add = new Vector4(p.x, p.y, p.z, 1f);
                            if (k == sums.Count) sums.Add(add); else sums[k] += add;
                        }
                        // A forge's coals lie deep in its mouth. From in there the light only caught the edges of the bricks round it, as if the joints burned: it is given from a step before the mouth. Its two red lanterns keep theirs.
                        var hearth = mr.GetComponentInParent<LODGroup>(); var before = hearth != null && hearth.name.StartsWith("artifactForge") && mats[i].name.StartsWith("glow_ffa040") ? hearth.transform.rotation * new Vector3(0f, 0.3f, 1.5f) : Vector3.zero;
                        foreach (var s in sums) papers.Add((Vector3)s / s.w + before);
                    }
                }
            if (papers.Count == 0) return;
            var spots = new List<Vector4>(); // sums, with how many
            foreach (var p in papers)
            {
                int k = 0;
                for (; k < spots.Count; k++) if (((Vector3)spots[k] / spots[k].w - p).sqrMagnitude < 4f) break;
                var add = new Vector4(p.x, p.y, p.z, 1f);
                if (k == spots.Count) spots.Add(add); else spots[k] += add;
            }
            for (int i = 0; i < spots.Count; i++) { var s = spots[i]; spots[i] = new Vector4(s.x / s.w, s.y / s.w - 0.25f, s.z / s.w, s.w); }
            new GameObject("Lanterns").AddComponent<LanternSet>().at = spots.ToArray();
            lanternSpots += spots.Count; lanternPapers += papers.Count;
        }

        /// <summary>
        /// What the drawing presets need: post-processing data (without it no grade or glow is drawn at all), any
        /// number of lights on one big mesh (Forward+), and on High, shadows to 120 m and soft contact shade.
        /// </summary>
        static void Pipeline()
        {
            lanternSpots = lanternPapers = 0;
            var post = AssetDatabase.LoadAssetAtPath<PostProcessData>("Packages/com.unity.render-pipelines.universal/Runtime/Data/PostProcessData.asset");
            foreach (var name in new[] { "URP-High", "URP-Lighter" })
            {
                var data = AssetDatabase.LoadAssetAtPath<UniversalRendererData>("Assets/Settings/" + name + "-Renderer.asset");
                if (data == null) { report.Add("  no renderer " + name); continue; }
                if (data.postProcessData == null) data.postProcessData = post;
                data.renderingMode = RenderingMode.ForwardPlus;
                // Distances are kept straight after the solid world: later, the water would read the frame before its banks, and the ink would
                // draw a line round every blade of grass.
                data.copyDepthMode = CopyDepthMode.AfterOpaques;
                var asset = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>("Assets/Settings/" + name + ".asset");
                if (asset != null) { asset.supportsCameraDepthTexture = true; EditorUtility.SetDirty(asset); }
                if (name == "URP-High") ContactShade(data);
                AirPass(data); // the mist and the far hills (LandMist.cs)
                data.SetDirty();
                EditorUtility.SetDirty(data);
            }
            var high = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>("Assets/Settings/URP-High.asset");
            if (high != null) { high.shadowDistance = 120f; high.supportsCameraOpaqueTexture = true; EditorUtility.SetDirty(high); } // the solid world's picture, for the water to show the banks
            AssetDatabase.SaveAssets();
        }

        static void ContactShade(UniversalRendererData data)
        {
            ScriptableRendererFeature ao = null;
            foreach (var f in data.rendererFeatures) if (f != null && f.GetType().Name == "ScreenSpaceAmbientOcclusion") ao = f;
            bool fresh = ao == null;
            if (fresh)
            {
                ao = (ScriptableRendererFeature)ScriptableObject.CreateInstance(typeof(UniversalRendererData).Assembly.GetType("UnityEngine.Rendering.Universal.ScreenSpaceAmbientOcclusion"));
                ao.name = "Contact shade"; Feature(data, ao);
            }
            // From the depth already drawn, after the solid things: no second drawing of the town. Half size.
            var s = new SerializedObject(ao);
            s.FindProperty("m_Settings.AfterOpaque").boolValue = true;
            s.FindProperty("m_Settings.Downsample").boolValue = true;
            s.FindProperty("m_Settings.Source").enumValueIndex = 0;
            s.FindProperty("m_Settings.Intensity").floatValue = 0.45f;
            s.FindProperty("m_Settings.Radius").floatValue = 0.3f;
            s.FindProperty("m_Settings.Falloff").floatValue = 90f;
            s.ApplyModifiedPropertiesWithoutUndo();
            ao.Create();
            EditorUtility.SetDirty(ao);
        }
    }
}
