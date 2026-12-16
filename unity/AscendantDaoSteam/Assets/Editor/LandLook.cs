// What makes one region look unlike another, out of its own plan (Assets/World/Regions/<region>.json):
//
//   "colours"  { from: to }, both hex without '#'. Every kit model wears the shared texture far off and Material Maker
//              materials near by; a region gets its own copy of the texture with those colours changed, and the same change
//              in the near materials, so a roof keeps its colour as you walk up to it. Insides keep the shared colours.
//   "woods"    { thin, mix, shore }: how much thinner the woods are than the Foothills' (0.06 is a lot), what grows in them,
//              and what grows within 34 m of water: lists of { kind, share, height [low, high] }
using System.Collections.Generic;
using System.Globalization;
using AscendantDao.Crossplay;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        // ------------------------------------------------------------------ colours

        static readonly Dictionary<string, string> regional = new Dictionary<string, string>(); // a near material, and the one worn here instead

        // The colour a Material Maker material stands for when its name has none.
        static readonly Dictionary<string, string> PlainHex = new Dictionary<string, string> { { "roofTiles", "48525e" }, { "redLacquer", "9c3027" }, { "plaster", "e6dfcd" }, { "darkTimber", "6f4827" } };

        static void RegionalColours()
        {
            regional.Clear(); var list = land.plan["colours"]; if (list == null || kitVars == null) return;
            var to = new Dictionary<string, string>(); foreach (var key in list.Keys) to[key] = list[key].AsString();

            // Near by: the same material in the other colour. Lacquer turned to bare wood is wood.
            foreach (var material in new[] { "roofTiles", "redLacquer", "plaster", "darkTimber", "stoneFoundation", "canopyFabric" })
                foreach (var c in to)
                {
                    string name = "mm_" + (material == "redLacquer" && !Reddish(c.Value) ? "darkTimber" : material) + "_" + c.Value, plain;
                    regional["mm_" + material + "_" + c.Key] = name;
                    if (PlainHex.TryGetValue(material, out plain) && plain == c.Key) regional["mm_" + material] = name;
                }

            // Far off: the shared texture's squares of those colours, each with its grain kept.
            string src = AssetDatabase.GetAssetPath(kitMat.GetTexture("_BaseMap")), path = Out + "Kit colours.png";
            var tex = new Texture2D(2, 2, TextureFormat.RGBA32, false); tex.LoadImage(System.IO.File.ReadAllBytes(src)); int changed = 0;
            var slots = JsonValue.Parse(System.IO.File.ReadAllText("../../art/models/steam/kit/kit.json"))["materials"];
            foreach (var slot in slots.Keys)
                foreach (var c in to)
                {
                    if (!slot.Contains(c.Key)) continue;
                    var at = slots[slot].Items; int x = (int)at[0].Number, y = (int)at[1].Number, n = (int)at[2].Number;
                    Color a, b; ColorUtility.TryParseHtmlString("#" + c.Key, out a); ColorUtility.TryParseHtmlString("#" + c.Value, out b); var by = new Color(b.r / a.r, b.g / a.g, b.b / a.b);
                    var px = tex.GetPixels(x, y, n, n); for (int i = 0; i < px.Length; i++) px[i] = new Color(Mathf.Clamp01(px[i].r * by.r), Mathf.Clamp01(px[i].g * by.g), Mathf.Clamp01(px[i].b * by.b), px[i].a);
                    tex.SetPixels(x, y, n, n, px); changed++; break;
                }
            System.IO.File.WriteAllBytes(path, tex.EncodeToPNG()); Object.DestroyImmediate(tex);
            AssetDatabase.ImportAsset(path); var was = (TextureImporter)AssetImporter.GetAtPath(src); var im = (TextureImporter)AssetImporter.GetAtPath(path);
            var set = new TextureImporterSettings(); was.ReadTextureSettings(set); im.SetTextureSettings(set); im.maxTextureSize = was.maxTextureSize; im.textureCompression = was.textureCompression; im.SaveAndReimport();
            kitMat = new Material(kitMat) { name = land.title + " kit" }; kitMat.SetTexture("_BaseMap", AssetDatabase.LoadAssetAtPath<Texture2D>(path));
            AssetDatabase.CreateAsset(kitMat, Out + "Kit.mat");
            report.Add("  its own colours: " + to.Count + ", on " + changed + " squares of the shared texture");
        }

        static bool Reddish(string hex) { Color c; ColorUtility.TryParseHtmlString("#" + hex, out c); return c.r > c.g * 1.7f; }

        // ------------------------------------------------------------------ woods

        struct Growth { public int kind; public float upto, low, high; }
        static readonly List<Growth> woodMix = new List<Growth>(), shoreMix = new List<Growth>();
        static float woodThin;

        static void Mixes()
        {
            woodMix.Clear(); shoreMix.Clear(); var w = land.plan["woods"]; woodThin = w == null ? 0f : Num(w, "thin", 0); if (w == null) return;
            ReadMix(w["mix"], woodMix); ReadMix(w["shore"], shoreMix);
        }

        static void ReadMix(JsonValue list, List<Growth> into)
        {
            if (list == null) return; float sum = 0; foreach (var j in list.Items) sum += Num(j, "share", 1); float at = 0;
            foreach (var j in list.Items) { at += Num(j, "share", 1) / sum; var h = j["height"].Items; into.Add(new Growth { kind = WK(j["kind"].AsString()), upto = at, low = (float)h[0].Number, high = (float)h[1].Number }); }
        }

        /// <summary>One of a mix: kinds keep to stands of their own, with a stray or two.</summary>
        static int FromMix(List<Growth> mix, Vector2 p, System.Random rnd, out float height)
        {
            float v = Mathf.Repeat(Perlin(p, 88f, 517f) * 2.3f + ((float)rnd.NextDouble() - 0.5f) * 0.5f, 1f); var g = mix[mix.Count - 1];
            foreach (var m in mix) if (v < m.upto) { g = m; break; }
            height = Rand(rnd, g.low, g.high); return g.kind;
        }
    }
}
