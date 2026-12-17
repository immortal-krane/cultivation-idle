// Draws the Mortal World's map from the land itself: where water and roads run, how the ground rises and whose land is
// whose, as three small pictures the map's shader puts together (Shaders/Map.shader). Nothing here knows Unity, so the
// same drawing can be run and looked at outside it (unity/out/handover/map/preview).
//
//   lines   8 m a dot:  light and shade | how far the nearest water is (under half: in it) | the nearest road | the nearest path
//   ground  16 m a dot: the land's own colour | how far the nearest border is
//   lands   16 m a dot: whose land it is (its place in the list)
//
// Rows run from the south up, columns from the west, as a texture's do.
using System;
using System.Collections.Generic;

namespace AscendantDao.EditorTools
{
    public sealed class MapDraft
    {
        public const float Fine = 8f, WaterReach = 190f, RoadReach = 120f, PathReach = 60f, BorderReach = 480f;

        public struct Line { public float[] e, n, half; public bool path; }

        // What it is drawn from.
        public int W, H;
        public float step, east0, north0; // the south-west corner's sample
        public float[] height;
        public byte[] region, tint; // tint: r, g, b a sample
        public readonly List<Line> rivers = new List<Line>(), roads = new List<Line>(), lakes = new List<Line>(); // lakes: outlines

        // What comes of it.
        public int FW, FH;
        public byte[] lines, ground, lands;
        public float[] labelEast, labelNorth, labelRoom;

        static float Clamp01(float v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
        static byte B(float v) { return (byte)(Clamp01(v) * 255f + 0.5f); }

        float At(float[] a, float i, float j)
        {
            i = Math.Max(0, Math.Min(W - 1.001f, i)); j = Math.Max(0, Math.Min(H - 1.001f, j));
            int x = (int)i, y = (int)j, k = y * W + x; float u = i - x, v = j - y;
            return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + W] * (1 - u) + a[k + W + 1] * u) * v;
        }

        /// <summary>Softened over r samples each way, as often as asked.</summary>
        static float[] Soft(float[] a, int w, int h, int r, int times)
        {
            var b = (float[])a.Clone(); var t = new float[a.Length];
            for (int q = 0; q < times; q++)
            {
                for (int y = 0; y < h; y++)
                {
                    float s = 0; int c = 0; for (int x = 0; x <= r && x < w; x++) { s += b[y * w + x]; c++; }
                    for (int x = 0; x < w; x++) { t[y * w + x] = s / c; if (x + r + 1 < w) { s += b[y * w + x + r + 1]; c++; } if (x - r >= 0) { s -= b[y * w + x - r]; c--; } }
                }
                for (int x = 0; x < w; x++)
                {
                    float s = 0; int c = 0; for (int y = 0; y <= r && y < h; y++) { s += t[y * w + x]; c++; }
                    for (int y = 0; y < h; y++) { b[y * w + x] = s / c; if (y + r + 1 < h) { s += t[(y + r + 1) * w + x]; c++; } if (y - r >= 0) { s -= t[(y - r) * w + x]; c--; } }
                }
            }
            return b;
        }

        /// <summary>How many samples from each to the nearest that is as wanted (exact: Felzenszwalb and Huttenlocher's way).</summary>
        static float[] Away(bool[] set, int w, int h, bool want)
        {
            const float Far = 1e12f; var d = new float[w * h]; for (int i = 0; i < d.Length; i++) d[i] = set[i] == want ? 0 : Far;
            int m = Math.Max(w, h); var f = new float[m]; var g = new float[m]; var v = new int[m]; var z = new double[m + 1];
            for (int x = 0; x < w; x++) { for (int y = 0; y < h; y++) f[y] = d[y * w + x]; Row(f, g, v, z, h); for (int y = 0; y < h; y++) d[y * w + x] = g[y]; }
            for (int y = 0; y < h; y++) { for (int x = 0; x < w; x++) f[x] = d[y * w + x]; Row(f, g, v, z, w); for (int x = 0; x < w; x++) d[y * w + x] = (float)Math.Sqrt(g[x]); }
            return d;
        }

        static void Row(float[] f, float[] g, int[] v, double[] z, int n)
        {
            int k = 0; v[0] = 0; z[0] = double.NegativeInfinity; z[1] = double.PositiveInfinity;
            for (int q = 1; q < n; q++)
            {
                double s;
                while (true) { int p = v[k]; s = (f[q] + (double)q * q - (f[p] + (double)p * p)) / (2.0 * q - 2.0 * p); if (k > 0 && s <= z[k]) k--; else break; }
                k++; v[k] = q; z[k] = s; z[k + 1] = double.PositiveInfinity;
            }
            k = 0; for (int q = 0; q < n; q++) { while (z[k + 1] < q) k++; float a = q - v[k]; g[q] = a * a + f[v[k]]; }
        }

