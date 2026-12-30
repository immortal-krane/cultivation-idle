// Gives the Azure Foothills' ground the two pictures of the grass trial (Scripts/Game/Turf.cs), when they are there. They are made by hand from a
// bought photo (unity/tools/turf.mjs) and never leave this PC but inside a packed game: on a PC without them the ground is what it was.
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class TurfTrial
    {
        const string Land = "azureFoothills", Grain = "Assets/World/Bought/turf.png", Bumps = "Assets/World/Bought/turfNormal.png";

        public static void Put(Material ground, string land, List<string> report)
        {
            if (land != Land) return; // the owner agreed to Cloudrest only
            var grain = Read(Grain, false); var bumps = Read(Bumps, true);
            if (grain == null) { report.Add("Grass trial: LEFT OUT, no " + Grain + "; the grass is as it was"); return; }
            ground.SetTexture("_Turf", grain); if (bumps != null) ground.SetTexture("_TurfNormal", bumps);
            report.Add("Grass trial: " + Grain + " is on the ground round Cloudrest" + (bumps == null ? ", without its bumps: no " + Bumps : "") + " (off: Turf.Strength 0)");
        }

        static Texture2D Read(string path, bool normal)
        {
            var i = AssetImporter.GetAtPath(path) as TextureImporter; if (i == null) return null;
            i.textureType = normal ? TextureImporterType.NormalMap : TextureImporterType.Default; i.sRGBTexture = false; i.wrapMode = TextureWrapMode.Repeat; i.mipmapEnabled = true; i.maxTextureSize = 1024; i.textureCompression = TextureImporterCompression.CompressedHQ;
            i.SaveAndReimport(); return AssetDatabase.LoadAssetAtPath<Texture2D>(path);
        }
    }
}
