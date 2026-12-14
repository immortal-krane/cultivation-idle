// What stands about in the market between its stalls (art/blender/steamkit/market.py): handcarts, racks of dyed
// cloth, a pedlar's mat or a cook's stove in the ways through the rows, baskets and crates by the stalls' corners,
// and tall poles at the row ends with lanterns strung between them over the aisles. FoothillsCity.cs (Market) lays
// out the stalls and says where the ways through are.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>A way through a pair of rows: its middle, the side (north +1) the aisles count out to, and whether it is the first or last pair.</summary>
        sealed class MarketGap { public Vector2 en; public int outN; public bool first, last; }
        static readonly List<MarketGap> marketGaps = new List<MarketGap>();

        static void MarketDress()
        {
            dress.Clear(); lanternStrings.Clear();
            if (PropVariant("marketPoleRed") == null) { report.Add("    market: no market props in the kit (run art/blender/steamkit/build.py)"); return; }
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
