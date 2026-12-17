// Places a foot can reach. Many points would do for a seat, a herb or a hunt, and the best forty were tried for a way there; on an island, a mesa or in a
// marsh all forty could stand on ground no way leads to. A plan that says "afoot": 1 is first walked over from its roads, two metres at a time, and only
// points that walk comes near are tried (FoothillsSitesFind.cs); where the router finds no way, the walk's own is taken.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static float[] afoot; static int[] afootBy; static int footW, footH; // metres on foot from the nearest road, and the step before; two metres to a cell

        static Vector2 FootAt(int c) { return new Vector2(X0 + c % footW * 2f, Z0 + c / footW * 2f); }

        static bool Gentle(Vector2 p) { float x = Hat(p.x + 0.4f, p.y) - Hat(p.x - 0.4f, p.y), z = Hat(p.x, p.y + 0.4f) - Hat(p.x, p.y - 0.4f); return x * x + z * z < 0.5f * 0.5f; }

        static void Afoot()
        {
            afoot = null; afootBy = null; if (land.plan == null || Num(land.plan, "afoot", 0) <= 0) return;
            footW = (FW + 1) / 2; footH = (FH + 1) / 2; afoot = new float[footW * footH]; afootBy = new int[footW * footH]; for (int c = 0; c < afoot.Length; c++) { afoot[c] = float.MaxValue; afootBy[c] = -1; }
            var verge = new byte[afoot.Length]; // how many steps into ground a path keeps off (a shore, a yard's edge): four and no more, so a bank or a lotus can be come to
            const float Most = 1200f; var ring = new List<int>[8]; for (int b = 0; b < 8; b++) ring[b] = new List<int>(); int left = 0; // steps are two metres or nearly three: eight half-metre rings hold them
            foreach (var r in roads) for (int i = 0; i < r.pts.Count; i += 2)
            {
                var p = r.pts[i]; int k = Cell(p.x, p.y); if (InCity(p) || WaterHere(p.x, p.y) || fromWater[k] < 8f) continue;
                int c = Mathf.Clamp(Mathf.RoundToInt((p.y - Z0) / 2f), 0, footH - 1) * footW + Mathf.Clamp(Mathf.RoundToInt((p.x - X0) / 2f), 0, footW - 1); if (afoot[c] == 0f) continue; afoot[c] = 0f; ring[0].Add(c); left++;
            }
            if (land.plan["walks"] != null) // and whatever a boardwalk comes down to
                foreach (var w in land.plan["walks"].Items) foreach (int end in new[] { 0, w["points"].Items.Count - 1 })
                {
                    var p = U(EN(w["points"].Items[end])); float near = 8f; int c = -1;
                    for (int b = -3; b <= 3; b++) for (int a = -3; a <= 3; a++) { int x = Mathf.RoundToInt((p.x - X0) / 2f) + a, z = Mathf.RoundToInt((p.y - Z0) / 2f) + b; if (x < 0 || z < 0 || x >= footW || z >= footH) continue; var q = FootAt(z * footW + x); float d = Vector2.Distance(p, q); if (d < near && !WaterHere(q.x, q.y) && Gentle(q)) { near = d; c = z * footW + x; } }
                    if (c >= 0 && afoot[c] != 0f) { afoot[c] = 0f; ring[0].Add(c); left++; }
                }
            for (int turn = 0; left > 0; turn++)
            {
                var now = ring[turn % 8];
                for (int n = 0; n < now.Count; n++)
                {
                    int c = now[n]; left--; float d = afoot[c]; if ((int)(d * 2f) != turn || d > Most) continue; int x = c % footW, z = c / footW; var at = FootAt(c);
                    for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++)
                    {
                        if (a == 0 && b == 0 || x + a < 0 || z + b < 0 || x + a >= footW || z + b >= footH) continue;
                        int to = c + b * footW + a; float e = d + (a != 0 && b != 0 ? 2.83f : 2f); if (e >= afoot[to] - 0.01f) continue;
                        var q = FootAt(to); var h = (at + q) * 0.5f; if (WaterHere(q.x, q.y) || WaterHere(h.x, h.y) || !Gentle(q) || !Gentle(h)) continue;
                        byte deep = 0; if (e > 7f && shun[Cell(q.x, q.y)]) { deep = (byte)(verge[c] + 1); if (deep > 4) continue; }
                        afoot[to] = e; verge[to] = deep; afootBy[to] = c; ring[(int)(e * 2f) % 8].Add(to); left++;
                    }
                }
                now.Clear();
            }
        }

        /// <summary>The fewest metres on foot from a road to anywhere this near a point.</summary>
        static float FootNear(Vector2 p, float r) { int c = FootBy(p, r); return c < 0 ? float.MaxValue : afoot[c]; }

        static int FootBy(Vector2 p, float r)
        {
            int best = -1, n = Mathf.CeilToInt(r / 2f), cx = Mathf.RoundToInt((p.x - X0) / 2f), cz = Mathf.RoundToInt((p.y - Z0) / 2f);
            for (int b = -n; b <= n; b++) for (int a = -n; a <= n; a++)
            {
                int x = cx + a, z = cz + b; if (x < 0 || z < 0 || x >= footW || z >= footH) continue; int c = z * footW + x;
                if (afoot[c] < float.MaxValue && (best < 0 || afoot[c] < afoot[best]) && Vector2.Distance(FootAt(c), p) <= r) best = c;
            }
            return best;
        }

        /// <summary>The walk itself, from the road to a point; or null.</summary>
        static List<Vector2> Walk(Vector2 to, float within)
        {
            int c = FootBy(to, 3f); if (c < 0 || afoot[c] > within) return null;
            var way = new List<Vector2>(); for (int n = 0; c >= 0 && n < 2000; n++) { way.Add(FootAt(c)); c = afootBy[c]; }
            way.Reverse(); if (way.Count < 2) return null; return way;
        }
    }
}
