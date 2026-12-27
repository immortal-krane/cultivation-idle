// Where two level floors of one place meet and one lies well over the other, the bank between them is a built edge: a dry stone wall with a coping and a
// paved strip behind it, and, where nobody could come from one floor to the next, a flight of steps along the wall's foot. Plain arithmetic, x and z in
// metres as in Unity (x is minus east, z minus north), so that it can be tried on a built land's ground without Unity (Core.Tests, GroundTests).
// The builder gives it the ground and what stands there (Editor/LandTerraces.cs).
using System;
using System.Collections.Generic;

namespace AscendantDao.Game
{
    public struct TerraceFloor { public float x, z, r, ease, y; }

    /// <summary>One point of a wall: on the line, with the way out over the lower floor, and both heights.</summary>
    public struct TerracePoint { public float x, z, nx, nz, low, high; }

    public sealed class TerraceStair { public float x, z, dx, dz, nx, nz, low, high, run; } // the foot, by the wall; the way up; away from the wall

    public sealed class TerraceMesh
    {
        public readonly List<float> at = new List<float>(), uv = new List<float>(); public readonly List<int> tris = new List<int>();

        /// <summary>A quad seen from where `n` points. Unity's faces are seen from the side cross(b - a, c - a) points to.</summary>
        public void Quad(float[] a, float[] b, float[] c, float[] d, float nx, float ny, float nz)
        {
            float ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
            bool good = (uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz >= 0f; int o = at.Count / 3;
            foreach (var p in new[] { a, b, c, d }) { at.Add(p[0]); at.Add(p[1]); at.Add(p[2]); uv.Add(p[3]); uv.Add(p[4]); }
            foreach (int i in good ? new[] { 0, 1, 2, 0, 2, 3 } : new[] { 0, 2, 1, 0, 3, 2 }) tris.Add(o + i);
        }
    }

    public sealed class TerraceEdge
    {
        public const float Least = 2.2f, Most = 7.2f, Face = 0.8f, Batter = 0.12f, Back = 1.9f, Wide = 1.7f, Tread = 1.75f, Steep = 1.35f; // metres; Tread: how far a stair runs for a metre up
        const float Step = 0.5f, Reach = 4.5f, Climb = 0.75f; // Climb: what a person walks up in a metre

        readonly List<TerraceFloor> floors; readonly Func<float, float, float> ground, house; readonly Func<float, float, bool> keep;
        public readonly List<List<TerracePoint>> walls = new List<List<TerracePoint>>(); public readonly List<TerraceStair> stairs = new List<TerraceStair>();
        /// <summary>Floors that nobody comes to from the others, with steps or without.</summary>
        public int apart;

        /// <summary>ground: the height; house: metres to the nearest building (less than 0 in it); keep: ground that is not to be touched, as a road, water or steps.</summary>
        public TerraceEdge(List<TerraceFloor> floors, Func<float, float, float> ground, Func<float, float, float> house, Func<float, float, bool> keep)
        { this.floors = floors; this.ground = ground; this.house = house; this.keep = keep; Lines(); }

        float Off(int i, float x, float z) { var f = floors[i]; return Len(f.x - x, f.z - z) - f.r; }
        static float Len(float a, float b) { return (float)Math.Sqrt(a * a + b * b); }

        void Lines()
        {
            for (int a = 0; a < floors.Count; a++) for (int b = 0; b < floors.Count; b++)
                {
                    var A = floors[a]; var B = floors[b]; if (A.y - B.y < Least) continue; float far = Len(A.x - B.x, A.z - B.z); if (far < 1f || far - A.r - B.r > Reach * 2f) continue;
                    float nx = (B.x - A.x) / far, nz = (B.z - A.z) / far, tx = -nz, tz = nx; List<TerracePoint> run = null; float half = Math.Max(A.r, B.r) + Reach;
                    for (float t = -half; t <= half; t += Step)
                    {
                        // On this line across the two, the place that is as near to one edge as to the other.
                        float s0 = -A.r, s1 = far + B.r; for (int i = 0; i < 24; i++) { float m = (s0 + s1) * 0.5f, px = A.x + nx * m + tx * t, pz = A.z + nz * m + tz * t; if (Off(a, px, pz) < Off(b, px, pz)) s0 = m; else s1 = m; }
                        float x = A.x + nx * s0 + tx * t, z = A.z + nz * s0 + tz * t, d = Off(a, x, z); bool good = d < Reach && Math.Abs(d - Off(b, x, z)) < 0.05f;
                        for (int c = 0; good && c < floors.Count; c++) if (c != a && c != b && Off(c, x, z) < d - 0.05f) good = false;
                        var p = new TerracePoint { x = x, z = z }; if (good) good = Edge(a, b, ref p);
                        if (!good) { run = null; continue; }
                        if (run == null) walls.Add(run = new List<TerracePoint>()); run.Add(p);
                    }
                }
            Join(); walls.RemoveAll(w => w.Count < 8);
        }

