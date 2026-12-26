using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    /// <summary>The surfaces art/blender/steamkit/hotworks.py asks for on a near model: fire, coals, glass that shines, and rock under ash.</summary>
    public static partial class FoothillsBuilder
    {
        static bool Hotwork(string name) { return name == "own_flame" || name == "own_coals" || name.StartsWith("own_glass_") || name.StartsWith("own_ashRock_") || name == "own_cliffRock"; }

        static Material HotMaterial(string name)
        {
            bool fire = name == "own_flame" || name == "own_coals", glass = name.StartsWith("own_glass_");
            System.IO.Directory.CreateDirectory(MMDir + "own"); string path = MMDir + "own/" + name + ".mat"; var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(Shader.Find(fire ? "AscendantDao/Fire" : glass ? "Universal Render Pipeline/Lit" : "AscendantDao/Crag")); AssetDatabase.CreateAsset(m, path); }
            if (name == "own_cliffRock") m.SetFloat("_Cliff", 1f); // the very rock of the land's cliffs
            else if (fire) { m.SetFloat("_Still", name == "own_coals" ? 1f : 0f); m.SetFloat("_Bright", name == "own_coals" ? 1.35f : 1.7f); }
            else
            {
                Color c; ColorUtility.TryParseHtmlString("#" + name.Substring(name.LastIndexOf('_') + 1), out c); m.SetColor("_BaseColor", c);
                if (glass) { m.SetFloat("_Smoothness", 0.88f); m.SetFloat("_Metallic", 0f); }
                else { m.SetColor("_Second", new Color(c.r * 0.72f, c.g * 0.7f, c.b * 0.7f)); m.SetColor("_Moss", Color.Lerp(c, new Color(0.72f, 0.7f, 0.66f), 0.55f)); } // where moss would hold elsewhere, ash lies
            }
            EditorUtility.SetDirty(m); mmMats[name] = m; return m;
        }
    }
}