        /// <summary>The distance to a line, less its half width, kept where it is the least so far.</summary>
        void Draw(float[] into, Line l, float reach)
        {
            for (int s = 0; s + 1 < l.e.Length; s++)
            {
                float ax = (l.e[s] - east0) / Fine, ay = (l.n[s] - north0) / Fine, bx = (l.e[s + 1] - east0) / Fine, by = (l.n[s + 1] - north0) / Fine;
                float ha = l.half == null ? 0 : l.half[s] / Fine, hb = l.half == null ? 0 : l.half[s + 1] / Fine, r = reach / Fine + Math.Max(ha, hb), dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
                int x0 = Math.Max(0, (int)(Math.Min(ax, bx) - r)), x1 = Math.Min(FW - 1, (int)(Math.Max(ax, bx) + r) + 1), y0 = Math.Max(0, (int)(Math.Min(ay, by) - r)), y1 = Math.Min(FH - 1, (int)(Math.Max(ay, by) + r) + 1);
                for (int y = y0; y <= y1; y++)
                    for (int x = x0; x <= x1; x++)
                    {
                        float t = len < 1e-6f ? 0 : Clamp01(((x - ax) * dx + (y - ay) * dy) / len), px = x - ax - dx * t, py = y - ay - dy * t;
                        float d = ((float)Math.Sqrt(px * px + py * py) - ha - (hb - ha) * t) * Fine; int k = y * FW + x;
                        if (d < into[k]) into[k] = d;
                    }
            }
        }

        /// <summary>A line laid along the squares of a grid, drawn as a hand would.</summary>
        public static void Smooth(float[] a, int times)
        {
            var b = new float[a.Length];
            for (int q = 0; q < times; q++) { for (int i = 1; i + 1 < a.Length; i++) b[i] = (a[i - 1] + 2 * a[i] + a[i + 1]) * 0.25f; for (int i = 1; i + 1 < a.Length; i++) a[i] = b[i]; }
        }

        static bool Within(Line l, float e, float n)
        {
            bool odd = false;
            for (int i = 0, j = l.e.Length - 1; i < l.e.Length; j = i++) if (l.n[i] > n != l.n[j] > n && e < (l.e[j] - l.e[i]) * (n - l.n[i]) / (l.n[j] - l.n[i]) + l.e[i]) odd = !odd;
            return odd;
        }

        public void Draw(int count)
        {
            int per = (int)Math.Round(step / Fine); FW = (W - 1) * per + 1; FH = (H - 1) * per + 1;
            var water = Water();
            Pictures(per, water);
            Borders();
            Labels(count);
        }

        /// <summary>Metres to the nearest water, less than nothing in it: the sea and the pools by the height of the ground, lakes and rivers by their own outlines.</summary>
        float[] Water()
        {
            int ww = FW * 2 - 1, wh = FH * 2 - 1; var wet = new bool[ww * wh]; float s = Fine * 0.5f;
            for (int y = 0; y < wh; y++) for (int x = 0; x < ww; x++) wet[y * ww + x] = At(height, x * s / step, y * s / step) < -0.3f;
            foreach (var l in lakes)
            {
                float e0 = float.MaxValue, e1 = float.MinValue, n0 = float.MaxValue, n1 = float.MinValue;
                for (int i = 0; i < l.e.Length; i++) { e0 = Math.Min(e0, l.e[i]); e1 = Math.Max(e1, l.e[i]); n0 = Math.Min(n0, l.n[i]); n1 = Math.Max(n1, l.n[i]); }
                for (int y = Math.Max(0, (int)((n0 - north0) / s)); y < Math.Min(wh, (n1 - north0) / s); y++)
                    for (int x = Math.Max(0, (int)((e0 - east0) / s)); x < Math.Min(ww, (e1 - east0) / s); x++)
                        if (Within(l, east0 + x * s, north0 + y * s)) wet[y * ww + x] = true;
            }
            var away = Away(wet, ww, wh, true); var into = Away(wet, ww, wh, false); var water = new float[FW * FH];
            for (int y = 0; y < FH; y++)
                for (int x = 0; x < FW; x++)
                {
                    float sum = 0; int c = 0;
                    for (int b = -2; b <= 2; b++)
                        for (int a = -2; a <= 2; a++)
                        {
                            int px = x * 2 + a, py = y * 2 + b; if (px < 0 || py < 0 || px >= ww || py >= wh) continue;
                            int k = py * ww + px; sum += wet[k] ? 0.5f - into[k] : away[k] - 0.5f; c++;
                        }
                    water[y * FW + x] = sum / c * s;
                }
            foreach (var r in rivers) Draw(water, r, WaterReach);
            return water;
        }

