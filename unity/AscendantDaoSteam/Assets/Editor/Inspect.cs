// Batch-mode look at how the models came in: shader, render queue, keywords, textures.
using System.IO;
using System.Text;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class Inspect
    {
        public static void Reimport()
        {
            AssetDatabase.ImportAsset("Assets/Models", ImportAssetOptions.ImportRecursive | ImportAssetOptions.ForceUpdate);
            AssetDatabase.SaveAssets();
            Models();
        }

        public static void Models()
        {
            var sb = new StringBuilder();
            foreach (var path in new[] { "Assets/Models/buildings/restaurant.gltf", "Assets/Models/player-male.gltf", "Assets/Models/trees/greenPine.gltf" })
            {
                sb.AppendLine(path + " importer " + AssetImporter.GetAtPath(path)?.GetType().Name);
                foreach (var o in AssetDatabase.LoadAllAssetsAtPath(path))
                {
                    if (o is Material m)
                    {
                        sb.AppendLine("  material " + m.name + ": shader " + (m.shader ? m.shader.name : "null") + " supported " + (m.shader && m.shader.isSupported) + " queue " + m.renderQueue + " passes " + m.passCount + " keywords " + string.Join(" ", m.shaderKeywords));
                        if (m.HasProperty("baseColorFactor")) sb.AppendLine("    baseColorFactor " + m.GetColor("baseColorFactor"));
                        foreach (var p in m.GetTexturePropertyNames())
                        {
                            var tex = m.GetTexture(p) as Texture2D;
                            if (tex == null) continue;
                            var tp = AssetDatabase.GetAssetPath(tex);
                            var ti = AssetImporter.GetAtPath(tp) as TextureImporter;
                            sb.AppendLine("    " + p + " = " + tp + " " + tex.width + "x" + tex.height + " " + tex.format + (ti != null ? " type " + ti.textureType + " sRGB " + ti.sRGBTexture + " PC " + ti.GetAutomaticFormat("Standalone") : ""));
                        }
                        if (m.HasProperty("_BaseColor")) sb.AppendLine("    _BaseColor " + m.GetColor("_BaseColor"));
                    }
                    if (o is Texture2D t) sb.AppendLine("  texture " + t.name + " " + t.width + "x" + t.height + " " + t.format);
                }
            }
            sb.AppendLine("pipeline " + UnityEngine.Rendering.GraphicsSettings.defaultRenderPipeline + " current quality pipeline " + QualitySettings.renderPipeline);
            File.WriteAllText("../out/inspect.txt", sb.ToString());
        }
    }
}