        /// <summary>The way out over the lower floor here, and how high the wall stands. Not where it is no bank, and not through a house.</summary>
        bool Edge(int a, int b, ref TerracePoint p)
        {
            var A = floors[a]; var B = floors[b]; float la = Len(p.x - A.x, p.z - A.z), lb = Len(B.x - p.x, B.z - p.z); if (la < 0.1f || lb < 0.1f) return false;
            float nx = (p.x - A.x) / la + (B.x - p.x) / lb, nz = (p.z - A.z) / la + (B.z - p.z) / lb, l = Len(nx, nz); if (l < 0.3f) return false; p.nx = nx / l; p.nz = nz / l;
            p.high = Math.Min(A.y, ground(p.x - p.nx * 2.4f, p.z - p.nz * 2.4f)); p.low = Math.Max(B.y, ground(p.x + p.nx * 2.4f, p.z + p.nz * 2.4f)); float up = p.high - p.low; if (up < Least - 0.4f || up > Most) return false;
            for (float s = -1.2f; s <= 1.5f; s += 0.45f) { float x = p.x + p.nx * s, z = p.z + p.nz * s; if (keep(x, z) || house(x, z) < 0.1f) return false; }
            return true;
        }

        /// <summary>One wall out of the runs of several pairs of floors, where one ends at the other's beginning.</summary>
        void Join()
        {
            for (bool again = true; again;)
            {
                again = false;
                for (int i = 0; i < walls.Count && !again; i++) for (int j = 0; j < walls.Count && !again; j++)
                    {
                        if (i == j) continue; var e = walls[i][walls[i].Count - 1]; var s = walls[j][0];
                        if (Len(e.x - s.x, e.z - s.z) > 1.6f || e.nx * s.nx + e.nz * s.nz < 0.3f || Math.Abs(e.high - s.high) > 0.8f || Math.Abs(e.low - s.low) > 0.8f) continue;
                        walls[i].AddRange(walls[j]); walls.RemoveAt(j); again = true;
                    }
            }
            foreach (var w in walls) for (int n = 0; n < 3; n++)
                {
                    var o = w.ToArray(); for (int i = 1; i < o.Length - 1; i++)
                    {
                        var p = o[i]; p.x = (o[i - 1].x + p.x * 2f + o[i + 1].x) * 0.25f; p.z = (o[i - 1].z + p.z * 2f + o[i + 1].z) * 0.25f; p.high = (o[i - 1].high + p.high * 2f + o[i + 1].high) * 0.25f; p.low = (o[i - 1].low + p.low * 2f + o[i + 1].low) * 0.25f;
                        float x = o[i - 1].nx + p.nx * 2f + o[i + 1].nx, z = o[i - 1].nz + p.nz * 2f + o[i + 1].nz, l = Len(x, z); p.nx = x / l; p.nz = z / l; w[i] = p;
                    }
                }
        }

        /// <summary>The ground beside a wall: the upper floor's height up to its line and the lower one's from there, so that the slope between two corners lies inside the wall.</summary>
        public float Cut(float x, float z, float now)
        {
            float best = 2.6f, to = now; foreach (var w in walls) foreach (var p in w)
                {
                    float dx = x - p.x, dz = z - p.z, d = Len(dx, dz); if (d >= best) continue; float along = Math.Abs(dx * p.nz - dz * p.nx); if (along > 0.75f) continue;
                    best = d; to = dx * p.nx + dz * p.nz < -0.4f ? p.high : p.low;
                }
            return to;
        }

