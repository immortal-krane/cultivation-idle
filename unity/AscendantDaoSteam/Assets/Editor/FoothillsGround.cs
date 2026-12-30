// Build step 3: the Foothills' ground at full detail (docs/STEAM-WORLD-MASTERPLAN.md, section 3), from
// Assets/World/Regions/foothills.json and the rough world (Built/Rough/heights.bytes and water.json):
//
//   1. the rough shape at 4 m, smooth, with ridges worked into the hills (no cones);
//   2. an erosion pass: rain runs down, cuts gullies and lays the silt in the hollows;
//   3. the city and towns levelled to the masterplan's heights (the city graded from 8 m at its south
//      gate to 20 m in the north), eased into the land round them;
//   4. at 1 m, a fine grain, then the rivers carved to a water level that only falls downstream and sits
//      below its banks, and the lakes in their basins, with a low lip so water never spills;
//   5. each tile's water as a mesh in the tile's own scene.
// Nothing changes within edgeKeep metres of the square's edge, so it still meets the coarse ground beyond.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string WaterData = Lands.Rough + "water.json";
        const int G = 4; // metres a sample in the shaping grid

        static JsonValue sectData;
        static float[] waterAt; // the water's surface over each 1 m sample, or NaN
        static float[] bankAt;  // 0 to 1: how close to water (riverbanks and lake shores), for the paint
        static float[] gravelAt; // 0 to 1: beaches and islands, for the paint
        static Material waterMat, iceMat;

        static float Ridged(float x, float z, int oct)
        {
            float v = 0, a = 0.5f, f = 1, norm = 0;
            for (int o = 0; o < oct; o++) { v += (1f - Mathf.Abs(Mathf.PerlinNoise(x * f + 13.1f * o, z * f - 7.7f * o) * 2f - 1f)) * a; norm += a; a *= 0.5f; f *= 2.03f; }
            return v / norm;
        }

        /// <summary>0 on the land's border and past it, 1 from `keep` metres inside: nothing changes the ground at 0.</summary>
        static float EdgeFade(float x, float z, float keep)
        {
            int a = Mathf.FloorToInt(x / Size), b = Mathf.FloorToInt(z / Size);
            if (!Owns(a, b)) return 0;
            float e = keep, u = x - a * Size, v = z - b * Size;
            for (int q = -1; q <= 1; q++)
                for (int p = -1; p <= 1; p++)
                {
                    if (p == 0 && q == 0 || Owns(a + p, b + q)) continue;
                    float dx = p < 0 ? u : p > 0 ? Size - u : 0, dz = q < 0 ? v : q > 0 ? Size - v : 0;
                    e = Mathf.Min(e, Mathf.Sqrt(dx * dx + dz * dz));
                }
            return Mathf.SmoothStep(0, 1, Mathf.Clamp01(e / keep));
        }

        static float Num(JsonValue o, string key, float def) { var v = o?[key]; return v != null && v.Kind == JsonKind.Number ? (float)v.Number : def; }

        static void Field()
        {
            var fh = land.plan;
            float keep = Num(fh, "edgeKeep", 96);
            int gw = (FW - 1) / G + 1, gh = (FH - 1) / G + 1;
            var g = new float[gw * gh];
            var fade = new float[gw * gh];

            // 1. The rough shape, with ridges worked into the hills.
            var hl = fh["hills"];
            float ridge = Num(hl, "ridge", 16), from = Num(hl, "from", 22), full = Num(hl, "full", 90), scale = Num(hl, "scale", 230), jag = Num(hl, "jag", 0); // jag: metres the rough shape is pulled about, which tears smooth cones into ribs and broken tops
            for (int j = 0; j < gh; j++)
                for (int i = 0; i < gw; i++)
                {
                    float x = X0 + i * G, z = Z0 + j * G;
                    float f = EdgeFade(x, z, keep), pull = jag * f * (1 - Wet(x, z));
                    float y = pull <= 0 ? RoughAt(x, z) : RoughAt(x + pull * (Mathf.PerlinNoise(x / 34f + 11.3f, z / 34f + 4.7f) - 0.5f) * 2f + pull * 0.45f * (Mathf.PerlinNoise(x / 13f + 1.9f, z / 13f + 31.1f) - 0.5f) * 2f,
                                                                   z + pull * (Mathf.PerlinNoise(x / 34f + 57.1f, z / 34f + 23.9f) - 0.5f) * 2f + pull * 0.45f * (Mathf.PerlinNoise(x / 13f + 71.3f, z / 13f + 8.3f) - 0.5f) * 2f);
                    float hill = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(from, full, y)) * (1 - Wet(x, z)) * f;
                    y += ridge * hill * (Ridged(x / scale + 3.3f, z / scale - 1.9f, 4) - 0.5f) * 2f;
                    g[j * gw + i] = y;
                    fade[j * gw + i] = f * (1 - Wet(x, z));
                }

            // 2. Erosion: droplets run downhill, take up soil where they speed up, drop it where they slow.
            var er = fh["erosion"];
            var before = (float[])g.Clone();
            float maxCut = Num(er, "maxCut", 6), maxFill = Num(er, "maxFill", 3);
            Erode(g, fade, gw, gh, (int)Num(er, "drops", 160000), (int)Num(er, "steps", 72), Num(er, "erode", 0.3f), Num(er, "deposit", 0.3f),
                Num(er, "capacity", 5), Num(er, "inertia", 0.06f), Num(er, "evaporate", 0.015f), Num(er, "gravity", 4));
            // The change smoothed over its neighbours and held to a few metres, so gullies read as gullies, not holes.
            var delta = new float[g.Length];
            for (int j = 1; j < gh - 1; j++)
                for (int i = 1; i < gw - 1; i++)
                {
                    float sum = 0;
                    for (int b = -1; b <= 1; b++) for (int a = -1; a <= 1; a++) sum += (g[(j + b) * gw + i + a] - before[(j + b) * gw + i + a]) * (a == 0 && b == 0 ? 4 : a == 0 || b == 0 ? 2 : 1);
                    delta[j * gw + i] = Mathf.Clamp(sum / 16f, -maxCut, maxFill);
                }
            for (int k = 0; k < g.Length; k++) g[k] = before[k] + delta[k];
            float moved = 0, deepest = 0;
            for (int k = 0; k < g.Length; k++) { float d = g[k] - before[k]; moved += Mathf.Abs(d) * G * G; deepest = Mathf.Min(deepest, d); }
            report.Add("Erosion: " + (moved / 1000f).ToString("0") + " thousand m3 of soil moved, the deepest gully cut " + (-deepest).ToString("0.0") + " m");

            // 3. The city and towns, levelled to their heights and eased into the land.
            var newer = NewSites(); float[] asWas = null; newGround = null; // NewLanes.cs
            foreach (var st in fh["sites"].Items)
            {
                bool isNew = newer.Contains(st["id"].AsString()); if (isNew && SitesAfter()) { report.Add("  " + st["name"].AsString() + ": its ground is levelled to " + Num(st, "height", 10) + " m once all of today stands"); continue; }
                if (isNew && asWas == null) asWas = (float[])g.Clone();
                else if (!isNew && asWas != null) throw new System.Exception("a site of today comes after the new ones: " + st["id"].AsString());
                bool isBox = st["box"] != null && st["box"].Kind == JsonKind.Array;
                float ease = Num(st, "ease", 120);
                float e0 = 0, n0 = 0, e1 = 0, n1 = 0, corner = Num(st, "corner", 0), south = Num(st, "south", 0), north = Num(st, "north", 0);
                float ce = 0, cn = 0, radius = Num(st, "radius", 60), height = Num(st, "height", 10);
                if (isBox) { var bx = st["box"].Items; e0 = (float)bx[0].Number; n0 = (float)bx[1].Number; e1 = (float)bx[2].Number; n1 = (float)bx[3].Number; }
                else { ce = (float)st["at"].Items[0].Number; cn = (float)st["at"].Items[1].Number; }
                float was = isBox ? RoughAt(-(e0 + e1) / 2, -(n0 + n1) / 2) : RoughAt(-ce, -cn);
                for (int j = 0; j < gh; j++)
                    for (int i = 0; i < gw; i++)
                    {
                        float x = X0 + i * G, z = Z0 + j * G, e = -x, n = -z;
                        float d, target;
                        if (isBox)
                        {
                            // Distance outside a box with rounded corners; the grade runs south to north.
                            float hx = (e1 - e0) / 2 - corner, hz = (n1 - n0) / 2 - corner;
                            float qx = Mathf.Abs(e - (e0 + e1) / 2) - hx, qz = Mathf.Abs(n - (n0 + n1) / 2) - hz;
                            d = new Vector2(Mathf.Max(qx, 0), Mathf.Max(qz, 0)).magnitude + Mathf.Min(Mathf.Max(qx, qz), 0) - corner;
                            target = Mathf.Lerp(south, north, Mathf.InverseLerp(n0, n1, n));
                        }
                        else { d = Vector2.Distance(new Vector2(e, n), new Vector2(ce, cn)) - radius; target = height; }
                        if (d >= ease) continue;
                        float t = d <= 0 ? 0 : Mathf.SmoothStep(0, 1, d / ease);
                        int k = j * gw + i;
                        // A little life left on the level ground: a few tens of centimetres, smoothed.
                        float swell = 0.35f * (Mathf.PerlinNoise(x / 41f + 2.2f, z / 41f + 8.1f) - 0.5f);
                        g[k] = Mathf.Lerp(target + swell, g[k], t);
                    }
                report.Add("  " + st["name"].AsString() + ": levelled to " + (isBox ? south + " m (south) to " + north + " m (north)" : height + " m") + ", from " + was.ToString("0") + " m in the rough world, eased over " + ease + " m");
            }

            if (asWas != null) { newGround = new float[g.Length]; newGroundWide = gw; for (int k = 0; k < g.Length; k++) newGround[k] = g[k] - asWas[k]; }

            // 4. At 1 m: the shaped ground, smooth, with a grain the 4 m grid cannot hold.
            var gr = fh["grain"];
            float broad = Num(gr, "broad", 1.2f), fine = Num(gr, "fine", 0.22f), rockGrain = Num(gr, "rock", 2.5f);
            field = new float[FW * FH];
            System.Func<int, int, float> Gs = (i, j) => g[Mathf.Clamp(j, 0, gh - 1) * gw + Mathf.Clamp(i, 0, gw - 1)];
            for (int gz = 0; gz < FH; gz++)
                for (int gx = 0; gx < FW; gx++)
                {
                    float fi = gx / (float)G, fj = gz / (float)G;
                    int i = Mathf.FloorToInt(fi), j = Mathf.FloorToInt(fj);
                    float tx = fi - i, tz = fj - j;
                    float r0 = CatmullRom(Gs(i - 1, j - 1), Gs(i, j - 1), Gs(i + 1, j - 1), Gs(i + 2, j - 1), tx);
                    float r1 = CatmullRom(Gs(i - 1, j), Gs(i, j), Gs(i + 1, j), Gs(i + 2, j), tx);
                    float r2 = CatmullRom(Gs(i - 1, j + 1), Gs(i, j + 1), Gs(i + 1, j + 1), Gs(i + 2, j + 1), tx);
                    float r3 = CatmullRom(Gs(i - 1, j + 2), Gs(i, j + 2), Gs(i + 1, j + 2), Gs(i + 2, j + 2), tx);
                    float y = CatmullRom(r0, r1, r2, r3, tz);
                    float x = X0 + gx, z = Z0 + gz;
                    float sx = Gs(i + 1, j) - Gs(i - 1, j), sz = Gs(i, j + 1) - Gs(i, j - 1);
                    float slope = Mathf.Sqrt(sx * sx + sz * sz) / (2 * G);
                    float steep = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.35f, 0.9f, slope));
                    y += broad * (Mathf.PerlinNoise(x / 23f + 31.7f, z / 23f + 7.3f) - 0.5f)
                       + fine * (Mathf.PerlinNoise(x / 4.7f + 1.7f, z / 4.7f - 4.4f) - 0.5f)
                       + rockGrain * steep * (Ridged(x / 9f, z / 9f, 2) - 0.5f);
                    field[gz * FW + gx] = y;
                }

            // 5. The sect's mountain: towers of stone, deep ravines, level tiers.
            sectData = fh["sect"];
            Sect(fh["sect"], keep);

            // 6. Water.
            waterAt = new float[FW * FH];
            bankAt = new float[FW * FH];
            gravelAt = new float[FW * FH];
            for (int k = 0; k < waterAt.Length; k++) waterAt[k] = float.NaN;
            DigHollows(); // LandClouds.cs
            Dunes(); // LandPatches.cs
            Marsh(); // LandMarsh.cs
            Cliffs(); // LandCliffs.cs
            Mounds();
            Water(fh["water"], keep, fh);
            if (FloorsAfter().Count == 0) MarshShores(); // LandMends.cs; else after today's houses and the new places' floors (FoothillsLayout.cs)
            DigHoles(); // LandDug.cs: what the new places want dug

            // 7. Roads, bridges, the city's streets and walls, and the temporary buildings on their pads.
            Layout(fh);
            AssignKits(hasCity ? fh["layout"]["city"] : fh["layout"]);
            EvenWays(); // once more: the ground before each door has been levelled since, and a path may pass it (LandWays.cs)
            OutsideGates(); // GateLanding.cs: every house stands by now
            MeetGround(); // the neighbours' edges (LandPlaces.cs)
            StepsAgain(); // LandDug.cs
            TerraceWalls(); // LandTerraces.cs
            FarmFronts(); // LandMends.cs
            Pits(); // LandInsides.cs
            MillRaces(); // LandPlaces.cs

            lo = float.MaxValue; hi = float.MinValue;
            foreach (var y in field) { lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y); }
            foreach (var st in fh["sites"].Items)
            {
                bool isBox = st["box"] != null && st["box"].Kind == JsonKind.Array;
                float e = isBox ? 0 : (float)st["at"].Items[0].Number, n = isBox ? 0 : (float)st["at"].Items[1].Number;
                report.Add("  " + st["name"].AsString() + (isBox ? " at the plaza" : "") + ": ground now " + F(Mathf.RoundToInt(-e - X0), Mathf.RoundToInt(-n - Z0)).ToString("0.0") + " m");
            }
            int steepCount = 0;
            for (int gz = 1; gz < FH - 1; gz += 2) for (int gx = 1; gx < FW - 1; gx += 2)
            {
                float dx = (F(gx + 1, gz) - F(gx - 1, gz)) / 2, dz = (F(gx, gz + 1) - F(gx, gz - 1)) / 2;
                if (dx * dx + dz * dz > 0.84f * 0.84f) steepCount++;
            }
            report.Add("Ground over 40 degrees (a walker cannot climb it): " + (100f * steepCount / ((FW / 2) * (FH / 2))).ToString("0.0") + "% of the square");
        }

        // ------------------------------------------------------------------ the sect

        static Vector2 EN(JsonValue a) { return new Vector2((float)a.Items[0].Number, (float)a.Items[1].Number); }

        /// <summary>
        /// The sect's mountain at 1 m. The massif sinks, so each peak stands alone; each peak rises as a tower
        /// (a level terrace, a sheer band of cliff under it, steep ribbed faces below); the ravines are cut
        /// deep between them; then the tiers are levelled with short, steep edges for retaining walls.
        /// </summary>
        static void Sect(JsonValue sc, float keep)
        {
            if (sc == null) return;
            var mass = new List<Vector2>(); foreach (var p in sc["massif"]["poly"].Items) mass.Add(EN(p));
            float sink = Num(sc["massif"], "sink", 22), mease = Num(sc["massif"], "ease", 120);
            float e0 = float.MaxValue, e1 = float.MinValue, n0 = float.MaxValue, n1 = float.MinValue;
            foreach (var p in mass) { e0 = Mathf.Min(e0, p.x); e1 = Mathf.Max(e1, p.x); n0 = Mathf.Min(n0, p.y); n1 = Mathf.Max(n1, p.y); }
            int gx0 = Mathf.Max(0, Mathf.FloorToInt(-(e1 + mease) - X0)), gx1 = Mathf.Min(FW - 1, Mathf.CeilToInt(-(e0 - mease) - X0));
            int gz0 = Mathf.Max(0, Mathf.FloorToInt(-(n1 + mease) - Z0)), gz1 = Mathf.Min(FH - 1, Mathf.CeilToInt(-(n0 - mease) - Z0));
            var peaks = sc["peaks"].Items; var ravines = sc["ravines"].Items;
            float highest = 0;
            for (int gz = gz0; gz <= gz1; gz++)
                for (int gx = gx0; gx <= gx1; gx++)
                {
                    float x = X0 + gx, z = Z0 + gz;
                    float f = EdgeFade(x, z, keep);
                    if (f <= 0) continue;
                    var en = new Vector2(-x, -z);
                    int k = gz * FW + gx;
                    float y0 = field[k];
                    float mask = Mathf.SmoothStep(0, 1, Mathf.InverseLerp(-mease * 0.5f, mease * 0.5f, PolyDistance(mass, en)));
                    // Only high ground sinks (the saddles between peaks), never the valleys at the mountain's foot.
                    mask *= Mathf.SmoothStep(0, 1, Mathf.InverseLerp(60f, 140f, y0));
                    float y = y0 - sink * mask;
                    float ribs = Ridged(en.x / 38f + 4.4f, en.y / 38f - 9.1f, 3) - 0.5f;
                    for (int pi = 0; pi < peaks.Count; pi++)
                    {
                        var pk = peaks[pi];
                        float terrace = Num(pk, "terrace", 150), r = Num(pk, "radius", 45), cliff = Num(pk, "cliff", 30), face = Num(pk, "face", 1f);
                        // The tower's outline wanders, so no peak is a cylinder.
                        float d = Vector2.Distance(en, EN(pk["at"])) + 14f * (Mathf.PerlinNoise(en.x / 43f + pi * 3.1f, en.y / 43f - pi * 1.7f) * 2f - 1f) + 4f * (Mathf.PerlinNoise(en.x / 9f, en.y / 9f) * 2f - 1f);
                        float band = cliff * (0.5f + 1.0f * Mathf.PerlinNoise(en.x / 21f + pi, en.y / 21f));
                        float h;
                        if (d <= r) h = terrace;
                        else if (d < r + band * 0.22f) h = terrace - (d - r) / 0.22f;
                        else
                        {
                            h = terrace - band - (d - r - band * 0.22f) / face + 14f * ribs;
                            // Layered stone: the lower faces break into ledges 8 to 12 m apart, as weathered strata do.
                            float sh = 8f + 4f * Mathf.PerlinNoise(en.x / 57f + pi, en.y / 57f);
                            float t = h / sh, fl = Mathf.Floor(t);
                            h = Mathf.Lerp(h, (fl + Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.55f, 1f, t - fl))) * sh, 0.7f);
                        }
                        y = Mathf.Max(y, h);
                        var sp = pk["spire"];
                        var cr = sc["crowns"];
                        if (sp == null && cr != null)
                        {
                            // A crag at the back of the terrace, away from the sect entrance.
                            var at = EN(pk["at"]); var back = (at - EN(sc["axis"]["from"])).normalized;
                            var cat = at + back * r * Num(cr, "back", 0.65f);
                            float lo = (float)cr["rise"].Items[0].Number, hi = (float)cr["rise"].Items[1].Number;
                            float ctop = terrace + Mathf.Lerp(lo, hi, (pi * 0.618f) % 1f), cr0 = Num(cr, "radius", 15);
                            float dc = Vector2.Distance(en, cat) + 4f * (Mathf.PerlinNoise(en.x / 13f + pi, en.y / 13f) * 2f - 1f);
                            if (dc < cr0 * 2.5f) y = Mathf.Max(y, ctop - Mathf.Pow(Mathf.Max(0f, dc) / cr0, 1.5f) * (ctop - terrace + 12f) + 3f * ribs);
                        }
                        if (sp != null)
                        {
                            float top = Num(sp, "top", terrace + 50), rs = Num(sp, "radius", 30);
                            float ds = Vector2.Distance(en, EN(sp["at"])) + 6f * (Mathf.PerlinNoise(en.x / 19f, en.y / 19f) * 2f - 1f);
                            if (ds < rs * 2.2f) y = Mathf.Max(y, top - Mathf.Pow(Mathf.Max(0f, ds) / rs, 1.35f) * (top - terrace + 30f) + 5f * ribs);
                        }
                    }
                    foreach (var rv in ravines)
                    {
                        var pts = rv["points"].Items;
                        float floorW = Num(rv, "floor", 16) * 0.5f, wall = Num(rv, "wall", 0.45f);
                        float best = float.MaxValue, floorAt = 0;
                        for (int s = 0; s < pts.Count - 1; s++)
                        {
                            Vector2 a = EN(pts[s]), b = EN(pts[s + 1]);
                            var ab = b - a; float t = Mathf.Clamp01(Vector2.Dot(en - a, ab) / Mathf.Max(1e-6f, ab.sqrMagnitude));
                            float dd = Vector2.Distance(en, a + ab * t);
                            if (dd < best) { best = dd; floorAt = Mathf.Lerp((float)pts[s].Items[2].Number, (float)pts[s + 1].Items[2].Number, t); }
                        }
                        best += 3f * (Mathf.PerlinNoise(en.x / 11f, en.y / 11f) * 2f - 1f);
                        float ry = best < floorW ? floorAt : floorAt + (best - floorW) / wall + 4f * ribs;
                        y = Mathf.Min(y, ry);
                    }
                    // Grain on the new faces: the cliffs are rock, not clay.
                    float steep = Mathf.SmoothStep(0, 1, Mathf.Abs(y - (y0 - sink * mask)) / 4f);
                    y += steep * 1.6f * (Ridged(en.x / 7f, en.y / 7f, 2) - 0.5f);
                    field[k] = Mathf.Lerp(y0, y, f);
                    highest = Mathf.Max(highest, field[k]);
                }
            // The tiers: shelves stepping up the slope, long across it and short along it. Where a shelf is cut
            // into the hill its edge is a short cliff; where it is built out, an embankment of about 1 in 0.6.
            var ax = (EN(sc["axis"]["to"]) - EN(sc["axis"]["from"])).normalized; var across = new Vector2(-ax.y, ax.x);
            foreach (var tr in sc["tiers"].Items)
            {
                var at = EN(tr["at"]); float hgt = Num(tr, "height", 80), ra = Num(tr, "across", 60), rl = Num(tr, "along", 40), edge = Num(tr, "edge", 6);
                float reach = Mathf.Max(ra, rl) + 60f;
                int ax0 = Mathf.Max(0, Mathf.FloorToInt(-(at.x + reach) - X0)), ax1 = Mathf.Min(FW - 1, Mathf.CeilToInt(-(at.x - reach) - X0));
                int az0 = Mathf.Max(0, Mathf.FloorToInt(-(at.y + reach) - Z0)), az1 = Mathf.Min(FH - 1, Mathf.CeilToInt(-(at.y - reach) - Z0));
                float was = 0; int c = 0;
                for (int gz = az0; gz <= az1; gz++)
                    for (int gx = ax0; gx <= ax1; gx++)
                    {
                        var en = new Vector2(-(X0 + gx), -(Z0 + gz));
                        var o = en - at;
                        float u = Vector2.Dot(o, across) / ra, v = Vector2.Dot(o, ax) / rl;
                        float rr = Mathf.Sqrt(u * u + v * v);
                        // Distance outside the shelf in metres (roughly), its outline wandering by up to 8 m.
                        float d = (rr - 1f) * Mathf.Lerp(rl, ra, Mathf.Abs(u) / Mathf.Max(1e-3f, Mathf.Abs(u) + Mathf.Abs(v))) + 8f * (Mathf.PerlinNoise(en.x / 29f, en.y / 29f) * 2f - 1f);
                        int k = gz * FW + gx;
                        float ground = field[k];
                        float band = ground >= hgt ? edge : edge + (0.6f + 0.5f * Mathf.PerlinNoise(en.x / 15f, en.y / 15f)) * (hgt - ground);
                        if (d > band) continue;
                        if (d < 0) { was += ground; c++; }
                        float t = d <= 0 ? 0 : Mathf.SmoothStep(0, 1, d / band);
                        float level = hgt + 0.25f * (Mathf.PerlinNoise(en.x / 17f, en.y / 17f) - 0.5f);
                        // Built out: the embankment only ever raises; cut in: the cliff only ever lowers.
                        float y = Mathf.Lerp(level, ground, t) + (d > 0 ? 2.5f * (Ridged(en.x / 12f, en.y / 12f, 2) - 0.5f) * Mathf.Sin(Mathf.PI * Mathf.Clamp01(t)) : 0f);
                        field[k] = d <= 0 ? level : (ground < hgt ? Mathf.Max(ground, y) : Mathf.Min(ground, y));
                    }
                report.Add("  sect tier, " + tr["name"].AsString() + ": levelled at " + hgt + " m, " + (2 * ra) + " by " + (2 * rl) + " m (the ground there was " + (c > 0 ? was / c : 0).ToString("0") + " m)");
            }
            foreach (var pk in peaks)
                report.Add("  sect peak, " + pk["name"].AsString() + ": terrace at " + Num(pk, "terrace", 0) + " m, " + (2 * Num(pk, "radius", 0)) + " m across, over a cliff of about " + Num(pk, "cliff", 0) + " m");
            report.Add("  the sect's highest point: " + highest.ToString("0") + " m");
        }

        // ------------------------------------------------------------------ erosion

        static void Erode(float[] g, float[] mask, int w, int h, int drops, int steps, float erode, float deposit, float capacity, float inertia, float evaporate, float gravity)
        {
            var rnd = new System.Random(7);
            System.Func<float, float, float> Hb = (px, py) =>
            {
                int i = (int)px, j = (int)py; float u = px - i, v = py - j;
                return (g[j * w + i] * (1 - u) + g[j * w + i + 1] * u) * (1 - v) + (g[(j + 1) * w + i] * (1 - u) + g[(j + 1) * w + i + 1] * u) * v;
            };
            for (int d = 0; d < drops; d++)
            {
                float px = 1 + (float)rnd.NextDouble() * (w - 3), py = 1 + (float)rnd.NextDouble() * (h - 3);
                float dx = 0, dy = 0, speed = 1, water = 1, sediment = 0;
                for (int s = 0; s < steps; s++)
                {
                    int i = (int)px, j = (int)py; float u = px - i, v = py - j;
                    int k = j * w + i;
                    float h00 = g[k], h10 = g[k + 1], h01 = g[k + w], h11 = g[k + w + 1];
                    float gx = (h10 - h00) * (1 - v) + (h11 - h01) * v, gy = (h01 - h00) * (1 - u) + (h11 - h10) * u;
                    float hNow = (h00 * (1 - u) + h10 * u) * (1 - v) + (h01 * (1 - u) + h11 * u) * v;
                    dx = dx * inertia - gx * (1 - inertia); dy = dy * inertia - gy * (1 - inertia);
                    float len = Mathf.Sqrt(dx * dx + dy * dy);
                    if (len < 1e-5f) break;
                    dx /= len; dy /= len;
                    float nx = px + dx, ny = py + dy;
                    if (nx < 1 || ny < 1 || nx >= w - 2 || ny >= h - 2) break;
                    float dh = Hb(nx, ny) - hNow;
                    float m = mask[k];
                    float cap = Mathf.Max(-dh * speed * water * capacity, 0.01f);
                    if (sediment > cap || dh > 0)
                    {
                        float amt = dh > 0 ? Mathf.Min(dh, sediment) : (sediment - cap) * deposit;
                        sediment -= amt;
                        amt *= m;
                        g[k] += amt * (1 - u) * (1 - v); g[k + 1] += amt * u * (1 - v); g[k + w] += amt * (1 - u) * v; g[k + w + 1] += amt * u * v;
                    }
                    else
                    {
                        // Never more than half the drop it is running down, so no cell is dug into a pit.
                        float amt = Mathf.Min((cap - sediment) * erode, -dh * 0.5f) * m;
                        g[k] -= amt * (1 - u) * (1 - v); g[k + 1] -= amt * u * (1 - v); g[k + w] -= amt * (1 - u) * v; g[k + w + 1] -= amt * u * v;
                        sediment += amt;
                    }
                    speed = Mathf.Clamp(Mathf.Sqrt(Mathf.Max(0.01f, speed * speed - dh * gravity)), 0.1f, 6f);
                    water *= 1 - evaporate;
                    px = nx; py = ny;
                }
            }
        }

        // ------------------------------------------------------------------ water

        static Vector3 MapToU(float mi, float mj) { return new Vector3(-(mi - ox) * step, 0, (mj - oy) * step); }

        const float SeaLevel = 0.05f; // the world's one sea lies just under this (MortalWorld.cs), so no water may stand lower

        /// <summary>Ground below the sea that no river or lake has claimed: water too, as deep as it lies, its edge a beach.</summary>
        static void SeaWater()
        {
            int wet = 0;
            for (int k = 0; k < field.Length; k++)
            {
                if (!float.IsNaN(waterAt[k])) continue;
                if (field[k] < SeaLevel) { waterAt[k] = SeaLevel; field[k] = Mathf.Min(field[k], SeaLevel - 0.25f); wet++; }
                if (field[k] < SeaLevel + 2.2f) gravelAt[k] = Mathf.Max(gravelAt[k], 0.75f * (1f - Mathf.InverseLerp(0.4f, 2.2f, field[k] - SeaLevel)));
            }
            if (wet > 0) report.Add("  the sea: " + (wet / 10000f).ToString("0.0") + " ha in the square");
        }

        /// <summary>Rivers and lakes carved into the 1 m ground, each with its water's surface.</summary>
        static void Water(JsonValue cfg, float keep, JsonValue sitesCfg)
        {
            if (!File.Exists(WaterData)) { report.Add("No water data (build the rough world again)"); return; }
            var wd = JsonValue.Parse(File.ReadAllText(WaterData));
            float bank = Num(cfg, "bank", 10), lip = Num(cfg, "lip", 2.5f), minDepth = Num(cfg, "minDepth", 1.2f), maxDepth = Num(cfg, "maxDepth", 3.5f), fromBank = Num(cfg, "fromBank", 0.8f);
            float xMin = X0, xMax = (A1 + 1) * Size, zMin = Z0, zMax = (B1 + 1) * Size;
            int falls = 0; fallsAt.Clear(); canals.Clear(); ReadMolten(); // LandLava.cs

            foreach (var rv in WithCanals(wd["rivers"].Items))
            {
                string id = rv["id"].AsString();
                var raw = rv["points"].Items;
                var pts = new List<Vector2>(); var half = new List<float>(); var lvl = new List<float>();
                foreach (var p in raw)
                {
                    var u = MapToU((float)p.Items[0].Number, (float)p.Items[1].Number);
                    pts.Add(new Vector2(u.x, u.z)); half.Add((float)p.Items[2].Number * step); lvl.Add((float)p.Items[4].Number);
                }
                // Only rivers that come into the square.
                bool inside = false;
                foreach (var p in pts) if (p.x > xMin - 60 && p.x < xMax + 60 && p.y > zMin - 60 && p.y < zMax + 60) { inside = true; break; }
                if (!inside) continue;
                int n = pts.Count;
                int seed = Mathf.Abs(id.GetHashCode() % 997);
                // Smooth the half widths a little (the rough world varies them sample to sample).
                var hw = new float[n];
                for (int s = 0; s < n; s++) { float sum = 0; int c = 0; for (int q = Mathf.Max(0, s - 4); q <= Mathf.Min(n - 1, s + 4); q++) { sum += half[q]; c++; } hw[s] = Mathf.Max(2.5f, sum / c); }
                var arc = Arc(pts);
                // How steep the rough river runs, metres a metre: steep reaches stay straight and narrow.
                var rough = new float[n];
                for (int s = 0; s < n; s++) { int a0 = Mathf.Max(0, s - 3), a1 = Mathf.Min(n - 1, s + 3); rough[s] = Mathf.Abs(lvl[a0] - lvl[a1]) / Mathf.Max(1f, arc[a1] - arc[a0]); }
                // Irregular widths: a river swells and narrows along its course.
                bool dug = id.EndsWith("Canal"); float lean; bool gorge = walled.TryGetValue(id, out lean); if (gorge && gorgeAt == null) gorgeAt = new bool[FW * FH];
                if (!dug) for (int s = 0; s < n; s++) hw[s] *= 1f + 0.24f * (Mathf.PerlinNoise(arc[s] / 95f + seed, 3.3f) * 2f - 1f);
                // Bends: a meander worked into the course where it runs gently, none at the square's edge.
                {
                    var moved = new List<Vector2>(pts);
                    float phase = seed * 0.37f;
                    for (int s = 0; s < n; s++)
                    {
                        if (s > 0) phase += 2f * Mathf.PI * (arc[s] - arc[s - 1]) / Mathf.Clamp(hw[s] * 16f, 140f, 460f);
                        var dir = (pts[Mathf.Min(n - 1, s + 1)] - pts[Mathf.Max(0, s - 1)]).normalized;
                        float amp = dug ? 0f : (gorge ? 0.5f : 1f) * Mathf.Clamp(hw[s] * 0.9f, 3f, 20f) * (1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.015f, 0.05f, rough[s]))) * EdgeFade(pts[s].x, pts[s].y, keep);
                        moved[s] = pts[s] + new Vector2(-dir.y, dir.x) * amp * Mathf.Sin(phase);
                    }
                    pts = moved;
                    // Bent round each town's middle: where the course passes nearer than its share of the radius,
                    // it is moved sideways (to the side it already favours) over a reach either way, eased.
                    float keepOut = Num(sitesCfg["rivers"], "keepOut", 0.5f);
                    var arcNow = Arc(pts);
                    foreach (var st in SitesOfToday())
                    {
                        if (st["at"] == null) continue;
                        var c = EN(st["at"]); var cu = new Vector2(-c.x, -c.y);
                        if (dug) break; // a canal goes where it was cut
                        float rmin = Num(st, "radius", 60) * keepOut;
                        int m = 0; float best = float.MaxValue;
                        for (int s = 0; s < n; s++) { float dd = Vector2.Distance(pts[s], cu); if (dd < best) { best = dd; m = s; } }
                        if (best >= rmin) continue;
                        var dirm = (pts[Mathf.Min(n - 1, m + 1)] - pts[Mathf.Max(0, m - 1)]).normalized;
                        var nrm = new Vector2(-dirm.y, dirm.x);
                        float lateral = Vector2.Dot(pts[m] - cu, nrm);
                        float push = (rmin - Mathf.Abs(lateral)) * (lateral >= 0 ? 1f : -1f);
                        float reach = rmin * 3f;
                        for (int s = 0; s < n; s++)
                        {
                            float along = Mathf.Abs(arcNow[s] - arcNow[m]);
                            if (along >= reach) continue;
                            pts[s] += nrm * push * (0.5f + 0.5f * Mathf.Cos(Mathf.PI * along / reach));
                        }
                        report.Add("    " + id + " bent " + Mathf.Abs(push).ToString("0") + " m aside round the middle of " + st["name"].AsString());
                    }
                    // Smooth the course where it was bent, so it curves rather than kinks.
                    for (int pass = 0; pass < 4; pass++) for (int s = 1; s < n - 1; s++) pts[s] = Vector2.Lerp(pts[s], (pts[s - 1] + pts[s + 1]) * 0.5f, 0.5f);
                    arc = Arc(pts);
                }
                // The level: under the banks on the new ground, never rising downstream.
                var level = new float[n];
                var bankLow = new float[n];
                for (int s = 0; s < n; s++)
                {
                    var p = pts[s];
                    var dir = (pts[Mathf.Min(n - 1, s + 1)] - pts[Mathf.Max(0, s - 1)]).normalized;
                    var side = new Vector2(-dir.y, dir.x) * (hw[s] + 3f);
                    bankLow[s] = Mathf.Min(Sample1(p + side), Sample1(p - side));
                }
                // A dip in one bank over a short reach (under about 100 m) doesn't lower the river: a raised bank
                // holds it there. Only ground that stays low does.
                float last = float.MaxValue;
                for (int s = 0; s < n; s++)
                {
                    float held = float.MinValue;
                    for (int q = Mathf.Max(0, s - 3); q <= Mathf.Min(n - 1, s + 3); q++) held = Mathf.Max(held, bankLow[q]);
                    float l = Mathf.Min(lvl[s], held - fromBank);
                    last = Mathf.Min(last, l);
                    level[s] = last;
                }
                // Gentle where the river is gentle: spread each drop of less than 1 m over the reach before it.
                // (A drop of 2 m or more across a sample is a fall, and is kept.)
                for (int pass = 0; pass < 30; pass++)
                    for (int s = 1; s < n - 1; s++)
                        if (level[s - 1] - level[s + 1] < 2f) level[s] = Mathf.Max(level[s + 1], Mathf.Min(level[s - 1], (level[s - 1] + level[s] + level[s + 1]) / 3f));
                MeetNeighbours(id, pts, level);
                for (int s = 0; s < n; s++) level[s] = Mathf.Max(level[s], SeaLevel); // a river ends at the sea, it never goes under it
                // A named fall (the plan's water.falls: river, at, pool): what is left of its steep reach below `at` comes down at once
                // there, into a pool between rock walls. Without this a fall is a steep run of white water, which is what most are.
                var lipAt = new bool[n]; var inFall = new bool[n]; var faceArc = new float[n]; var faceDrop = new float[n]; // below a named fall's face the banks keep its height and come down over 14 m: a step across the bank tears the ground
                if (cfg["falls"] != null) foreach (var nf in cfg["falls"].Items)
                {
                    if (nf["river"].AsString() != id) continue;
                    var want = U(EN(nf["at"])); int c = 0; for (int s = 1; s < n; s++) if (Vector2.Distance(pts[s], want) < Vector2.Distance(pts[c], want)) c = s;
                    System.Func<int, float> rate = s => s < 1 || s >= n ? 0f : (level[s - 1] - level[s]) / Mathf.Max(1f, arc[s] - arc[s - 1]); // how fast it comes down into sample s
                    int top = c; for (int s = Mathf.Max(1, c - 5); s <= Mathf.Min(n - 1, c + 5); s++) if (rate(s) > rate(top)) top = s;
                    int s0 = Mathf.Max(0, top - 1), s1 = top; float steeper = Num(nf, "steeper", 0.1f);
                    while (s0 > 0 && rate(s0) > steeper) s0--;
                    while (s1 < n - 1 && rate(s1 + 1) > steeper) s1++;
                    s0 = Mathf.Clamp(c, s0, s1 - 1); // the lip is where the plan puts it: above it the reach stays a run of white water
                    float comes = level[s0] - level[s1], pool = Num(nf, "pool", 9f);
                    if (Vector2.Distance(pts[c], want) > 80f || comes < 4f) { report.Add("    NO FALL on " + id + " at " + (-want.x).ToString("0") + " E, " + (-want.y).ToString("0") + " N: the water comes down " + comes.ToString("0.0") + " m there"); continue; }
                    for (int s = s0 + 1; s <= s1; s++) level[s] = level[s1];
                    lipAt[s0] = true;
                    for (int s = s0; s < n && arc[s] - arc[s0] < 30f; s++) { faceArc[s] = (arc[s0] + arc[s0 + 1]) * 0.5f; faceDrop[s] = comes; }
                    for (int s = s0 + 1; s < n && arc[s] - arc[s0] < arc[s1] - arc[s0] + 24f; s++) inFall[s] = true; // walls from the lip down, none above it: a way may still cross the white water there
                    for (int s = s0 + 1; s < n && arc[s] - arc[s0] < pool * 3f; s++) hw[s] = Mathf.Max(hw[s], Mathf.Lerp(pool, hw[s], Mathf.SmoothStep(0, 1, (arc[s] - arc[s0]) / (pool * 3f))));
                    report.Add("    the fall on " + id + ": " + comes.ToString("0.0") + " m at once at " + (-pts[s0].x).ToString("0") + " E, " + (-pts[s0].y).ToString("0") + " N, its pool " + (pool * 2).ToString("0") + " m across, between walls for " + (arc[s1] - arc[s0]).ToString("0") + " m");
                }
                for (int s = 1; s < n; s++)
                {
                    if (!InSquare(pts[s])) continue;
                    // A fall: the water dropping 3 m or more within 24 m.
                    int e = s; while (e < n - 1 && Vector2.Distance(pts[s], pts[e]) < 24f) e++;
                    float drop = level[s - 1] - level[e];
                    if (drop >= 3f) { falls++; fallsAt.Add(new Vector3(pts[s].x, pts[s].y, drop)); report.Add("    fall on " + id + ": " + drop.ToString("0.0") + " m at " + (-pts[s].x).ToString("0") + " east, " + (-pts[s].y).ToString("0") + " north"); s = e; }
                }

                // How fast the water falls at each sample (metres a metre), for a higher bank on steep reaches.
                var fallRate = new float[n];
                for (int s = 0; s < n; s++)
                {
                    int a0 = Mathf.Max(0, s - 1), a1 = Mathf.Min(n - 1, s + 1);
                    fallRate[s] = Mathf.Abs(level[a0] - level[a1]) / Mathf.Max(1f, Vector2.Distance(pts[a0], pts[a1]));
                    if (lipAt[s] || s > 0 && lipAt[s - 1]) fallRate[s] = 0f; // a named fall's lip: the bank is not raised for it, the walls hold it
                }
                // How the course turns (radians a metre, + to the left), smoothed: beaches lie inside the bends.
                var curv = new float[n];
                for (int s = 2; s < n - 2; s++)
                {
                    var t0 = pts[s] - pts[s - 2]; var t1 = pts[s + 2] - pts[s];
                    curv[s] = Mathf.DeltaAngle(Mathf.Atan2(t0.y, t0.x) * Mathf.Rad2Deg, Mathf.Atan2(t1.y, t1.x) * Mathf.Rad2Deg) * Mathf.Deg2Rad / Mathf.Max(1f, arc[s + 2] - arc[s - 2]);
                }
                for (int pass = 0; pass < 3; pass++) for (int s = 1; s < n - 1; s++) curv[s] = (curv[s - 1] + 2 * curv[s] + curv[s + 1]) / 4f;
                // Islands: in wide, gentle reaches, now and then a low gravel island.
                var islands = new List<Vector4>(); // arc at its middle, half length, half width, offset across
                var rnd = new System.Random(seed);
                for (int s = 0; s < n; s++)
                {
                    if (hw[s] < 13f || rough[s] > 0.008f || fallRate[s] > 0.01f || !InSquare(pts[s]) || EdgeFade(pts[s].x, pts[s].y, keep) < 0.95f) continue;
                    if (islands.Count > 0 && arc[s] - islands[islands.Count - 1].x < 420f) continue;
                    if (rnd.NextDouble() > 0.12) continue;
                    islands.Add(new Vector4(arc[s], Mathf.Clamp(hw[s] * 2.2f, 22f, 60f), hw[s] * 0.32f, (float)(rnd.NextDouble() - 0.5) * hw[s] * 0.3f));
                }

                // Carve: the bed under the water, the bank back up to the land.
                var near = new Dictionary<int, RiverHit>();
                for (int s = 0; s < n - 1; s++)
                {
                    if (bankLow[s] < SeaLevel - 1.5f && bankLow[s + 1] < SeaLevel - 1.5f && level[s] <= SeaLevel + 0.5f) continue; // out in the sea or a lake at its height
                    Vector2 a = pts[s], b = pts[s + 1];
                    float reach = Mathf.Max(hw[s], hw[s + 1]) * 1.15f + bank + 40f;
                    int x0 = Mathf.Max(0, Mathf.FloorToInt(Mathf.Min(a.x, b.x) - reach - X0)), x1 = Mathf.Min(FW - 1, Mathf.CeilToInt(Mathf.Max(a.x, b.x) + reach - X0));
                    int z0 = Mathf.Max(0, Mathf.FloorToInt(Mathf.Min(a.y, b.y) - reach - Z0)), z1 = Mathf.Min(FH - 1, Mathf.CeilToInt(Mathf.Max(a.y, b.y) + reach - Z0));
                    if (x0 > x1 || z0 > z1) continue;
                    var ab = b - a; float abl = Mathf.Max(1e-6f, ab.sqrMagnitude);
                    for (int gz = z0; gz <= z1; gz++)
                        for (int gx = x0; gx <= x1; gx++)
                        {
                            var q = new Vector2(X0 + gx, Z0 + gz);
                            float t = Mathf.Clamp01(Vector2.Dot(q - a, ab) / abl);
                            float d = Vector2.Distance(q, a + ab * t);
                            float hwt = Mathf.Lerp(hw[s], hw[s + 1], t);
                            if (d > hwt * 1.15f + bank + 40f) continue;
                            int k = gz * FW + gx;
                            RiverHit cur;
                            if (near.TryGetValue(k, out cur) && cur.d <= d) continue;
                            float cross = ab.x * (q - a).y - ab.y * (q - a).x;
                            float arcHere = Mathf.Lerp(arc[s], arc[s + 1], t), wlHere = lipAt[s] ? (t < 0.5f ? level[s] : level[s + 1]) : Mathf.Lerp(level[s], level[s + 1], t), below = arcHere - faceArc[s];
                            near[k] = new RiverHit
                            {
                                d = d, lat = cross >= 0 ? d : -d, hw = hwt, wl = wlHere, fall = inFall[s] || inFall[s + 1], fallW = Mathf.Lerp(inFall[s] ? 1f : 0f, inFall[s + 1] ? 1f : 0f, t),
                                wlb = faceDrop[s] > 0f && below > 0f ? wlHere + FaceOver(faceDrop[s], below) : wlHere,
                                arc = Mathf.Lerp(arc[s], arc[s + 1], t), curv = Mathf.Lerp(curv[s], curv[s + 1], t),
                                steep = Mathf.Max(fallRate[s], fallRate[s + 1])
                            };
                        }
                }
                int beachCells = 0, islandCells = 0; var fallBank = new List<int>(); // a named fall's banks, mended after they are carved
                if (dug) { DigCanal(id, pts, hw, level, near); continue; }
                foreach (var kv in near)
                {
                    int k = kv.Key; var h = kv.Value;
                    int gx = k % FW, gz = k / FW;
                    float wx = X0 + gx, wz = Z0 + gz;
                    float ground = field[k], wl = h.wl, hwt = h.hw;
                    // The edge wanders by a metre or two, so the banks are never ruled lines.
                    float de = h.d + 1.8f * (Mathf.PerlinNoise(wx / 7.3f + seed, wz / 7.3f) * 2f - 1f) * Mathf.Clamp01(h.d / Mathf.Max(1f, hwt * 0.6f));
                    float depth = Mathf.Clamp(hwt * 0.12f, minDepth, maxDepth);
                    bool inner = h.lat * h.curv > 0;
                    float beachW = inner && hwt > 4f && h.steep < 0.01f ? 3f + 16f * Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.0015f, 0.008f, Mathf.Abs(h.curv))) : 0f;
                    // The bank widens with the height it climbs: about 1 in 3 out of a deep cut.
                    float bw = Mathf.Min(bank + 0.15f * hwt + 2.2f * Mathf.Max(0, ground - wl), bank + 40f);
                    float sw = gorge ? (ground - wl > 7f ? 1f : 0f) : h.fallW * Mathf.SmoothStep(0, 1, Mathf.InverseLerp(2f, 4f, ground - wl)); // how far the side is rock: a gorge's is or is not, a named fall's comes on over a few metres
                    bool sheer = sw > 0.5f; // a gorge's side, or a named fall's, where the land stands high enough over the water to have one
                    if (sw > 0f) { beachW = Mathf.Lerp(beachW, Mathf.Min(beachW, 3f), sw); bw = Mathf.Lerp(bw, Mathf.Min(2.5f + (gorge ? lean : 0.4f) * (ground - wl), bank + 40f), sw); }
                    // Beside low ground the bank goes on until it has come down to it: it never ends in a step.
                    float damp = bw; bw = Mathf.Clamp(8f + (wl + 0.6f + 1.6f * h.steep - ground) / 0.16f, bw, bank + 40f);
                    float x = de - hwt;
                    if (x > beachW + bw) continue;
                    if (gorge) gorgeAt[k] = sheer; else if (h.fall && sheer) { if (gorgeAt == null) gorgeAt = new bool[FW * FH]; gorgeAt[k] = true; }
                    if (h.fall) { if (fallAt == null) fallAt = new bool[FW * FH]; fallAt[k] = true; }
                    float y;
                    if (x < 0)
                    {
                        // The bed: deepest at the outside of a bend, shelving up toward the inside.
                        float across = de / hwt;
                        float shelve = inner ? Mathf.Lerp(1f, 0.45f, Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.0015f, 0.008f, Mathf.Abs(h.curv)))) : 1f;
                        y = wl - depth * shelve * (1f - across * across) - 0.25f;
                    }
                    else
                    {
                        float soft = Mathf.SmoothStep(0, 1, (x - beachW) / Mathf.Max(1f, bw)), up = sw >= 1f ? Ledges((x - beachW) / bw, wx, wz) : sw <= 0f ? soft : Mathf.Lerp(soft, Ledges((x - beachW) / bw, wx, wz), sw);
                        float land = Mathf.Min(ground, Mathf.Lerp(wl - 0.3f + (h.wlb - wl) * Mathf.SmoothStep(0, 1, x / 3f), ground, up));
                        float levee;
                        if (x < beachW) { levee = wl + 0.25f + 0.04f * x; land = Mathf.Min(ground, levee); beachCells++; }
                        else
                        {
                            // Out of the water the shore climbs about 1 in 6 to under a metre above it, then falls away
                            // as gently: a steady rise distant ground can't lose, a low bank where the land beyond is
                            // low, and no crest sharp enough to draw a line.
                            float rise = beachW > 0 ? wl + 0.25f + 0.04f * beachW + 0.16f * (x - beachW) : wl - 0.3f + 0.16f * x;
                            float top = wl + 0.6f + 1.6f * h.steep - 0.16f * Mathf.Max(0, x - beachW - 8f);
                            levee = Mathf.Min(rise, top);
                        }
                        if (levee > land) levee = Mathf.Lerp(levee, land, Mathf.SmoothStep(0, 1, (x - beachW - bw + 10f) / 10f)); // too low to reach: let down over its last strides
                        y = Mathf.Max(land, levee);
                    }
                    // An island.
                    bool dry = false;
                    foreach (var isl in islands)
                    {
                        float u = (h.arc - isl.x) / isl.y, v = (h.lat - isl.w) / isl.z;
                        float r2 = u * u + v * v;
                        if (r2 >= 1f) { float foot = IslandFoot(wl, u, v, isl.y, isl.z), had; if (Foothills) y = Mathf.Max(y, foot); else if (foot > y && (!shoreLater.TryGetValue(k, out had) || foot > had)) shoreLater[k] = foot; } // it goes down into the bed as a shore does, once all of today stands (ShoresNow)
                        if (r2 >= 1.4f) continue;
                        float top = wl + 0.35f + 1.4f * Mathf.Pow(Mathf.Clamp01(1f - r2), 0.6f);
                        if (r2 < 1f) { y = Mathf.Max(y, top); islandCells++; }
                        if (r2 < 0.8f) dry = true;
                        gravelAt[k] = Mathf.Max(gravelAt[k], 1f - Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.35f, 0.75f, r2)) * 0.6f);
                    }
                    field[k] = y; if (h.fall && !gorge && x >= 1.5f) fallBank.Add(k);
                    if (x < 3f && !dry) { waterAt[k] = float.IsNaN(waterAt[k]) ? wl : Mathf.Max(waterAt[k], wl); if (moltenAt != null) moltenAt[k] = moltenCourses.Contains(id); }
                    if (x >= 0 && x < beachW) gravelAt[k] = Mathf.Max(gravelAt[k], 1f - Mathf.SmoothStep(0, 1, x / Mathf.Max(1f, beachW)) * 0.4f);
                    if (!sheer) bankAt[k] = Mathf.Max(bankAt[k], 1f - Mathf.SmoothStep(0, 1, Mathf.Max(0, x - beachW) / (damp * 0.7f)));
                }
                if (fallBank.Count > 0) report.Add("    the fall on " + id + ": " + MendFall(fallBank) + " of " + fallBank.Count + " bank cells mended (teeth, slots and steps taken out)");
                report.Add("  river " + id + ": " + islands.Count + " islands, " + (beachCells / 10000f).ToString("0.00") + " ha of beach on the bends");
                report.Add("  river " + id + ": water from " + level[FirstIn(pts)].ToString("0.0") + " m to " + level[LastIn(pts)].ToString("0.0") + " m across the square, " + (hw[FirstIn(pts)] * 2).ToString("0") + " to " + (hw[LastIn(pts)] * 2).ToString("0") + " m wide");
            }

            foreach (var lk in wd["lakes"].Items)
            {
                var poly = new List<Vector2>();
                foreach (var p in lk["poly"].Items) { var u = MapToU((float)p.Items[0].Number, (float)p.Items[1].Number); poly.Add(new Vector2(u.x, u.z)); }
                poly = CutCorners(poly, 4);
                // An island, if foothills.json gives the lake one: metres east and north of the lake's middle, and a radius.
                var lakeIsland = Vector3.zero;
                var lcfg = cfg?["lakes"]?[lk["id"].AsString()];
                if (lcfg != null && lcfg["island"] != null)
                {
                    Vector2 mid = Vector2.zero; foreach (var p in poly) mid += p; mid /= poly.Count;
                    var il = lcfg["island"].Items;
                    lakeIsland = new Vector3(mid.x - (float)il[0].Number, mid.y - (float)il[1].Number, (float)il[2].Number);
                }
                float bx0 = float.MaxValue, bx1 = float.MinValue, bz0 = float.MaxValue, bz1 = float.MinValue;
                foreach (var p in poly) { bx0 = Mathf.Min(bx0, p.x); bx1 = Mathf.Max(bx1, p.x); bz0 = Mathf.Min(bz0, p.y); bz1 = Mathf.Max(bz1, p.y); }
                if (bx1 < xMin || bx0 > xMax || bz1 < zMin || bz0 > zMax) continue;
                float level = (float)lk["level"].Number, depth = (float)lk["depth"].Number;
                // The level sits under the lowest of the shore.
                // The level sits under most of the shore; the lip closes the few low places (an outlet).
                var shore = new List<float>();
                for (int s = 0; s < poly.Count; s++)
                {
                    var a = poly[s]; var b = poly[(s + 1) % poly.Count];
                    for (float t = 0; t < 1; t += 0.1f) shore.Add(Sample1(Vector2.Lerp(a, b, t)));
                }
                shore.Sort();
                float was = level;
                // A lake on a slope sits on a shelf at the middle of its shore: cut into the ground above, built up below.
                level = Mathf.Max(SeaLevel, Mathf.Min(level, shore[shore.Count / 2] - 0.5f));
                const float wide = 70f; // the farthest a shore may reach back, out of a deep basin
                int x0 = Mathf.Max(0, (int)(bx0 - wide - X0)), x1 = Mathf.Min(FW - 1, (int)(bx1 + wide - X0) + 1);
                int z0 = Mathf.Max(0, (int)(bz0 - wide - Z0)), z1 = Mathf.Min(FH - 1, (int)(bz1 + wide - Z0) + 1);
                int cells = 0, sill = 0;
                for (int gz = z0; gz <= z1; gz++)
                    for (int gx = x0; gx <= x1; gx++)
                    {
                        var q = new Vector2(X0 + gx, Z0 + gz);
                        // + inside; the rough world's few-cornered outline rounded and given a wandering shore.
                        float sd = RoundedShore(poly, q);
                        int k = gz * FW + gx;
                        float low = waterAt[k], out_ = -sd - lip; // a river already here, well under the lake, is its outlet: it goes over a sill of rock
                        bool outlet = low < level - 2f;
                        float islandTop = float.NaN;
                        if (lakeIsland.z > 0)
                        {
                            float r = Vector2.Distance(q, new Vector2(lakeIsland.x, lakeIsland.y)) + 3f * (Mathf.PerlinNoise(q.x / 9f, q.y / 9f) * 2f - 1f);
                            if (r < lakeIsland.z) islandTop = level + 0.4f + 1.6f * Mathf.SmoothStep(0, 1, Mathf.Clamp01((lakeIsland.z - r) / 6f));
                        }
                        if (!float.IsNaN(islandTop) && sd > 0)
                        {
                            field[k] = islandTop;
                            if (islandTop < level + 0.6f) waterAt[k] = level;
                            gravelAt[k] = Mathf.Max(gravelAt[k], 1f - Mathf.Clamp01((islandTop - level - 0.4f) / 1.2f));
                        }
                        else if (sd > 0)
                        {
                            field[k] = Mathf.Min(field[k], level - 0.4f - depth * Mathf.SmoothStep(0, 1, sd / 25f));
                            if (outlet && sd < 6f) field[k] = Mathf.Max(field[k], Mathf.Lerp(level - 0.4f, level - 2.5f, sd / 6f));
                            else if (level > SeaLevel + 0.3f || FloorsAfter().Count == 0) { float up = Foreshore(field[k], level, sd); if (up > field[k]) { if (Foothills) field[k] = up; else shoreLater[k] = up; } } // LandMends.cs; a pool at the sea's height gets its slope with the marsh shores, when today's houses stand
                            waterAt[k] = level; cells++;
                        }
                        else if (outlet && out_ < 18f)
                        {
                            // Thin over the sill, down a broken face, and into a pool it has dug for itself.
                            float ragged = out_ - 1.5f * Mathf.PerlinNoise(q.x / 3f + 9f, q.y / 3f), t = Mathf.Clamp01(ragged / 3.2f);
                            waterAt[k] = Mathf.Lerp(level, low, t * t * (3f - 2f * t));
                            field[k] = t < 1f ? waterAt[k] - 0.35f : Mathf.Min(field[k], low - 0.35f - 2.2f * Mathf.Sin(Mathf.PI * Mathf.Clamp01((ragged - 3.2f) / 13f)));
                            if (out_ < 0.5f) sill++;
                        }
                        else if (-sd < lip) { field[k] = float.IsNaN(waterAt[k]) ? level + 0.25f : Mathf.Min(field[k], level + 0.25f); waterAt[k] = level; }
                        else
                        {
                            // The shore widens with the height it climbs or falls, about 1 in 2.5, so a basin or a shelf has slopes, not walls.
                            float bw = Mathf.Min(bank + 2.5f * Mathf.Abs(field[k] - level), wide);
                            if (-sd < bw)
                            {
                                float shelf = Mathf.Lerp(level + 0.25f, field[k], Mathf.SmoothStep(0, 1, (-sd - lip) / (bw - lip)));
                                // Never build up across a river already carved here: that would dam it.
                                field[k] = float.IsNaN(waterAt[k]) && bankAt[k] < 0.5f ? shelf : Mathf.Min(field[k], shelf);
                                // The gorge's own sides stand up to the lip, instead of a wall of water between them.
                                if (float.IsNaN(waterAt[k]) && out_ < 7f) field[k] = Mathf.Max(field[k], Mathf.Lerp(level + 0.25f, field[k], Mathf.SmoothStep(0, 1, out_ / 7f)));
                            }
                        }
                        if (-sd < bank) bankAt[k] = Mathf.Max(bankAt[k], 1f - Mathf.SmoothStep(0, 1, Mathf.Max(0, -sd) / bank));
                    }
                if (cells > 0) report.Add("  lake " + lk["id"].AsString() + ": water at " + level.ToString("0.0") + " m (rough world " + was.ToString("0.0") + " m), " + (cells / 10000f).ToString("0.00") + " ha in the square" + (sill > 0 ? ", its outlet over a sill of rock" : ""));
            }
            SeaWater();
            report.Add("Falls of more than 3 m in the square: " + falls);
        }

        /// <summary>A named fall's banks are carved a cell at a time from the nearest stretch of its river, and across the lip that stretch's
        /// water is 8 m lower at a stride: where neighbours answer to different stretches the ground is left with walls and slots a
        /// cell wide. Those are taken out (what is narrower than three cells is not a cliff), then what is not cliff is smoothed.</summary>
        static int MendFall(List<int> cells)
        {
            var set = new HashSet<int>(cells); var now = new Dictionary<int, float>(); int changed = 0;
            System.Func<int, float> at = k => { float v; return now.TryGetValue(k, out v) ? v : field[k]; };
            System.Func<int, System.Func<int, float>, bool, float> round = (k, of, low) =>
            {
                int gx = k % FW, gz = k / FW; float m = of(k);
                for (int z = Mathf.Max(0, gz - 1); z <= Mathf.Min(FH - 1, gz + 1); z++) for (int x = Mathf.Max(0, gx - 1); x <= Mathf.Min(FW - 1, gx + 1); x++) { float v = of(z * FW + x); m = low ? Mathf.Min(m, v) : Mathf.Max(m, v); }
                return m;
            };
            for (int pass = 0; pass < 2; pass++) // walls first, then slots
            {
                bool low = pass == 0; var first = new Dictionary<int, float>(); var next = new Dictionary<int, float>();
                System.Func<int, float> worn = k => { float v; if (!first.TryGetValue(k, out v)) first[k] = v = round(k, at, low); return v; };
                foreach (int k in cells) next[k] = round(k, worn, !low);
                foreach (var kv in next) now[kv.Key] = kv.Value;
            }
            // Only the banks themselves: the ground outside them carries footpaths, and a path moved here moves the places that hang on it.
            for (int pass = 0; pass < 2; pass++)
            {
                var next = new Dictionary<int, float>();
                foreach (int k in cells)
                {
                    if (round(k, at, false) - round(k, at, true) > 3.5f) continue; // a cliff keeps its edge
                    int gx = k % FW, gz = k / FW; float sum = 0; int n = 0;
                    for (int z = Mathf.Max(0, gz - 1); z <= Mathf.Min(FH - 1, gz + 1); z++) for (int x = Mathf.Max(0, gx - 1); x <= Mathf.Min(FW - 1, gx + 1); x++) { sum += at(z * FW + x); n++; }
                    next[k] = sum / n;
                }
                foreach (var kv in next) now[kv.Key] = kv.Value;
            }
            foreach (var kv in now) { if (Mathf.Abs(field[kv.Key] - kv.Value) > 0.3f) changed++; field[kv.Key] = kv.Value; }
            return changed;
        }
        sealed class RiverHit { public float d, lat, hw, wl, arc, curv, steep, fallW, wlb; public bool fall; }
        /// <summary>How far over the pool the banks below a named fall's face still stand: all its height at the face, none 14 m down.</summary>
        static float FaceOver(float drop, float below) { return drop * (1f - Mathf.SmoothStep(0, 1, below / 14f)); }

        static float[] Arc(List<Vector2> p)
        {
            var a = new float[p.Count];
            for (int s = 1; s < p.Count; s++) a[s] = a[s - 1] + Vector2.Distance(p[s - 1], p[s]);
            return a;
        }

        static bool InSquare(Vector2 p) { return p.x >= X0 && p.x <= (A1 + 1) * Size && p.y >= Z0 && p.y <= (B1 + 1) * Size && (whole || Owns(Mathf.FloorToInt(Mathf.Min(p.x, (A1 + 1) * Size - 0.01f) / Size), Mathf.FloorToInt(Mathf.Min(p.y, (B1 + 1) * Size - 0.01f) / Size))); }
        static int FirstIn(List<Vector2> p) { for (int s = 0; s < p.Count; s++) if (InSquare(p[s])) return s; return 0; }
        static int LastIn(List<Vector2> p) { for (int s = p.Count - 1; s >= 0; s--) if (InSquare(p[s])) return s; return p.Count - 1; }

        static float Sample1(Vector2 p)
        {
            if (!InSquare(p)) return RoughAt(p.x, p.y);
            return F(Mathf.RoundToInt(p.x - X0), Mathf.RoundToInt(p.y - Z0));
        }

        /// <summary>A shore from a few-cornered outline: the corners cut four times over (round), then bays, headlands and a ragged edge.</summary>
        static float RoundedShore(List<Vector2> smooth, Vector2 q)
        {
            // Two scales: bays and headlands of up to 16 m, and a ragged edge of 4 m.
            return PolyDistance(smooth, q) + 16f * (Mathf.PerlinNoise(q.x / 61f + 5.1f, q.y / 61f - 2.6f) * 2f - 1f)
                 + 4f * (Mathf.PerlinNoise(q.x / 13f - 7.7f, q.y / 13f + 1.9f) * 2f - 1f);
        }

        static List<Vector2> CutCorners(List<Vector2> poly, int times)
        {
            for (int t = 0; t < times; t++)
            {
                var next = new List<Vector2>();
                for (int s = 0; s < poly.Count; s++)
                {
                    Vector2 a = poly[s], b = poly[(s + 1) % poly.Count];
                    next.Add(Vector2.Lerp(a, b, 0.25f)); next.Add(Vector2.Lerp(a, b, 0.75f));
                }
                poly = next;
            }
            return poly;
        }

        /// <summary>Distance to a polygon's outline, positive inside.</summary>
        static float PolyDistance(List<Vector2> poly, Vector2 q)
        {
            float best = float.MaxValue; bool inside = false;
            for (int s = 0, r = poly.Count - 1; s < poly.Count; r = s++)
            {
                Vector2 a = poly[r], b = poly[s];
                if ((b.y > q.y) != (a.y > q.y) && q.x < (a.x - b.x) * (q.y - b.y) / (a.y - b.y) + b.x) inside = !inside;
                var ab = b - a; float t = Mathf.Clamp01(Vector2.Dot(q - a, ab) / Mathf.Max(1e-6f, ab.sqrMagnitude));
                best = Mathf.Min(best, Vector2.Distance(q, a + ab * t));
            }
            return inside ? best : -best;
        }

        /// <summary>A tile's water: a 1 m grid at the water's surface wherever all four corners are water. In the tile's own scene. What lies above the plan's "ice" height is frozen, and can be walked on.</summary>
        static void WaterTile(int a, int b)
        {
            float frozen = land.plan["ice"] != null ? Num(land.plan, "ice", 9999f) : 9999f;
            var sheet = WaterSheet(a, b, "Water", waterMat, lv => lv < frozen); if (sheet != null) Depths(sheet, a, b, false); LavaTile(a, b);
            if (sheet != null) { HearWater(sheet, a, b); LeavesOnCanals(sheet, a, b); }
            if (sheet != null) Spray(sheet.transform, (p, q) => waterAt[(b * Size - (int)Z0 + q) * FW + a * Size - (int)X0 + p], Size + 1, new Vector2(a * Size, b * Size));
            if (frozen > 9000f) return;
            var ice = WaterSheet(a, b, "Ice", iceMat, lv => lv >= frozen); if (ice != null) ice.AddComponent<MeshCollider>().sharedMesh = ice.GetComponent<MeshFilter>().sharedMesh;
        }

        /// <summary>Which way the water runs and how fast, metres a second: down its own slope, felt over a few strides. A lake lies still, and a dug canal whose plan says that it runs goes along its own line (LandWater.cs, Along).</summary>
        static Vector2 Stream(int gx, int gz)
        {
            System.Func<int, int, float> at = (x, z) => x < 0 || z < 0 || x >= FW || z >= FH ? float.NaN : waterAt[z * FW + x];
            float here = at(gx, gz); var slope = Vector2.zero; float weight = 0; if (float.IsNaN(here)) return slope;
            for (int k = 0; k < 16; k++)
            {
                float a = k * Mathf.PI / 8f; var d = new Vector2(Mathf.Cos(a), Mathf.Sin(a)); int r = k % 2 == 0 ? 6 : 3;
                float there = at(gx + Mathf.RoundToInt(d.x * r), gz + Mathf.RoundToInt(d.y * r)), over = at(gx - Mathf.RoundToInt(d.x * r), gz - Mathf.RoundToInt(d.y * r));
                if (float.IsNaN(there)) continue; float drop = float.IsNaN(over) ? (here - there) / r : (over - there) / (2f * r); slope += d * drop; weight += 0.5f;
            }
            if (weight < 1f) return Along(gx, gz, here); slope /= weight; float steep = slope.magnitude; if (steep < 0.0002f) return Along(gx, gz, here);
            return slope / steep * Mathf.Min(7f, 0.35f + 11f * Mathf.Sqrt(steep)); // a river of 1 in 1000 goes at a walk, one in a hundred runs
        }

        /// <summary>Where this tile's water is heard from (Soundscape.cs): every 24 m or so along what runs, louder the faster; loudest where it falls.</summary>
        static void HearWater(GameObject sheet, int a, int b)
        {
            const int Apart = 24; var at = new List<Vector4>(); int gx0 = a * Size - (int)X0, gz0 = b * Size - (int)Z0;
            for (int z = 0; z < Size; z += Apart)
                for (int x = 0; x < Size; x += Apart)
                {
                    Vector4 best = Vector4.zero;
                    for (int dz = 0; dz < Apart; dz += 3) for (int dx = 0; dx < Apart; dx += 3)
                    {
                        int gx = gx0 + x + dx, gz = gz0 + z + dz; if (gx >= FW || gz >= FH) continue; float y = waterAt[gz * FW + gx]; if (float.IsNaN(y)) continue;
                        float loud = Mathf.InverseLerp(0.4f, 7f, Stream(gx, gz).magnitude); if (loud > best.w) best = new Vector4(X0 + gx, y, Z0 + gz, loud);
                    }
                    if (best.w > 0.01f) at.Add(best);
                }
            if (at.Count > 0) sheet.AddComponent<Game.WaterSound>().at = at.ToArray();
        }

        static GameObject WaterSheet(int a, int b, string what, Material look, System.Func<float, bool> takes, bool molten = false)
        {
            const int C = 1, N = Size / C + 1;
            int gx0 = a * Size - (int)X0, gz0 = b * Size - (int)Z0;
            var verts = new List<Vector3>(); var tris = new List<int>();
            var index = new int[N * N];
            for (int k = 0; k < index.Length; k++) index[k] = -1;
            // Where the bank stands over the water, the water goes on under it to the next point: the ground itself draws its edge.
            System.Func<int, int, float> L = (p, q) =>
            {
                int gx = gx0 + p * C, gz = gz0 + q * C; float own = waterAt[gz * FW + gx]; if (!float.IsNaN(own)) return own; float near = float.NaN;
                for (int z = Mathf.Max(0, gz - 1); z <= Mathf.Min(FH - 1, gz + 1); z++) for (int x = Mathf.Max(0, gx - 1); x <= Mathf.Min(FW - 1, gx + 1); x++) { float y = waterAt[z * FW + x]; if (!float.IsNaN(y) && (float.IsNaN(near) || y < near)) near = y; }
                return field[gz * FW + gx] >= near - 0.02f ? near : float.NaN;
            };
            for (int q = 0; q < N - 1; q++)
                for (int p = 0; p < N - 1; p++)
                {
                    if (float.IsNaN(L(p, q)) || float.IsNaN(L(p + 1, q)) || float.IsNaN(L(p, q + 1)) || float.IsNaN(L(p + 1, q + 1))) continue;
                    int wet = -1; for (int v = 0; v < 4 && wet < 0; v++) { int at0 = (gz0 + (q + v / 2) * C) * FW + gx0 + (p + v % 2) * C; if (!float.IsNaN(waterAt[at0])) wet = at0; }
                    if (wet < 0 || !takes(waterAt[wet]) || Molten(wet) != molten) continue;
                    int[] c = new int[4];
                    int[,] at = { { p, q }, { p + 1, q }, { p, q + 1 }, { p + 1, q + 1 } };
                    for (int v = 0; v < 4; v++)
                    {
                        int pi = at[v, 0], qi = at[v, 1], id = qi * N + pi;
                        if (index[id] < 0) { index[id] = verts.Count; verts.Add(new Vector3(a * Size + pi * C, L(pi, qi), b * Size + qi * C)); }
                        c[v] = index[id];
                    }
                    tris.Add(c[0]); tris.Add(c[2]); tris.Add(c[1]); tris.Add(c[1]); tris.Add(c[2]); tris.Add(c[3]);
                }
            if (tris.Count == 0) return null;
            var mesh = new Mesh { name = what + " T" + a + "_" + b, indexFormat = IndexFormat.UInt32 };
            mesh.SetVertices(verts); mesh.SetTriangles(tris, 0);
            if (look == waterMat) { var ways = new List<Vector2>(verts.Count); bool marsh = land.plan["marsh"] != null && land.plan["marsh"]["still"] != null; /* still water is marked for Water.shader */ foreach (var v in verts) ways.Add(marsh && v.y < 0.12f ? new Vector2(0.0005f, 0) : Stream(Mathf.RoundToInt(v.x - X0), Mathf.RoundToInt(v.z - Z0))); mesh.SetUVs(0, ways); }
            mesh.RecalculateNormals();
            float up = 0; foreach (var nrm in mesh.normals) up += nrm.y;
            if (up < 0) { tris.Reverse(); mesh.SetTriangles(tris, 0); mesh.RecalculateNormals(); }
            mesh.RecalculateBounds();
            AssetDatabase.CreateAsset(mesh, Out + "Tiles/" + what + " " + a + "_" + b + ".asset");
            var go = new GameObject(what, typeof(MeshFilter), typeof(MeshRenderer));
            go.GetComponent<MeshFilter>().sharedMesh = mesh;
            var r = go.GetComponent<MeshRenderer>();
            r.sharedMaterial = look;
            r.shadowCastingMode = ShadowCastingMode.Off;
            go.isStatic = true; return go;
        }
    }
}
