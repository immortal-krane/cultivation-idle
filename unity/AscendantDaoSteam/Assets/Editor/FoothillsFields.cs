// The worked ground round the villages (FoothillsVillages.cs): fields in rows, orchards, bamboo fences laid along the
// ground, and a hillside of rice terraces by the farming village (the masterplan's Lower Terraces). Crops, furrows and
// fences are merged into one mesh a field or yard, with a simpler one for far off.
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class CropField { public Vector2 c, al, inw; public float w, d; public string crop; public int seed; }
        sealed class Terraced { public Vector2 c, down, side; public float rx, ry, step, slope; public List<Vector3> paddies = new List<Vector3>(), water = new List<Vector3>(); }
        sealed class FenceRun
        {
            public List<Vector2> a = new List<Vector2>(), b = new List<Vector2>();
            public void Add(Vector2 p, Vector2 q) { if (Vector2.Distance(p, q) > 0.5f) { a.Add(p); b.Add(q); } }
            public Vector2 Middle { get { var m = Vector2.zero; for (int i = 0; i < a.Count; i++) m += (a[i] + b[i]) * 0.5f; return m / Mathf.Max(1, a.Count); } }
            /// <summary>Notes the cells near the fence, so only they look for it.</summary>
            public void Mark()
            {
                for (int i = 0; i < a.Count; i++)
                    for (float t = 0, len = Vector2.Distance(a[i], b[i]); t <= len; t += 1f)
                        for (int x = -2; x <= 2; x++) for (int z = -2; z <= 2; z++) { var p = Vector2.MoveTowards(a[i], b[i], t); railAt[Cell(p.x + x, p.y + z)] = true; }
            }
        }

        static readonly List<CropField> fields = new List<CropField>();
        static readonly List<Terraced> terraces = new List<Terraced>();
        static readonly List<FenceRun> rails = new List<FenceRun>();
        static bool[] railAt;

        /// <summary>Whether a fence is within `r` of p. A walker's grid is a metre, so the fence counts as a little thicker than it is.</summary>
        static bool ByRail(Vector2 p, float r)
        {
            if (railAt == null || !railAt[Cell(p.x, p.y)]) return false;
            foreach (var f in rails) for (int i = 0; i < f.a.Count; i++) if ((f.a[i] - p).sqrMagnitude < 900f && SegDist(p, f.a[i], f.b[i]) < r + 0.22f) return true;
            return false;
        }

        // ------------------------------------------------------------------ where the fields go

        static readonly string[] Crops = { "cabbage", "millet", "greens", "wheat", "cabbage", "millet", "greens", "fallow" };

        static CropField Lay(Vector2 near, float from, float to, System.Random rnd, string crop)
        {
            Vector2 road, dir; if (!NearRoad(near, 140f, out road, out dir)) dir = new Vector2(0, 1);
            CropField best = null; float bestS = float.MinValue;
            for (int t = 0; t < 420; t++)
            {
                float a = Rand(rnd, 0, Mathf.PI * 2f), m = Rand(rnd, from, to); var p = near + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * m;
                float w = Rand(rnd, 13f, 25f), d = Rand(rnd, 9f, 17f), y = Hat(p.x, p.y), turn = rnd.Next(2) * 90f + Rand(rnd, -5f, 5f); if (t > 260) { w *= 0.7f; d *= 0.7f; }
                var al = Turn(dir, turn); var inw = new Vector2(-al.y, al.x); float s = -m * 0.05f + w * d * 0.004f;
                if (s <= bestS || !Clear(p, 1f) || !ClearBox(p, al, inw, w + 1.6f, d + 1.6f, 0.4f, 0.085f * (w + d))) continue;
                best = new CropField { c = p, al = al, inw = inw, w = w, d = d, crop = crop, seed = rnd.Next(1, 99999) }; bestS = s;
            }
            if (best == null) return null;
            Take(best.c, best.al, best.inw, best.w + 0.6f, best.d + 0.6f, 2); fields.Add(best);
            if (crop != "orchard")
                for (float a = -best.w * 0.5f; a <= best.w * 0.5f; a += 0.5f) for (float b = -best.d * 0.5f; b <= best.d * 0.5f; b += 0.5f) { var p = best.c + best.al * a + best.inw * b; soilAt[Cell(p.x, p.y)] = 0.95f; }
            if (rnd.NextDouble() < (crop == "orchard" ? 0.6 : 0.35))
            {
                var f = new FenceRun(); float x = best.w * 0.5f + 0.5f, z = best.d * 0.5f + 0.5f, gate = Rand(rnd, -x + 3f, x - 5f); System.Func<float, float, Vector2> at = (a, b) => best.c + best.al * a + best.inw * b;
                f.Add(at(-x, z), at(x, z)); f.Add(at(x, z), at(x, -z)); f.Add(at(x, -z), at(gate + 2.4f, -z)); f.Add(at(gate, -z), at(-x, -z)); f.Add(at(-x, -z), at(-x, z));
                rails.Add(f); f.Mark();
            }
            return best;
        }

        static Vector2 Turn(Vector2 d, float deg) { float r = deg * Mathf.Deg2Rad, c = Mathf.Cos(r), s = Mathf.Sin(r); return new Vector2(d.x * c - d.y * s, d.x * s + d.y * c); }
        static void Fields(Vector2 near, float from, float to, int n, System.Random rnd) { int k = rnd.Next(Crops.Length); for (int i = 0; i < n; i++) Lay(near, from, to, rnd, Crops[(k + i) % Crops.Length]); }
        static void Orchard(Vector2 near, float from, float to, System.Random rnd) { Lay(near, from, to, rnd, "orchard"); }

        static void FieldThings(System.Random rnd)
        {
            int i = 0;
            foreach (var f in fields)
            {
                if (f.crop == "orchard")
                {
                    string tree = Pick(rnd, "trees/plumBlossom", "trees/blossom", "trees/roundLeaf");
                    for (float a = -f.w * 0.5f + 2f; a <= f.w * 0.5f - 1.5f; a += 4.4f) for (float b = -f.d * 0.5f + 2f; b <= f.d * 0.5f - 1.5f; b += 4.2f)
                            Grow(tree, f.c + f.al * (a + Rand(rnd, -0.3f, 0.3f)) + f.inw * (b + Rand(rnd, -0.3f, 0.3f)), Rand(rnd, 3.4f, 4.6f), rnd, -0.05f);
                    continue;
                }
                var p = f.c + f.al * f.w * Rand(rnd, -0.25f, 0.25f) + f.inw * 0.45f;
                if (i++ % 3 == 0 && f.crop != "fallow") Stand("scarecrow", p, YawOfDir(-f.inw));
                var q = f.c + f.al * (f.w * 0.5f - 1.2f) - f.inw * (f.d * 0.5f - 1f);
                if (f.crop == "fallow" || f.crop == "millet" && rnd.NextDouble() < 0.5) Stand(rnd.NextDouble() < 0.5 ? "hayStack" : "sheaves", q, Rand(rnd, 0, 360));
                else if (rnd.NextDouble() < 0.25) Stand("goodsBaskets", q, Rand(rnd, 0, 360));
            }
        }

        // ------------------------------------------------------------------ the rice terraces

        static bool InTerraces(Vector2 p, float r) { foreach (var t in terraces) { var o = p - t.c; float u = Vector2.Dot(o, t.side) / (t.rx * 1.14f + r), v = Vector2.Dot(o, t.down) / (t.ry * 1.14f + r); if (u * u + v * v < 1f) return true; } return false; }

        static float Broad(float x, float z) { float s = 0; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) s += Hat(x + i * 2.2f, z + j * 2.2f); return s / 25f; }

        /// <summary>Finds an even hillside near the farming village and lays a path to it, before the roads are cut.</summary>
        static void PickTerraces(Dictionary<string, AscendantDao.Crossplay.JsonValue> sites)
        {
            foreach (var st in sites.Values) if (st["at"] != null && KindOf(st) == "farming") PickTerraces(st);
        }

        static void PickTerraces(AscendantDao.Crossplay.JsonValue st)
        {
            var home = U(EN(st["at"])); Terraced best = null; float bestS = float.MinValue; Vector2 bestRoad = Vector2.zero;
            foreach (var size in new[] { new Vector2(38f, 25f), new Vector2(31f, 20f), new Vector2(25f, 16f) })
            {
                for (float x = -310f; x <= 310f; x += 9f) for (float z = -310f; z <= 310f; z += 9f)
                    {
                        var c = home + new Vector2(x, z); float far = new Vector2(x, z).magnitude;
                        if (far < 95f || far > 310f || EdgeFade(c.x, c.y, 120f) < 0.99f || InCity(c) || WaterHere(c.x, c.y)) continue;
                        System.Func<Vector2, Vector2> grad = p => new Vector2(Broad(p.x + 6, p.y) - Broad(p.x - 6, p.y), Broad(p.x, p.y + 6) - Broad(p.x, p.y - 6)) / 12f;
                        var g = grad(c); float slope = g.magnitude; if (slope < 0.15f || slope > 0.4f) continue;
                        var down = -g / slope; var side = new Vector2(-down.y, down.x); float worst = 1f, sum = 0; int n = 0; bool ok = true;
                        for (int i = -3; i <= 3 && ok; i++) for (int j = -3; j <= 3 && ok; j++)
                            {
                                if (i * i + j * j > 10) continue;
                                var p = c + side * size.x * i / 3f + down * size.y * j / 3f; var q = grad(p); float m = q.magnitude;
                                float turn = m < 0.01f ? -1f : Vector2.Dot(-q / m, down); worst = Mathf.Min(worst, turn); sum += m; n++;
                                if (turn < 0.45f || m < 0.06f || m > 0.6f || WaterHere(p.x, p.y) || TakenBefore(p)) ok = false;
                            }
                        if (!ok) continue;
                        float nearRoad = float.MaxValue; var at = Vector2.zero;
                        foreach (var r in roads) for (int i = 1; i < r.pts.Count; i++)
                            {
                                var a = r.pts[i]; if ((a - c).sqrMagnitude > 90000f) continue; float d = SegDist(c, r.pts[i - 1], a);
                                if (d < size.x + 12f) { var o = a - c; float u = Vector2.Dot(o, side) / (size.x * 1.15f + 7f), v = Vector2.Dot(o, down) / (size.y * 1.15f + 7f); if (u * u + v * v < 1f) { ok = false; break; } }
                                if (r.kind == "trail") continue;
                                int wet = 0; for (int k = 1; k < 10; k++) { var q = Vector2.Lerp(c, a, k / 10f); if (WaterHere(q.x, q.y)) wet++; }
                                d += wet * 60f; if (d < nearRoad) { nearRoad = d; at = a; }
                            }
                        foreach (var l in lookouts) if (Vector2.Distance(l, c) < size.x + 14f) ok = false;
                        if (!ok || nearRoad > 190f) continue;
                        float mean = sum / n, s = worst * 1.5f - Mathf.Abs(mean - 0.25f) * 5f - far * 0.004f - nearRoad * 0.004f;
                        if (s > bestS) { bestS = s; bestRoad = at; best = new Terraced { c = c, down = down, side = side, rx = size.x, ry = size.y, slope = mean, step = Mathf.Clamp(mean * 5.2f, 0.75f, 1.25f) }; }
                    }
                if (best != null) break;
            }
            if (best == null) { report.Add("  rice terraces: no even hillside near " + st["name"].AsString()); return; }
            terraces.Add(best);
            float end = Vector2.Dot(bestRoad - best.c, best.side) > 0 ? 1f : -1f; var foot = best.c + best.side * end * (best.rx * 1.12f + 3f);
            if (terraceOver > 0) { stillLevel = float.NaN; Shun(); foreach (var p in new[] { bestRoad, foot }) for (int dx = -4; dx <= 4; dx++) for (int dz = -4; dz <= 4; dz++) shun[Cell(p.x + dx, p.y + dz)] = false; } // a late one goes round the houses (NewLanes.cs)
            roads.Add(new Road { id = terraces.Count == 1 ? "terraceTrail" : "terraceTrail" + terraces.Count, name = "the path to the rice terraces", kind = "trail", width = 1.8f, grade = 0.25f, pts = Route(bestRoad, foot, 0.25f, false) }); shun = null; if (terraceOver > 0) LatePath(roads[roads.Count - 1]);
            report.Add("  rice terraces at (" + (-best.c.x).ToString("0") + " E, " + (-best.c.y).ToString("0") + " N), " + (best.rx * 2).ToString("0") + " by " + (best.ry * 2).ToString("0") + " m, steps of " + best.step.ToString("0.00") + " m");
        }

        /// <summary>
        /// A terrace's height over its own level, `d` metres in from its outer edge of `W`: a raised bank, a slope under the water, the paddy's floor, a
        /// shore, and the bank up to the next one. The ground is known only every metre, so each side slopes for about a metre where the water meets it:
        /// a sheer step there drew the water's edge in saw teeth.
        /// </summary>
        static float Tread(float d, float W, float step)
        {
            const float Crest = 0.9f, In = 1.1f, Shore = 0.6f, Up = 0.9f; float s = Mathf.Min(1f, W / (Crest + In + Shore + Up + 0.9f)), up = W - Up * s, shore = up - Shore * s;
            if (d < Crest * s) return 0.24f;
            if (d > up) return Mathf.Lerp(0.25f, step + 0.24f, (d - up) / (Up * s));
            if (d > shore) return Mathf.Lerp(-0.1f, 0.25f, (d - shore) / (Shore * s));
            return Mathf.Lerp(0.24f, -0.1f, (d - Crest * s) / (In * s));
        }

        /// <summary>How far a spot `d` metres in from a terrace's outer edge, `W` wide, is on the face of a bank (0 to 1): the rise at its back, and the outermost of its own lip.</summary>
        static float Riser(float d, float W)
        {
            float s = Mathf.Min(1f, W / 4.4f), up = W - 0.9f * s; // as in Tread
            return Mathf.Max(Mathf.InverseLerp(up - 0.5f, up, d), Mathf.InverseLerp(0.8f, 0.3f, d));
        }

        const float PaddyWater = 0.1f; // over the terrace's level

        /// <summary>Steps the hillside along its contours: level paddies, each with a raised lip at its outer edge, and two earth paths up through them.</summary>
        static void CarveTerraces()
        {
            bool mud = land.plan["riceBanks"] != null && land.plan["riceBanks"].AsString() == "mud"; // each step's bank bare and dark, so the steps show from below, where the water does not
            foreach (var t in terraces)
            {
                int R = Mathf.CeilToInt(t.rx * 1.2f + 4f), gx0 = Mathf.RoundToInt(t.c.x - X0) - R, gz0 = Mathf.RoundToInt(t.c.y - Z0) - R, N = R * 2 + 1;
                var h = new float[N * N]; for (int j = 0; j < N; j++) for (int i = 0; i < N; i++) h[j * N + i] = Broad(X0 + gx0 + i, Z0 + gz0 + j);
                var level = new float[N * N]; for (int i = 0; i < level.Length; i++) level[i] = float.NaN; var wet = new bool[N * N]; // where there is a paddy, its level
                for (int j = 1; j < N - 1; j++) for (int i = 1; i < N - 1; i++)
                    {
                        int gx = gx0 + i, gz = gz0 + j, k = gz * FW + gx; var p = new Vector2(X0 + gx, Z0 + gz); var o = p - t.c;
                        float u = Vector2.Dot(o, t.side), v = Vector2.Dot(o, t.down), e = Mathf.Sqrt(u * u / (t.rx * t.rx) + v * v / (t.ry * t.ry)) + (Mathf.PerlinNoise(p.x / 13f + 3f, p.y / 13f + 8f) - 0.5f) * 0.14f;
                        if (e > 1.14f || roadAt[k] > 0.3f || !float.IsNaN(waterAt[k])) continue;
                        float hy = h[j * N + i], L = Mathf.Floor(hy / t.step), here = new Vector2(h[j * N + i + 1] - h[j * N + i - 1], h[(j + 1) * N + i] - h[(j - 1) * N + i]).magnitude * 0.5f;
                        float lip = (hy / t.step - L) * t.step / Mathf.Max(0.08f, here); // metres in from the paddy's outer edge
                        float path = Mathf.Min(Mathf.Abs(u + t.rx * 0.36f), Mathf.Abs(u - t.rx * 0.42f));
                        float tread = Tread(lip, t.step / Mathf.Max(0.08f, here), t.step), dry = Mathf.Max(Mathf.InverseLerp(0.88f, 0.94f, e), Mathf.InverseLerp(4.2f, 3.1f, path)); tread = Mathf.Max(tread, Mathf.Lerp(tread, 0.24f, dry)); // banked at its rim and along the paths
                        float y = Mathf.Lerp(hy, L * t.step + tread, Mathf.SmoothStep(0, 1, (path - 1.7f) / 1.3f)); // the path broad enough to run up, its sides eased
                        field[k] = e > 1f ? Mathf.Lerp(y, field[k], Mathf.SmoothStep(0, 1, (e - 1f) / 0.14f)) : y;
                        greenAt[k] = true; used[k] = 3;
                        if (path < 1.3f) soilAt[k] = e < 1f ? 0.9f : 0.4f;
                        else if (e < 0.94f && path > 3.1f && tread < PaddyWater) { wet[j * N + i] = true; level[j * N + i] = L * t.step; }
                        else if (mud && e < 0.97f && path > 3.1f) soilAt[k] = Mathf.Max(soilAt[k], 0.95f * Riser(lip, t.step / Mathf.Max(0.08f, here)));
                    }
                // No water stands beside a drop: there the bank is made up to its full height first.
                var made = new List<int>();
                for (int j = 1; j < N - 1; j++) for (int i = 1; i < N - 1; i++)
                    {
                        int at = j * N + i; if (!wet[at]) continue; float top = level[at] + PaddyWater; bool open = false;
                        for (int b = -1; b <= 1; b++) for (int a = -1; a <= 1; a++) { int o = at + b * N + a; if (field[(gz0 + j + b) * FW + gx0 + i + a] < top && !(wet[o] && level[o] == level[at])) open = true; }
                        if (open) made.Add(at);
                    }
                foreach (int at in made) { wet[at] = false; field[(gz0 + at / N) * FW + gx0 + at % N] = level[at] + 0.24f; }
                for (int j = 0; j < N - 1; j++) for (int i = 0; i < N - 1; i++)
                    {
                        // The water lies over every square with a corner under it, and the ground rising through it draws its edge.
                        int at = j * N + i; float x = X0 + gx0 + i, z = Z0 + gz0 + j; if (wet[at]) { soilAt[(gz0 + j) * FW + gx0 + i] = 0.8f; t.paddies.Add(new Vector3(x, level[at], z)); }
                        float last = float.NaN; foreach (int o in new[] { at, at + 1, at + N, at + N + 1 }) if (wet[o] && level[o] != last) { last = level[o]; t.water.Add(new Vector3(x + 0.5f, last, z + 0.5f)); }
                    }
                var foot = t.c - t.side * t.rx * 0.36f + t.down * (t.ry + 3f); var head = t.c - t.side * t.rx * 0.36f - t.down * t.ry * 0.95f;
                report.Add("  rice terraces: " + t.paddies.Count + " m2 of paddy; a path up them from " + (-foot.x).ToString("0.0") + " E " + (-foot.y).ToString("0.0") + " N to " + (-head.x).ToString("0.0") + " E " + (-head.y).ToString("0.0") + " N");
            }
        }

        /// <summary>After the pads are levelled: the mine's floor, the terraces, and trodden earth round the country houses.</summary>
        static void VillageGround()
        {
            CarveTerraces(); CarveFlats();
            var mineFloors = new List<Foot>(); if (mineFoot != null) mineFloors.Add(mineFoot); foreach (var mm in moreMines) mineFloors.Add(mm.Key);
            foreach (var f in mineFloors)
            {
                var o = Ax(f.yaw) * f.face; var s = new Vector2(-o.y, o.x); float y = 0; for (int i = -1; i <= 1; i++) { var p = f.c + o * 4.5f + s * i * 2f; y += Hat(p.x, p.y) / 3f; }
                f.y = y;
                for (float a = -5f; a <= 5f; a += 0.5f) for (float b = -4.3f; b <= 11f; b += 0.5f)
                    {
                        var p = f.c + s * a + o * b; int k = Cell(p.x, p.y); if (!float.IsNaN(waterAt[k])) continue;
                        float wide = b < 2.4f ? 2.1f : 3.6f, off = Mathf.Max(0, Mathf.Abs(a) - wide, b - 7f); if (off > 3.5f || b < 2.4f && off > 0f) continue;
                        field[k] = Mathf.Lerp(y - 0.02f, field[k], Mathf.SmoothStep(0, 1, off / 4f)); soilAt[k] = Mathf.Max(soilAt[k], 0.9f * (1f - off / 4f));
                    }
            }
            foreach (var f in feet)
            {
                if (f.model == null || !(f.cat == "farm" || Rural(f.model.Substring(Mathf.Min(f.model.Length, Drawn.Length))))) continue;
                int R = Mathf.CeilToInt(Mathf.Max(f.w, f.d) * 0.75f + 4f);
                for (int x = -R; x <= R; x++) for (int z = -R; z <= R; z++)
                    {
                        var p = f.c + new Vector2(x, z); int k = Cell(p.x, p.y); float d = FootDist(f, new Vector2(Mathf.Round(p.x), Mathf.Round(p.y)));
                        float m = Mathf.PerlinNoise(p.x / 3.1f + 7f, p.y / 3.1f + 2f) * 1.6f, w = 0.85f * (1f - Mathf.SmoothStep(0, 1, (d - m) / 2.6f)); if (w > soilAt[k]) soilAt[k] = w;
                    }
            }
        }

        // ------------------------------------------------------------------ meshes

        sealed class Soup
        {
            readonly List<Vector3> v = new List<Vector3>(), n = new List<Vector3>(); readonly List<Vector2> uv = new List<Vector2>();
            readonly List<Material> mats = new List<Material>(); readonly List<List<int>> tris = new List<List<int>>();
            Vector3 zero;
            public float shade = -1f; // the place on the crops' dark to light ramp for flat faces, where they are a crop's
            public bool Empty { get { return v.Count == 0; } }
            public List<int> Of(Material m) { int i = mats.IndexOf(m); if (i < 0) { mats.Add(m); tris.Add(new List<int>()); i = mats.Count - 1; } return tris[i]; }
            public int Point(Vector3 p, Vector3 nrm, Vector2 t) { v.Add(p); n.Add(nrm); uv.Add(t); return v.Count - 1; }
            /// <summary>A face of three or four corners, turned to look the way `to` points.</summary>
            public void Face(Material m, Vector3 to, float size, params Vector3[] c)
            {
                var f = Vector3.Cross(c[1] - c[0], c[2] - c[0]).normalized; bool flip = Vector3.Dot(f, to) < 0; if (flip) f = -f;
                if (v.Count == 0) zero = new Vector3(Mathf.Floor(c[0].x), 0, Mathf.Floor(c[0].z)); // the pattern counts from the piece's own corner, so it keeps its detail in few bits
                int b = v.Count; bool flat = Mathf.Abs(f.y) > 0.5f; foreach (var e in c) { var p = e - zero; Point(e, f, shade >= 0 ? new Vector2(0.5f, shade) : flat ? new Vector2(p.x, p.z) / size : new Vector2(p.x + p.z, p.y) / size); }
                var t = Of(m); for (int i = 2; i < c.Length; i++) { t.Add(b); t.Add(b + (flip ? i : i - 1)); t.Add(b + (flip ? i - 1 : i)); }
            }
            /// <summary>A blade: from its root to its tip, `w` wide at the root and `tip` of that at the end. Lit as the ground is.</summary>
            public void Blade(Material m, Vector3 root, Vector3 end, Vector3 across, float w, float tip, float dark, float light)
            {
                int b = v.Count; var o = across * w * 0.5f; Point(root - o, Vector3.up, new Vector2(0.5f, dark)); Point(root + o, Vector3.up, new Vector2(0.5f, dark)); Point(end + o * tip, Vector3.up, new Vector2(0.5f, light));
                var t = Of(m); t.Add(b); t.Add(b + 1); t.Add(b + 2);
                if (tip > 0.05f) { Point(end - o * tip, Vector3.up, new Vector2(0.5f, light)); t.Add(b); t.Add(b + 2); t.Add(b + 3); }
            }
            public void Copy(Mesh src, Matrix4x4 m, Material[] with)
            {
                var sv = src.vertices; var sn = src.normals; var su = src.uv; int b = v.Count; var nm = m.inverse.transpose;
                for (int i = 0; i < sv.Length; i++) Point(m.MultiplyPoint3x4(sv[i]), nm.MultiplyVector(sn[i]).normalized, su.Length > i ? su[i] : Vector2.zero);
                for (int s = 0; s < src.subMeshCount; s++) { var t = Of(with[Mathf.Min(s, with.Length - 1)]); foreach (int i in src.GetTriangles(s)) t.Add(b + i); }
            }
            public Renderer Make(Transform under, string name, bool shadows, bool tangents)
            {
                var mesh = new Mesh { name = name, indexFormat = v.Count > 65000 ? IndexFormat.UInt32 : IndexFormat.UInt16 };
                mesh.SetVertices(v); mesh.SetNormals(n); mesh.SetUVs(0, uv); mesh.subMeshCount = mats.Count; for (int i = 0; i < mats.Count; i++) mesh.SetTriangles(tris[i], i);
                if (tangents) mesh.RecalculateTangents();
                // Plain vertex formats: packed ones (bytes and half floats) draw right in the editor but as blinding white in the built game.
                mesh.RecalculateBounds();
                AssetDatabase.CreateAsset(mesh, Out + "Tiles/" + name + ".asset");
                var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer)) { isStatic = true }; go.transform.SetParent(under, false); go.GetComponent<MeshFilter>().sharedMesh = mesh;
                var r = go.GetComponent<MeshRenderer>(); r.sharedMaterials = mats.ToArray(); r.shadowCastingMode = shadows ? ShadowCastingMode.On : ShadowCastingMode.Off;
                return r;
            }
        }

        static Vector3 Gr(Vector2 p, float up) { return new Vector3(p.x, Hat(p.x, p.y) + up, p.y); }
        static void Lods(GameObject go, float near, Renderer a, float far, Renderer b)
        {
            var g = go.AddComponent<LODGroup>(); g.SetLODs(b != null ? new[] { new LOD(near, new[] { a }), new LOD(far, new[] { b }) } : new[] { new LOD(far, new[] { a }) }); g.RecalculateBounds();
        }

        static Material Crop(string hex) { return KitMaterial("own_crop_" + hex); }

        static void VillageTile(int a, int b)
        {
            GameObject root = null; System.Func<string, GameObject> under = n => { if (root == null) root = new GameObject("Fields and fences") { isStatic = true }; var g = new GameObject(n) { isStatic = true }; g.transform.SetParent(root.transform, false); return g; };
            var look = land.plan == null ? null : land.plan["look"]; float snow = look == null || look["snow"] == null ? float.MaxValue : (float)look["snow"].Number; // nothing green stands in a field under snow
            for (int i = 0; i < fields.Count; i++) if (Hat(fields[i].c.x, fields[i].c.y) > snow) fields[i].crop = fields[i].crop == "orchard" ? "orchard" : "fallow";
            for (int i = 0; i < fields.Count; i++) if (InTile(fields[i].c, a, b) && fields[i].crop != "orchard") GrowField(under("Field " + i + " " + fields[i].crop), fields[i], i);
            for (int i = 0; i < rails.Count; i++) if (InTile(rails[i].Middle, a, b)) FenceMesh(under("Fence " + i), rails[i], i);
            foreach (var t in terraces) Paddies(under, t, a, b);
            FlatTile(under, a, b);
        }

        /// <summary>A field: ridges of earth with the crop in rows on them; far off, a strip of colour to each row.</summary>
        static void GrowField(GameObject go, CropField f, int id)
        {
            var earth = KitMaterial("mm_dirtRoad_c4b093"); var rnd = new System.Random(f.seed); var near = new Soup(); var far = new Soup { shade = f.crop == "fallow" ? -1f : 0.62f };
            float gap = f.crop == "cabbage" ? 1.0f : f.crop == "greens" ? 0.85f : 0.75f; string afar = f.crop == "cabbage" ? "82905f" : f.crop == "greens" ? "56713f" : f.crop == "wheat" ? "8c8753" : "887747", leaf = f.crop == "cabbage" ? "86a564" : f.crop == "greens" ? "5f8741" : f.crop == "wheat" ? "8f9c4e" : "7f8d48";
            float tall = f.crop == "cabbage" ? 0.24f : f.crop == "greens" ? 0.34f : f.crop == "wheat" ? 0.62f : 1.0f; bool crop = f.crop != "fallow";
            for (float b = -f.d * 0.5f + 0.5f; b <= f.d * 0.5f - 0.4f; b += gap)
            {
                System.Func<float, float, float, Vector3> at = (x, o, up) => Gr(f.c + f.al * x + f.inw * (b + o), up);
                float x0 = -f.w * 0.5f + 0.3f, x1 = f.w * 0.5f - 0.3f, r = gap * 0.42f; var left = new Vector3(f.inw.x, 0.4f, f.inw.y);
                for (float x = x0; x < x1; x += 1.5f) { float e = Mathf.Min(x1, x + 1.5f); if (WayThrough(f.c + f.al * ((x + e) * 0.5f) + f.inw * b, 0.2f)) continue; near.Face(earth, left, 3f, at(x, r, -0.05f), at(e, r, -0.05f), at(e, 0, 0.13f), at(x, 0, 0.13f)); near.Face(earth, -left + Vector3.up * 0.8f, 3f, at(x, -r, -0.05f), at(e, -r, -0.05f), at(e, 0, 0.13f), at(x, 0, 0.13f)); }
                for (float x = x0; x < x1; x += 4f)
                {
                    float e = Mathf.Min(x1, x + 4f), up = crop ? tall * 0.8f + 0.1f : 0.12f; var m = crop ? Crop(afar) : earth;
                    far.Face(m, left + Vector3.up, 3f, at(x, r * 0.8f, 0f), at(e, r * 0.8f, 0f), at(e, 0, up), at(x, 0, up)); far.Face(m, -left + Vector3.up * 1.8f, 3f, at(x, -r * 0.8f, 0f), at(e, -r * 0.8f, 0f), at(e, 0, up), at(x, 0, up));
                }
                if (!crop) continue;
                float every = f.crop == "cabbage" ? 0.62f : f.crop == "greens" ? 0.42f : 0.34f;
                for (float x = x0 + 0.2f; x < x1 - 0.1f; x += every) if (rnd.NextDouble() > 0.05 && !WayThrough(f.c + f.al * x + f.inw * b, 0.2f)) PlantOne(near, f.crop, at(x + Rand(rnd, -0.06f, 0.06f), Rand(rnd, -0.05f, 0.05f), 0.1f), leaf, tall * Rand(rnd, 0.8f, 1.12f), rnd);
            }
            Lods(go, 0.22f, near.Make(go.transform, "Field " + id, false, true), 0.025f, far.Make(go.transform, "Field far " + id, false, false));
        }

        static Vector3 Dir(float deg, float up) { float r = deg * Mathf.Deg2Rad; return new Vector3(Mathf.Cos(r), up, Mathf.Sin(r)); }
        static Vector3 Side(float deg) { float r = deg * Mathf.Deg2Rad; return new Vector3(-Mathf.Sin(r), 0, Mathf.Cos(r)); }

        static void PlantOne(Soup s, string crop, Vector3 p, string leaf, float h, System.Random rnd)
        {
            var m = Crop(leaf); float a0 = Rand(rnd, 0, 360);
            if (crop == "cabbage")
            {
                var pale = Crop("a9bf83");
                for (int i = 0; i < 6; i++) { float a = a0 + i * 60f; s.Blade(m, p + Dir(a, 0) * 0.05f, p + Dir(a, 0) * h * 1.1f + Vector3.up * h * Rand(rnd, 0.4f, 0.65f), Side(a), h * 0.6f, 1.5f, 0.1f, 0.85f); }
                for (int i = 0; i < 5; i++) { float a = a0 + 30f + i * 72f; s.Blade(pale, p + Dir(a, 0) * h * 0.5f + Vector3.up * 0.03f, p + Dir(a, 0) * h * 0.14f + Vector3.up * h, Side(a), h * 0.66f, 0.6f, 0.35f, 1f); }
            }
            else if (crop == "greens") for (int i = 0; i < 6; i++) { float a = a0 + i * 60f + Rand(rnd, -12f, 12f); s.Blade(m, p, p + Dir(a, 0) * h * 0.55f + Vector3.up * h * Rand(rnd, 0.7f, 1f), Side(a), 0.07f, 2f, 0.05f, 0.95f); }
            else
            {
                var gold = Crop(crop == "wheat" ? "b3a066" : "9a7d45"); int n = crop == "wheat" ? 5 : 4;
                for (int i = 0; i < n; i++)
                {
                    float a = a0 + i * 360f / n + Rand(rnd, -20f, 20f); var root = p + Dir(a, 0) * 0.07f; var top = root + Dir(a, 0) * h * 0.14f + Vector3.up * h * Rand(rnd, 0.85f, 1f);
                    s.Blade(m, root, top, Side(a + 40f), 0.035f, 0.5f, 0.05f, 0.8f); s.Blade(m, root + Vector3.up * h * 0.25f, root + Dir(a + 90f, 0) * h * 0.3f + Vector3.up * h * 0.55f, Side(a + 90f), 0.05f, 0f, 0.3f, 0.9f);
                    var droop = Dir(a, 0) * h * 0.1f + Vector3.up * (crop == "wheat" ? h * 0.18f : -h * 0.05f); s.Blade(gold, top - Vector3.up * 0.03f, top + droop, Side(a), 0.075f, 0.5f, 0.6f, 1f); s.Blade(gold, top - Vector3.up * 0.03f, top + droop, Dir(a, 0), 0.06f, 0.5f, 0.6f, 1f);
                }
            }
        }

        static void FenceMesh(GameObject go, FenceRun f, int id)
        {
            var v = PropVariant("fenceBamboo"); if (v == null) return;
            MeshFilter panel = null; foreach (var mf in v.asset.GetComponentsInChildren<MeshFilter>(true)) if (!mf.name.StartsWith("COL_")) panel = mf;
            var own = panel.GetComponent<MeshRenderer>().sharedMaterials; var mats = new Material[own.Length]; for (int i = 0; i < own.Length; i++) mats[i] = (own[i] != null ? KitMaterial(own[i].name) : null) ?? kitMat;
            var s = new Soup(); Material timber; mmMats.TryGetValue("mm_darkTimber", out timber); timber = timber ?? kitMat;
            for (int i = 0; i < f.a.Count; i++)
            {
                float len = Vector2.Distance(f.a[i], f.b[i]); int n = Mathf.Max(1, Mathf.RoundToInt(len / 2f)); Vector3 p0 = Gr(f.a[i], 0);
                for (int k = 1; k <= n; k++)
                {
                    var p1 = Gr(Vector2.Lerp(f.a[i], f.b[i], k / (float)n), 0); var x = (p1 - p0) * 0.5f; var z = Vector3.Cross(new Vector3(x.x, 0, x.z), Vector3.up).normalized; var m = Matrix4x4.identity; var c = (p0 + p1) * 0.5f;
                    m.SetColumn(0, new Vector4(x.x, x.y, x.z, 0)); m.SetColumn(1, new Vector4(0, 1, 0, 0)); m.SetColumn(2, new Vector4(z.x, 0, z.z, 0)); m.SetColumn(3, new Vector4(c.x, c.y, c.z, 1));
                    s.Copy(panel.sharedMesh, m * panel.transform.localToWorldMatrix, mats); p0 = p1;
                }
                foreach (var e in new[] { f.a[i], f.b[i] }) // a post at each end, whichever way the panels run
                { var g = Gr(e, 0); for (int k = 0; k < 4; k++) { var d = Dir(k * 90f, 0); var q = Side(k * 90f); s.Face(timber, d, 1f, g + d * 0.06f - q * 0.06f - Vector3.up * 0.4f, g + d * 0.06f + q * 0.06f - Vector3.up * 0.4f, g + d * 0.06f + q * 0.06f + Vector3.up * 1.1f, g + d * 0.06f - q * 0.06f + Vector3.up * 1.1f); } }
                // Solid, in stretches short enough to lie along the ground.
                int parts = Mathf.Max(1, Mathf.CeilToInt(len / 6f));
                for (int k = 0; k < parts; k++)
                {
                    Vector3 a = Gr(Vector2.Lerp(f.a[i], f.b[i], k / (float)parts), 0), b = Gr(Vector2.Lerp(f.a[i], f.b[i], (k + 1f) / parts), 0); var col = new GameObject("c") { isStatic = true }; col.transform.SetParent(go.transform, false);
                    col.transform.SetPositionAndRotation((a + b) * 0.5f + Vector3.up * 0.45f, Quaternion.LookRotation(b - a, Vector3.up)); col.AddComponent<BoxCollider>().size = new Vector3(0.12f, 1.2f, Vector3.Distance(a, b));
                }
            }
            Lods(go, 0, s.Make(go.transform, "Fence " + id, true, true), 0.05f, null);
        }

        /// <summary>The terraces' still water and the young rice standing in it, in pieces about 24 m across.</summary>
        static void Paddies(System.Func<string, GameObject> under, Terraced t, int a, int b)
        {
            const float P = 24f; var bits = new Dictionary<long, List<Vector3>>(); var pools = new Dictionary<long, List<Vector3>>();
            System.Action<List<Vector3>, Dictionary<long, List<Vector3>>> share = (all, into) =>
            {
                foreach (var p in all) { if (!InTile(new Vector2(p.x, p.z), a, b)) continue; long key = (long)Mathf.Floor(p.x / P) * 100000 + (long)Mathf.Floor(p.z / P); List<Vector3> l; if (!into.TryGetValue(key, out l)) into[key] = l = new List<Vector3>(); l.Add(p); }
            };
            share(t.paddies, bits); share(t.water, pools);
            var water = KitMaterial("own_paddyWater"); var rice = Crop("7fa04a"); int id = 0, pool = 0;
            foreach (var kv in pools)
            {
                var s = new Soup(); foreach (var p in kv.Value) { float y = p.y + PaddyWater; s.Face(water, Vector3.up, 4f, new Vector3(p.x - 0.5f, y, p.z - 0.5f), new Vector3(p.x + 0.5f, y, p.z - 0.5f), new Vector3(p.x + 0.5f, y, p.z + 0.5f), new Vector3(p.x - 0.5f, y, p.z + 0.5f)); }
                string name = "Water paddy " + a + "_" + b + "_" + pool++; s.Make(under(name).transform, name, false, false);
            }
            foreach (var kv in bits)
            {
                var near = new Soup(); var far = new Soup(); var rnd = new System.Random(id * 31 + a * 977 + b * 13); string name = " paddy " + a + "_" + b + "_" + id++;
                foreach (var p in kv.Value)
                {
                    for (int k = 0; k < 5; k++)
                    {
                        var q = new Vector3(p.x + (k < 4 ? (k % 2 - 0.5f) * 0.52f : 0f) + Rand(rnd, -0.07f, 0.07f), p.y, p.z + (k < 4 ? (k / 2 - 0.5f) * 0.52f : 0f) + Rand(rnd, -0.07f, 0.07f)); float h = Rand(rnd, 0.42f, 0.6f), a0 = Rand(rnd, 0, 360);
                        for (int j = 0; j < 5; j++) { float an = a0 + j * 72f; near.Blade(rice, q, q + Dir(an, 0) * h * 0.38f + Vector3.up * h * (j % 2 == 0 ? 1f : 0.8f), Side(an), 0.045f, 0f, 0.15f, 1f); }
                        if (k == 4) for (int j = 0; j < 3; j++) { float an = a0 + j * 120f; far.Blade(rice, q, q + Dir(an, 0) * 0.3f + Vector3.up * 0.5f, Side(an), 0.22f, 0.5f, 0.35f, 1f); }
                    }
                }
                var go = under("Rice" + name); Lods(go, 0.34f, near.Make(go.transform, "Rice" + name, false, false), 0.03f, far.Make(go.transform, "Rice far" + name, false, false));
            }
        }
    }
}