        // ------------------------------------------------------------------ steps

        /// <summary>
        /// Which floors come together on foot, and a stair where two do not and a wall between them has room for one. With `walked`, the ground as it is once the walls have been
        /// cut. A stair lies along the wall, on the lower floor.
        /// </summary>
        public void Stairs(Func<float, float, float> walked)
        {
            for (int n = 0; n < 12; n++)
            {
                var part = Parts(walked); var seen = new HashSet<int>(); for (int i = 0; i < floors.Count; i++) { int c = At(part, floors[i].x, floors[i].z, floors[i].r); if (c > 0 && size[c] > 24) seen.Add(c); } apart = Math.Max(0, seen.Count - 1); if (apart == 0) break;
                TerraceStair best = null; float least = float.MaxValue;
                foreach (var w in walls) for (int i = 0; i < w.Count; i++) foreach (int way in new[] { 1, -1 })
                        {
                            var s = Fit(w, i, way, walked); if (s == null) continue;
                            int lo = At(part, s.x - s.dx * 0.8f + s.nx * 0.8f, s.z - s.dz * 0.8f + s.nz * 0.8f, 1.6f), hi = At(part, s.x + s.dx * (s.run + 0.8f) - s.nx * 2.6f, s.z + s.dz * (s.run + 0.8f) - s.nz * 2.6f, 1.6f);
                            if (lo <= 0 || hi <= 0 || lo == hi) continue; float cost = s.high - s.low + Math.Abs(i - w.Count * 0.5f) * 0.05f; if (cost < least) { least = cost; best = s; }
                        }
                if (best == null) break; stairs.Add(best);
            }
            // And one at every long wall, though there is a way round: nobody lives over a yard and walks sixty metres to it.
            foreach (var w in walls)
            {
                if (w.Count * Step < 14f || stairs.Exists(s => w.Exists(p => Len(p.x - s.x, p.z - s.z) < 0.1f))) continue; TerraceStair best = null; float least = float.MaxValue;
                for (int i = 0; i < w.Count; i++) foreach (int way in new[] { 1, -1 }) { var s = Fit(w, i, way, walked); if (s == null) continue; float cost = Math.Abs(i + way * (s.run + 1.6f) / Step * 0.5f - w.Count * 0.5f); if (cost < least) { least = cost; best = s; } }
                if (best != null) stairs.Add(best);
            }
        }

        /// <summary>Easy steps, or steeper ones where the wall is too short for those.</summary>
        TerraceStair Fit(List<TerracePoint> w, int i, int way, Func<float, float, float> walked) { return Fit(w, i, way, walked, Tread) ?? Fit(w, i, way, walked, Steep); }

        TerraceStair Fit(List<TerracePoint> w, int i, int way, Func<float, float, float> walked, float tread)
        {
            var p = w[i]; float up = p.high - p.low, run = up * tread, all = run + 1.6f; int n = (int)Math.Ceiling(all / Step), e = i + way * n; if (e < 0 || e >= w.Count) return null;
            var q = w[e]; float dx = q.x - p.x, dz = q.z - p.z, l = Len(dx, dz); if (l < all * 0.9f) return null; run = Math.Min(run, l - 1.6f); dx /= l; dz /= l; float nx = -dz, nz = dx; if (nx * p.nx + nz * p.nz < 0f) { nx = -nx; nz = -nz; }
            float most = 0f; for (int k = i; k != e + way; k += way) { var o = w[k]; if (Math.Abs(o.high - p.high) > 0.25f || Math.Abs(o.low - p.low) > 0.35f) return null; most = Math.Max(most, Math.Abs((o.x - p.x) * nx + (o.z - p.z) * nz)); } if (most > 0.65f) return null;
            var s = new TerraceStair { x = p.x, z = p.z, dx = dx, dz = dz, nx = nx, nz = nz, low = p.low, high = p.high, run = run };
            for (float a = -1.6f; a <= all; a += 0.5f) for (float b = Face + 0.3f; b <= Face + Wide + 0.4f; b += 0.4f)
                { float x = s.x + dx * a + nx * b, z = s.z + dz * a + nz * b; if (keep(x, z) || house(x, z) < 0.35f || Math.Abs(walked(x, z) - s.low) > (a < 0f ? 0.4f : 0.9f)) return null; }
            for (float b = 0.4f; b <= 2.8f; b += 0.6f) { float x = s.x + dx * (run + 0.8f) - nx * b, z = s.z + dz * (run + 0.8f) - nz * b; if (house(x, z) < 0.3f || Math.Abs(walked(x, z) - s.high) > 0.5f && b > 1.4f) return null; }
            foreach (var o in stairs) if (Len(o.x - s.x, o.z - s.z) < all + 3f && o.low == s.low) return null;
            return s;
        }

