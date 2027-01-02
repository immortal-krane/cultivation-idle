// The layout pass, second round (owner's review of the first): Cloudrest laid out as an old walled city
// rather than a grid of houses, the sect's Supreme Hall and its bridges between peaks, river bridges with
// abutments and piers, paths to every house door, trails to lookouts, and the placeholders combined into
// one mesh a tile.
//
// The city (masterplan section 3): the wall, a road inside it, two main streets each way and the two
// avenues cut it into sixteen wards. Each ward is one quarter's kind: homes, crafts, nobles or cultivators.
// Inside, winding lanes and staggered alleys reach walled courtyard compounds; along the avenues and main
// streets the wards turn shop fronts (inns along the east-west avenue). The avenues cross in a market
// square under a drum tower, with stalls, the auction house, the restaurant and the teahouse on it. The
// governor's compound closes the north avenue. Settings are in foothills.json, layout.city.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class Beam { public Vector3 c; public Quaternion rot; public Vector3 size; public string mat, bridge; public bool solid = true, deck, drawn = true; }

        sealed class Ward
        {
            public int i, j, seed; public string district; public bool ew; public Rect r;
            public string[] strip = new string[4]; // west, east, south, north: what fronts that street
            public float uA, uB, vA, vB; public float[] lanes;
            public float[] skew; public float amp = 2.2f, mid; // common and craft wards: lanes lean and bend more
        }

        static readonly List<Beam> beams = new List<Beam>();
        static readonly List<Foot> lots = new List<Foot>();
        static readonly List<Foot> fences = new List<Foot>();
        static readonly List<Ward> wards = new List<Ward>();
        static readonly List<Rect> reserved = new List<Rect>();
        static readonly List<Vector3> reservedRound = new List<Vector3>();
        static readonly List<Vector2> lookouts = new List<Vector2>();
        static readonly SortedDictionary<string, int> tally = new SortedDictionary<string, int>();
        static float[] cityE, cityN;
        static Rect squareRect, govRect;
        static Vector2 arenaAt, pagodaAt, arrayAt; static float arenaR;
        static Mesh cubeMesh, cylMesh;

        static void Tally(string k, int n = 1) { int v; tally.TryGetValue(k, out v); tally[k] = v + n; }
        static float[] Floats(JsonValue a) { var l = new List<float>(); foreach (var x in a.Items) l.Add((float)x.Number); return l.ToArray(); }
        static Rect RectOf(JsonValue a) { var f = Floats(a); return Rect.MinMaxRect(f[0], f[1], f[2], f[3]); }
        static Rect RectAround(Vector2 c, float hx, float hy) { return Rect.MinMaxRect(c.x - hx, c.y - hy, c.x + hx, c.y + hy); }
        static Rect Grow(Rect r, float m) { return Rect.MinMaxRect(r.xMin - m, r.yMin - m, r.xMax + m, r.yMax + m); }
        static float LineHalf(int idx) { return idx == 2 ? 5f : (idx == 0 || idx == 4) ? 2.5f : 3f; }
        /// <summary>The yaw whose "w" axis (Az) runs along this east/north direction.</summary>
        static float YawOf(Vector2 enDir) { return Mathf.Atan2(-enDir.x, -enDir.y) * Mathf.Rad2Deg; }
        static float Rand(System.Random rnd, float a, float b) { return a + (float)rnd.NextDouble() * (b - a); }
        static Vector2 WP(Ward w, float u, float v) { return w.ew ? new Vector2(u, v) : new Vector2(v, u); }
        static float LaneV(Ward w, int b, float u)
        {
            float lean = w.skew != null ? w.skew[b] * (u - w.mid) : 0f;
            return w.lanes[b] + lean + w.amp * (Mathf.PerlinNoise(u / (w.skew != null ? 55f : 37f) + w.seed, b * 3.7f + w.seed * 0.37f) * 2f - 1f);
        }

        static void ForCells(Rect en, System.Action<int, Vector2> act)
        {
            int x0 = Mathf.Max(0, Mathf.FloorToInt(-en.xMax - X0)), x1 = Mathf.Min(FW - 1, Mathf.CeilToInt(-en.xMin - X0));
            int z0 = Mathf.Max(0, Mathf.FloorToInt(-en.yMax - Z0)), z1 = Mathf.Min(FH - 1, Mathf.CeilToInt(-en.yMin - Z0));
            for (int gz = z0; gz <= z1; gz++)
                for (int gx = x0; gx <= x1; gx++)
                {
                    var p = new Vector2(-(X0 + gx), -(Z0 + gz));
                    if (en.Contains(p)) act(gz * FW + gx, p);
                }
        }

        static void Pave(Vector2 enA, Vector2 enB, float width, float mark = 0.85f)
        {
            var a = U(enA); var b = U(enB); float len = Vector2.Distance(a, b), hw = width * 0.5f;
            for (float t = 0; t <= len; t += 1f)
            {
                var p = Vector2.Lerp(a, b, len > 0 ? t / len : 0);
                for (float dz = -hw; dz <= hw; dz += 1f) for (float dx = -hw; dx <= hw; dx += 1f)
                    { int k = Cell(p.x + dx, p.y + dz); if (float.IsNaN(waterAt[k])) roadAt[k] = Mathf.Max(roadAt[k], mark); }
            }
        }

        // The masterplan's quarters: government north-middle, nobles north-east by Cloud Stream,
        // cultivators north-west with the arena, crafts south-west by the west gate, homes everywhere else.
        static string WardDistrict(int i, int j)
        {
            if (i == 0 && j <= 1) return "craft";
            if (i == 0 && j >= 2 || i == 1 && j == 3) return "cultivation";
            if (i >= 2 && j == 3 || i == 3 && j == 2) return "noble";
            return "home";
        }

        // ------------------------------------------------------------------ the city's streets (before the roads are cut)

        /// <summary>Clears away what a city left behind, for a land that has none.</summary>
        static void NoCity()
        {
            wards.Clear(); reserved.Clear(); reservedRound.Clear(); cityE = cityN = new float[0]; arenaR = 0;
            var nowhere = new Rect(1e6f, 1e6f, 0, 0); cityBox = squareRect = govRect = nowhere; arenaAt = pagodaAt = arrayAt = nowhere.position;
        }

        static void CityStreets(JsonValue city, System.Random rnd)
        {
            if (wheel) { WheelStreets(city, rnd); return; } // LandCity.cs
            wards.Clear(); reserved.Clear(); reservedRound.Clear();
            cityE = Floats(city["lines"]["e"]); cityN = Floats(city["lines"]["n"]);
            squareRect = RectOf(city["square"]); govRect = RectOf(city["government"]);
            arenaAt = EN(city["arena"]["at"]); arenaR = Num(city["arena"], "radius", 30);
            pagodaAt = EN(city["pagoda"]); arrayAt = EN(city["array"]);
            reserved.Add(govRect); reserved.Add(RectAround(arrayAt, 17, 17)); reserved.Add(RectAround(pagodaAt, 11, 11));
            foreach (var y in city["yards"].Items) reserved.Add(RectOf(y["rect"]));
            reservedRound.Add(new Vector3(arenaAt.x, arenaAt.y, arenaR + 18f));
            float[] E = cityE, N = cityN;

            // The road inside the wall and the main streets.
            foreach (int idx in new[] { 0, 1, 3, 4 })
            {
                bool ring = idx == 0 || idx == 4;
                string name = ring ? "the road inside the wall" : "a main street";
                roads.Add(new Road { id = "cityEW" + idx, name = name, kind = "street", width = LineHalf(idx) * 2f, grade = 0.125f, pts = Line(new Vector2(E[0], N[idx]), new Vector2(E[4], N[idx])) });
                roads.Add(new Road { id = "cityNS" + idx, name = name, kind = "street", width = LineHalf(idx) * 2f, grade = 0.125f, pts = Line(new Vector2(E[idx], N[0]), new Vector2(E[idx], N[4])) });
            }

            // The wards, their lanes and alleys.
            for (int j = 0; j < 4; j++)
                for (int i = 0; i < 4; i++)
                {
                    var w = new Ward { i = i, j = j, district = WardDistrict(i, j), ew = (i + j) % 2 == 0, seed = rnd.Next(1000) };
                    float e0 = E[i] + LineHalf(i) + 1f, e1 = E[i + 1] - LineHalf(i + 1) - 1f, n0 = N[j] + LineHalf(j) + 1f, n1 = N[j + 1] - LineHalf(j + 1) - 1f;
                    if (j == 3 && i == 1) e1 = govRect.xMin - 4f;
                    if (j == 3 && i == 2) e0 = govRect.xMax + 4f;
                    w.r = Rect.MinMaxRect(e0, n0, e1, n1);
                    int[] lineOf = { i, i + 1, j, j + 1 };
                    for (int s = 0; s < 4; s++)
                    {
                        int idx = lineOf[s];
                        if (idx == 0 || idx == 4) continue;
                        // Inns and shops all along the east-west avenue, shops down the north-south one; walled
                        // estates turn their backs on the main streets.
                        if (idx == 2 && s >= 2) w.strip[s] = "inn";
                        else if (w.district == "noble" || w.district == "cultivation") continue;
                        else if (idx == 2) w.strip[s] = "merchant";
                        else w.strip[s] = w.district == "craft" ? "craft" : "mixed";
                    }
                    float band = w.district == "noble" ? 96f : w.district == "cultivation" ? 72f : w.district == "craft" ? 40f : 52f;
                    bool common = w.district == "home" || w.district == "craft";
                    if (common) band *= Rand(rnd, 1f, 1.3f); // no two common wards cut the same
                    const float S = 16f;
                    if (w.ew) { w.uA = E[i] + LineHalf(i); w.uB = E[i + 1] - LineHalf(i + 1); w.vA = n0 + (w.strip[2] != null ? S : 0); w.vB = n1 - (w.strip[3] != null ? S : 0); }
                    else { w.uA = N[j] + LineHalf(j); w.uB = N[j + 1] - LineHalf(j + 1); w.vA = e0 + (w.strip[0] != null ? S : 0); w.vB = e1 - (w.strip[1] != null ? S : 0); }
                    if (j == 3 && i == 1 && w.ew) w.uB = govRect.xMin - 4f;
                    if (j == 3 && i == 2 && w.ew) w.uA = govRect.xMax + 4f;
                    int k = Mathf.Max(1, Mathf.FloorToInt((w.vB - w.vA) / band + 0.3f));
                    w.lanes = new float[k];
                    for (int b = 0; b < k; b++) w.lanes[b] = w.vA + (b + 0.5f) * (w.vB - w.vA) / k;
                    if (common)
                    {
                        // Each lane leans a little its own way and bends more, so the blocks between are not alike.
                        w.mid = (w.uA + w.uB) * 0.5f; w.amp = 3f; w.skew = new float[k];
                        float room = (w.vB - w.vA) / k * 0.09f;
                        for (int b = 0; b < k; b++) w.skew[b] = Rand(rnd, -1f, 1f) * room / Mathf.Max(20f, (w.uB - w.uA) * 0.5f);
                    }
                    for (int b = 0; b < k; b++)
                    {
                        var pts = new List<Vector2>();
                        for (float u = w.uA - 1f; u <= w.uB + 1f; u += 4f) pts.Add(WP(w, u, LaneV(w, b, u)));
                        AddClipped("cityLane" + i + j + b, "a lane", "lane", 3f, 0.2f, pts);
                    }
                    if (w.district == "home" || w.district == "craft")
                    {
                        // Alleys between the lanes, staggered so no two line up.
                        float edgeA = w.ew ? n0 - 1.5f : e0 - 1.5f, edgeB = w.ew ? n1 + 1.5f : e1 + 1.5f;
                        for (int g = 0; g <= k; g++)
                        {
                            float last = -999f;
                            int count = 1 + (rnd.NextDouble() < 0.5 ? 1 : 0);
                            for (int c = 0; c < count; c++)
                            {
                                float u = Rand(rnd, w.uA + 20f, w.uB - 20f);
                                if (Mathf.Abs(u - last) < 30f) continue;
                                last = u;
                                float va = g == 0 ? edgeA : LaneV(w, g - 1, u), vb = g == k ? edgeB : LaneV(w, g, u);
                                var pts = new List<Vector2>(); float du = 0;
                                for (float v = va; v <= vb + 0.01f; v += 3f) { du = Mathf.Clamp(du + Rand(rnd, -0.5f, 0.5f), -2f, 2f); pts.Add(WP(w, u + du, v)); }
                                AddClipped("cityAlley" + i + j + g + c, "an alley", "alley", 2f, 0.25f, pts);
                            }
                        }
                        // One lane cuts across the bands from the ward's corner nearest the market toward its far side,
                        // the short way people walk to the square.
                        {
                            var inner = new Vector2(Mathf.Abs(w.r.xMin) < Mathf.Abs(w.r.xMax) ? w.r.xMin + 2f : w.r.xMax - 2f, Mathf.Abs(w.r.yMin) < Mathf.Abs(w.r.yMax) ? w.r.yMin + 2f : w.r.yMax - 2f);
                            var far = new Vector2(w.r.center.x + (w.r.center.x - inner.x) * Rand(rnd, 0.1f, 0.5f), w.r.center.y + (w.r.center.y - inner.y) * Rand(rnd, 0.7f, 1f));
                            if (rnd.NextDouble() < 0.5) far = new Vector2(w.r.center.x + (w.r.center.x - inner.x) * Rand(rnd, 0.7f, 1f), w.r.center.y + (w.r.center.y - inner.y) * Rand(rnd, 0.1f, 0.5f));
                            var pts = new List<Vector2>(); float len = Vector2.Distance(inner, far); var nrm = new Vector2(-(far - inner).y, (far - inner).x) / Mathf.Max(1f, len); float drift = 0;
                            for (float t = 0; t <= len; t += 3f) { drift = Mathf.Clamp(drift + Rand(rnd, -0.8f, 0.8f), -4f, 4f); pts.Add(Vector2.Lerp(inner, far, t / len) + nrm * drift); }
                            AddClipped("cityCross" + i + j, "a lane", "lane", 3f, 0.2f, pts);
                        }
                    }
                    wards.Add(w);
                }
        }

        static List<Vector2> Line(Vector2 a, Vector2 b)
        {
            var l = new List<Vector2>(); float len = Vector2.Distance(a, b);
            for (float t = 0; t <= len + 0.01f; t += 4f) l.Add(U(Vector2.Lerp(a, b, Mathf.Min(1f, t / len))));
            return l;
        }

        static bool Excluded(Vector2 en, float width)
        {
            if (squareRect.Contains(en)) return true;
            foreach (var r in reserved) if (Grow(r, 3f).Contains(en)) return true;
            foreach (var c in reservedRound) if (Vector2.Distance(en, new Vector2(c.x, c.y)) < c.z) return true;
            float m = width * 0.5f + 3f; var u = U(en);
            return WaterHere(u.x, u.y) || WaterHere(u.x + m, u.y) || WaterHere(u.x - m, u.y) || WaterHere(u.x, u.y + m) || WaterHere(u.x, u.y - m);
        }

        /// <summary>A lane or alley, cut into pieces where it would cross the square, a reserved yard or water.</summary>
        static void AddClipped(string id, string name, string kind, float width, float grade, List<Vector2> en)
        {
            var piece = new List<Vector2>(); int part = 0;
            System.Action flush = () =>
            {
                if (piece.Count >= 4) roads.Add(new Road { id = id + "_" + part++, name = name, kind = kind, width = width, grade = grade, pts = piece.ConvertAll(p => U(p)) });
                piece = new List<Vector2>();
            };
            foreach (var p in en) { if (Excluded(p, width)) flush(); else piece.Add(p); }
            flush();
        }

        // ------------------------------------------------------------------ the city's buildings (after the roads are cut)

        static void CityPlan(JsonValue city, System.Random rnd)
        {
            if (wheel) { WheelPlan(city, rnd); return; }
            Gatehouses(city);
            Government();
            Market(rnd);
            Specials(city, rnd);
            foreach (var w in wards) Strips(w, rnd);
            WardLandmarks(city, rnd);
            foreach (var w in wards) Lots(w, rnd);
            foreach (var w in wards) Fill(w, rnd);
            occ = null;
            foreach (var w in wards) Infill(w, rnd);
            Apart();
        }

        /// <summary>
        /// No house stands partly inside another (the compounds' wings ran into their halls): of every two that do, the one
        /// that loses least by it ends short of the other, and what would be left too small to live in goes.
        /// </summary>
        static void Apart()
        {
            const float Gap = 1.3f, Least = 4.6f; int cuts = 0, gone = 0;
            for (int i = 0; i < feet.Count; i++)
            {
                var f = feet[i]; if (f.round || f.lift > 0.01f || !InCity(f.c)) continue;
                for (int j = 0; j < i; j++)
                {
                    var o = feet[j]; if (o.round || o.lift > 0.01f || !Overlap(f, o, -0.5f)) continue;
                    Foot cut = null; float least = float.MaxValue; Vector2 to = default(Vector2); bool alongW = false;
                    foreach (var one in new[] { f, o })
                    {
                        if (one.model != null || one.fixedY || one.cat == "gate" || Mathf.Min(one.w, one.d) < 3.9f) continue; // a landmark, a gate or a stall stays as it is
                        var two = one == f ? o : f;
                        foreach (bool w in new[] { true, false })
                        {
                            var axis = w ? Az(one.yaw) : Ax(one.yaw); float half = (w ? one.w : one.d) * 0.5f, lo = float.MaxValue, hi = float.MinValue;
                            foreach (var c in Corners(two, 0f)) { float t = Vector2.Dot(c - one.c, axis); lo = Mathf.Min(lo, t); hi = Mathf.Max(hi, t); }
                            foreach (var keep in new[] { new Vector2(-half, lo - Gap), new Vector2(hi + Gap, half) })
                            {
                                if (keep.y - keep.x < Least) continue;
                                float lost = (2f * half - (keep.y - keep.x)) * (w ? one.d : one.w);
                                if (lost < least) { least = lost; cut = one; to = keep; alongW = w; }
                            }
                        }
                    }
                    if (cut == null)
                    {
                        bool mine = f.w * f.d <= o.w * o.d; var small = mine ? f : o;
                        if (small.model != null || small.fixedY || small.cat == "gate" || Mathf.Min(small.w, small.d) < 3.9f) continue;
                        feet.RemoveAt(mine ? i : j); gone++; i--; if (mine) break; j--; continue;
                    }
                    cut.c += (alongW ? Az(cut.yaw) : Ax(cut.yaw)) * ((to.x + to.y) * 0.5f);
                    if (alongW) cut.w = to.y - to.x; else cut.d = to.y - to.x;
                    cuts++;
                }
            }
            report.Add("  houses of one compound that ran into each other: " + cuts + " ended short, " + gone + " left out");
        }

        static void LotSizes(string district, out float wMin, out float wMax, out float dMin, out float dMax)
        {
            switch (district)
            {
                case "noble": wMin = 38; wMax = 56; dMin = 28; dMax = 60; break;
                case "cultivation": wMin = 28; wMax = 40; dMin = 20; dMax = 40; break;
                case "craft": wMin = 13; wMax = 19; dMin = 13; dMax = 22; break;
                default: wMin = 14; wMax = 26; dMin = 14; dMax = 32; break;
            }
        }

        /// <summary>
        /// Compounds in what the lane rows left over: from points through the ward, each faces the nearest lane
        /// or street within 40 m and backs away from it, so the gaps fill irregularly, as a city that grew.
        /// </summary>
        static void Fill(Ward w, System.Random rnd)
        {
            float wMin, wMax, dMin, dMax; LotSizes(w.district, out wMin, out wMax, out dMin, out dMax);
            var pts = new List<Vector2>();
            for (float e = w.r.xMin + 4f; e < w.r.xMax - 4f; e += 5f) for (float n = w.r.yMin + 4f; n < w.r.yMax - 4f; n += 5f) pts.Add(new Vector2(e, n));
            for (int i = pts.Count - 1; i > 0; i--) { int j = rnd.Next(i + 1); var t = pts[i]; pts[i] = pts[j]; pts[j] = t; }
            var dirs = new[] { new Vector2(1, 0), new Vector2(-1, 0), new Vector2(0, 1), new Vector2(0, -1) };
            foreach (var p in pts)
            {
                if (roadAt[Cell(-p.x, -p.y)] > 0.3f) continue;
                Vector2 dir = Vector2.zero; float edge = float.MaxValue;
                foreach (var d in dirs)
                    for (float t = 1f; t < 40f; t += 1f)
                    {
                        var q = p + d * t;
                        if (roadAt[Cell(-q.x, -q.y)] > 0.3f) { if (t < edge) { edge = t; dir = d; } break; }
                    }
                if (edge == float.MaxValue) continue;
                var inw = -dir; var al = new Vector2(-dir.y, dir.x);
                var fc = p + dir * (edge - 0.6f);
                // Common and craft wards fill their gaps with short terraced rows as often as with compounds.
                if ((w.district == "home" || w.district == "craft") && rnd.NextDouble() < 0.45)
                {
                    bool placed = false;
                    for (int n = rnd.Next(3, 7); n >= 2 && !placed; n--)
                    {
                        var widths = new float[n]; float run = 0;
                        for (int q = 0; q < n; q++) { widths[q] = w.district == "craft" ? Rand(rnd, 6f, 10f) : Rand(rnd, 5.5f, 8.5f); run += widths[q]; }
                        float TD = Rand(rnd, 11f, 16f);
                        var tlot = NewLot(fc, al, inw, run, TD);
                        if (!LotFits(tlot)) continue;
                        lots.Add(tlot);
                        Terrace(tlot, fc, al, inw, widths, TD, w.district == "craft", rnd);
                        placed = true;
                    }
                    if (placed) continue;
                }
                for (int attempt = 0; attempt < 3; attempt++)
                {
                    float shrink = 1f - attempt * 0.2f;
                    float W = Mathf.Max(wMin * 0.8f, Rand(rnd, wMin, wMax) * shrink), D = Mathf.Max(dMin, Rand(rnd, dMin, dMax) * shrink);
                    var lot = NewLot(fc + al * Rand(rnd, -W * 0.3f, W * 0.3f), al, inw, W, D);
                    if (!LotFits(lot)) continue;
                    lots.Add(lot);
                    var lfc = new Vector2(-lot.c.x, -lot.c.y) - inw * (D * 0.5f);
                    Compound(w.district, lot, lfc, al, inw, W, D, rnd);
                    break;
                }
            }
        }

        // A building of a compound, in the lot's own frame: a across the frontage, b in from the front.
        static Foot Part(Foot lot, Vector2 fc, Vector2 al, Vector2 inw, float a, float b, float len, float dep, float h, string cat, bool ridgeAlong, float lift = 0f)
        {
            var f = new Foot { c = U(fc + al * a + inw * b), yaw = YawOf(ridgeAlong ? al : inw), w = len, d = dep, height = h, roof = dep * 0.38f, cat = cat, lot = lot, lift = lift };
            feet.Add(f);
            return f;
        }

        static void Fence(Foot lot, Vector2 fc, Vector2 al, Vector2 inw, float a0, float b0, float a1, float b1, float h)
        {
            var p0 = fc + al * a0 + inw * b0; var p1 = fc + al * a1 + inw * b1;
            float len = Vector2.Distance(p0, p1);
            if (len < 0.8f) return;
            fences.Add(new Foot { c = U((p0 + p1) * 0.5f), yaw = YawOf((p1 - p0) / len), w = len + 0.5f, d = 0.5f, height = h, cat = "yardwall", lot = lot });
        }

        /// <summary>The lot's wall all round, with a gap in the front between a = g0 and g1.</summary>
        static void Enclose(Foot lot, Vector2 fc, Vector2 al, Vector2 inw, float W, float D, float h, float g0, float g1)
        {
            float x = W * 0.5f - 0.25f, y0 = 0.25f, y1 = D - 0.25f;
            Fence(lot, fc, al, inw, -x, y0, g0, y0, h); Fence(lot, fc, al, inw, g1, y0, x, y0, h);
            Fence(lot, fc, al, inw, -x, y0, -x, y1, h); Fence(lot, fc, al, inw, x, y0, x, y1, h);
            Fence(lot, fc, al, inw, -x, y1, x, y1, h);
        }

        static Foot NewLot(Vector2 fc, Vector2 al, Vector2 inw, float W, float D)
        {
            return new Foot { c = U(fc + inw * (D * 0.5f)), yaw = YawOf(al), w = W, d = D, cat = "lot" };
        }

        static void Compound(string kind, Foot lot, Vector2 fc, Vector2 al, Vector2 inw, float W, float D, System.Random rnd)
        {
            switch (kind)
            {
                case "noble":
                {
                    // Halls one behind another round two courts, wings on both sides, a garden with a pavilion beside.
                    float core = Mathf.Min(W * 0.62f, 30f), ca = -W * 0.5f + core * 0.5f + 1f;
                    Part(lot, fc, al, inw, ca, 3.2f, 10f, 5f, 4.2f, "noble", true);
                    Part(lot, fc, al, inw, ca, D * 0.42f, Mathf.Min(core - 6f, 20f), 9f, 5.6f, "noble", true);
                    Part(lot, fc, al, inw, ca, D - 6.5f, Mathf.Min(core - 4f, 24f), 10f, 7.2f, "noble", true);
                    foreach (int s in new[] { -1, 1 })
                    {
                        Part(lot, fc, al, inw, ca + s * (core * 0.5f - 3f), D * 0.25f, D * 0.2f, 5f, 3.6f, "noble", false);
                        Part(lot, fc, al, inw, ca + s * (core * 0.5f - 3f), D * 0.7f, D * 0.2f, 5f, 3.6f, "noble", false);
                    }
                    Part(lot, fc, al, inw, (core + 1f) * 0.5f, D * 0.55f, 6f, 6f, 3.4f, "noble", true);
                    Enclose(lot, fc, al, inw, W, D, 3f, ca - 5f, ca + 5f);
                    Tally("city: noble estates");
                    break;
                }
                case "craft":
                {
                    // A workshop on the lane, a yard behind it, a shed at the back.
                    Part(lot, fc, al, inw, 0, 4f, W - 2f, 7f, 3.8f, "craft", true);
                    Part(lot, fc, al, inw, (rnd.NextDouble() < 0.5 ? 1 : -1) * W * 0.18f, D - 3f, W * 0.55f, 4.5f, 3f, "craft", true);
                    float x = W * 0.5f - 0.25f;
                    Fence(lot, fc, al, inw, -x, 7.5f, -x, D - 0.25f, 2.2f); Fence(lot, fc, al, inw, x, 7.5f, x, D - 0.25f, 2.2f); Fence(lot, fc, al, inw, -x, D - 0.25f, x, D - 0.25f, 2.2f);
                    Tally("city: workshops");
                    break;
                }
                case "cultivation":
                {
                    // A hall at the back of a training yard, wings either side, a gate arch.
                    Part(lot, fc, al, inw, 0, D - 6f, Mathf.Min(W - 8f, 20f), 10f, 7f, "cultivation", true);
                    foreach (int s in new[] { -1, 1 }) Part(lot, fc, al, inw, s * (W * 0.5f - 3.5f), D * 0.45f, D * 0.4f, 6f, 4f, "cultivation", false);
                    Part(lot, fc, al, inw, 0, 1.6f, 8f, 2.4f, 5f, "cultivation", true);
                    Enclose(lot, fc, al, inw, W, D, 3f, -4f, 4f);
                    Tally("city: cultivators' halls");
                    break;
                }
                default:
                {
                    // A courtyard home: the main house at the back, wings either side, the gate in a front corner.
                    bool small = W < 17f || D < 19f;
                    float gateA = (rnd.NextDouble() < 0.5 ? 1 : -1) * (W * 0.5f - 3f);
                    float h = rnd.NextDouble() < 0.25 ? 6.4f : 3.6f;
                    Part(lot, fc, al, inw, 0, D - 4f, Mathf.Min(W - 3f, 16f), 6.5f, h, "home", true);
                    if (small) Part(lot, fc, al, inw, -Mathf.Sign(gateA) * (W * 0.5f - 3f), D * 0.45f, D * 0.35f, 4.5f, 3.2f, "home", false);
                    else foreach (int s in new[] { -1, 1 }) Part(lot, fc, al, inw, s * (W * 0.5f - 3.2f), D * 0.48f, Mathf.Min(D * 0.38f, 9f), 5f, 3.4f, "home", false);
                    // The gatehouse in the wall's gap, its doors facing the lane (face: which way of its local x is out).
                    var gate = Part(lot, fc, al, inw, gateA, 2.2f, 4.4f, 4f, 3.2f, "gate", true);
                    float gy = gate.yaw * Mathf.Deg2Rad;
                    gate.face = Vector2.Dot(-new Vector2(Mathf.Cos(gy), -Mathf.Sin(gy)), -inw) > 0f ? 1 : -1;
                    Enclose(lot, fc, al, inw, W, D, 2.4f, gateA - 2.2f, gateA + 2.2f);
                    Tally("city: courtyard homes");
                    break;
                }
            }
        }

        static bool LotFits(Foot f)
        {
            float lo = float.MaxValue, hi = float.MinValue; var ex = Ax(f.yaw); var ez = Az(f.yaw);
            int nu = Mathf.CeilToInt(f.d / 1.5f), nv = Mathf.CeilToInt(f.w / 1.5f);
            for (int iu = 0; iu <= nu; iu++)
                for (int iv = 0; iv <= nv; iv++)
                {
                    var p = f.c + ex * ((iu / (float)nu - 0.5f) * (f.d - 0.4f)) + ez * ((iv / (float)nv - 0.5f) * (f.w - 0.4f));
                    int k = Cell(p.x, p.y);
                    if (roadAt[k] > 0.3f || !float.IsNaN(waterAt[k])) return false;
                    float y = field[k]; lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y);
                }
            if (hi - lo > 4f) return false;
            foreach (var o in lots) if (Overlap(f, o, -0.4f)) return false;
            foreach (var o in feet) if (Overlap(f, o, 0.4f)) return false;
            foreach (var o in walls) if (Overlap(f, o, 2f)) return false;
            return true;
        }

        static void Lots(Ward w, System.Random rnd)
        {
            float wMin, wMax, dMin, dMax; LotSizes(w.district, out wMin, out wMax, out dMin, out dMax);
            int k = w.lanes.Length;
            var al = w.ew ? new Vector2(1, 0) : new Vector2(0, 1);
            for (int b = 0; b < k; b++)
                foreach (int side in new[] { 1, -1 })
                {
                    // Halfway to the next lane, which may lean another way: the nearest it comes along a stretch.
                    System.Func<float, float, float> limitAt = (ua, ub) =>
                    {
                        float lim = side > 0 ? float.MaxValue : float.MinValue;
                        for (float t = 0; t <= 1.001f; t += 0.25f)
                        {
                            float uu = Mathf.Lerp(ua, ub, t);
                            float l = side > 0 ? (b + 1 < k ? (LaneV(w, b, uu) + LaneV(w, b + 1, uu)) * 0.5f : w.vB) : (b > 0 ? (LaneV(w, b, uu) + LaneV(w, b - 1, uu)) * 0.5f : w.vA);
                            lim = side > 0 ? Mathf.Min(lim, l) : Mathf.Max(lim, l);
                        }
                        return lim;
                    };
                    var inw = (w.ew ? new Vector2(0, 1) : new Vector2(1, 0)) * side;
                    bool common = w.district == "home" || w.district == "craft";
                    float u = w.uA + 1f;
                    while (u < w.uB - wMin)
                    {
                        // In the common and craft wards most of the lane is terraced rows, wall to wall.
                        bool terraced = false;
                        if (common && rnd.NextDouble() < 0.55)
                        {
                            var all = new float[8]; for (int q = 0; q < 8; q++) all[q] = w.district == "craft" ? Rand(rnd, 6f, 10f) : Rand(rnd, 5.5f, 8.5f);
                            // The longest row up to the next alley or lane: shorten it until it fits.
                            for (int n = rnd.Next(4, 9); n >= 2 && !terraced; n--)
                            {
                            var widths = new float[n]; float run = 0;
                            for (int q = 0; q < n; q++) { widths[q] = all[q]; run += widths[q]; }
                            if (u + run < w.uB - 1f)
                            {
                                float fr = side > 0 ? float.MinValue : float.MaxValue;
                                for (float t = 0; t <= 1.001f; t += 0.125f) { float v = LaneV(w, b, u + run * t); fr = side > 0 ? Mathf.Max(fr, v) : Mathf.Min(fr, v); }
                                fr += side * 2.4f;
                                float TD = Mathf.Min((limitAt(u, u + run) - fr) * side - 0.3f, Rand(rnd, 12f, 18f));
                                if (TD >= 10f)
                                {
                                    var tfc = WP(w, u + run * 0.5f, fr);
                                    var tlot = NewLot(tfc, al, inw, run, TD);
                                    if (LotFits(tlot))
                                    {
                                        lots.Add(tlot);
                                        Terrace(tlot, tfc, al, inw, widths, TD, w.district == "craft", rnd);
                                        u += run + (rnd.NextDouble() < 0.45 ? 0.1f : Rand(rnd, 2.6f, 3.6f)); // a passage between most rows
                                        terraced = true;
                                    }
                                }
                            }
                            }
                        }
                        if (terraced) continue;
                        float W = Rand(rnd, wMin, wMax);
                        float front = side > 0 ? float.MinValue : float.MaxValue;
                        for (float t = 0; t <= 1.001f; t += 0.25f) { float v = LaneV(w, b, u + W * t); front = side > 0 ? Mathf.Max(front, v) : Mathf.Min(front, v); }
                        front += side * 2.4f;
                        float D = Mathf.Min((limitAt(u, u + W) - front) * side - 0.3f, dMax);
                        if (D < dMin) { u += 4f; continue; }
                        var fc = WP(w, u + W * 0.5f, front);
                        var lot = NewLot(fc, al, inw, W, D);
                        if (!LotFits(lot)) { u += 3f; continue; }
                        lots.Add(lot);
                        Compound(w.district, lot, fc, al, inw, W, D, rnd);
                        u += W + Rand(rnd, 0f, 0.8f);
                    }
                }
        }

        /// <summary>A row of shop fronts along a street edge, facing it; gaps where lanes come out.</summary>
        static void StripAlong(Vector2 start, Vector2 al, Vector2 inw, float L, string kind, System.Random rnd)
        {
            float t = 0;
            while (t < L - 4f)
            {
                float W, D, h; string cat;
                switch (kind)
                {
                    case "inn" when rnd.NextDouble() < 0.4: W = Rand(rnd, 12, 18); D = Rand(rnd, 13, 15); h = rnd.NextDouble() < 0.5 ? 9.6f : 6.4f; cat = "inn"; break;
                    case "craft": W = Rand(rnd, 6, 10); D = Rand(rnd, 9, 12); h = 3.8f; cat = "craft"; break;
                    default: W = Rand(rnd, 4.5f, 8f); D = Rand(rnd, 10, 14); h = rnd.NextDouble() < 0.7 ? 6.4f : 3.6f; cat = "shop"; break;
                }
                if (kind == "mixed" && rnd.NextDouble() < 0.12) { t += Rand(rnd, 4f, 9f); continue; }
                if (t + W > L) break;
                var fc = start + al * (t + W * 0.5f) + inw * 0.9f;
                var f = new Foot { c = U(fc + inw * (D * 0.5f)), yaw = YawOf(al), w = W, d = D, height = h, roof = D * 0.35f, cat = cat };
                if (Fits(f, 3f, 0.25f)) { feet.Add(f); Tally(cat == "inn" ? "city: inns" : cat == "craft" ? "city: workshop fronts" : "city: shops"); t += W + 0.3f; }
                else t += 2f;
            }
        }

        static void Strips(Ward w, System.Random rnd)
        {
            for (int s = 0; s < 4; s++)
            {
                if (w.strip[s] == null) continue;
                Vector2 start, al, inw; float L;
                switch (s)
                {
                    case 0: start = new Vector2(cityE[w.i] + LineHalf(w.i), w.r.yMin); al = new Vector2(0, 1); inw = new Vector2(1, 0); L = w.r.height; break;
                    case 1: start = new Vector2(cityE[w.i + 1] - LineHalf(w.i + 1), w.r.yMin); al = new Vector2(0, 1); inw = new Vector2(-1, 0); L = w.r.height; break;
                    case 2: start = new Vector2(w.r.xMin, cityN[w.j] + LineHalf(w.j)); al = new Vector2(1, 0); inw = new Vector2(0, 1); L = w.r.width; break;
                    default: start = new Vector2(w.r.xMin, cityN[w.j + 1] - LineHalf(w.j + 1)); al = new Vector2(1, 0); inw = new Vector2(0, -1); L = w.r.width; break;
                }
                StripAlong(start, al, inw, L, w.strip[s], rnd);
            }
        }

        static void Gatehouses(JsonValue city)
        {
            var wj = city["wall"]; float gate = Num(wj, "gate", 14), tower = Num(wj, "tower", 11);
            foreach (var g in cityGates)
            {
                var along = AlongGate(g);
                var u = U(g); float y = Mathf.Max(Hat(u.x, u.y), DeckAt(u)); // the east gate stands at the foot of its bridge
                // One model: the arched way (10 m wide), its bastions and the gate hall over it.
                feet.Add(Named(new Foot { c = u, yaw = YawOf(along), w = gate + tower * 2f, d = tower, y = y, height = 10f, cat = "guard", fixedY = true }, WallModel("Gate"), g - cityBox.center));
                Tally("city: gatehouses");
            }
        }

        static void Government()
        {
            // The governor's compound closes the north avenue: gate, outer hall, the great hall on a podium, rear hall, side ranges.
            var fc = new Vector2(govRect.center.x, govRect.yMin); var al = new Vector2(1, 0); var inw = new Vector2(0, 1);
            float W = govRect.width, D = govRect.height;
            var lot = NewLot(fc, al, inw, W, D); lots.Add(lot);
            Named(Part(lot, fc, al, inw, 0, 5f, 24f, 8f, 7f, "government", true), "govGate", -inw);
            Named(Part(lot, fc, al, inw, 0, 26f, 32f, 12f, 8f, "government", true), "govOuterHall", -inw).use = "registry";
            var great = Named(Part(lot, fc, al, inw, 0, D * 0.6f, 50f, 26f, 1.8f, "podium", true), "govGreatHall", -inw); great.roof = 0; great.use = "audience";
            Part(lot, fc, al, inw, 0, D * 0.6f, 42f, 18f, 11f, "government", true, 1.8f).model = Drawn; // the great hall stands on its podium in one model
            Named(Part(lot, fc, al, inw, 0, D - 7f, 30f, 10f, 7f, "government", true), "govOuterHall", -inw).use = "archive";
            foreach (int s in new[] { -1, 1 })
            {
                Part(lot, fc, al, inw, s * (W * 0.5f - 7f), D * 0.55f, D * 0.62f, 8f, 5f, "government", false);
                Named(Part(lot, fc, al, inw, s * 28f, 14f, 6f, 6f, 3.6f, "government", true), "govPavilion", -inw);
            }
            Enclose(lot, fc, al, inw, W, D, 5f, -12f, 12f);
            Tally("city: government halls", 8);
        }

        static void Market(System.Random rnd)
        {
            // The square, levelled to one even slope and paved.
            var r = squareRect; float cx = r.center.x, cy = r.center.y;
            double sz = 0, sez = 0, see = 0, snz = 0, snn = 0; int cnt = 0;
            for (float e = r.xMin; e <= r.xMax; e += 2f)
                for (float n = r.yMin; n <= r.yMax; n += 2f)
                {
                    var u = U(new Vector2(e, n)); float z = Hat(u.x, u.y); float de = e - cx, dn = n - cy;
                    sz += z; sez += de * z; see += de * de; snz += dn * z; snn += dn * dn; cnt++;
                }
            float A = (float)(sz / cnt), B = (float)(sez / see), C = (float)(snz / snn);
            System.Func<Vector2, float> plane = p => A + B * (p.x - cx) + C * (p.y - cy);
            ForCells(Grow(r, 6f), (k, p) =>
            {
                float out_ = Mathf.Max(Mathf.Abs(p.x - cx) - r.width * 0.5f, Mathf.Abs(p.y - cy) - r.height * 0.5f);
                var q = new Vector2(Mathf.Clamp(p.x, r.xMin, r.xMax), Mathf.Clamp(p.y, r.yMin, r.yMax));
                if (out_ <= 0) { field[k] = plane(p); roadAt[k] = 1f; }
                else if (!float.IsNaN(waterAt[k])) { }
                else field[k] = Mathf.Lerp(plane(q), field[k], Mathf.SmoothStep(0, 1, out_ / 6f));
            });

            // The drum tower astride the crossing: four piers, a deck, a tower; the avenues pass under it.
            var c0 = r.center; float y0 = plane(c0); var uc = U(c0);
            // Its stone gateway (the kit's drumTowerBase: piers, arched passages both ways, deck at 8.6 m, parapet).
            feet.Add(new Foot { c = uc, yaw = 0, w = 20f, d = 20f, y = y0, height = 8.6f, roof = 0f, cat = "stone", fixedY = true, model = "kit:drumTowerBase" });
            feet.Add(new Foot { c = uc, yaw = 0, w = 12f, d = 12f, y = y0 + 8.6f, height = 6f, roof = 4.5f, cat = "government", fixedY = true, model = Drawn + "drumTower" });
            Tally("city: drum tower");

            // Stalls in rows, back to back in pairs, each row facing out onto its own aisle: narrow, middling and wide ones,
            // nobody quite in line with the next. A way through every 20 m (marketGaps: FoothillsMarket.cs puts carts and poles there).
            int stalls = 0; var own = new System.Random(417); marketGaps.Clear();
            foreach (int qe in new[] { -1, 1 })
                foreach (int qn in new[] { -1, 1 })
                    for (float n0 = 12f; n0 + 2.6f <= r.height * 0.5f - 6f; n0 += 10f)
                    {
                        float last = r.width * 0.5f - 4.4f;
                        for (int k = 0; k < 2; k++)
                            for (float from = 8.4f; from < last - 3f; from += 20f)
                            {
                                float n = n0 + k * 2.6f, a0 = from < 10f && n < 14f ? 12.4f : from, a1 = Mathf.Min(from + 15.2f, last);
                                var widths = new List<float>(); float sum = 0;
                                while (true)
                                {
                                    double roll = own.NextDouble(); float w = roll < 0.3 ? 2.6f : roll < 0.7 ? 3.2f : 4.6f;
                                    if (sum + w + 0.85f * widths.Count > a1 - a0) { w = 2.6f; if (sum + w + 0.85f * widths.Count > a1 - a0) break; }
                                    widths.Add(w); sum += w;
                                }
                                float space = widths.Count > 1 ? Mathf.Min(1.5f, (a1 - a0 - sum) / (widths.Count - 1)) : 0, e = a0;
                                foreach (var w in widths)
                                {
                                    var en = c0 + new Vector2(qe * (e + w * 0.5f), qn * (n + (k == 0 ? -1f : 1f) * 0.3f * (float)own.NextDouble()));
                                    // face +1 is the footprint's local x, which is south here: the inner row faces the square's middle, the outer row away.
                                    feet.Add(new Foot { c = U(en), yaw = YawOf(new Vector2(1, 0)) + (float)(own.NextDouble() - 0.5) * 5f, w = w, d = 2.4f, height = 2.4f, roof = 1.0f, cat = "shop", fixedY = true, y = plane(en), face = k == 0 ? qn : -qn });
                                    stalls++; e += w + space;
                                }
                                if (k == 0 && from + 20f < last) marketGaps.Add(new MarketGap { en = c0 + new Vector2(qe * (from + 17.6f), qn * (n0 + 1.3f)), outN = qn, first = n0 < 13f, last = n0 + 12.6f > r.height * 0.5f - 6f });
                            }
                        // The layout's own dice as they always fell here, so the rest of the city stays as it was.
                        for (int k = 0; k < 2; k++)
                            for (float e = 10f; e <= r.width * 0.5f - 6f; e += 4f)
                                if (((int)((e - 10f) / 4f)) % 5 != 4 && !(e < 14f && n0 + k * 2.6f < 14f)) rnd.Next(4);
                    }
            Tally("city: market stalls", stalls);

            // The named places on the square, then shops all round it.
            Landmark(new Vector2(c0.x - 30f, r.yMax), new Vector2(0, 1), 26f, 16f, 9f, "noble", "city: the auction house", Drawn + "auctionHouse", "auction");
            Landmark(new Vector2(r.xMax, c0.y + 22f), new Vector2(1, 0), 18f, 14f, 9.6f, "inn", "city: the restaurant", "restaurant");
            Landmark(new Vector2(r.xMin, c0.y - 22f), new Vector2(-1, 0), 14f, 12f, 6.4f, "inn", "city: the teahouse", "teahouse");
            StripAlong(new Vector2(r.xMin, r.yMax), new Vector2(1, 0), new Vector2(0, 1), r.width, "merchant", rnd);
            StripAlong(new Vector2(r.xMin, r.yMin), new Vector2(1, 0), new Vector2(0, -1), r.width, "merchant", rnd);
            StripAlong(new Vector2(r.xMax, r.yMin), new Vector2(0, 1), new Vector2(1, 0), r.height, "merchant", rnd);
            StripAlong(new Vector2(r.xMin, r.yMin), new Vector2(0, 1), new Vector2(-1, 0), r.height, "merchant", rnd);
        }

        static void Landmark(Vector2 edge, Vector2 outward, float W, float D, float h, string cat, string name, string model = null, string use = null)
        {
            var al = new Vector2(-outward.y, outward.x);
            var f = new Foot { c = U(edge + outward * (0.9f + D * 0.5f)), yaw = YawOf(al), w = W, d = D, height = h, roof = D * 0.4f, cat = cat, model = model, use = use };
            if (model != null && model.StartsWith(Drawn)) Named(f, model.Substring(Drawn.Length), -outward);
            if (Fits(f, 3f, 0.25f)) { feet.Add(f); Tally(name); } else { int by = 0; foreach (var o in feet) if (Overlap(f, o, 0.25f)) by++; report.Add("    LEFT OUT, " + name + ": no room at " + (-f.c.x).ToString("0") + " E, " + (-f.c.y).ToString("0") + " N (" + by + " houses or stalls in its way; if none, a road, water, a wall or a slope)"); }
        }

        static void Specials(JsonValue city, System.Random rnd)
        {
            // The arena, sanded, its halls in a ring round it facing in.
            ForCells(RectAround(arenaAt, arenaR, arenaR), (k, p) => { if (Vector2.Distance(p, arenaAt) < arenaR) roadAt[k] = Mathf.Max(roadAt[k], 0.9f); });
            for (int q = 0; q < 10; q++)
            {
                float a = q * 36f * Mathf.Deg2Rad; var dir = new Vector2(Mathf.Cos(a), Mathf.Sin(a));
                var f = new Foot { c = U(arenaAt + dir * (arenaR + 9f)), yaw = YawOf(new Vector2(-dir.y, dir.x)), w = 14.4f, d = 8f, height = 6f, roof = 3f, cat = "cultivation" };
                if (Fits(f, 3f, 1f)) { feet.Add(f); Tally("city: arena halls"); }
            }
            // The pagoda: five storeys on a podium.
            {
                var fc = pagodaAt - new Vector2(0, 9f); var al = new Vector2(1, 0); var inw = new Vector2(0, 1);
                var lot = NewLot(fc, al, inw, 18f, 18f); lots.Add(lot);
                var foot = Named(Part(lot, fc, al, inw, 0, 9f, 14f, 14f, 1.2f, "podium", true), "cloudPagoda", -inw); foot.roof = 0; foot.use = "pagoda";
                float lift = 1.2f;
                for (int s = 0; s < 5; s++) { float size = 10f - s; var storey = Part(lot, fc, al, inw, 0, 9f, size, size, 3.2f, "cultivation", true, lift); storey.roof = 1.8f; storey.model = Drawn; lift += 4.3f; } // one model for the whole of it
                Tally("city: pagoda");
            }
            // The Teleportation Array: a round platform with four pillars on a paved square.
            {
                ForCells(RectAround(arrayAt, 16f, 16f), (k, p) => roadAt[k] = Mathf.Max(roadAt[k], 0.9f));
                var fc = arrayAt - new Vector2(0, 16f); var al = new Vector2(1, 0); var inw = new Vector2(0, 1);
                var lot = NewLot(fc, al, inw, 32f, 32f); lots.Add(lot);
                var plat = Part(lot, fc, al, inw, 0, 16f, 18f, 18f, 1.2f, "array", true); plat.roof = 0; plat.round = true; Named(plat, "teleportArray", -inw);
                foreach (var s in new[] { new Vector2(1, 1), new Vector2(1, -1), new Vector2(-1, 1), new Vector2(-1, -1) })
                    Part(lot, fc, al, inw, s.x * 11f, 16f + s.y * 11f, 1.2f, 1.2f, 4.5f, "array", true).model = Drawn;
                Tally("city: teleportation array");
            }
            // Travel and defence: barracks by the south gate, the post station by the east gate, the caravan yard by the west.
            foreach (var y in city["yards"].Items)
            {
                var r = RectOf(y["rect"]); string kind = y["kind"].AsString();
                var fc = new Vector2(r.center.x, r.yMax); var al = new Vector2(1, 0); var inw = new Vector2(0, -1);
                float W = r.width, D = r.height;
                var lot = NewLot(fc, al, inw, W, D); lots.Add(lot);
                switch (kind)
                {
                    case "barracks":
                        for (int q = 0; q < 3; q++) Part(lot, fc, al, inw, 0, 9f + q * 11f, W - 10f, 7f, 4.4f, "guard", true);
                        Part(lot, fc, al, inw, W * 0.5f - 5f, 2.2f, 5f, 4f, 3.2f, "guard", true);
                        Enclose(lot, fc, al, inw, W, D, 3f, W * 0.5f - 7.5f, W * 0.5f - 2.5f);
                        Tally("city: barracks", 4);
                        break;
                    case "post":
                        Part(lot, fc, al, inw, 0, 6f, 20f, 10f, 6.4f, "inn", true);
                        Part(lot, fc, al, inw, 0, D - 12f, W - 8f, 6f, 3.2f, "guard", true);
                        Part(lot, fc, al, inw, 0, D - 4f, W - 8f, 6f, 3.2f, "guard", true);
                        Enclose(lot, fc, al, inw, W, D, 2.6f, -10f, 10f);
                        Tally("city: post station and stables", 3);
                        break;
                    default:
                        Part(lot, fc, al, inw, 0, D - 7f, 26f, 12f, 5f, "craft", true);
                        foreach (int s in new[] { -1, 1 }) Part(lot, fc, al, inw, s * (W * 0.5f - 4f), D * 0.45f, D * 0.5f, 6f, 3.2f, "craft", false);
                        Enclose(lot, fc, al, inw, W, D, 2.6f, -8f, 8f);
                        Tally("city: caravan yard", 3);
                        break;
                }
            }
        }

        // ------------------------------------------------------------------ trails, shrines, paths

        /// <summary>A trail from each town up to the highest gentle ground near it, where a shrine stands.</summary>
        static void Trails(JsonValue towns, Dictionary<string, JsonValue> sites)
        {
            var fresh = NewSites(); /* NewLanes.cs */ lookouts.Clear(); float far = land.plan == null || land.plan["layout"] == null ? 99f : Num(land.plan["layout"], "lookout", 99f);
            foreach (var tj in towns.Items)
            {
                var st = sites[tj["site"].AsString()];
                var c = U(EN(st["at"])); float rad = Num(st, "radius", 60);
                Vector2 best = Vector2.zero; float bestY = float.MinValue;
                for (float r = 140f; r <= 260f; r += 10f)
                    for (int q = 0; q < 48; q++)
                    {
                        float a = q * Mathf.PI * 2f / 48f; var p = c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * r;
                        if (p.x < X0 + 120 || p.y < Z0 + 120 || p.x > X0 + FW - 120 || p.y > Z0 + FH - 120) continue;
                        if (InCity(p) || WaterHere(p.x, p.y)) continue;
                        bool inSite = false;
                        foreach (var o in sites.Values) if (o["at"] != null && !fresh.Contains(o["id"].AsString()) && Vector2.Distance(p, U(EN(o["at"]))) < Num(o, "radius", 60)) inSite = true;
                        if (inSite) continue;
                        float slope = Mathf.Abs(Hat(p.x + 3, p.y) - Hat(p.x - 3, p.y)) / 6f + Mathf.Abs(Hat(p.x, p.y + 3) - Hat(p.x, p.y - 3)) / 6f;
                        if (slope > 0.3f) continue;
                        float y = Hat(p.x, p.y); if (far < 99f && !OwnsRound(p, 12f) || y - Hat(c.x, c.y) > far * (r - rad * 0.8f)) continue;
                        if (y > bestY) { bestY = y; best = p; }
                    }
                if (st["lookout"] != null) { best = U(EN(st["lookout"])); bestY = Hat(best.x, best.y); } // the plan names the place: the highest ground may be over a river
                if (bestY == float.MinValue) continue;
                var from = c + (best - c).normalized * rad * 0.8f;
                roads.Add(new Road { id = st["id"].AsString() + "Trail", name = "the trail from " + st["name"].AsString() + " to its lookout", kind = "trail", width = 1.6f, grade = 0.25f, pts = Route(from, best, 0.25f, false) });
                lookouts.Add(best);
            }
        }

        static void Shrines()
        {
            foreach (var p in lookouts)
                for (int t = 0; t < 12; t++)
                {
                    var off = t == 0 ? Vector2.zero : new Vector2(Mathf.Cos(t), Mathf.Sin(t)) * (4f + t);
                    var f = new Foot { c = p + off, yaw = t * 30f, w = 6f, d = 6f, height = 3.2f, roof = 2.2f, cat = "shrine" };
                    if (!Fits(f, 2f)) continue;
                    feet.Add(Named(f, "sectPavilion", U(Ax(f.yaw)))); Tally("lookout shrines");
                    break;
                }
        }

        static void HousePaths()
        {
            int n = 0;
            foreach (var f in feet)
            {
                if (!f.path) continue;
                float len = Vector2.Distance(f.door, f.doorTo);
                for (float t = 0; t <= len; t += 0.5f)
                {
                    var p = Vector2.Lerp(f.door, f.doorTo, len > 0.01f ? t / len : 0);
                    for (float dx = -1f; dx <= 1f; dx += 0.5f)
                        for (float dz = -1f; dz <= 1f; dz += 0.5f)
                        {
                            if (dx * dx + dz * dz > 1f) continue;
                            int k = Cell(p.x + dx, p.y + dz);
                            if (float.IsNaN(waterAt[k])) roadAt[k] = Mathf.Max(roadAt[k], 0.7f);
                        }
                }
                n++;
            }
            report.Add("  paths to the door: " + n + " houses in the towns and the country");
        }

        static int Countryside(int want, Dictionary<string, JsonValue> sites, System.Random rnd)
        {
            var fresh = NewSites(); // NewLanes.cs
            System.Func<Vector2, bool> rural = p =>
            {
                if (new Rect(cityBox.xMin - 60, cityBox.yMin - 60, cityBox.width + 120, cityBox.height + 120).Contains(new Vector2(-p.x, -p.y))) return false;
                foreach (var st in sites.Values) if (st["at"] != null && !fresh.Contains(st["id"].AsString()) && Vector2.Distance(p, U(EN(st["at"]))) < Num(st, "radius", 60) * 1.5f) return false; // a new place's ground turns no farm of today away
                return EdgeFade(p.x, p.y, 96f) > 0.99f && !InTerraces(p, 12f);
            };
            var cands = new List<Vector3>(); // road, sample, side
            for (int ri = 0; ri < roads.Count; ri++)
            {
                var r = roads[ri];
                if (r.kind != "country" && r.kind != "imperial" && r.kind != "mountain") continue;
                for (int i = 5; i < r.pts.Count - 5; i += 10) { cands.Add(new Vector3(ri, i, 1)); cands.Add(new Vector3(ri, i, -1)); }
            }
            for (int i = cands.Count - 1; i > 0; i--) { int j = rnd.Next(i + 1); var t = cands[i]; cands[i] = cands[j]; cands[j] = t; }
            var steads = new List<Vector2>(); int got = 0;
            foreach (var cnd in cands)
            {
                if (got >= want) break;
                var r = roads[(int)cnd.x]; int i = (int)cnd.y; int side = (int)cnd.z;
                var dir = (r.pts[i + 1] - r.pts[i - 1]).normalized; var nrm = new Vector2(-dir.y, dir.x);
                var f = House(rnd, "farm");
                float off = r.width * 0.5f + Rand(rnd, 10f, 45f);
                f.c = r.pts[i] + nrm * side * (off + f.d * 0.5f);
                f.yaw = Mathf.Atan2(dir.x, dir.y) * Mathf.Rad2Deg; f.cat = "farm"; f.roof = f.d * 0.35f;
                if (!rural(f.c)) continue;
                bool near = false; foreach (var s in steads) if (Vector2.Distance(s, f.c) < 80f) near = true;
                if (near || !Fits(f, 3f)) continue;
                f.path = true; f.door = f.c - nrm * side * (f.d * 0.5f); f.doorTo = r.pts[i] + nrm * side * (r.width * 0.5f);
                feet.Add(f); got++; steads.Add(f.c);
                if (got < want && rnd.NextDouble() < 0.6)
                {
                    // A barn beside the house, at right angles to it.
                    var g = new Foot { w = Bays(rnd, 2, 3), d = 7.2f, height = 4.2f, cat = "farm", yaw = f.yaw + 90f };
                    g.c = f.c + dir * (f.w * 0.5f + g.d * 0.5f + 3f) * (rnd.NextDouble() < 0.5 ? 1 : -1) + nrm * side * Rand(rnd, -2f, 4f);
                    g.roof = g.d * 0.35f;
                    if (Fits(g, 3f)) { feet.Add(g); got++; }
                }
            }
            return got;
        }

        /// <summary>A deck from p0 to p1 (its top along the line), with rails both sides.</summary>
        static void Deck(Vector3 p0, Vector3 p1, float width, float thick, string mat)
        {
            var d = p1 - p0; float len = d.magnitude;
            if (len < 0.01f) return;
            var rot = Quaternion.LookRotation(d / len, Vector3.up);
            var mid = (p0 + p1) * 0.5f;
            beams.Add(new Beam { c = mid - rot * Vector3.up * (thick * 0.5f), rot = rot, size = new Vector3(width, thick, len + 0.05f), mat = mat, deck = true });
            foreach (int s in new[] { -1, 1 })
            {
                var side = rot * Vector3.right * (s * (width * 0.5f - 0.08f));
                beams.Add(new Beam { c = mid + side + Vector3.up * 1.0f, rot = rot, size = new Vector3(0.12f, 0.12f, len + 0.05f), mat = mat });
                beams.Add(new Beam { c = p0 + side + Vector3.up * 0.5f, rot = rot, size = new Vector3(0.15f, 1f, 0.15f), mat = mat });
            }
        }

        /// <summary>A river bridge from bank to bank: a slight arch, stone abutments, piers in the water on longer spans.</summary>
        static void RiverBridge(Vector3 a, Vector3 b, float width, float rise)
        {
            var flat = new Vector3(b.x - a.x, 0, b.z - a.z); float span = flat.magnitude;
            if (span < 1f) return;
            int n = Mathf.Max(2, Mathf.CeilToInt(span / 3f));
            for (int s = 0; s < n; s++)
            {
                float t0 = s / (float)n, t1 = (s + 1) / (float)n;
                Deck(Vector3.Lerp(a, b, t0) + Vector3.up * rise * 4f * t0 * (1 - t0), Vector3.Lerp(a, b, t1) + Vector3.up * rise * 4f * t1 * (1 - t1), width, 0.6f, "bridge");
            }
            var rot = Quaternion.LookRotation(flat / span, Vector3.up);
            foreach (var e in new[] { a, b }) beams.Add(new Beam { c = e + Vector3.down * 1.9f, rot = rot, size = new Vector3(width + 1.6f, 3.2f, 4f), mat = "stone" });
            if (span > 18f)
            {
                int piers = Mathf.FloorToInt(span / 12f);
                for (int q = 1; q <= piers; q++)
                {
                    float t = q / (float)(piers + 1);
                    var p = Vector3.Lerp(a, b, t) + Vector3.up * rise * 4f * t * (1 - t);
                    float bed = Hat(p.x, p.z) - 0.5f, top = p.y - 0.6f;
                    if (top - bed < 1f) continue;
                    beams.Add(new Beam { c = new Vector3(p.x, (top + bed) * 0.5f, p.z), rot = rot, size = new Vector3(width + 0.4f, top - bed, 1.6f), mat = "stone" });
                }
            }
        }

        // ------------------------------------------------------------------ pads

        static void Pads()
        {
            var bare = land.plan["atStreet"] != null ? (float[])field.Clone() : null;
            foreach (var l in lots) Level(l);
            foreach (var f in feet) if (f.lot == null && !f.fixedY) Level(f);
            if (bare != null) AtStreet(bare); // LandStreets.cs
            foreach (var f in feet) if (f.lot != null) f.y = f.lot.y;
            foreach (var f in fences) if (f.lot != null) f.y = f.lot.y;
            StandPads(); // LandStands.cs
            GovernorsRamp();
        }

        /// <summary>A level pad under a footprint, eased into the ground over 3 m; the skirt never touches roads or water.</summary>
        static void Level(Foot f)
        {
            var ex = Ax(f.yaw); var ez = Az(f.yaw);
            float sum = 0; int c = 0;
            for (float u = -0.5f; u <= 0.5f; u += 0.1f) for (float v = -0.5f; v <= 0.5f; v += 0.1f) { var p = f.c + ex * (u * f.d) + ez * (v * f.w); sum += Hat(p.x, p.y); c++; }
            f.y = sum / c;
            float reach = Mathf.Max(f.w, f.d) * 0.75f + 4f;
            int x0 = Mathf.Max(0, Mathf.FloorToInt(f.c.x - reach - X0)), x1 = Mathf.Min(FW - 1, Mathf.CeilToInt(f.c.x + reach - X0));
            int z0 = Mathf.Max(0, Mathf.FloorToInt(f.c.y - reach - Z0)), z1 = Mathf.Min(FH - 1, Mathf.CeilToInt(f.c.y + reach - Z0));
            for (int gz = z0; gz <= z1; gz++)
                for (int gx = x0; gx <= x1; gx++)
                {
                    int k = gz * FW + gx;
                    if (!float.IsNaN(waterAt[k])) continue;
                    var o = new Vector2(X0 + gx, Z0 + gz) - f.c;
                    float out_ = Mathf.Max(Mathf.Abs(Vector2.Dot(o, ex)) - f.d * 0.5f - 1f, Mathf.Abs(Vector2.Dot(o, ez)) - f.w * 0.5f - 1f);
                    if (out_ > 3f) continue;
                    if (out_ > -1f && roadAt[k] > 0.5f) continue;
                    field[k] = out_ <= 0 ? f.y : Mathf.Lerp(f.y, field[k], Mathf.SmoothStep(0, 1, out_ / 3f));
                }
        }

        // ------------------------------------------------------------------ into the tiles

        static readonly Dictionary<string, string> CatColours = new Dictionary<string, string>
        {
            { "home", "#c9bfa8" }, { "shop", "#b9734f" }, { "inn", "#c49a5a" }, { "craft", "#8f8270" }, { "noble", "#e2d8c2" },
            { "government", "#a8433a" }, { "cultivation", "#7c8f9e" }, { "guard", "#7f7a70" }, { "farm", "#b8a27a" },
            { "sect", "#d8d4c8" }, { "sectInner", "#e4e2d8" }, { "sectSummit", "#f2efe6" }, { "ruin", "#8d8a80" }, { "wall", "#8c8a82" },
            { "yardwall", "#d6cdb8" }, { "wallcap", "#4a5058" }, { "gate", "#c9bfa8" }, { "stone", "#8f8a80" }, { "array", "#7d9bb0" }, { "shrine", "#a8473a" },
            { "roof", "#4b4f55" }, { "roofInner", "#3f7a5c" }, { "roofSummit", "#c8a24a" }, { "bridge", "#7a6650" }
        };

        static string MatOf(string cat) { return cat == "podium" ? "stone" : cat; }
        static string RoofOf(string cat)
        {
            switch (cat)
            {
                case "sectInner": case "noble": case "government": case "shrine": case "cultivation": return "roofInner";
                case "sectSummit": return "roofSummit";
                default: return "roof";
            }
        }

        static void LayoutAssets()
        {
            layoutMats = new Dictionary<string, Material>();
            foreach (var kv in CatColours)
            {
                var m = new Material(Shader.Find("Universal Render Pipeline/Lit")) { name = "Temporary " + kv.Key, enableInstancing = true };
                Color col; ColorUtility.TryParseHtmlString(kv.Value, out col);
                m.SetColor("_BaseColor", col); m.SetFloat("_Smoothness", 0.15f);
                AssetDatabase.CreateAsset(m, Out + "Temporary " + kv.Key + ".mat");
                layoutMats[kv.Key] = m;
            }
            // A pitched roof, ridge along z, eaves at y 0, ridge at y 1, over x and z from -0.5 to 0.5, closed underneath.
            roofMesh = new Mesh { name = "Temporary roof" };
            var v = new List<Vector3>(); var t = new List<int>();
            System.Action<Vector3, Vector3, Vector3> tri = (a, b, c) => { int i = v.Count; v.Add(a); v.Add(b); v.Add(c); t.Add(i); t.Add(i + 1); t.Add(i + 2); };
            Vector3 l0 = new Vector3(-0.5f, 0, -0.5f), l1 = new Vector3(-0.5f, 0, 0.5f), r0 = new Vector3(0.5f, 0, -0.5f), r1 = new Vector3(0.5f, 0, 0.5f), k0 = new Vector3(0, 1, -0.5f), k1 = new Vector3(0, 1, 0.5f);
            tri(l0, l1, k1); tri(l0, k1, k0); tri(r0, k0, k1); tri(r0, k1, r1); tri(l0, k0, r0); tri(l1, r1, k1); tri(l0, r0, r1); tri(l0, r1, l1);
            roofMesh.SetVertices(v); roofMesh.SetTriangles(t, 0); roofMesh.RecalculateNormals(); roofMesh.RecalculateBounds();
            AssetDatabase.CreateAsset(roofMesh, Out + "Temporary roof.asset");
            cubeMesh = Resources.GetBuiltinResource<Mesh>("Cube.fbx");
            cylMesh = Resources.GetBuiltinResource<Mesh>("Cylinder.fbx");
        }

        static bool InTile(Vector2 p, int a, int b) { return p.x >= a * Size && p.x < (a + 1) * Size && p.y >= b * Size && p.y < (b + 1) * Size; }

        sealed class Piece { public Mesh mesh; public Matrix4x4 m; public string mat; }

        static void AddFoot(List<Piece> pieces, List<Beam> solids, Foot f)
        {
            float sink = f.fixedY ? 0f : 0.8f, baseY = f.y + f.lift;
            var rot = Quaternion.Euler(0, f.yaw, 0);
            var c = new Vector3(f.c.x, baseY + (f.height - sink) * 0.5f, f.c.y);
            var size = new Vector3(f.d, f.height + sink, f.w);
            if (f.round) pieces.Add(new Piece { mesh = cylMesh, m = Matrix4x4.TRS(c, rot, new Vector3(f.d, size.y * 0.5f, f.w)), mat = MatOf(f.cat) });
            else pieces.Add(new Piece { mesh = cubeMesh, m = Matrix4x4.TRS(c, rot, size), mat = MatOf(f.cat) });
            solids.Add(new Beam { c = c, rot = rot, size = size });
            if (f.roof > 0) pieces.Add(new Piece { mesh = roofMesh, m = Matrix4x4.TRS(new Vector3(f.c.x, baseY + f.height, f.c.y), rot, new Vector3(f.d + 1f, Mathf.Max(1.2f, f.roof), f.w + 1f)), mat = RoofOf(f.cat) });
        }

        /// <summary>Everything temporary in a tile as one mesh (one part a colour), with plain box colliders.</summary>
        static void LayoutTile(int a, int b)
        {
            var pieces = new List<Piece>(); var solids = new List<Beam>();
            foreach (var f in feet) if (InTile(f.c, a, b) && !kitted.Contains(f)) AddFoot(pieces, solids, f);
            KitTile(a, b); OnTile(a, b); // LandStands.cs
            BridgeTile(a, b);
            GateTile(a, b);
            BoardTile(a, b); // LandMarsh.cs
            StepTile(a, b); // LandDug.cs
            TerraceTile(a, b); // LandTerraces.cs
            DriftTile(a, b); // LandDrift.cs
            FlueTile(a, b); // LandSmoke.cs
            FerryTile(a, b); // LandFerry.cs
            PartTile(a, b); // LandParts.cs
            SpotTile(a, b); // LandSpots.cs
            ClosingTile(a, b);
            if (mmMats.Count > 0) PavingTile(a, b);
            DressTile(a, b); SootTile(a, b); // LandSoot.cs
            StreetTile(a, b); // HouseDeal.cs
            GardenTile(a, b);
            VillageTile(a, b);
            QuayTile(a, b); WheelTile(a, b);
            foreach (var f in walls) if (InTile(f.c, a, b) && !kitted.Contains(f)) AddFoot(pieces, solids, f);
            foreach (var f in fences)
                if (InTile(f.c, a, b))
                {
                    AddFoot(pieces, solids, f);
                    // A stone footing and a tiled cap with its ridge, as the compound walls in the painting have.
                    float baseY = f.y + f.lift; var rot = Quaternion.Euler(0, f.yaw, 0);
                    pieces.Add(new Piece { mesh = cubeMesh, m = Matrix4x4.TRS(new Vector3(f.c.x, baseY - 0.25f, f.c.y), rot, new Vector3(f.d + 0.14f, 1.1f, f.w + 0.02f)), mat = "stone" });
                    pieces.Add(new Piece { mesh = roofMesh, m = Matrix4x4.TRS(new Vector3(f.c.x, baseY + f.height - 0.04f, f.c.y), rot, new Vector3(f.d + 0.55f, 0.34f, f.w + 0.06f)), mat = "wallcap" });
                    pieces.Add(new Piece { mesh = cubeMesh, m = Matrix4x4.TRS(new Vector3(f.c.x, baseY + f.height + 0.33f, f.c.y), rot, new Vector3(0.16f, 0.1f, f.w + 0.1f)), mat = "wallcap" });
                }
            foreach (var bm in beams)
                if (InTile(new Vector2(bm.c.x, bm.c.z), a, b))
                {
                    if (bm.drawn) pieces.Add(new Piece { mesh = cubeMesh, m = Matrix4x4.TRS(bm.c, bm.rot, bm.size), mat = bm.mat });
                    if (bm.solid) solids.Add(bm);
                }
            if (pieces.Count == 0) { Solids(null, solids); return; } // only a bridge's unseen deck: still something to stand on
            var cache = new Dictionary<Mesh, KeyValuePair<Vector3[], Vector3[]>>(); var triCache = new Dictionary<Mesh, int[]>();
            var mats = new List<string>(); var verts = new List<Vector3>(); var norms = new List<Vector3>(); var uvs = new List<Vector2>(); var tris = new List<List<int>>();
            foreach (var p in pieces)
            {
                int mi = mats.IndexOf(p.mat);
                if (mi < 0) { mats.Add(p.mat); tris.Add(new List<int>()); mi = mats.Count - 1; }
                KeyValuePair<Vector3[], Vector3[]> vn;
                if (!cache.TryGetValue(p.mesh, out vn)) { vn = new KeyValuePair<Vector3[], Vector3[]>(p.mesh.vertices, p.mesh.normals); cache[p.mesh] = vn; triCache[p.mesh] = p.mesh.triangles; }
                var nm = p.m.inverse.transpose; int b0 = verts.Count;
                var size = p.m.lossyScale;
                for (int i = 0; i < vn.Key.Length; i++) { verts.Add(p.m.MultiplyPoint3x4(vn.Key[i])); norms.Add(nm.MultiplyVector(vn.Value[i]).normalized); uvs.Add(Courses(Vector3.Scale(vn.Key[i], size), vn.Value[i])); }
                foreach (var t in triCache[p.mesh]) tris[mi].Add(b0 + t);
            }
            var mesh = new Mesh { name = "Layout " + a + "_" + b, indexFormat = IndexFormat.UInt32 };
            mesh.SetVertices(verts); mesh.SetNormals(norms); mesh.SetUVs(0, uvs); mesh.subMeshCount = mats.Count;
            for (int i = 0; i < mats.Count; i++) mesh.SetTriangles(tris[i], i);
            mesh.RecalculateTangents(); mesh.RecalculateBounds();
            AssetDatabase.CreateAsset(mesh, Out + "Tiles/Layout " + a + "_" + b + ".asset");
            var go = new GameObject("Layout (temporary)", typeof(MeshFilter), typeof(MeshRenderer));
            go.GetComponent<MeshFilter>().sharedMesh = mesh;
            var ms = new Material[mats.Count]; for (int i = 0; i < mats.Count; i++) ms[i] = (mats[i] == "stone" ? KitMaterial("mm_stoneFoundation") : mats[i].StartsWith("mm_") ? KitMaterial(mats[i]) : null) ?? layoutMats[layoutMats.ContainsKey(mats[i]) ? mats[i] : "stone"]; // footings and steps in the houses' own stone
            go.GetComponent<MeshRenderer>().sharedMaterials = ms;
            go.isStatic = true;
            ForCamera(go.transform, mesh); // roofs, gatehouses and wall caps
            Solids(go.transform, solids);
        }

        /// <summary>Where a point of a block's face lies on the stone's picture, two metres to a side: courses level, joints upright.</summary>
        static Vector2 Courses(Vector3 at, Vector3 face)
        {
            face = new Vector3(Mathf.Abs(face.x), Mathf.Abs(face.y), Mathf.Abs(face.z));
            return (face.y > 0.7f ? new Vector2(at.x, at.z) : face.x > face.z ? new Vector2(at.z, at.y) : new Vector2(at.x, at.y)) * 0.5f;
        }

        static void Solids(Transform under, List<Beam> solids)
        {
            if (solids.Count == 0) return;
            var col = new GameObject("Colliders"); if (under != null) col.transform.SetParent(under, false); col.isStatic = true;
            foreach (var s in solids)
            {
                var c = new GameObject("c"); c.transform.SetParent(col.transform, false);
                c.transform.SetPositionAndRotation(s.c, s.rot); c.transform.localScale = s.size;
                c.AddComponent<BoxCollider>(); c.isStatic = true;
            }
        }
    }
}
