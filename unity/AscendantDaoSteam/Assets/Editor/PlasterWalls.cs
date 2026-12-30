// The plaster of every land wears its own shader (Shaders/Plaster.shader): the marks no longer lie the same on every wall.
// The materials are shared by all the lands, so this changes them where they are and no land has to be built again.
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class PlasterWalls
    {
        public const string Wears = "AscendantDao/Plaster", Before = "Universal Render Pipeline/Lit";
        const string Folder = "Assets/World/Materials/MaterialMaker/plaster";

        /// <summary>On every plaster there is: the plain one, the tinted and the worn. The pack calls it too (BuildPlayer.WorldTo). Says how many it changed.</summary>
        [MenuItem("Ascendant Dao/World/Plaster: every wall its own marks")]
        public static void Put() { Give(Wears); }

        /// <summary>Back to one picture side by side, for good. In the game, to compare: -sameplaster.</summary>
        [MenuItem("Ascendant Dao/World/Plaster: as it was")]
        public static void Back() { Give(Before); }

        static void Give(string name)
        {
            var shader = Shader.Find(name); if (shader == null || !shader.isSupported) { Debug.LogError("[Plaster] no shader " + name + ": nothing changed"); return; }
            int all = 0, n = 0;
            foreach (var guid in AssetDatabase.FindAssets("t:Material", new[] { Folder }))
            {
                var m = AssetDatabase.LoadAssetAtPath<Material>(AssetDatabase.GUIDToAssetPath(guid)); if (m == null) continue; all++;
                if (m.shader == shader) continue; m.shader = shader; EditorUtility.SetDirty(m); n++; // same properties, same keywords
            }
            AssetDatabase.SaveAssets(); Debug.Log("[Plaster] " + name + ": " + n + " of " + all + " materials changed");
        }
    }
}