        int gx, gz, gw, gh; readonly List<int> size = new List<int>(); // of each part, m2; a corner between two walls is none
        int At(int[] part, float x, float z, float r) { int best = 0; float least = float.MaxValue; for (int j = (int)-r; j <= r; j++) for (int i = (int)-r; i <= r; i++) { int a = (int)Math.Round(x) + i - gx, b = (int)Math.Round(z) + j - gz; if (a < 0 || b < 0 || a >= gw || b >= gh || part[b * gw + a] <= 0) continue; float d = i * i + j * j; if (d < least) { least = d; best = part[b * gw + a]; } } return best; }

        int[] Parts(Func<float, float, float> walked)
        {
            float x0 = 1e9f, z0 = 1e9f, x1 = -1e9f, z1 = -1e9f; foreach (var f in floors) { x0 = Math.Min(x0, f.x - f.r); x1 = Math.Max(x1, f.x + f.r); z0 = Math.Min(z0, f.z - f.r); z1 = Math.Max(z1, f.z + f.r); }
            gx = (int)x0 - 40; gz = (int)z0 - 40; gw = (int)(x1 - x0) + 81; gh = (int)(z1 - z0) + 81; var part = new int[gw * gh]; var y = new float[gw * gh];
            for (int j = 0; j < gh; j++) for (int i = 0; i < gw; i++) { float x = gx + i, z = gz + j; y[j * gw + i] = walked(x, z); part[j * gw + i] = house(x, z) < 0.3f || InWall(x, z) ? -1 : 0; }
            var join = new Dictionary<int, int>(); foreach (var s in stairs) { int a = Near(part, s.x - s.dx * 0.8f + s.nx * 0.8f, s.z - s.dz * 0.8f + s.nz * 0.8f), b = Near(part, s.x + s.dx * (s.run + 0.8f) - s.nx * 2.6f, s.z + s.dz * (s.run + 0.8f) - s.nz * 2.6f); if (a >= 0 && b >= 0) { join[a] = b; join[b] = a; } }
            int n = 0; var q = new Stack<int>(); size.Clear(); size.Add(0);
            for (int k = 0; k < part.Length; k++)
            {
                if (part[k] != 0) continue; part[k] = ++n; size.Add(0); q.Push(k);
                while (q.Count > 0)
                {
                    size[n]++; int c = q.Pop(), i = c % gw, j = c / gw, o; if (join.TryGetValue(c, out o) && part[o] == 0) { part[o] = n; q.Push(o); }
                    if (i > 0) Go(part, y, q, c, c - 1); if (i < gw - 1) Go(part, y, q, c, c + 1); if (j > 0) Go(part, y, q, c, c - gw); if (j < gh - 1) Go(part, y, q, c, c + gw);
                }
            }
            return part;
        }
        static void Go(int[] part, float[] y, Stack<int> q, int from, int to) { if (part[to] == 0 && Math.Abs(y[to] - y[from]) <= Climb) { part[to] = part[from]; q.Push(to); } }
        int Near(int[] part, float x, float z) { int a = (int)Math.Round(x) - gx, b = (int)Math.Round(z) - gz; for (int r = 0; r < 3; r++) for (int j = -r; j <= r; j++) for (int i = -r; i <= r; i++) { int k = (b + j) * gw + a + i; if (k >= 0 && k < part.Length && part[k] == 0) return k; } return -1; }
        bool InWall(float x, float z) { foreach (var w in walls) foreach (var p in w) { float dx = x - p.x, dz = z - p.z; if (Math.Abs(dx) > 1.5f || Math.Abs(dz) > 1.5f) continue; float s = dx * p.nx + dz * p.nz; if (s > -0.3f && s < 1f && Math.Abs(dx * p.nz - dz * p.nx) < 0.6f) return true; } return false; }

