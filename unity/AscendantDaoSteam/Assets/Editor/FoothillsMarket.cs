// What stands about in the market between its stalls (art/blender/steamkit/market.py): handcarts, racks of dyed
// cloth, a pedlar's mat or a cook's stove in the ways through the rows, baskets and crates by the stalls' corners,
// and tall poles at the row ends with lanterns strung between them over the aisles. FoothillsCity.cs (Market) lays
// out the stalls and says where the ways through are.
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>A way through a pair of rows: its middle, the side (north +1) the aisles count out to, and whether it is the first or last pair.</summary>
        sealed class MarketGap { public Vector2 en; public int outN; public bool first, last; }
        static readonly List<MarketGap> marketGaps = new List<MarketGap>();

        /// <summary>Where steam rises from a prop: over its model's own x and y (Blender's), at a height, so tall.</summary>
        static readonly Dictionary<string, Vector4[]> SteamOff = new Dictionary<string, Vector4[]>
        {
            { "teaAwning", new[] { new Vector4(1.58f, 0.48f, 0.98f, 0.8f), new Vector4(-1.6f, 0.85f, 1.3f, 0.75f) } },
            { "goodsStove", new[] { new Vector4(0f, 0f, 1.28f, 0.95f) } },
        };

        static Material steamMat; static Mesh steamCard;

        /// <summary>The steam over one prop (Shaders/Steam.shader).</summary>
        static void Steam(Transform parent, DressPick d)
        {
            Vector4[] from; if (!SteamOff.TryGetValue(d.v.name, out from)) return;
            SteamParts();
            foreach (var s in from)
            {
                var p = PropPoint(d, s.x, s.y); SteamCard(parent, "Steam", steamMat, new Vector3(p.x, d.at.y + s.z, p.y), s.w);
            }
        }

        static void SteamParts()
        {
            if (steamMat == null)
            {
                const string mat = "Assets/Settings/Steam.mat", card = "Assets/Settings/Steam card.asset";
                steamMat = AssetDatabase.LoadAssetAtPath<Material>(mat); if (steamMat == null) { steamMat = new Material(Shader.Find("AscendantDao/Steam")); AssetDatabase.CreateAsset(steamMat, mat); }
                steamCard = AssetDatabase.LoadAssetAtPath<Mesh>(card);
                if (steamCard == null)
                {
                    var v = new List<Vector3>(); var uv = new List<Vector2>(); var t = new List<int>(); const int n = 6;
                    for (int i = 0; i <= n; i++) for (int k = 0; k < 2; k++) { uv.Add(new Vector2(k, i / (float)n)); v.Add(new Vector3(k - 0.5f, i / (float)n, 0)); }
                    for (int i = 0; i < n; i++) t.AddRange(new[] { i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3 });
                    steamCard = new Mesh { name = "Steam card" }; steamCard.SetVertices(v); steamCard.SetUVs(0, uv); steamCard.SetTriangles(t, 0); steamCard.bounds = new Bounds(new Vector3(0, 0.5f, 0), new Vector3(2f, 1.2f, 2f));
                    AssetDatabase.CreateAsset(steamCard, card);
                }
            }
        }

        static void SteamCard(Transform parent, string name, Material mat, Vector3 at, float tall)
        {
            var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(parent, false);
            go.transform.position = at; go.transform.localScale = Vector3.one * tall; go.GetComponent<MeshFilter>().sharedMesh = steamCard;
            var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = mat; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; r.receiveShadows = false;
        }

        static Material sprayMat;

        /// <summary>The spray that hangs where water comes down: one card every few strides along the foot of a fall, as tall as the fall asks.</summary>
        static void Spray(Transform sheet, System.Func<int, int, float> level, int n, Vector2 corner)
        {
            SteamParts(); const string mat = "Assets/Settings/Spray.mat";
            if (sprayMat == null) sprayMat = AssetDatabase.LoadAssetAtPath<Material>(mat);
            if (sprayMat == null) { sprayMat = new Material(Shader.Find("AscendantDao/Steam")); AssetDatabase.CreateAsset(sprayMat, mat); }
            sprayMat.SetColor("_Colour", new Color(0.95f, 0.98f, 1f, 0.5f)); sprayMat.SetFloat("_Wide", 2.2f); sprayMat.SetFloat("_Far", 240f); EditorUtility.SetDirty(sprayMat);
            var had = new List<Vector3>();
            for (int q = 1; q < n - 1; q++)
                for (int p = 1; p < n - 1; p++)
                {
                    float y = level(p, q); if (float.IsNaN(y)) continue;
                    // Up the steepest way from here, for as long as it climbs; the water below is nearly level.
                    float best = 0, below = 0; Vector2Int up = Vector2Int.zero;
                    for (int dz = -1; dz <= 1; dz++) for (int dx = -1; dx <= 1; dx++) { float d = level(p + dx, q + dz) - y; if (d > best) { best = d; up = new Vector2Int(dx, dz); } if (d < below) below = d; }
                    if (best < 0.7f || below < -0.3f) continue;
                    float tall = 0; for (int s = 1; s < 16; s++) { int a = p + up.x * s, b = q + up.y * s; if (a < 0 || b < 0 || a >= n || b >= n) break; float h = level(a, b) - y; if (float.IsNaN(h) || h < tall + 0.12f) break; tall = h; }
                    if (tall < 1.6f) continue;
                    var at = new Vector3(corner.x + p - up.x * 0.5f, y - 0.25f, corner.y + q - up.y * 0.5f); float size = Mathf.Clamp(tall * 0.75f, 1.6f, 9f), apart = size * 0.6f;
                    if (had.Exists(o => (o - at).sqrMagnitude < apart * apart)) continue;
                    had.Add(at); SteamCard(sheet, "Spray", sprayMat, at, size);
                }
        }

        static void MarketDress()
        {
            dress.Clear(); lanternStrings.Clear(); if (!hasCity || wheel) marketGaps.Clear();
            if (PropVariant("marketPoleRed") == null) { report.Add("    market: no market props in the kit (run art/blender/steamkit/build.py)"); return; }
            if (wheel) WheelDress(); // LandCity.cs
            int things = 0, poles = 0, strings = 0, small = 0;
            string[] big = { "goodsCartSacks", "goodsRackWarm", "goodsCartMelons", "goodsMat", "goodsStove", "goodsCartPots", "goodsRackCool" };
            System.Action<string, Vector2, float> put = (name, en, yaw) => { var p = U(en); Dress(name, p, Hat(p.x, p.y), yaw); };

            int turn = 0;
            foreach (var g in marketGaps)
            {
                // One thing in three ways of four, along the way through, so there is room to pass on both sides.
                if (Hash01(g.en, 31) < 0.78f) { put(big[turn++ % big.Length], g.en, 90f + (Hash01(g.en, 32) - 0.5f) * 24f); things++; }
                // A pole at each aisle's edge, with lanterns over the aisle to the next pair of rows.
                var mine = g.en + new Vector2(1.9f, g.outN * 3.1f); var across = g.en + new Vector2(1.9f, g.outN * 6.9f);
                if (g.last) continue;
                string pole = Hash01(g.en, 33) < 0.5f ? "marketPoleRed" : "marketPoleOchre";
                put(pole, mine, Hash01(g.en, 34) * 360f); put(pole, across, Hash01(g.en, 35) * 360f); poles += 2;
                var a = U(mine); var b = U(across);
                lanternStrings.Add(new LanternString { a = new Vector3(a.x, Hat(a.x, a.y) + 3.7f, a.y), b = new Vector3(b.x, Hat(b.x, b.y) + 3.7f, b.y), red = Hash01(g.en, 36) < 0.6f }); strings++;
            }

            if (hasCity && PropVariant("teaAwning") != null) // a land with no city has no square: its rect is parked off the map (NoCity)
            {
                // The open ground either side of the paved way, east and west of the drum tower (e along, n across, from the middle).
                var c0 = squareRect.center; System.Action<string, float, float, float> stand = (name, e, n, yaw) => put(name, c0 + new Vector2(e, n), yaw);
                const float toSouth = 0f, toNorth = 180f; // Unity's +z is south: yaw 0 looks that way
                stand("teaAwning", 25f, 7.6f, toSouth);
                stand("teaTable", 20.2f, 5.6f, 12f); stand("teaTable", 23.4f, 4.75f, -8f); stand("teaTable", 29.6f, 5.5f, 24f); stand("teaTable", 31.2f, 8.2f, 5f);
                stand("herbTrays", 18.5f, -6.9f, toNorth + 8f); stand("goodsMat", 29f, -6.2f, toNorth - 6f); stand("goodsBaskets", 23.3f, -7.4f, 30f);
                if (!wheel) stand("goodsCartMelons", 38.5f, -6.4f, 78f); // there people go round just here
                stand("noticeBoard", -15.5f, 5.6f, toSouth - 10f); stand("goodsCartSacks", -24f, -6.3f, 102f); stand("goodsJars", -27f, -7.3f, 15f);
                stand("goodsStove", -31f, 6.6f, toSouth + 14f); stand("teaTable", -33.6f, 5.6f, 30f); stand("teaTable", -28.2f, 7.4f, 4f); if (!wheel) stand("goodsRackWarm", -40f, -6.8f, toNorth - 4f);
            }

            // Baskets, crates, jars and barrels by the front corner of some stalls, where the buyer is not.
            string[] little = { "goodsBaskets", "goodsCrates", "goodsJars", "goodsBaskets", "goodsBarrels" };
            foreach (var k in kitPicks)
            {
                if (k.v == null || k.v.kit != "stall" || k.f.face == 0 || Hash01(k.f.c, 37) > 0.4f) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
                var n = FwdOf(k.yaw); var side = new Vector2(n.y, -n.x); float s = Hash01(k.f.c, 38) < 0.5f ? 1f : -1f;
                var p = k.f.c + n * (hd + 0.42f) + side * s * (hw - 0.45f);
                if (Blocked(p, 0.1f, k.f)) continue;
                Dress(little[(int)(Hash01(k.f.c, 39) * 4.999f)], p, Hat(p.x, p.y), k.yaw + (Hash01(k.f.c, 40) - 0.5f) * 80f); small++;
            }
            report.Add("    market: " + things + " carts, racks, mats and stoves in " + marketGaps.Count + " ways through, " + small + " piles by the stalls, " + poles + " poles with " + strings + " lantern ropes over the aisles");
        }
    }
}
