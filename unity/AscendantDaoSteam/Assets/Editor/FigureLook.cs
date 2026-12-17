// People and beasts in their own shader (Shaders/Figure.shader) instead of the one their files come in with.
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    internal static class FigureLook
    {
        const string Dir = "Assets/World/Materials/Figures/";

        /// <summary>The same picture and tint in the figures' shader; the material itself if it is not a plain solid one.</summary>
        internal static Material Take(Material src)
        {
            var shader = Shader.Find("AscendantDao/Figure");
            if (src == null || shader == null || src.shader == shader || !src.HasProperty("baseColorTexture") || src.renderQueue >= 2450) return src;
            var m = new Material(shader) { name = src.name, enableInstancing = true };
            m.SetTexture("_BaseMap", src.GetTexture("baseColorTexture")); m.SetTextureScale("_BaseMap", src.GetTextureScale("baseColorTexture")); m.SetTextureOffset("_BaseMap", src.GetTextureOffset("baseColorTexture"));
            if (src.HasProperty("baseColorFactor")) m.SetColor("_BaseColor", src.GetColor("baseColorFactor"));
            m.SetFloat("_Cull", 0f); m.SetFloat("_Metallic", 0f); m.SetFloat("_Smoothness", 0f); return m;
        }

        /// <summary>Every solid part of a figure, each material kept once on disk under the model's name.</summary>
        internal static void Dress(GameObject figure, string model)
        {
            foreach (var r in figure.GetComponentsInChildren<Renderer>(true))
            {
                var own = r.sharedMaterials; bool changed = false;
                for (int i = 0; i < own.Length; i++)
                {
                    var m = Take(own[i]); if (m == own[i]) continue;
                    System.IO.Directory.CreateDirectory(Dir); string path = Dir + model.Replace('/', ' ') + " " + string.Join("_", own[i].name.Split(System.IO.Path.GetInvalidFileNameChars())) + ".mat";
                    var was = AssetDatabase.LoadAssetAtPath<Material>(path);
                    if (was == null) AssetDatabase.CreateAsset(m, path);
                    else { string name = was.name; EditorUtility.CopySerialized(m, was); was.name = name; EditorUtility.SetDirty(was); Object.DestroyImmediate(m); m = was; }
                    own[i] = m; changed = true;
                }
                if (changed) r.sharedMaterials = own;
            }
        }
    }
}
