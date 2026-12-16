// What people have made of water in a region, out of its own plan (Assets/World/Regions/<region>.json):
//
//   "canals"   { id (ending in "Canal"), half, level, points }: dug straight-sided, a stone quay to walk on along each side
//   "paddies"  { at, reach, turn }: flooded rice on level ground: fields in rows between low earth banks, some green, some
//              ripe, some just planted out, each level of its own
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        // ------------------------------------------------------------------ canals

        sealed class Dug { public string id; public List<Vector2> pts; public float[] half, level; }
        static readonly List<Dug> canals = new List<Dug>();
        const float Quay = 2.4f; // how wide the stone is along each side

        /// <summary>A flat bed between upright sides; the ground stands back level behind them, under the quay.</summary>
        static void DigCanal(string id, List<Vector2> pts, float[] half, float[] level, Dictionary<int, RiverHit> near)
        {
            canals.Add(new Dug { id = id, pts = pts, half = half, level = level }); int cells = 0;
            foreach (var kv in near)
            {
                int k = kv.Key; var h = kv.Value; float x = h.d - h.hw; if (x > 14f) continue;
                if (!float.IsNaN(waterAt[k])) continue; // the river or the other canal it opens into
                if (x < 0.7f) { field[k] = Mathf.Min(field[k], h.wl - 1.7f); waterAt[k] = h.wl; cells++; continue; }
                float top = Mathf.Max(field[k], h.wl + 1.5f); // low ground is made up to a quay's height, and eased out behind it
                field[k] = Mathf.Lerp(top, field[k], Mathf.SmoothStep(0, 1, (x - 3.5f) / 10f));
                if (x < 1.4f) waterAt[k] = h.wl; // under the edge of the stone
            }
            report.Add("  canal " + id + ": " + (cells / 10000f).ToString("0.00") + " ha of water, " + level[FirstIn(pts)].ToString("0.0") + " to " + level[LastIn(pts)].ToString("0.0") + " m");
        }

        static bool OnQuay(Vector2 p)
        {
            foreach (var c in canals) for (int i = 1; i < c.pts.Count; i++) { float d = SegDist(p, c.pts[i - 1], c.pts[i]); if (d < c.half[i] + Quay + 0.4f) return true; }
            return false;
        }

        static void QuayTile(int a, int b)
        {
            if (canals.Count == 0) return; GameObject root = null; var face = KitMaterial("mm_stoneFoundation_97938a"); Material top; mmMats.TryGetValue("mm_alleyPaving", out top);
            foreach (var c in canals)
                foreach (int way in new[] { 1, -1 })
                {
                    // Every 2 m: where the side is, which way is out, and how high the stone lies there.
                    var at = new List<Vector2>(); var out_ = new List<Vector2>(); var half = new List<float>(); var wl = new List<float>(); var y = new List<float>();
                    for (int i = 0; i < c.pts.Count - 1; i++)
                        for (int k = 0; k < 4; k++)
                        {
                            float t = k / 4f; int i0 = Mathf.Max(0, i - 1), i1 = Mathf.Min(c.pts.Count - 1, i + 2); var d = (c.pts[i1] - c.pts[i0]).normalized;
                            var o = new Vector2(-d.y, d.x) * way; var p = Vector2.Lerp(c.pts[i], c.pts[i + 1], t);
                            at.Add(p); out_.Add(o); half.Add(Mathf.Lerp(c.half[i], c.half[i + 1], t)); wl.Add(Mathf.Lerp(c.level[i], c.level[i + 1], t)); var q = p + o * (half[half.Count - 1] + Quay + 0.3f); y.Add(Hat(q.x, q.y));
                        }
                    for (int pass = 0; pass < 12; pass++) for (int i = 1; i < y.Count - 1; i++) y[i] = (y[i - 1] + y[i] + y[i + 1]) / 3f;
                    var s = new Soup();
                    System.Func<int, bool> dry = i => { for (float r = 1.9f; r <= Quay + 0.3f; r += 0.5f) { var q = at[i] + out_[i] * (half[i] + r); if (WaterHere(q.x, q.y)) return false; } return true; }; // open where another water comes in
                    System.Func<int, float, float, Vector3> v = (i, r, h) => { var q = at[i] + out_[i] * (half[i] + r); return new Vector3(q.x, h, q.y); };
                    for (int i = 0; i < at.Count - 1; i++)
                    {
                        if (!InTile(at[i], a, b) || !dry(i) || !dry(i + 1)) continue; int j = i + 1; float ti = y[i] + 0.08f, tj = y[j] + 0.08f; var toWater = -new Vector3(out_[i].x, 0, out_[i].y);
                        s.Face(face, toWater, 2f, v(i, 0.3f, wl[i] - 1.8f), v(j, 0.3f, wl[j] - 1.8f), v(j, 0.3f, tj - 0.2f), v(i, 0.3f, ti - 0.2f));
                        s.Face(face, Vector3.down, 2f, v(i, 0.3f, ti - 0.2f), v(j, 0.3f, tj - 0.2f), v(j, 0.1f, tj - 0.2f), v(i, 0.1f, ti - 0.2f));
                        s.Face(face, toWater, 2f, v(i, 0.1f, ti - 0.2f), v(j, 0.1f, tj - 0.2f), v(j, 0.1f, tj), v(i, 0.1f, ti));
                        s.Face(face, Vector3.up, 2f, v(i, 0.1f, ti), v(j, 0.1f, tj), v(j, 0.6f, tj), v(i, 0.6f, ti));
                        s.Face(top ?? face, Vector3.up, 2f, v(i, 0.6f, ti), v(j, 0.6f, tj), v(j, Quay, tj), v(i, Quay, ti));
                        s.Face(face, -toWater, 2f, v(i, Quay, ti), v(j, Quay, tj), v(j, Quay, tj - 0.6f), v(i, Quay, ti - 0.6f));
                        foreach (int e in new[] { i, j }) // its ends, where it stops at an opening
                        {
                            int n = e == i ? i - 1 : j + 1; if (n >= 0 && n < at.Count && dry(n)) continue; float t = e == i ? ti : tj; var along = (at[e] - at[e == i ? j : i]).normalized; var to = new Vector3(along.x, 0, along.y);
                            s.Face(face, to, 2f, v(e, 0.3f, wl[e] - 1.8f), v(e, Quay, wl[e] - 1.8f), v(e, Quay, t), v(e, 0.3f, t));
                        }
                    }
                    if (s.Empty) continue;
                    if (root == null) root = new GameObject("Quays") { isStatic = true };
                    var r_ = s.Make(root.transform, "Quay " + c.id + (way > 0 ? " left " : " right ") + a + "_" + b, true, true);
                    r_.gameObject.AddComponent<MeshCollider>().sharedMesh = r_.GetComponent<MeshFilter>().sharedMesh;
                }
        }

        // ------------------------------------------------------------------ level rice

        sealed class Flat { public Vector2 c, al, inw; public float w, d, y; public int seed; public string rice; }
        static readonly List<Flat> flats = new List<Flat>();

        static void PickFlats()
        {
            flats.Clear(); var list = land.plan["paddies"]; if (list == null) return; var rnd = new System.Random(5150); float area = 0;
            foreach (var j in list.Items)
            {
                var c = U(EN(j["at"])); float reach = Num(j, "reach", 100), turn = Num(j, "turn", 0); var al = Turn(new Vector2(1, 0), turn); var inw = new Vector2(-al.y, al.x);
                const float D = 15f, Bank = 1.5f; int rows = Mathf.CeilToInt(reach / (D + Bank));
                for (int r = -rows; r <= rows; r++)
                {
                    float x = -reach + Rand(rnd, 0, 14f); int k = rnd.Next(3); // a strip of fields, each its own length
                    while (x < reach)
                    {
                        float w = Rand(rnd, 19f, 31f); var p = c + al * (x + w * 0.5f) + inw * r * (D + Bank);
                        float edge = reach * (0.82f + 0.36f * Mathf.PerlinNoise(p.x / 55f + 9f, p.y / 55f + 4f)); if (Vector2.Distance(p, c) > edge || !ClearBox(p, al, inw, w + 0.2f, D + 0.2f, 0.35f, 1.7f)) { x += 3f; continue; }
                        x += w + Bank;
                        float y = 0; int n = 0; for (float a = -w * 0.5f; a <= w * 0.5f; a += 3f) for (float b = -D * 0.5f; b <= D * 0.5f; b += 3f) { var q = p + al * a + inw * b; y += Hat(q.x, q.y); n++; }
                        k++; string rice = k % 7 == 3 ? "new" : k % 7 == 5 ? "new" : (k / 3) % 2 == 0 ? "green" : "ripe";
                        Take(p, al, inw, w + Bank, D + Bank, 3); flats.Add(new Flat { c = p, al = al, inw = inw, w = w, d = D, y = y / n, seed = rnd.Next(1, 99999), rice = rice }); area += w * D;
                    }
                }
            }
            report.Add("  level rice: " + flats.Count + " fields, " + (area / 10000f).ToString("0.0") + " ha");
        }

        static void CarveFlats()
        {
            foreach (var f in flats)
                for (float a = -f.w * 0.5f - 3.2f; a <= f.w * 0.5f + 3.2f; a += 0.5f) for (float b = -f.d * 0.5f - 3.2f; b <= f.d * 0.5f + 3.2f; b += 0.5f)
                    {
                        var p = f.c + f.al * a + f.inw * b; int k = Cell(p.x, p.y); float off = Mathf.Max(Mathf.Abs(a) - f.w * 0.5f, Mathf.Abs(b) - f.d * 0.5f);
                        if (off > 1.4f) { if (!greenAt[k] && roadAt[k] < 0.1f && used[k] == 0 && float.IsNaN(waterAt[k])) field[k] = Mathf.Max(field[k], Mathf.Min(f.y + 0.2f, field[k] + 0.35f)); continue; } // eased down to the ground outside
                        if (off < 0f) { field[k] = f.y - 0.2f; soilAt[k] = 0.85f; greenAt[k] = true; }
                        else if (!greenAt[k] || soilAt[k] < 0.5f) { field[k] = greenAt[k] ? Mathf.Max(field[k], f.y + 0.2f) : f.y + 0.2f; soilAt[k] = 0.3f; greenAt[k] = true; }
                    }
        }

        static void FlatTile(System.Func<string, GameObject> under, int a, int b)
        {
            var water = flats.Count == 0 ? null : KitMaterial("own_paddyWater");
            for (int i = 0; i < flats.Count; i++)
            {
                var f = flats[i]; if (!InTile(f.c, a, b)) continue; var rnd = new System.Random(f.seed); var near = new Soup(); var far = new Soup(); var pool = new Soup(); string name = " level " + i; var go = under("Rice" + name);
                System.Func<float, float, float, Vector3> at = (x, z, up) => { var p = f.c + f.al * x + f.inw * z; return new Vector3(p.x, f.y + up, p.y); };
                float hw = f.w * 0.5f + 0.5f, hd = f.d * 0.5f + 0.5f; pool.Face(water, Vector3.up, 4f, at(-hw, -hd, 0f), at(hw, -hd, 0f), at(hw, hd, 0f), at(-hw, hd, 0f));
                bool ripe = f.rice == "ripe", young = f.rice == "new"; var leaf = Crop(ripe ? "b3a066" : "7fa04a"); var ear = Crop("b08a3e"); float tall = young ? 0.3f : ripe ? 0.78f : 0.62f;
                const float Row = 0.68f; int row = 0;
                for (float z = -f.d * 0.5f + 0.35f; z < f.d * 0.5f - 0.2f; z += Row, row++)
                {
                    int n = 0;
                    for (float x = -f.w * 0.5f + 0.35f; x < f.w * 0.5f - 0.2f; x += 0.75f, n++)
                    {
                        var q = at(x + Rand(rnd, -0.07f, 0.07f), z + Rand(rnd, -0.05f, 0.05f), -0.1f); float h = tall * Rand(rnd, 0.85f, 1.12f) + 0.1f, a0 = Rand(rnd, 0, 360); int blades = young ? 3 : 4;
                        for (int k = 0; k < blades; k++) { float an = a0 + k * 360f / blades; near.Blade(k == 0 && ripe ? ear : leaf, q, q + Dir(an, 0) * h * (ripe ? 0.5f : 0.36f) + Vector3.up * h * (k % 2 == 0 ? 1f : 0.82f), Side(an), young ? 0.05f : 0.12f, 0f, 0.1f, 1f); }
                    }
                    if (young && row % 2 == 1) continue;
                    for (float x = -f.w * 0.5f + 0.4f; x < f.w * 0.5f - 0.3f; x += young ? 1.6f : 1f) { var q = at(x + Rand(rnd, -0.2f, 0.2f), z, -0.05f); float an = Rand(rnd, 0, 180); far.Blade(leaf, q, q + Vector3.up * (tall + 0.05f) + Dir(an, 0) * 0.1f, Side(an), young ? 0.25f : 0.8f, 0.55f, 0.4f, 1f); }
                }
                Lods(go, 0.3f, near.Make(go.transform, "Rice" + name, false, false), 0.03f, far.Make(go.transform, "Rice far" + name, false, false)); pool.Make(go.transform.parent, "Water" + name, false, false);
            }
        }
    }
}