        void Pictures(int per, float[] water)
        {
            int n = FW * FH; var road = new float[n]; var path = new float[n]; for (int k = 0; k < n; k++) road[k] = path[k] = 1e6f;
            foreach (var r in roads) if (r.path) Draw(path, r, PathReach); else Draw(road, r, RoadReach);

            // Light from the north-west over the softened ground, hollows a little darker, ridges a little lighter.
            var soft = Soft(height, W, H, 1, 2); var wide = Soft(height, W, H, 9, 2); var shade = new float[W * H];
            for (int y = 0; y < H; y++)
                for (int x = 0; x < W; x++)
                {
                    int k = y * W + x, l = Math.Max(0, x - 1), r = Math.Min(W - 1, x + 1), d = Math.Max(0, y - 1), u = Math.Min(H - 1, y + 1);
                    float gx = (soft[y * W + r] - soft[y * W + l]) / ((r - l) * step), gy = (soft[u * W + x] - soft[d * W + x]) / ((u - d) * step), steep = (float)Math.Sqrt(gx * gx + gy * gy);
                    float lit = (gx - gy) * 0.707f / (float)Math.Sqrt(1 + steep * steep); // ground rising to the east faces the light, ground rising to the north turns from it
                    float lie = Math.Max(-1, Math.Min(1, (soft[k] - wide[k]) / 60f));
                    shade[k] = 0.62f + 0.52f * (float)Math.Tanh(lit * 1.25f) + 0.10f * lie - 0.10f * Math.Min(1f, steep);
                }
            lines = new byte[n * 4];
            for (int y = 0; y < FH; y++)
                for (int x = 0; x < FW; x++)
                {
                    int k = y * FW + x;
                    lines[k * 4] = B(At(shade, (float)x / per, (float)y / per)); lines[k * 4 + 1] = B(0.5f + 0.5f * water[k] / WaterReach);
                    lines[k * 4 + 2] = B(road[k] / RoadReach); lines[k * 4 + 3] = B(path[k] / PathReach);
                }
        }

        float[] border;
        void Borders()
        {
            int n = W * H; lands = (byte[])region.Clone(); var edge = new bool[n];
            for (int y = 0; y < H; y++)
                for (int x = 0; x < W; x++)
                {
                    int k = y * W + x;
                    if (x + 1 < W && region[k] != region[k + 1]) edge[k] = edge[k + 1] = true;
                    if (y + 1 < H && region[k] != region[k + W]) edge[k] = edge[k + W] = true;
                }
            border = Soft(Away(edge, W, H, true), W, H, 1, 2); ground = new byte[n * 4];
            for (int c = 0; c < 3; c++)
            {
                var one = new float[n]; for (int k = 0; k < n; k++) one[k] = tint[k * 3 + c] / 255f;
                one = Soft(one, W, H, 2, 2); for (int k = 0; k < n; k++) ground[k * 4 + c] = B(one[k]);
            }
            for (int k = 0; k < n; k++) ground[k * 4 + 3] = B(border[k] * step / BorderReach);
        }

        /// <summary>A land's name goes where there is most room for it, towards its middle.</summary>
        void Labels(int count)
        {
            labelEast = new float[count]; labelNorth = new float[count]; labelRoom = new float[count];
            var mx = new double[count]; var my = new double[count]; var num = new int[count]; var best = new double[count];
            var dry = new bool[W * H]; for (int k = 0; k < dry.Length; k++) dry[k] = height[k] >= 0;
            for (int k = 0; k < W * H; k++) if (dry[k] && region[k] < count) { mx[region[k]] += k % W; my[region[k]] += k / W; num[region[k]]++; }
            var shore = Away(dry, W, H, false); for (int r = 0; r < count; r++) best[r] = double.MinValue;
            for (int k = 0; k < W * H; k++)
            {
                int r = region[k]; if (r >= count || !dry[k]) continue;
                double dx = k % W - mx[r] / num[r], dy = k / W - my[r] / num[r], off = Math.Min(k % W, W - 1 - k % W);
                double room = Math.Min(Math.Min(border[k], shore[k] + 12), off), v = room - 0.45 * Math.Sqrt(dx * dx + dy * dy);
                if (v > best[r]) { best[r] = v; labelEast[r] = east0 + k % W * step; labelNorth[r] = north0 + k / W * step; labelRoom[r] = (float)room * step; }
            }
        }
    }
}
