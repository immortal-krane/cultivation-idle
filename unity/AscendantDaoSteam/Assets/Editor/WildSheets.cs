// The two sheets of plant pictures of a region (FoothillsWildsDraw.cs), made a third as large: BC7, which keeps a colour, a direction and a soft
// edge apart in every 4 x 4 square. Unity only presses a sheet with smaller copies when both its sides are a power of two, and says so once in the
// log and goes on without: so a sheet is as high as the next power of two, its last rows empty, and the shader is told how many rows there are.
//
//   PressSheets()   for the regions built before that: reads each sheet back as it lies, presses it and puts it in its place. No region is built.
//     Unity.exe -batchmode -quit -projectPath AscendantDaoSteam -executeMethod AscendantDao.EditorTools.FoothillsBuilder.PressSheets -logFile ...
//     (not with -nographics: the card reads the sheets back). In the open editor: the menu Ascendant Dao > Press the plant sheets.
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const int PictureSide = 128;

        /// <summary>How many rows of pictures a sheet is high, the empty ones too.</summary>
        static int SheetRows(int rows) { return Mathf.NextPowerOfTwo(rows); }

        /// <summary>Nothing in it yet, in any of its copies.</summary>
        static void Blank(Texture2D t) { for (int m = 0; m < t.mipmapCount; m++) { var all = t.GetPixelData<Color32>(m); for (int i = 0; i < all.Length; i++) all[i] = default; } }

        /// <summary>Pressed, or said loudly that it was not: it would cost four times the memory and nobody would see why.</summary>
        static bool Press(Texture2D t)
        {
            t.Apply(false); EditorUtility.CompressTexture(t, TextureFormat.BC7, UnityEditor.TextureCompressionQuality.Normal);
            bool done = t.format == TextureFormat.BC7; if (!done) Debug.LogError("[Sheets] " + t.name + " could not be pressed: " + t.width + " x " + t.height + ", still " + t.format);
            return done;
        }

        [MenuItem("Ascendant Dao/Press the plant sheets")]
        public static void PressSheets()
        {
            if (SystemInfo.graphicsDeviceType == GraphicsDeviceType.Null) { Debug.LogError("[Sheets] needs the graphics card: run it without -nographics"); return; }
            int done = 0, left = 0, failed = 0;
            foreach (var dir in Directory.GetDirectories(Built))
            {
                string at = dir.Replace('\\', '/') + "/Wilds/"; var look = AssetDatabase.LoadAssetAtPath<Material>(at + "Wild far.mat"); if (look == null) continue;
                var old = new[] { look.GetTexture("_BaseMap") as Texture2D, look.GetTexture("_Normals") as Texture2D }; var paths = new[] { at + "Pictures.asset", at + "Directions.asset" };
                if (old[0] == null || old[1] == null) { failed++; Debug.LogError("[Sheets] " + at + ": a sheet is missing"); continue; }
                if (old[0].format == TextureFormat.BC7 && old[1].format == TextureFormat.BC7) { left++; continue; }
                // Both are made ready before either is put in its place.
                var made = new Texture2D[2]; bool good = true; for (int k = 0; k < 2 && good; k++) { made[k] = Again(old[k], k == 0); good = made[k] != null; }
                if (!good || made[0].height != made[1].height) { failed++; Debug.LogError("[Sheets] " + at + ": left as it was"); foreach (var t in made) if (t != null) Object.DestroyImmediate(t); continue; }
                for (int k = 0; k < 2; k++) { made[k].Apply(false, true); AssetDatabase.CreateAsset(made[k], paths[k]); }
                look.SetTexture("_BaseMap", made[0]); look.SetTexture("_Normals", made[1]); look.SetFloat("_Rows", made[0].height / PictureSide); EditorUtility.SetDirty(look); AssetDatabase.SaveAssets();
                // What lies on the disk now, not what was meant.
                foreach (var p in paths) { AssetDatabase.ImportAsset(p, ImportAssetOptions.ForceUpdate); var t = AssetDatabase.LoadAssetAtPath<Texture2D>(p); if (t == null || t.format != TextureFormat.BC7 || t.isReadable || new FileInfo(p).Length > 60000000) { good = false; Debug.LogError("[Sheets] " + p + " is not as it should be: build this region again"); } }
                if (good) { done++; Debug.Log("[Sheets] " + at + " pressed, " + look.GetFloat("_Rows") + " rows"); } else failed++;
                EditorUtility.UnloadUnusedAssetsImmediate();
            }
            Debug.Log("[Sheets] " + done + " regions pressed, " + left + " were already, " + failed + " failed");
            if (failed > 0 && Application.isBatchMode) EditorApplication.Exit(1);
        }

        /// <summary>The same sheet, read back as it lies, every smaller copy as it was drawn, on one whose sides can be pressed. Null when it cannot be read.</summary>
        static Texture2D Again(Texture2D was, bool colour)
        {
            if (was.format != TextureFormat.RGBA32) { Debug.LogError("[Sheets] " + was.name + " is " + was.format + ", not as it was drawn"); return null; }
            var t = new Texture2D(was.width, Mathf.NextPowerOfTwo(was.height), TextureFormat.RGBA32, was.mipmapCount, !colour) { name = was.name, wrapMode = was.wrapMode, filterMode = was.filterMode, anisoLevel = was.anisoLevel }; Blank(t);
            for (int m = 0; m < was.mipmapCount; m++)
            {
                var ask = AsyncGPUReadback.Request(was, m); ask.WaitForCompletion(); int n = (was.width >> m) * (was.height >> m);
                if (ask.hasError || ask.GetData<Color32>().Length != n) { Debug.LogError("[Sheets] " + was.name + ", copy " + m + " cannot be read back"); Object.DestroyImmediate(t); return null; }
                var px = ask.GetData<Color32>(); var to = t.GetPixelData<Color32>(m); // the rows lie one after another: the new ones are past the last
                for (int i = 0; i < n; i++) { var c = px[i]; if (!colour) c.a = 255; to[i] = c; } // nobody reads the directions' alpha: full, it leaves the whole square to them
                int seen = 0; for (int i = 0; i < n; i += 7) if (px[i].a > 114) seen++; if (seen * 7 < n / 100) { Debug.LogError("[Sheets] " + was.name + ", copy " + m + " came back empty"); Object.DestroyImmediate(t); return null; }
            }
            if (Press(t)) return t; Object.DestroyImmediate(t); return null;
        }
    }
}
