// A land that stands in cliffs, out of a region's own plan (Assets/World/Regions/<region>.json):
//
//   "cliffs"   { step: metres from one shelf to the next, lean: how far a face leans back (metres for each metre it climbs),
//                from: no cliffs on ground lower than this, shelf: how much of its own slope a shelf keeps (0 is flat),
//                swell: how far the land between the ways is drawn up and down in broad humps before the steps are cut,
//                half, ease: how far from a way the ground stays as it was, and over how many metres the cliffs begin,
//                tables [{ at [east, north], half [along, across], turn, height }]: high ground raised before the steps are cut,
//                ways [[east, north], ...]: the roads and paths as they run today }
//
// The slopes are cut into shelves with sheer faces between them, broken here and there by a slope one can climb. Towns,
// levelled places, ways and the region's border keep the ground they had, so what could be walked still can;
// and a hollow with no way out of it is eased back to the old ground until there is one.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>Nothing within `half` metres of a line is touched; the cliffs are whole `ease` metres further out.</summary>
        static void Spare(float[] free, Vector2 a, Vector2 b, float half, float ease)
        {
            float far = half + ease, len2 = Mathf.Max(1e-6f, (b - a).sqrMagnitude);
            ForCells(Grow(Rect.MinMaxRect(Mathf.Min(a.x, b.x), Mathf.Min(a.y, b.y), Mathf.Max(a.x, b.x), Mathf.Max(a.y, b.y)), far), (k, en) =>
            {
                float d = Vector2.Distance(en, a + (b - a) * Mathf.Clamp01(Vector2.Dot(en - a, b - a) / len2));
                if (d < far) free[k] = Mathf.Min(free[k], Mathf.SmoothStep(0, 1, Mathf.Clamp01((d - half) / ease)));
            });
        }

        static void Cliffs()
        {
            var c = land.plan["cliffs"]; if (c == null) return;
            float step = Num(c, "step", 15), lean = Num(c, "lean", 0.4f), from = Num(c, "from", 9), shelf = Num(c, "shelf", 0.35f), half = Num(c, "half", 16), ease = Num(c, "ease", 22), keep = Num(land.plan, "edgeKeep", 96), swell = Num(c, "swell", 0);
            // Where the land stays as it was: 0 there, 1 where cliffs may stand.
            var free = new float[FW * FH]; for (int k = 0; k < free.Length; k++) free[k] = 1f;
            foreach (var s in land.plan["sites"].Items) if (s["at"] != null) Spare(free, EN(s["at"]), EN(s["at"]), Num(s, "radius", 60) + 6f, Num(s, "ease", 60));
            var after = FloorsAfter(); // made when today's houses stand: the cliffs run as they did without them (NewLanes.cs)
            if (land.plan["mounds"] != null) foreach (var m in land.plan["mounds"].Items) if (!after.Contains(m)) Spare(free, EN(m["at"]), EN(m["at"]), Num(m, "radius", 20) + 4f, Mathf.Max(20f, Num(m, "ease", 20)));
            if (c["ways"] != null) foreach (var w in c["ways"].Items) for (int i = 0; i + 1 < w.Items.Count; i++) Spare(free, EN(w.Items[i]), EN(w.Items[i + 1]), half, ease);
            for (int gz = 0; gz < FH; gz++) for (int gx = 0; gx < FW; gx++) { float x = X0 + gx, z = Z0 + gz; free[gz * FW + gx] *= EdgeFade(x, z, keep) * (1f - Wet(x, z)); }

            var old = (float[])field.Clone();

            // Broad humps and hollows, so that shelves run everywhere and not only down the valleys' sides. Low ground keeps its level.
            if (swell > 0f) for (int gz = 0; gz < FH; gz++) for (int gx = 0; gx < FW; gx++)
                    {
                        int k = gz * FW + gx; if (free[k] <= 0f) continue; float x = X0 + gx, z = Z0 + gz, high = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(from + 4f, from + 26f, field[k]));
                        field[k] += free[k] * high * swell * ((Mathf.PerlinNoise(x / 163f + 17.9f, z / 163f + 73.3f) - 0.5f) * 2.4f + (Mathf.PerlinNoise(x / 61f + 101.3f, z / 61f + 29.7f) - 0.5f) * 0.9f);
                    }

            // The tables: high ground with a wandering edge.
            int tables = 0;
            if (c["tables"] != null) foreach (var j in c["tables"].Items)
                {
                    Vector2 at = EN(j["at"]), size = EN(j["half"]); float turn = Num(j, "turn", 0) * Mathf.Deg2Rad, high = Num(j, "height", 25), reach = Mathf.Max(size.x, size.y) * 1.3f; var along = new Vector2(Mathf.Cos(turn), Mathf.Sin(turn)); tables++;
                    ForCells(RectAround(at, reach, reach), (k, en) =>
                    {
                        var d = en - at; float p = Vector2.Dot(d, along) / size.x, q = (d.y * along.x - d.x * along.y) / size.y, far = Mathf.Sqrt(p * p + q * q); if (far > 1.3f) return;
                        far += (Mathf.PerlinNoise(en.x / 47f + 88.3f, en.y / 47f + 19.1f) - 0.5f) * 0.5f;
                        field[k] += high * free[k] * (1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.5f, 1f, far)));
                    });
                }

            // The lie of the land without its small unevenness, pulled about a little, every 4 m: its levels are where the cliffs run.
            int gw = (FW - 1) / G + 1, gh = (FH - 1) / G + 1; var lie = new float[gw * gh]; var was = new float[gw * gh];
            for (int j = 0; j < gh; j++) for (int i = 0; i < gw; i++) lie[j * gw + i] = field[j * G * FW + i * G];
            for (int pass = 0; pass < 6; pass++)
            {
                System.Array.Copy(lie, was, lie.Length);
                for (int j = 1; j < gh - 1; j++) for (int i = 1; i < gw - 1; i++) { int k = j * gw + i; lie[k] = (was[k] * 2f + was[k - 1] + was[k + 1] + was[k - gw] + was[k + gw]) / 6f; }
            }
            for (int j = 0; j < gh; j++) for (int i = 0; i < gw; i++) { float x = X0 + i * G, z = Z0 + j * G; was[j * gw + i] = lie[j * gw + i] + step * (0.5f * (Mathf.PerlinNoise(x / 71f + 5.3f, z / 71f + 61.7f) - 0.5f) + 0.2f * (Mathf.PerlinNoise(x / 23f + 33.1f, z / 23f + 2.9f) - 0.5f)); }

            int faces = 0;
            for (int gz = 0; gz < FH; gz++)
                for (int gx = 0; gx < FW; gx++)
                {
                    int k = gz * FW + gx; float a = free[k]; if (a <= 0f) continue;
                    int i = Mathf.Min(gw - 2, gx / G), j = Mathf.Min(gh - 2, gz / G); float tx = gx / (float)G - i, tz = gz / (float)G - j, x = X0 + gx, z = Z0 + gz;
                    float h00 = was[j * gw + i], h10 = was[j * gw + i + 1], h01 = was[(j + 1) * gw + i], h11 = was[(j + 1) * gw + i + 1], h = Mathf.Lerp(Mathf.Lerp(h00, h10, tx), Mathf.Lerp(h01, h11, tx), tz);
                    a *= Mathf.SmoothStep(0, 1, Mathf.Clamp01((h - from) / 5f)) * Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.26f, 0.38f, Mathf.PerlinNoise(x / 97f + 141.7f, z / 97f + 53.9f))); if (a <= 0f) continue;
                    float dx = Mathf.Lerp(h10 - h00, h11 - h01, tz) / G, dz = Mathf.Lerp(h01 - h00, h11 - h10, tx) / G;
                    float face = Mathf.Clamp(Mathf.Sqrt(dx * dx + dz * dz) * lean, 0.02f, 0.8f), t = h / step, n = Mathf.Floor(t); // the part of a step that is cliff: steeper country, broader faces, all leaning alike
                    float e = (t - n - 0.5f) / face + 0.5f + 0.5f * (Mathf.PerlinNoise(x / 6.5f + 7.7f, z / 6.5f + 91.3f) - 0.5f); e = Mathf.Clamp01(e) * 2f; float bed = Mathf.Min(1f, Mathf.Floor(e));
                    float cut = (n + (bed + Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.06f, 0.8f, e - bed))) * 0.5f) * step;
                    field[k] += a * (1f - shelf) * (cut - h); if (e > 0f && e < 2f && a > 0.8f) faces++;
                }
            int opened = WaysOut(old, free, c);
            report.Add("Cliffs: shelves " + step + " m apart, " + tables + " tables of high ground, " + (faces / 10000f).ToString("0.0") + " ha of rock face; " + (opened / 10000f).ToString("0.0") + " ha of hollows without a way out opened again");
        }

        /// <summary>Whoever falls into a hollow has to get out of it: the ways are walked backwards from, uphill no steeper than a body climbs, and what they do not reach goes back toward the ground it had.</summary>
        static int WaysOut(float[] old, float[] free, JsonValue c)
        {
            int opened = 0; var own = new bool[FW * FH]; for (int gz = 0; gz < FH; gz++) for (int gx = 0; gx < FW; gx++) own[gz * FW + gx] = Owns(Mathf.FloorToInt((X0 + gx) / Size), Mathf.FloorToInt((Z0 + gz) / Size));
            int gw = (FW - 1) / G + 1, gh = (FH - 1) / G + 1; var queue = new Queue<int>();
            for (int pass = 0; pass < 8; pass++)
            {
                var out_ = new bool[FW * FH]; queue.Clear();
                System.Action<Vector2> start = en => { var u = U(en); int k = Cell(u.x, u.y); if (own[k] && !out_[k]) { out_[k] = true; queue.Enqueue(k); } };
                foreach (var s in land.plan["sites"].Items) if (s["at"] != null) start(EN(s["at"]));
                if (c["ways"] != null) foreach (var w in c["ways"].Items) foreach (var p in w.Items) start(EN(p));
                while (queue.Count > 0)
                {
                    int k = queue.Dequeue(), gx = k % FW, gz = k / FW; float y = field[k];
                    for (int b = -1; b <= 1; b++) for (int a = -1; a <= 1; a++)
                        {
                            if (a == 0 && b == 0 || gx + a < 0 || gx + a >= FW || gz + b < 0 || gz + b >= FH) continue; int q = k + a + b * FW; if (out_[q] || !own[q]) continue;
                            if (y - field[q] <= 0.78f * (a != 0 && b != 0 ? 1.414f : 1f)) { out_[q] = true; queue.Enqueue(q); }
                        }
                }
                var shut = new float[gw * gh]; int n = 0; for (int k = 0; k < out_.Length; k++) if (own[k] && !out_[k] && free[k] > 0f) { n++; shut[k / FW / G * gw + k % FW / G] = 1f; }
                if (pass == 0) opened = n; if (n == 0) break;
                // The hollow and some 16 m round it, more each time it was not enough, fading out over as much again.
                var was = new float[shut.Length]; int wide = 4 + pass, soft = 8;
                for (int t = 0; t < wide + soft; t++)
                {
                    System.Array.Copy(shut, was, shut.Length);
                    for (int j = 1; j < gh - 1; j++) for (int i = 1; i < gw - 1; i++) { int k = j * gw + i; float l = was[k - 1], r = was[k + 1], d = was[k - gw], u = was[k + gw]; shut[k] = t < wide ? Mathf.Max(was[k], Mathf.Max(Mathf.Max(l, r), Mathf.Max(d, u))) : (was[k] * 2f + l + r + d + u) / 6f; }
                }
                for (int gz = 0; gz < FH; gz++) for (int gx = 0; gx < FW; gx++)
                    {
                        int i = Mathf.Min(gw - 2, gx / G), j = Mathf.Min(gh - 2, gz / G); float tx = gx / (float)G - i, tz = gz / (float)G - j, a = Mathf.Lerp(Mathf.Lerp(shut[j * gw + i], shut[j * gw + i + 1], tx), Mathf.Lerp(shut[(j + 1) * gw + i], shut[(j + 1) * gw + i + 1], tx), tz);
                        if (a > 0f) { int k = gz * FW + gx; field[k] = Mathf.Lerp(field[k], old[k], a); }
                    }
            }
            return opened;
        }
    }
}
