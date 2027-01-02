// What makes one region look unlike another, out of its own plan (Assets/World/Regions/<region>.json):
//
//   "colours"  { from: to }, both hex without '#'. Every kit model wears the shared texture far off and Material Maker
//              materials near by; a region gets its own copy of the texture with those colours changed, and the same change
//              in the near materials, so a roof keeps its colour as you walk up to it. Insides keep the shared colours.
//   "woods"    { thin, bamboo, mix, shore }: how much thinner the woods are than the Foothills' (0.06 is a lot), what grows in them,
//              what grows within 34 m of water, and where bamboo begins (0.77 is the Foothills', 2 is none): lists of { kind, share, height [low, high] }
//              "grove" { kind, height } is what stands in groves on low ground (left out: cherries, or willows where "blossom" is 0),
//              "lone" { kind, height } the big tree alone in the open (left out: banyans); kind "" keeps the wood's own trees there.
//              "bare" (0 to 1): no ferns, low plants or wild flowers where fewer blades than this stand, nor above the snow line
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
        static readonly Dictionary<string, string> PlainHex = new Dictionary<string, string> { { "roofTiles", "48525e" }, { "redLacquer", "9c3027" }, { "plaster", "e6dfcd" }, { "darkTimber", "6f4827" }, { "avenuePaving", "99948a" }, { "alleyPaving", "7d786e" } };

        static void RegionalColours()
        {
            regional.Clear(); var list = land.plan["colours"]; if (list == null || kitVars == null) return; bool snow = land.plan["look"] != null && land.plan["look"]["snow"] != null;
            var to = new Dictionary<string, string>(); foreach (var key in list.Keys) to[key] = list[key].AsString();

            // Near by: the same material in the other colour. Lacquer turned to bare wood is wood.
            foreach (var material in new[] { "roofTiles", "redLacquer", "plaster", "darkTimber", "stoneFoundation", "canopyFabric", "avenuePaving", "alleyPaving" })
                foreach (var c in to)
                {
                    string name = "mm_" + (material == "redLacquer" && !Reddish(c.Value) ? "darkTimber" : material) + "_" + c.Value, plain;
                    regional["mm_" + material + "_" + c.Key] = name;
                    if (PlainHex.TryGetValue(material, out plain) && plain == c.Key) regional["mm_" + material] = name;
                }

            // Far off: the shared texture's squares of those colours, each with its grain kept.
            string path = Out + "Kit colours.png"; int changed = RecolourSheet(AssetDatabase.GetAssetPath(kitMat.GetTexture("_BaseMap")), JsonValue.Parse(System.IO.File.ReadAllText("../../art/models/steam/kit/kit.json"))["materials"], path);
            kitMat = new Material(kitMat) { name = land.title + " kit" }; kitMat.SetTexture("_BaseMap", AssetDatabase.LoadAssetAtPath<Texture2D>(path));
            if (snow) { kitMat.shader = Shader.Find("AscendantDao/Snowy"); kitMat.SetFloat("_Parallax", 1f); }
            AssetDatabase.CreateAsset(kitMat, Out + "Kit.mat");
            report.Add("  its own colours: " + to.Count + ", on " + changed + " squares of the shared texture");
        }

        /// <summary>This region's copy of a sheet of the kits: the plan's colours changed on it, and where snow may lie in its alpha.</summary>
        static int RecolourSheet(string src, JsonValue slots, string path)
        {
            bool snow = land.plan["look"] != null && land.plan["look"]["snow"] != null; var list = land.plan["colours"]; var to = new Dictionary<string, string>(); foreach (var key in list.Keys) to[key] = list[key].AsString();
            var tex = new Texture2D(2, 2, TextureFormat.RGBA32, false); tex.LoadImage(System.IO.File.ReadAllBytes(src)); int changed = 0;
            foreach (var slot in slots.Keys)
                foreach (var c in to)
                {
                    if (!slot.Contains(c.Key)) continue;
                    var at = slots[slot].Items; int x = (int)at[0].Number, y = (int)at[1].Number, n = (int)at[2].Number;
                    Color a, b; ColorUtility.TryParseHtmlString("#" + c.Key, out a); ColorUtility.TryParseHtmlString("#" + c.Value, out b); var by = new Color(b.r / a.r, b.g / a.g, b.b / a.b);
                    var px = tex.GetPixels(x, y, n, n); for (int i = 0; i < px.Length; i++) px[i] = new Color(Mathf.Clamp01(px[i].r * by.r), Mathf.Clamp01(px[i].g * by.g), Mathf.Clamp01(px[i].b * by.b), px[i].a);
                    tex.SetPixels(x, y, n, n, px); changed++; break;
                }
            if (snow) // alpha: where snow may lie, on roofs and thatch
            {
                var all = tex.GetPixels(); for (int i = 0; i < all.Length; i++) all[i].a = 0f; tex.SetPixels(all);
                foreach (var slot in slots.Keys)
                {
                    if (!slot.StartsWith("tile") && !slot.StartsWith("kitThatch") && !slot.StartsWith("crag") && !slot.StartsWith("old")) continue;
                    var at = slots[slot].Items; int x = (int)at[0].Number, y = (int)at[1].Number, n = (int)at[2].Number; var px = tex.GetPixels(x, y, n, n); float deep = slot.StartsWith("kitThatch") ? 1f : 0.6f; for (int i = 0; i < px.Length; i++) px[i].a = deep; tex.SetPixels(x, y, n, n, px); // snow lies whole on reed, in pads on tiles (Snowy.shader)
                }
            }
            System.IO.File.WriteAllBytes(path, tex.EncodeToPNG()); Object.DestroyImmediate(tex);
            AssetDatabase.ImportAsset(path); var was = (TextureImporter)AssetImporter.GetAtPath(src); var im = (TextureImporter)AssetImporter.GetAtPath(path);
            var set = new TextureImporterSettings(); was.ReadTextureSettings(set); im.SetTextureSettings(set); im.maxTextureSize = was.maxTextureSize; im.textureCompression = was.textureCompression; im.SaveAndReimport();
            return changed;
        }

        static bool Reddish(string hex) { Color c; ColorUtility.TryParseHtmlString("#" + hex, out c); return c.r > c.g * 1.7f; }

        // ------------------------------------------------------------------ woods

        struct Growth { public int kind; public float upto, low, high; }
        static readonly List<Growth> woodMix = new List<Growth>(), shoreMix = new List<Growth>();
        static float woodThin;

        static void Mixes()
        {
            lentMix.Clear();
            treeSwap.Clear(); if (land.plan["woods"] != null && land.plan["woods"]["swap"] != null) foreach (var s in land.plan["woods"]["swap"].Items) treeSwap["trees/" + s.Items[0].AsString()] = s.Items[1].AsString() == "" ? "" : "trees/" + s.Items[1].AsString();
            noBlossom = land.plan["woods"] != null && Num(land.plan["woods"], "blossom", 1) < 0.5f; Stands(land.plan["woods"], land.plan["look"]); woodMix.Clear(); shoreMix.Clear(); patches.Clear(); patches.AddRange(ReadPatches(land.plan["look"])); var w = land.plan["woods"]; woodThin = w == null ? 0f : Num(w, "thin", 0); Grove = w == null ? 0.77f : Num(w, "bamboo", 0.77f); if (w == null) return;
            ReadMix(w["mix"], woodMix); ReadMix(w["shore"], shoreMix);
        }

        static readonly Dictionary<int, List<Growth>> lentMix = new Dictionary<int, List<Growth>>(); // the neighbours' woods, by region; empty for the Foothills' own rule

        /// <summary>The neighbour's woods, near a border and now and then, the nearer the oftener; otherwise null, and the region's own grow.</summary>
        static List<Growth> BorderMix(Vector2 p)
        {
            const float Reach = 110f; float a = Hash01(p, 611) * Mathf.PI * 2f, r = Hash01(p, 612) * Reach; var q = p + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * r;
            var w = Lands.World; int o = w.Owner(Mathf.FloorToInt(q.x / Size), Mathf.FloorToInt(q.y / Size)); if (o < 0 || w.ids[o] == land.id) return null;
            List<Growth> mix; if (lentMix.TryGetValue(o, out mix)) return mix;
            string file = "Assets/World/Regions/" + w.ids[o] + ".json"; if (!System.IO.File.Exists(file)) { lentMix[o] = null; return null; } // not planned yet
            lentMix[o] = mix = new List<Growth>(); var plan = JsonValue.Parse(System.IO.File.ReadAllText(file)); if (plan["woods"] != null) ReadMix(plan["woods"]["mix"], mix); return mix;
        }

        /// <summary>Where low plants may grow, by one land's plan: its ground is bare under so much grass or above its snow, green bushes keep off that, and straw-coloured ones grow on it.</summary>
        sealed class LowWays { public float bare, blades = 1f, snow = float.MaxValue; public bool off, dry; public bool Bare(Vector2 p, float y) { return bare > 0f && (y > snow || BladesAt(p, blades) < bare); } }
        /// <summary>-oldlow when Unity is started, or SessionState in an editor that is open: low plants and the bushes before landmarks as they were.</summary>
        static bool OldLow { get { return AscendantDao.Game.Route.Flag("-oldlow") || UnityEditor.SessionState.GetBool("-oldlow", false); } }
        static readonly Dictionary<int, LowWays> lowOf = new Dictionary<int, LowWays>(); static LowWays lowOwn; static string lowFor;

        /// <summary>This land's ways; within 110 m of a border here and there the neighbour's, as its trees already come over (BorderMix). Both lands do it, so they mix over some 200 m. Throws no dice.</summary>
        static LowWays LowHere(Vector2 p)
        {
            if (lowFor != land.id) { lowFor = land.id; lowOf.Clear(); lowOwn = null; } if (lowOwn == null) lowOwn = new LowWays { bare = bareUnder, blades = bladesHere, snow = snowFrom, off = bushesOffBare, dry = dryBushes };
            if (OldLow) return lowOwn;
            const float Reach = 110f; float a = Hash01(p, 613) * Mathf.PI * 2f, r = Hash01(p, 614) * Reach; var q = p + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * r;
            var w = Lands.World; int o = w.Owner(Mathf.FloorToInt(q.x / Size), Mathf.FloorToInt(q.y / Size)); if (o < 0 || w.ids[o] == land.id) return lowOwn;
            LowWays ways; if (lowOf.TryGetValue(o, out ways)) return ways; string file = "Assets/World/Regions/" + w.ids[o] + ".json"; if (!System.IO.File.Exists(file)) return lowOf[o] = lowOwn;
            var plan = JsonValue.Parse(System.IO.File.ReadAllText(file)); JsonValue woods = plan["woods"], look = plan["look"];
            return lowOf[o] = new LowWays { bare = Num(woods, "bare", 0f), blades = Num(look, "blades", 1f), snow = Num(look, "snow", float.MaxValue), off = Num(woods, "bushes", 1f) == 0f, dry = Num(woods, "dryBushes", 0f) > 0f };
        }

        static void ReadMix(JsonValue list, List<Growth> into)
        {
            if (list == null) return; float sum = 0; foreach (var j in list.Items) sum += Num(j, "share", 1); float at = 0;
            foreach (var j in list.Items) { at += Num(j, "share", 1) / sum; var h = j["height"].Items; into.Add(new Growth { kind = WK(j["kind"].AsString()), upto = at, low = (float)h[0].Number, high = (float)h[1].Number }); }
        }

        static Growth grove, lone; // kind -1: none of its own
        static float bareUnder, bladesHere, snowFrom; static bool bushesOffBare, dryBushes;

        static void Stands(JsonValue woods, JsonValue look)
        {
            grove = StandIn(woods, "grove", noBlossom ? "willow" : "blossom", 5f, 7.5f); lone = StandIn(woods, "lone", "banyan", 8f, 11f);
            bareUnder = Num(woods, "bare", 0f); bushesOffBare = Num(woods, "bushes", 1f) == 0f; dryBushes = Num(woods, "dryBushes", 0f) > 0f; // straw-coloured ones on it, green only where grass grows
            /* "bushes": 0 keeps green bushes off that ground too */ bladesHere = Num(look, "blades", 1f); snowFrom = Num(look, "snow", float.MaxValue);
        }

        static Growth StandIn(JsonValue woods, string key, string kind, float low, float high)
        {
            var j = woods == null ? null : woods[key]; if (j == null) return new Growth { kind = WK(kind), low = low, high = high };
            string own = j["kind"].AsString(); var h = j["height"]; return new Growth { kind = own == "" ? -1 : WK(own), low = h == null ? low : (float)h.Items[0].Number, high = h == null ? high : (float)h.Items[1].Number };
        }

        /// <summary>The land's grove tree or lone tree in place of the wood's. Always one throw, whatever stands there.</summary>
        static void StandOf(Growth g, System.Random rnd, ref int kind, ref float height) { float h = Rand(rnd, g.low, g.high); if (g.kind >= 0) { kind = g.kind; height = h; } }

        /// <summary>Sand, ash or snow by the plan's "bare": nothing soft grows on it. Never, where the plan does not say.</summary>
        static bool Bare(Vector2 p, float y) { return bareUnder > 0f && (y > snowFrom || BladesAt(p, bladesHere) < bareUnder); }

        /// <summary>A plan's "woods" with "blossom": 0: no cherry or plum anywhere in the land, not in its yards and orchards either.</summary>
        static bool noBlossom;
        /// <summary>A plan's "woods" with "swap": [[kind, kind], ...]: every planted tree of the first kind (village, yard, orchard and wayside ones; not
        /// the wild woods, which go by "mix") is one of the second in the same place at the same height; "" plants nothing there. Throws no dice.</summary>
        static readonly Dictionary<string, string> treeSwap = new Dictionary<string, string>();
        /// <summary>Flowers, ferns and lotus do not stand in snow: above the land's own snow line a yard, a pot or a roadside has none.</summary>
        static bool InSnow(string model, Vector2 p)
        {
            if (model != "nature/flowers" && model != "nature/flowersTall" && model != "nature/bushFlowers" && model != "nature/fern" && model != "nature/plant" && model != "nature/lotusPatch") return false;
            var look = land.plan == null ? null : land.plan["look"]; return look != null && look["snow"] != null && Hat(p.x, p.y) > (float)look["snow"].Number;
        }

        /// <summary>Changes the model to this land's; true where nothing is to be planted.</summary>
        static bool SwapTree(ref string model) { string to; if (!treeSwap.TryGetValue(model, out to)) return false; if (to == "") return true; model = to; return false; }

        /// <summary>One of a mix: kinds keep to stands of their own, with a stray or two.</summary>
        static int FromMix(List<Growth> mix, Vector2 p, System.Random rnd, out float height)
        {
            float v = Mathf.Repeat(Perlin(p, 88f, 517f) * 2.3f + ((float)rnd.NextDouble() - 0.5f) * 0.5f, 1f); var g = mix[mix.Count - 1];
            foreach (var m in mix) if (v < m.upto) { g = m; break; }
            height = Rand(rnd, g.low, g.high); return g.kind;
        }
    }
}