        /// <summary>Within `by` of a wall or a stair: nothing else may stand or grow there.</summary>
        public bool Covers(float x, float z, float by)
        {
            foreach (var w in walls) foreach (var p in w) { float dx = x - p.x, dz = z - p.z; if (Math.Abs(dx * p.nz - dz * p.nx) > 0.4f + by) continue; float s = dx * p.nx + dz * p.nz; if (s > -Back - by && s < Face + Batter * (p.high - p.low) + by) return true; }
            foreach (var t in stairs) { float dx = x - t.x, dz = z - t.z, a = dx * t.dx + dz * t.dz, b = dx * t.nx + dz * t.nz; if (a > -1.2f - by && a < t.run + 1.6f + by && b > 0f && b < Face + Wide + by) return true; }
            return false;
        }

        // ------------------------------------------------------------------ what is seen and stood on

        static float[] P(float x, float y, float z, float u, float v) { return new[] { x, y, z, u, v }; }
        static float[] On(TerracePoint p, float s, float y, float u, float v) { return P(p.x + p.nx * s, y, p.z + p.nz * s, u, v); }

        /// <summary>A stair's landing meets the wall here: no coping in the way.</summary>
        bool Gate(TerracePoint p) { foreach (var t in stairs) { float dx = p.x - t.x, dz = p.z - t.z, a = dx * t.dx + dz * t.dz; if (a > t.run - 0.1f && a < t.run + 1.7f && Math.Abs(dx * t.nx + dz * t.nz) < 1f && Math.Abs(p.high - t.high) < 0.5f) return true; } return false; }

        float Deep(TerracePoint p) { for (float s = 0.6f; s < Back; s += 0.1f) if (house(p.x - p.nx * s, p.z - p.nz * s) < 0.25f) return s - 0.1f; return Back; }

        public void WallMesh(List<TerracePoint> w, TerraceMesh stone, TerraceMesh flags)
        {
            const float Cope = 0.42f, Thick = 0.42f, Lift = 0.05f; float u = 0f;
            for (int i = 0; i < w.Count - 1; i++)
            {
                var p = w[i]; var q = w[i + 1]; float l = Len(q.x - p.x, q.z - p.z), v = u + l, hp = p.high - p.low, hq = q.high - q.low, fp = Face + Batter * hp, fq = Face + Batter * hq, dp = Deep(p), dq = Deep(q); bool open = Gate(p) || Gate(q);
                stone.Quad(On(p, fp, p.low - 0.6f, u, 0f), On(p, Face, p.high + Lift, u, hp + 0.65f), On(q, Face, q.high + Lift, v, hq + 0.65f), On(q, fq, q.low - 0.6f, v, 0f), p.nx, 0.1f, p.nz);
                flags.Quad(On(p, Face, p.high + Lift, u, 0f), On(p, -dp, p.high + Lift, u, Face + dp), On(q, -dq, q.high + Lift, v, Face + dq), On(q, Face, q.high + Lift, v, 0f), 0f, 1f, 0f);
                if (!open)
                {
                    stone.Quad(On(p, Face, p.high, u, 0f), On(p, Face, p.high + Cope, u, Cope), On(q, Face, q.high + Cope, v, Cope), On(q, Face, q.high, v, 0f), p.nx, 0f, p.nz);
                    stone.Quad(On(p, Face - Thick, p.high, u, 0f), On(p, Face - Thick, p.high + Cope, u, Cope), On(q, Face - Thick, q.high + Cope, v, Cope), On(q, Face - Thick, q.high, v, 0f), -p.nx, 0f, -p.nz);
                    stone.Quad(On(p, Face, p.high + Cope, u, 0f), On(p, Face - Thick, p.high + Cope, u, Thick), On(q, Face - Thick, q.high + Cope, v, Thick), On(q, Face, q.high + Cope, v, 0f), 0f, 1f, 0f);
                }
                for (int e = 0; e < 2; e++)
                {
                    // Where the wall, or its coping, ends: closed across.
                    var o = e == 0 ? p : q; float tx = (q.x - p.x) / l * (e == 0 ? -1f : 1f), tz = (q.z - p.z) / l * (e == 0 ? -1f : 1f), f = e == 0 ? fp : fq, d = e == 0 ? dp : dq; bool last = e == 0 ? i == 0 : i == w.Count - 2;
                    if (last) stone.Quad(On(o, f, o.low - 0.6f, f, 0f), On(o, Face, o.high + Lift, Face, o.high - o.low + 0.65f), On(o, -d, o.high + Lift, -d, o.high - o.low + 0.65f), On(o, -d, o.low - 0.6f, -d, 0f), tx, 0f, tz);
                    if (!open && (last || e == 0 && Gate(w[i - 1]) || e == 1 && Gate(w[i + 2]))) stone.Quad(On(o, Face, o.high, 0f, 0f), On(o, Face, o.high + Cope, 0f, Cope), On(o, Face - Thick, o.high + Cope, Thick, Cope), On(o, Face - Thick, o.high, Thick, 0f), tx, 0f, tz);
                }
                u = v;
            }
        }

