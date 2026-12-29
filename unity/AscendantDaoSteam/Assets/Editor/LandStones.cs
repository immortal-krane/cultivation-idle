// The stones in a mine's yard where the land is dry, burnt or cold. The usual stone (nature/rock3) has moss painted all over its foot, so there it
// wears a copy of its own picture with the moss turned to stone, in the colour of the rock the mine is cut into (art/blender/steamkit/mouths.py).
// Everywhere else the stone keeps its look. A land that is not named here has the usual ones in its yards too.
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string DryRock = "nature/rock3Dry"; // no model of its own: nature/rock3 in another material (PlantOf)
        static readonly Dictionary<string, string> mineRock = new Dictionary<string, string> { { "redDust", "98503a" }, { "emberWastes", "453d39" }, { "fallenBattlefield", "57504e" }, { "kunlun", "958d7a" }, { "frostpeak", "74808a" } };

        /// <summary>The same stone on the same spot, dry where the land is.</summary>
        static void DryIn(Plant p) { if (p.model == "nature/rock3" && mineRock.ContainsKey(land.id)) p.model = DryRock; }

        /// <summary>A material of the land's own for its dry stones, in the land's folder, so that no other land's change.</summary>
        static void DryStones(Material[] mats)
        {
            string hex; if (!mineRock.TryGetValue(land.id, out hex)) return; var c = Hex(hex);
            for (int i = 0; i < mats.Length; i++)
            {
                if (mats[i] == null || !mats[i].HasProperty("_BaseMap") || mats[i].GetTexture("_BaseMap") == null) { report.Add("    THE DRY STONES HAVE NO PICTURE TO DRY"); continue; }
                string dir = Out + "Stones"; if (!AssetDatabase.IsValidFolder(dir)) AssetDatabase.CreateFolder(Out.TrimEnd('/'), "Stones");
                string path = dir + "/dry " + i + ".mat"; var m = AssetDatabase.LoadAssetAtPath<Material>(path); if (m == null) { m = new Material(mats[i]); AssetDatabase.CreateAsset(m, path); } else { m.shader = mats[i].shader; m.CopyPropertiesFromMaterial(mats[i]); }
                m.SetTexture("_BaseMap", DryPicture(mats[i].GetTexture("_BaseMap"))); m.SetColor("_BaseColor", new Color(c.r / DryMean, c.g / DryMean, c.b / DryMean, 1f)); EditorUtility.SetDirty(m); mats[i] = m;
            }
        }
        const float DryMean = 188f / 255f; // the mean of the dried picture where the stone wears it

        /// <summary>The stone's picture without its moss: grey, and lighter where the dark moss lay, with a soft edge between the two. Made once.</summary>
        static Texture2D DryPicture(Texture src)
        {
            string from = AssetDatabase.GetAssetPath(src), to = PlantMats + Path.GetFileNameWithoutExtension(from) + " dry.png";
            if (!File.Exists(to))
            {
                var t = new Texture2D(2, 2, TextureFormat.RGBA32, false); t.LoadImage(File.ReadAllBytes(from)); int w = t.width, h = t.height; var px = t.GetPixels32(); var moss = new float[px.Length];
                for (int i = 0; i < px.Length; i++) moss[i] = Mathf.Clamp01((px[i].g - Mathf.Max(px[i].r, px[i].b) - 2f) / 14f);
                moss = SoftLine(SoftLine(moss, w, h, true), w, h, false);
                for (int i = 0; i < px.Length; i++)
                {
                    float light = 0.3f * px[i].r + 0.59f * px[i].g + 0.11f * px[i].b; byte v = (byte)Mathf.Clamp(190f + (light * (1f + 0.65f * moss[i]) - 106f) * 0.9f, 0f, 255f); px[i] = new Color32(v, v, v, 255);
                }
                t.SetPixels32(px); File.WriteAllBytes(to, t.EncodeToPNG()); Object.DestroyImmediate(t); AssetDatabase.ImportAsset(to);
                var ti = (TextureImporter)AssetImporter.GetAtPath(to); ti.maxTextureSize = 1024; ti.mipmapEnabled = true; ti.textureCompression = TextureImporterCompression.CompressedHQ; ti.SaveAndReimport();
            }
            return AssetDatabase.LoadAssetAtPath<Texture2D>(to);
        }
        /// <summary>The mean over 10 pixels to each side, along the rows or down the columns.</summary>
        static float[] SoftLine(float[] a, int w, int h, bool rows)
        {
            const int R = 10; var o = new float[a.Length]; int len = rows ? w : h, lines = rows ? h : w;
            for (int q = 0; q < lines; q++)
            {
                float sum = 0f; System.Func<int, int> at = n => rows ? q * w + n : n * w + q;
                for (int k = -R; k < len; k++) { if (k + R < len) sum += a[at(k + R)]; if (k - R - 1 >= 0) sum -= a[at(k - R - 1)]; if (k >= 0) o[at(k)] = sum / (Mathf.Min(len - 1, k + R) - Mathf.Max(0, k - R) + 1); }
            }
            return o;
        }
    }
}
