// The later regions' own pieces (art/blender/steamkit/build.py --set) each wear a small sheet of their region's, in place of the
// shared one, which is full: material steamKit_<set>, texture steamKit_<set>.png, where each colour lies on it in
// art/models/steam/kit/sets/<set>.json. A piece still has one sheet, so it costs no more to draw; and today's pieces and
// their sheet are left as they were. A region that changes the kits' colours or lies under snow (LandLook.cs) gets its own copy.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string SheetPrefix = "steamKit_";

        static bool sharedSheets; // while the rooms every land shares are made (LandBuild.cs): the sheets as they were drawn, or they would wear the colours of whichever land was built last

        /// <summary>The sheets made so far are let go, so the land's own are made next, from the material and the snow it has by then.</summary>
        static void DropSheets() { foreach (var name in new List<string>(mmMats.Keys)) if (name.StartsWith(SheetPrefix)) mmMats.Remove(name); }

        static Material SheetMaterial(string name)
        {
            string src = KitModels + name + ".png", list = "../../art/models/steam/kit/sets/" + name.Substring(SheetPrefix.Length) + ".json";
            if (!File.Exists(src) || !File.Exists(list)) { if (report != null) report.Add("    no sheet for " + name + ": build the kit with --set " + name.Substring(SheetPrefix.Length)); return null; }
            bool own = !sharedSheets && land != null && land.plan != null && land.plan["colours"] != null;
            string tex = own ? Out + name + ".png" : src, path = own ? Out + name + ".mat" : KitStreet.Built + name + ".mat";
            if (own) RecolourSheet(src, JsonValue.Parse(File.ReadAllText(list))["materials"], tex);
            var m = new Material(kitMat) { name = name }; // its shader, its gloss, and the snow the region gave the shared one
            m.SetTexture("_BaseMap", AssetDatabase.LoadAssetAtPath<Texture2D>(tex));
            m.SetTexture("_EmissionMap", KitStreet.WindowGlow(src, list, KitStreet.Built + name + "Glow.png"));
            var was = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (was != null) { was.shader = m.shader; was.CopyPropertiesFromMaterial(m); was.shaderKeywords = m.shaderKeywords; Object.DestroyImmediate(m); m = was; EditorUtility.SetDirty(m); }
            else AssetDatabase.CreateAsset(m, path);
            mmMats[name] = m;
            return m;
        }
    }
}