        /// <summary>The steps, and as `walk` the slope that feet are put on.</summary>
        public static void StairMesh(TerraceStair t, TerraceMesh stone, TerraceMesh flags, TerraceMesh walk)
        {
            float up = t.high - t.low, foot = t.low - 0.5f, b0 = 0.2f, b1 = Face + Batter * up + Wide - 0.2f; int n = Math.Max(1, (int)Math.Ceiling(up / 0.2f)); float r = up / n, g = t.run / n;
            Func<float, float, float, float, float, float[]> at = (a, b, y, u, v) => P(t.x + t.dx * a + t.nx * b, y, t.z + t.dz * a + t.nz * b, u, v);
            for (int i = 0; i <= n; i++)
            {
                // The last one is the landing.
                float a0 = i * g, a1 = i < n ? a0 + g : t.run + 1.6f, y = i < n ? t.low + (i + 1) * r : t.high + 0.05f, y0 = i == 0 ? foot : t.low + i * r;
                flags.Quad(at(a0, b0, y, a0, b0), at(a0, b1, y, a0, b1), at(a1, b1, y, a1, b1), at(a1, b0, y, a1, b0), 0f, 1f, 0f);
                stone.Quad(at(a0, b0, y0, b0, y0 - foot), at(a0, b1, y0, b1, y0 - foot), at(a0, b1, y, b1, y - foot), at(a0, b0, y, b0, y - foot), -t.dx, 0f, -t.dz);
                stone.Quad(at(a0, b1, foot, a0, 0f), at(a1, b1, foot, a1, 0f), at(a1, b1, y, a1, y - foot), at(a0, b1, y, a0, y - foot), t.nx, 0f, t.nz);
            }
            float e = t.run + 1.6f; stone.Quad(at(e, b0, foot, b0, 0f), at(e, b1, foot, b1, 0f), at(e, b1, t.high + 0.05f, b1, up + 0.55f), at(e, b0, t.high + 0.05f, b0, up + 0.55f), t.dx, 0f, t.dz);
            walk.Quad(at(-g, b0, t.low, 0f, 0f), at(-g, b1, t.low, 0f, 0f), at(t.run - g, b1, t.high, 0f, 0f), at(t.run - g, b0, t.high, 0f, 0f), 0f, 1f, 0f);
            walk.Quad(at(t.run - g, b0, t.high, 0f, 0f), at(t.run - g, b1, t.high, 0f, 0f), at(e, b1, t.high + 0.05f, 0f, 0f), at(e, b0, t.high + 0.05f, 0f, 0f), 0f, 1f, 0f);
            foreach (float b in new[] { b1 }) walk.Quad(at(-g, b, t.low, 0f, 0f), at(t.run - g, b, t.high, 0f, 0f), at(e, b, t.high, 0f, 0f), at(e, b, foot, 0f, 0f), t.nx, 0f, t.nz);
            walk.Quad(at(e, b0, foot, 0f, 0f), at(e, b1, foot, 0f, 0f), at(e, b1, t.high + 0.05f, 0f, 0f), at(e, b0, t.high + 0.05f, 0f, 0f), t.dx, 0f, t.dz);
        }
    }
}
