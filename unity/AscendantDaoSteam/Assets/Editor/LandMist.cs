// Where mist can lie: the height of the low ground round every place in the world, and how much of a hollow it is, as one
// picture (Shaders/Air.shader). A valley's mist has a flat top at about the height of the valley's own floor, so the
// picture is of floors, not of the ground: the lowest ground near by, smoothed.
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const int MistNear = 4, MistRound = 34; // points of the rough world, 16 m each: what counts as near by, and as round about
        const float HollowFull = 38f;           // metres below what lies round about: a hollow that holds all the mist there is

        static Texture2D MistFloor()
        {
            var w = Lands.World; int n = w.W * w.H; var floor = new Vector4[n]; var about = new Vector4[n];
            for (int j = 0; j < w.H; j++)
                for (int i = 0; i < w.W; i++)
                {
                    float least = float.MaxValue;
                    for (int dj = -MistNear; dj <= MistNear; dj += 2) for (int di = -MistNear; di <= MistNear; di += 2) least = Mathf.Min(least, w.height[Mathf.Clamp(j + dj, 0, w.H - 1) * w.W + Mathf.Clamp(i + di, 0, w.W - 1)]);
                    floor[j * w.W + i].x = Mathf.Max(0f, least); about[j * w.W + i].x = Mathf.Max(0f, w.height[j * w.W + i]);
                }
            for (int pass = 0; pass < 2; pass++)
            {
                Soften(floor, w.W, w.H, 1, w.W, MistNear); Soften(floor, w.H, w.W, w.W, 1, MistNear);
                Soften(about, w.W, w.H, 1, w.W, MistRound); Soften(about, w.H, w.W, w.W, 1, MistRound);
            }
            var tex = new Texture2D(w.W, w.H, TextureFormat.RGBAHalf, false, true) { name = "Land floor", wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear }; var px = new Color[n];
            for (int j = 0; j < w.H; j++)
                for (int i = 0; i < w.W; i++) // rows written backwards, as in PutTints
                { int k = j * w.W + (w.W - 1 - i); px[j * w.W + i] = new Color(floor[k].x, Mathf.SmoothStep(0, 1, (about[k].x - floor[k].x) / HollowFull), 0f, 1f); }
            tex.SetPixels(px); tex.Apply(false, true); AssetDatabase.CreateAsset(tex, WorldDir + "Land floor.asset"); return tex;
        }

        /// <summary>The ink lines drawn on the solid world before the water goes over it; the paper stays last (Shaders/Ink.shader).</summary>
        static void InkPass(UniversalRendererData data)
        {
            var mat = AssetDatabase.LoadAssetAtPath<Material>("Assets/Settings/Ink.mat"); if (mat == null) return;
            foreach (var f in data.rendererFeatures) if (f != null && f.name == "Ink lines") return;
            foreach (var f in data.rendererFeatures) { var p = f as FullScreenPassRendererFeature; if (p != null && p.name == "Ink") { p.requirements = ScriptableRenderPassInput.None; EditorUtility.SetDirty(p); } }
            var ink = ScriptableObject.CreateInstance<FullScreenPassRendererFeature>(); ink.name = "Ink lines"; ink.passMaterial = mat; ink.passIndex = 1;
            ink.injectionPoint = FullScreenPassRendererFeature.InjectionPoint.BeforeRenderingTransparents; ink.requirements = ScriptableRenderPassInput.Depth; ink.fetchColorBuffer = false;
            Feature(data, ink);
        }

        /// <summary>The air drawn over the picture in both drawing levels, under the paper.</summary>
        static void AirPass(UniversalRendererData data)
        {
            const string At = "Assets/Settings/Air.mat"; var mat = AssetDatabase.LoadAssetAtPath<Material>(At);
            if (mat == null) { mat = new Material(Shader.Find("AscendantDao/Air")) { name = "Air" }; AssetDatabase.CreateAsset(mat, At); }
            InkPass(data);
            foreach (var f in data.rendererFeatures) if (f != null && f.name == "Air") return;
            var air = ScriptableObject.CreateInstance<FullScreenPassRendererFeature>(); air.name = "Air"; air.passMaterial = mat;
            air.injectionPoint = FullScreenPassRendererFeature.InjectionPoint.BeforeRenderingPostProcessing; air.requirements = ScriptableRenderPassInput.Depth; air.fetchColorBuffer = false;
            Feature(data, air);
        }

        /// <summary>One more drawing step of a renderer, kept in its asset.</summary>
        static void Feature(UniversalRendererData data, ScriptableRendererFeature f)
        {
            AssetDatabase.AddObjectToAsset(f, data); data.rendererFeatures.Add(f);
            var so = new SerializedObject(data); so.Update(); var map = so.FindProperty("m_RendererFeatureMap");
            string guid; long id; AssetDatabase.TryGetGUIDAndLocalFileIdentifier(f, out guid, out id);
            map.InsertArrayElementAtIndex(map.arraySize); map.GetArrayElementAtIndex(map.arraySize - 1).longValue = id; so.ApplyModifiedPropertiesWithoutUndo(); f.Create();
        }
    }
}
