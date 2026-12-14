// One-time project setup in batch mode: URP with two drawing presets, linear colour, and the model
// masters imported with URP materials.
//   Unity.exe -batchmode -projectPath AscendantDaoSteam -executeMethod AscendantDao.EditorTools.ProjectSetup.Run -quit
using System.IO;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace AscendantDao.EditorTools
{
    public static class ProjectSetup
    {
        const string Dir = "Assets/Settings";

        public static void Run()
        {
            Directory.CreateDirectory(Dir);
            var high = MakePipeline("High", shadowDistance: 90, cascades: 4, shadowRes: 2048, msaa: 4, renderScale: 1f, softShadows: true);
            var light = MakePipeline("Lighter", shadowDistance: 45, cascades: 1, shadowRes: 1024, msaa: 1, renderScale: 0.8f, softShadows: false);
            GraphicsSettings.defaultRenderPipeline = high;
            AddInk("High");
            AddInk("Lighter");
            SetQualityLevels(high, light);
            PlayerSettings.colorSpace = ColorSpace.Linear;
            PlayerSettings.companyName = "Ascendant Dao";
            PlayerSettings.productName = "Ascendant Dao (Steam prototype)";
            PlayerSettings.runInBackground = true;
            PlayerSettings.resizableWindow = true;
            PlayerSettings.fullScreenMode = FullScreenMode.Windowed;
            PlayerSettings.defaultScreenWidth = 1600;
            PlayerSettings.defaultScreenHeight = 900;
            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.StandaloneWindows64, false);
            PlayerSettings.SetGraphicsAPIs(BuildTarget.StandaloneWindows64, new[] { UnityEngine.Rendering.GraphicsDeviceType.Direct3D11 });
            AssetDatabase.SaveAssets();
            // The models were imported before URP was on: import them again so their materials are URP's.
            if (AssetDatabase.IsValidFolder("Assets/Models"))
                AssetDatabase.ImportAsset("Assets/Models", ImportAssetOptions.ImportRecursive | ImportAssetOptions.ForceUpdate);
            AssetDatabase.SaveAssets();
            Debug.Log("[Setup] URP High and Lighter, linear colour, D3D11, models reimported");
        }

/// <summary>The web walk's ink lines (Shaders/Ink.shader), over the finished frame, in both drawing levels.</summary>
        static void AddInk(string level)
        {
            var data = AssetDatabase.LoadAssetAtPath<UniversalRendererData>(Dir + "/URP-" + level + "-Renderer.asset");
            if (data == null) return;
            var matPath = Dir + "/Ink.mat";
            var mat = AssetDatabase.LoadAssetAtPath<Material>(matPath);
            if (mat == null) { mat = new Material(Shader.Find("AscendantDao/Ink")) { name = "Ink" }; AssetDatabase.CreateAsset(mat, matPath); }
            foreach (var f in data.rendererFeatures) if (f is FullScreenPassRendererFeature) return;
            var ink = ScriptableObject.CreateInstance<FullScreenPassRendererFeature>();
            ink.name = "Ink";
            ink.passMaterial = mat;
            ink.injectionPoint = FullScreenPassRendererFeature.InjectionPoint.AfterRenderingPostProcessing;
            ink.requirements = ScriptableRenderPassInput.Depth;
            ink.fetchColorBuffer = true;
            AssetDatabase.AddObjectToAsset(ink, data);
            data.rendererFeatures.Add(ink);
            var so = new SerializedObject(data);
            var map = so.FindProperty("m_RendererFeatureMap");
            if (map != null)
            {
                long id; string guid;
                AssetDatabase.TryGetGUIDAndLocalFileIdentifier(ink, out guid, out id);
                map.InsertArrayElementAtIndex(map.arraySize);
                map.GetArrayElementAtIndex(map.arraySize - 1).longValue = id;
                so.ApplyModifiedPropertiesWithoutUndo();
            }
            data.SetDirty();
            EditorUtility.SetDirty(data);
        }

        static UniversalRenderPipelineAsset MakePipeline(string name, float shadowDistance, int cascades, int shadowRes, int msaa, float renderScale, bool softShadows)
        {
            var path = Dir + "/URP-" + name + ".asset";
            var existing = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(path);
            if (existing != null) return existing;
            var rendererData = ScriptableObject.CreateInstance<UniversalRendererData>();
            AssetDatabase.CreateAsset(rendererData, Dir + "/URP-" + name + "-Renderer.asset");
            var asset = UniversalRenderPipelineAsset.Create(rendererData);
            asset.shadowDistance = shadowDistance;
            asset.shadowCascadeCount = cascades;
            asset.msaaSampleCount = msaa;
            asset.renderScale = renderScale;
            asset.supportsHDR = true;
            asset.mainLightShadowmapResolution = shadowRes;
            AssetDatabase.CreateAsset(asset, path);
            var so = new SerializedObject(asset);
            var soft = so.FindProperty("m_SoftShadowsSupported");
            if (soft != null) soft.boolValue = softShadows;
            var add = so.FindProperty("m_AdditionalLightsRenderingMode");
            if (add != null) add.intValue = 1; // per pixel: the interiors' lanterns
            so.ApplyModifiedPropertiesWithoutUndo();
            return asset;
        }

        static void SetQualityLevels(RenderPipelineAsset high, RenderPipelineAsset light)
        {
            var qs = new SerializedObject(AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/QualitySettings.asset")[0]);
            var levels = qs.FindProperty("m_QualitySettings");
            while (levels.arraySize < 2) levels.InsertArrayElementAtIndex(levels.arraySize);
            while (levels.arraySize > 2) levels.DeleteArrayElementAtIndex(levels.arraySize - 1);
            Level(levels.GetArrayElementAtIndex(0), "High", high, lodBias: 2f, vsync: 1, aniso: 2);
            Level(levels.GetArrayElementAtIndex(1), "Lighter", light, lodBias: 0.8f, vsync: 1, aniso: 0);
            qs.FindProperty("m_CurrentQuality").intValue = 0;
            var perPlatform = qs.FindProperty("m_PerPlatformDefaultQuality");
            if (perPlatform != null)
                for (int i = 0; i < perPlatform.arraySize; i++)
                {
                    var e = perPlatform.GetArrayElementAtIndex(i);
                    var v = e.FindPropertyRelative("second");
                    if (v != null) v.intValue = 0;
                }
            qs.ApplyModifiedPropertiesWithoutUndo();
        }

        static void Level(SerializedProperty l, string name, RenderPipelineAsset rp, float lodBias, int vsync, int aniso)
        {
            l.FindPropertyRelative("name").stringValue = name;
            l.FindPropertyRelative("customRenderPipeline").objectReferenceValue = rp;
            l.FindPropertyRelative("lodBias").floatValue = lodBias;
            l.FindPropertyRelative("vSyncCount").intValue = vsync;
            l.FindPropertyRelative("anisotropicTextures").intValue = aniso;
            // Lower limits split the player's shoulders and stretch the embroidered hem.
            l.FindPropertyRelative("skinWeights").intValue = (int)SkinWeights.FourBones;
            var tex = l.FindPropertyRelative("globalTextureMipmapLimit") ?? l.FindPropertyRelative("textureQuality");
            if (tex != null) tex.intValue = name == "High" ? 0 : 1;
        }
    }
}
