// The whole Mortal World as rough ground (docs/STEAM-WORLD-MASTERPLAN.md, build step 1).
//
// Reads Assets/World/mortal.json, traced from the owner's painting, and shapes one height sample per
// map step (16 m) over the whole world: plain, lands (hills, mountain ranges built from ridgelines and
// summits, pillar fields, a mesa plateau, dunes, wetlands), the volcano, coast, islands, the sect's
// tiers and ravines, town sites, mountain passes, lakes and rivers. Then it gives each sample its
// region, finds a road between every pair of neighbours across that ground, and writes:
//   unity/out/world-map.png          the world drawn from the data
//   unity/out/world-map-overlay.png  the same borders, roads and rivers over the owner's painting
//   unity/out/world-map-report.txt   every road's length, steepest stretch and travel times; summits,
//                                    falls, fords and lakes
//   Assets/World/Built/Rough/        the rough ground as meshes and a scene, for looking at in 3D
// Coordinates: map steps (x east, y south). World metres from Cloudrest's plaza: east = (x - ox) * 16,
// south = (y - oy) * 16; Unity x = -east, as the rest of the Steam world.

using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using AscendantDao.Crossplay;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static class MortalWorld
    {
        internal const string Data = "Assets/World/mortal.json";
        const string Built = "Assets/World/Built/Rough/";
        const string Out = "../out/";
        const float WalkLimit = 0.84f; // tan 40 degrees: steeper than this, a road needs a stair

        sealed class Pin { public string id, name; public Vector2 at; public float weight; }
        sealed class Road { public string a, b; public List<int> path; public float metres, ferry, steepest, stair; public Vector2 steepAt, stairAt; public string border; public Vector2 borderAt; public int fords; public List<string> through = new List<string>(); }
        // A carved line: a river, pass or ravine, after its bends, with a floor and width at each point.
        sealed class Line { public string id; public Vector2[] pts; public float[] width, floor, minRamp; }
        sealed class Fall { public string river; public Vector2 at; public float drop; }
        sealed class Lake { public string id; public float level; public Vector2 at; }

        static int W, H, N; // samples per side (size + 1)
        static float step;
        static Vector2 origin;
        static float[] h;
        static byte[] region;
        static float[] wSand, wAsh, wWet, wRock; // how much of each ground cover, 0 to 1, for the tint
        static bool[] river, pass, water, ford, lava;
        static float[] shore; // steps inland from the sea
        static string[] claim; // the region a land gives its ground to, or null
        static float[] carveD; static int[] carveS; // scratch for Carve
        static List<Pin> pins;
        static List<Line> rivers;
        static List<Fall> falls;
        static List<Lake> lakes;
        static List<Vector2> fordsAt;
        static readonly StringBuilder log = new StringBuilder();

        [MenuItem("Ascendant Dao/World/Build rough Mortal World")]
        public static void Build()
        {
            var t0 = DateTime.Now;
            log.Length = 0;
            var d = JsonValue.Parse(File.ReadAllText(Data));
            step = (float)d["metresPerStep"].Number;
            W = (int)d["size"].Items[0].Number + 1;
            H = (int)d["size"].Items[1].Number + 1;
            N = W * H;
            origin = V(d["origin"]);
            h = new float[N]; region = new byte[N];
            wSand = new float[N]; wAsh = new float[N]; wWet = new float[N]; wRock = new float[N];
            river = new bool[N]; pass = new bool[N]; water = new bool[N]; ford = new bool[N]; lava = new bool[N];
            shore = new float[N]; claim = new string[N];
            carveD = new float[N]; carveS = new int[N];
            for (int k = 0; k < N; k++) carveD[k] = float.MaxValue;
            rivers = new List<Line>(); falls = new List<Fall>(); lakes = new List<Lake>(); fordsAt = new List<Vector2>();

            Shape(d);
            Regions(d);
            var roads = Roads(d);
            Directory.CreateDirectory(Out);
            var tint = Tint(d);
            Save(Map(tint, null, roads, d), Out + "world-map.png");
            var paint = LoadPicture(d["picture"].AsString());
            if (paint != null) Save(Map(null, paint, roads, d), Out + "world-map-overlay.png");
            Report(d, roads);
            Mesh3D(tint);
            SaveHeights();
            SaveWater(d);
            SaveRoads(roads);
            log.AppendLine().Append(Lands.World.Report());
            File.WriteAllText(Out + "world-map-report.txt", log.ToString());
            Debug.Log("Rough Mortal World built in " + (DateTime.Now - t0).TotalSeconds.ToString("0.0") + " s. See unity/out/world-map-report.txt");
        }

        // ---------- shaping ----------

        static void Shape(JsonValue d)
        {
            float plain = (float)d["plain"].Number, sea = (float)d["seaFloor"].Number;
            for (int j = 0; j < H; j++) for (int i = 0; i < W; i++)
                h[j * W + i] = plain + 20f * (Fbm(i * 0.02f, j * 0.02f, 4, 3) - 0.5f);

            foreach (var item in d["lands"].Items) ShapeLand(item);
            foreach (var v in d["volcanoes"].Items) Volcano(v);

            // Coast: sea outside, a gentle shore inside (cliffs where marked).
            var coast = Pts(d["coast"]);
            var cliffs = d["cliffCoasts"].Items.Select(c => Pts(c["poly"])).ToList();
            for (int j = 0; j < H; j++) for (int i = 0; i < W; i++)
            {
                int k = j * W + i;
                float inside = SignedDist(coast, i, j);
                if (inside > 0) inside = ShoreDist(coast, i, j);
                shore[k] = inside;
                if (inside < 0) { h[k] = Mathf.Max(sea, Mathf.Min(h[k], -1.5f + inside * 4f)); continue; }
                bool cliff = cliffs.Any(c => SignedDist(c, i, j) > 0);
                float limit = cliff ? 2f + inside * 40f : 1.2f + inside * 3f;
                h[k] = Mathf.Min(h[k], limit);
            }

            Islands(d);

            if (d.Has("harbours")) foreach (var hb in d["harbours"].Items)
            {
                float cx = (float)hb.Items[0].Number, cy = (float)hb.Items[1].Number, r = (float)hb.Items[2].Number, ease = r * 3f;
                for (int j = (int)(cy - r - ease); j <= cy + r + ease; j++) for (int i = (int)(cx - r - ease); i <= cx + r + ease; i++)
                {
                    if (i < 0 || j < 0 || i >= W || j >= H) continue;
                    int k = j * W + i; if (h[k] < 0) continue;
                    float q = Vector2.Distance(new Vector2(cx, cy), new Vector2(i, j));
                    h[k] = Mathf.Min(h[k], Mathf.Lerp(2f, h[k], Smooth01((q - r) / ease)));
                }
            }

            // The sect's tiers and peak tops: level shelves that cut and fill. h "auto" levels at the ground there.
            if (d.Has("shelves")) foreach (var s in d["shelves"].Items)
            {
                var at = V(s["at"]); float r = (float)s["r"].Number, ease = (float)(s["ease"]?.AsNumber() ?? 4);
                float target = s["h"]?.AsNumber() != null ? (float)s["h"].Number : Sample(at.x, at.y);
                for (int j = (int)(at.y - r - ease); j <= at.y + r + ease + 1; j++) for (int i = (int)(at.x - r - ease); i <= at.x + r + ease + 1; i++)
                {
                    if (i < 0 || j < 0 || i >= W || j >= H) continue;
                    int k = j * W + i;
                    float q = Vector2.Distance(at, new Vector2(i, j));
                    h[k] = Mathf.Lerp(target, h[k], Smooth01((q - r) / ease));
                }
            }

            // Ravines: narrow, steep-walled clefts with their floors given point by point.
            if (d.Has("ravines")) foreach (var rv in d["ravines"].Items)
            {
                var raw = rv["points"].Items;
                var p0 = raw.Select(p => new Vector2((float)p.Items[0].Number, (float)p.Items[1].Number)).ToArray();
                var f0 = raw.Select(p => (float)p.Items[2].Number).ToArray();
                var line = Resampled(p0, f0, 0.5f, 1.5f, (int)rv["id"].AsString().GetHashCode() & 255);
                float wdt = (float)rv["width"].Number;
                line.width = line.pts.Select(_ => wdt).ToArray(); line.minRamp = line.pts.Select(_ => 1f).ToArray();
                Carve(line, 1.2f, 6f, false, false);
            }

            // Each town stands on a level site: the ground at its pin, flat for 4 steps, then held within a cone
            // that steepens outward (1 in 4 at first), so a mountain town sits in a basin, not a pit.
            foreach (var rg in d["regions"].Items)
            {
                var at = V(rg["pin"]); float site = Sample(at.x, at.y);
                const int R = 60;
                for (int j = (int)(at.y - R); j <= at.y + R; j++) for (int i = (int)(at.x - R); i <= at.x + R; i++)
                {
                    if (i < 0 || j < 0 || i >= W || j >= H) continue;
                    int k = j * W + i; if (h[k] < 0 && site >= 0) continue;
                    float u = Mathf.Max(0, Vector2.Distance(at, new Vector2(i, j)) - 4f);
                    float lim = 4f * u + 0.3f * u * u;
                    h[k] = Mathf.Clamp(h[k], site - lim, site + lim);
                }
            }

            // Mountain passes: the painting's own roads, cut through at no more than their grade.
            if (d.Has("passes")) foreach (var ps in d["passes"].Items)
            {
                var line = Resampled(Pts(ps["points"]), null, 0.5f, (float)(ps["bend"]?.AsNumber() ?? 2.5), ps["id"].AsString().GetHashCode() & 255);
                float width = (float)ps["width"].Number;
                float grade = (float)(ps["grade"]?.AsNumber() ?? 1.0 / 7.0), rise = grade * 0.5f * step;
                var fl = line.pts.Select(p => Sample(p.x, p.y)).ToArray();
                for (int s = 1; s < fl.Length; s++) fl[s] = Mathf.Min(fl[s], fl[s - 1] + rise);
                for (int s = fl.Length - 2; s >= 0; s--) fl[s] = Mathf.Min(fl[s], fl[s + 1] + rise);
                line.floor = fl; line.width = fl.Select(_ => width).ToArray(); line.minRamp = fl.Select(_ => 3f).ToArray();
                Carve(line, 0.6f, 16f, false, true);
            }

            foreach (var lk in d["lakes"].Items)
            {
                var poly = Pts(lk["poly"]); var box = Bounds(poly); float depth = (float)lk["depth"].Number;
                var c = new Vector2(poly.Average(p => p.x), poly.Average(p => p.y));
                bool auto = lk["level"] != null && lk["level"].AsString() == "auto";
                float level = auto ? Sample(c.x, c.y) - 2f : (float)(lk["level"]?.AsNumber() ?? 0);
                float rim = (float)(lk["rimSlope"]?.AsNumber() ?? (auto ? 10 : 2)), reach = auto ? 6 : 14;
                lakes.Add(new Lake { id = lk["id"].AsString(), level = level, at = c });
                for (int j = Mathf.Max(0, (int)(box.yMin - reach)); j <= Mathf.Min(H - 1, (int)(box.yMax + reach)); j++)
                    for (int i = Mathf.Max(0, (int)(box.xMin - reach)); i <= Mathf.Min(W - 1, (int)(box.xMax + reach)); i++)
                    {
                        float wx = (Fbm(i * 0.15f, j * 0.15f, 2, 17) - 0.5f) * 2.5f;
                        float inside = SignedDist(poly, i + wx, j - wx);
                        int k = j * W + i;
                        if (inside > 0)
                        {
                            h[k] = Mathf.Min(h[k], level - 0.5f - depth * Smooth01(inside / 3f)); water[k] = true;
                            if (lk["region"] != null) claim[k] = lk["region"].AsString();
                        }
                        else if (inside > -reach) h[k] = Mathf.Min(h[k], level + 0.8f - inside * rim);
                    }
            }

            // Rivers: mains first, then the streams that join them (their mouth snaps onto the main's course).
            foreach (var item in d["rivers"].Items) ShapeRiver(item);
        }

        static void ShapeLand(JsonValue item)
        {
            string id = item["id"].AsString(), kind = item["kind"].AsString();
            var poly = Pts(item["poly"]); var box = Bounds(poly);
            float baseH = (float)item["base"].Number, height = (float)(item["height"]?.AsNumber() ?? 0);
            float edge = (float)item["edge"].Number, scale = (float)(item["scale"]?.AsNumber() ?? 0.05);
            float warp = (float)(item["warp"]?.AsNumber() ?? (kind == "hills" ? 16 : 7)), apron = (float)(item["apron"]?.AsNumber() ?? 0);
            if (kind == "hills") edge = Mathf.Max(edge, 30f); // hills ease out of the plain instead of starting at a line
            float spill = (float)(item["spill"]?.AsNumber() ?? 0);
            string owner = item["region"]?.AsString();
            int seed = id.GetHashCode() & 1023;

            List<Vector3[]> ridges = null; float spread = (float)(item["spread"]?.AsNumber() ?? 1);
            if (item["ridges"] != null)
                ridges = item["ridges"].Items.Select(r => r.Items.Select(p => new Vector3((float)p.Items[0].Number, (float)p.Items[1].Number, (float)p.Items[2].Number)).ToArray()).ToList();
            float cell = (float)(item["cell"]?.AsNumber() ?? 10), low = (float)(item["low"]?.AsNumber() ?? 100), high = (float)(item["high"]?.AsNumber() ?? 300);
            float density = (float)(item["density"]?.AsNumber() ?? 0.8);
            bool needle = item["pillar"] != null && item["pillar"].AsString() == "needle";
            float canyons = (float)(item["canyons"]?.AsNumber() ?? 0);

            float m = warp + apron + spill + 2;
            for (int j = Mathf.Max(0, (int)(box.yMin - m)); j <= Mathf.Min(H - 1, (int)(box.yMax + m)); j++)
                for (int i = Mathf.Max(0, (int)(box.xMin - m)); i <= Mathf.Min(W - 1, (int)(box.xMax + m)); i++)
                {
                    // Ragged edges: the outline is read through noise so no land has straight sides.
                    float wx = (Fbm(i * 0.04f, j * 0.04f, 3, 401 + seed) - 0.5f) * 2f * warp, wy = (Fbm(i * 0.04f, j * 0.04f, 3, 733 + seed) - 0.5f) * 2f * warp;
                    float inside = SignedDist(poly, i + wx, j + wy);
                    int k = j * W + i;
                    // How much this land's ground cover shows: fades in over the edge, spilling past it in patches.
                    float patch = Fbm(i * 0.07f, j * 0.07f, 3, seed + 3);
                    float cover = Smooth01((inside + spill * patch * 1.6f) / Mathf.Max(1f, edge));
                    if (inside <= -apron && cover <= 0) continue;

                    float x = i * scale, y = j * scale, t, w = Smooth01(inside / edge);
                    switch (kind)
                    {
                        case "range":
                        {
                            w = Smooth01((inside + apron) / (apron + edge));
                            t = baseH * Smooth01(inside / edge) + RangeHeight(ridges, i, j, spread, seed);
                            h[k] = Mathf.Lerp(h[k], Mathf.Max(h[k], t), w);
                            if (inside > 0 && owner != null) claim[k] = owner;
                            continue;
                        }
                        case "plateau":
                        {
                            // A mesa: the escarpment's width wanders (cliffs here, long slopes there) and it climbs
                            // in steps; canyons cut back into it.
                            float e = edge * (0.4f + 3.2f * Fbm(i * 0.03f, j * 0.03f, 2, seed + 9));
                            float p = Smooth01(inside / e), q = p * 3f, f = Mathf.Floor(q);
                            float stepped = (f + Smooth01((q - f - 0.55f) / 0.45f)) / 3f;
                            t = baseH * stepped + height * Fbm(x, y, 3, seed);
                            if (canyons > 0)
                            {
                                float c = 1f - Mathf.Abs(Fbm(i * 0.022f, j * 0.022f, 2, seed + 21) * 2f - 1f);
                                t -= canyons * Mathf.Pow(c, 10f) * Smooth01(inside / 12f);
                            }
                            w = Smooth01(inside / 1.5f);
                            wRock[k] = Mathf.Max(wRock[k], cover * 0.8f);
                            break;
                        }
                        case "spires":
                            t = baseH * Smooth01(inside / (edge * 2)) + Pillars(i, j, cell, low, high, density, needle, seed) * Smooth01(inside / edge);
                            break;
                        case "dunes":
                            t = baseH + height * Smooth01(inside / (edge * 1.5f)) * Mathf.Abs(Mathf.Sin(x * 3f + 4f * Fbm(x * 0.5f, y * 0.5f, 2, seed))) * Fbm(x * 0.3f, y * 0.3f, 2, seed + 5);
                            wSand[k] = Mathf.Max(wSand[k], cover);
                            break;
                        case "wet":
                            t = baseH + height * Fbm(x, y, 3, seed);
                            wWet[k] = Mathf.Max(wWet[k], cover);
                            break;
                        default: t = baseH + height * Fbm(x, y, 4, seed); break;
                    }
                    if (inside <= 0) continue;
                    h[k] = Mathf.Lerp(h[k], kind == "spires" ? Mathf.Max(h[k], t) : t, w);
                    if (owner != null) claim[k] = owner;
                }
        }

        // A mountain range from its ridgelines: each point is [x, y, crest height]. Between two points the
        // crest dips to a saddle; away from the crest the ground falls off fast near the top and slowly
        // further out, so big mountains have long foothills and the ground between ridges forms valleys.
        static float RangeHeight(List<Vector3[]> ridges, int i, int j, float spread, int seed)
        {
            float wx = (Fbm(i * 0.05f, j * 0.05f, 3, seed + 11) - 0.5f) * 10f, wy = (Fbm(i * 0.05f, j * 0.05f, 3, seed + 13) - 0.5f) * 10f;
            var q = new Vector2(i + wx, j + wy);
            float best = 0;
            foreach (var r in ridges)
            {
                for (int s = 0; s < Mathf.Max(1, r.Length - 1); s++)
                {
                    var a = r[s]; var b = r.Length > 1 ? r[s + 1] : r[s];
                    var pa = new Vector2(a.x, a.y); var e = new Vector2(b.x, b.y) - pa;
                    float t = e.sqrMagnitude < 1e-6f ? 0 : Mathf.Clamp01(Vector2.Dot(q - pa, e) / e.sqrMagnitude);
                    float dd = Vector2.Distance(pa + e * t, q);
                    float crest = Mathf.Lerp(a.z, b.z, t) * (1f - 0.25f * Mathf.Sin(Mathf.PI * t));
                    float sp = (6f + crest / 45f) * spread;
                    if (dd > sp * 6f) continue;
                    best = Mathf.Max(best, crest * Mathf.Exp(-Mathf.Pow(dd / sp, 1.15f)));
                }
            }
            return best * (0.78f + 0.34f * Ridged(i * 0.06f, j * 0.06f, 4, seed));
        }

        // A field of stone pillars on a jittered grid, gathered into groves with open ground between.
        // Flat-topped (room for a temple) or needles.
        static float Pillars(int i, int j, float cell, float low, float high, float density, bool needle, int seed)
        {
            int ci = Mathf.FloorToInt(i / cell), cj = Mathf.FloorToInt(j / cell);
            float best = 0;
            for (int b = cj - 1; b <= cj + 1; b++) for (int a = ci - 1; a <= ci + 1; a++)
            {
                float px = (a + 0.15f + 0.7f * Hash(a, b, seed)) * cell, py = (b + 0.15f + 0.7f * Hash(a, b, seed + 1)) * cell;
                float grove = Smooth01((Fbm(px * 0.025f, py * 0.025f, 2, seed + 7) - 0.32f) / 0.3f);
                if (Hash(a, b, seed + 2) > density * grove) continue;
                float rad = cell * (0.22f + 0.22f * Hash(a, b, seed + 3));
                float ht = Mathf.Lerp(low, high, Hash(a, b, seed + 4)) * (0.6f + 0.4f * grove);
                float jx = (Fbm(i * 0.3f, j * 0.3f, 2, seed + 5) - 0.5f) * rad * 0.5f;
                float u = Vector2.Distance(new Vector2(i + jx, j - jx), new Vector2(px, py)) / rad;
                float v = needle ? (u < 1 ? ht * Mathf.Pow(1f - u, 1.3f) : 0) : ht * Smooth01((1f - u) / 0.35f);
                v = Mathf.Max(v, ht * 0.2f * Smooth01((1.9f - u) / 1.1f)); // scree round the foot
                best = Mathf.Max(best, v);
            }
            return best;
        }

        static void Volcano(JsonValue v)
        {
            var at = V(v["at"]);
            float outer = (float)v["outer"].Number, rim = (float)v["rim"].Number, rw = (float)v["rimWidth"].Number;
            float top = (float)v["height"].Number, floor = (float)v["floor"].Number, inner = (float)v["inner"].Number;
            var breach = v["breach"] != null ? V(v["breach"]).normalized : Vector2.zero;
            float far = outer * 1.6f;
            for (int j = (int)(at.y - far); j <= at.y + far; j++) for (int i = (int)(at.x - far); i <= at.x + far; i++)
            {
                if (i < 0 || j < 0 || i >= W || j >= H) continue;
                var dv = new Vector2(i, j) - at; float r0 = dv.magnitude;
                if (r0 > far) continue;
                var dir = r0 > 0.01f ? dv / r0 : Vector2.right;
                // An uneven cone: the radius wanders with the direction, and lava gullies run down it.
                float rr = r0 * (1f + 0.7f * (Fbm(dir.x * 1.4f + 3f, dir.y * 1.4f + 3f, 3, 77) - 0.5f)) + (Fbm(i * 0.06f, j * 0.06f, 2, 79) - 0.5f) * 8f;
                float gully = Ridged(dir.x * 5f + rr * 0.015f, dir.y * 5f - rr * 0.015f, 3, 55);
                float notch = breach == Vector2.zero ? 0 : Mathf.Exp(-Mathf.Pow(Mathf.Acos(Mathf.Clamp(Vector2.Dot(dir, breach), -1f, 1f)) / 0.45f, 2));
                float ring = Mathf.Exp(-Mathf.Pow((rr - rim) / rw, 2)) * top * (0.8f + 0.35f * gully) * (1f - 0.55f * notch);
                float bowl = rr < inner ? Mathf.Lerp(floor, ring, Smooth01(rr / inner)) : ring;
                float apron = top * 0.16f * Smooth01((outer * 1.5f - rr) / (outer * 0.9f));
                float t = Mathf.Max(Mathf.Max(bowl, apron), rr < rim ? floor * (1f - 0.4f * notch) : 0);
                int k = j * W + i;
                float w = Smooth01((far - rr) / (outer * 0.5f));
                h[k] = Mathf.Lerp(h[k], Mathf.Max(h[k], t), w);
                wAsh[k] = Mathf.Max(wAsh[k], Smooth01((outer * 1.4f - rr + 30f * (Fbm(i * 0.05f, j * 0.05f, 3, 81) - 0.5f)) / (outer * 0.5f)));
                if ((rr < inner * 0.6f) || (rr > rim * 0.7f && rr < outer * 1.15f && Vector2.Dot(dir, breach) > 0.55f && gully > 0.8f)) lava[k] = true;
                if (rr < outer * 0.85f && v["region"] != null) claim[k] = v["region"].AsString();
            }
        }

        static void Islands(JsonValue d)
        {
            if (d.Has("isles")) foreach (var s in d["isles"].Items)
            {
                var at = V(s["at"]); var st = s["stretch"] != null ? V(s["stretch"]) : Vector2.one;
                Isle(at.x, at.y, (float)s["r"].Number, (float)s["top"].Number, (float)(s["rough"]?.AsNumber() ?? 0.3), st.x, st.y, (int)(at.x * 7 + at.y) & 1023);
            }
            if (d.Has("chains")) foreach (var c in d["chains"].Items)
            {
                var a = V(c["from"]); var b = V(c["to"]); int n = (int)c["count"].Number;
                float r = (float)c["r"].Number, top = (float)c["top"].Number, bow = (float)(c["bow"]?.AsNumber() ?? 0);
                var nrm = new Vector2(-(b - a).y, (b - a).x).normalized;
                for (int s = 0; s < n; s++)
                {
                    float t = n == 1 ? 0.5f : s / (float)(n - 1);
                    var p = Vector2.Lerp(a, b, t) + nrm * (bow * Mathf.Sin(Mathf.PI * t) + (Hash(s, n, 5) - 0.5f) * 3f);
                    Isle(p.x, p.y, r * (0.6f + 0.7f * Hash(s, n, 6)), top * (0.6f + 0.6f * Hash(s, n, 7)), 0.35f, 1, 1, s * 31 + n);
                }
            }
            if (d.Has("stacks")) foreach (var s in d["stacks"].Items)
            {
                var p = V(s); Isle(p.x, p.y, 1.4f, 30f + 20f * Hash((int)p.x, (int)p.y, 8), 0.15f, 1, 1, (int)p.x);
            }
            if (d.Has("islands")) foreach (var isl in d["islands"].Items) // the first pass's round islands
                Isle((float)isl.Items[0].Number, (float)isl.Items[1].Number, (float)isl.Items[2].Number, (float)isl.Items[3].Number, 0.3f, 1, 1, 31);
            // Bays and lagoons cut back into the islands: [x, y, radius].
            if (d.Has("bays")) foreach (var b in d["bays"].Items)
            {
                float cx = (float)b.Items[0].Number, cy = (float)b.Items[1].Number, r = (float)b.Items[2].Number;
                for (int j = (int)(cy - r - 3); j <= cy + r + 3; j++) for (int i = (int)(cx - r - 3); i <= cx + r + 3; i++)
                {
                    if (i < 0 || j < 0 || i >= W || j >= H) continue;
                    float q = Vector2.Distance(new Vector2(cx, cy), new Vector2(i, j)) + (Fbm(i * 0.2f, j * 0.2f, 2, 19) - 0.5f) * 3f;
                    int k = j * W + i;
                    h[k] = Mathf.Min(h[k], Mathf.Lerp(-3f, h[k], Smooth01((q - r) / 2.5f)));
                }
            }
        }

        // One island: an uneven outline (stretched if asked), steep sides, a rough high middle.
        static void Isle(float cx, float cy, float r, float top, float rough, float sx, float sy, int seed)
        {
            float reach = r * Mathf.Max(sx, sy) * (1f + rough) + 2;
            for (int j = (int)(cy - reach); j <= cy + reach; j++) for (int i = (int)(cx - reach); i <= cx + reach; i++)
            {
                if (i < 0 || j < 0 || i >= W || j >= H) continue;
                float dx = i - cx + (Fbm(i * 0.08f, j * 0.08f, 3, seed) - 0.5f) * 2f * r * rough;
                float dy = j - cy + (Fbm(i * 0.08f, j * 0.08f, 3, seed + 5) - 0.5f) * 2f * r * rough;
                float q = Mathf.Sqrt((dx / sx) * (dx / sx) + (dy / sy) * (dy / sy)) / r;
                if (q >= 1) continue;
                float t = -2f + (top + 2f) * Smooth01((1f - q) / 0.55f) * (0.55f + 0.7f * Ridged(i * 0.12f, j * 0.12f, 3, seed + 2));
                if (r > 4) t += Pillars(i, j, 5f, top * 0.25f, top * 0.7f, 0.65f, false, seed + 9) * Smooth01((0.85f - q) / 0.3f); // karst towers
                int k = j * W + i;
                h[k] = Mathf.Max(h[k], t);
            }
        }

        static void ShapeRiver(JsonValue item)
        {
            string id = item["id"].AsString();
            var raw = item["points"].Items;
            var p0 = raw.Select(p => new Vector2((float)p.Items[0].Number, (float)p.Items[1].Number)).ToArray();
            float width = (float)item["width"].Number, depth = (float)item["depth"].Number;
            float bend = (float)(item["bend"]?.AsNumber() ?? (width >= 1 ? 5 : 1.5));
            var line = Resampled(p0, null, 0.5f, bend, id.GetHashCode() & 255);
            line.id = id;
            // A stream that joins another ends on the other's actual course.
            if (item["joins"] != null)
            {
                var main = rivers.FirstOrDefault(r => r.id == item["joins"].AsString());
                if (main != null)
                {
                    var end = line.pts[line.pts.Length - 1];
                    var near = main.pts.OrderBy(p => (p - end).sqrMagnitude).First();
                    var tail = Resampled(new[] { end, near }, null, 0.5f, 0, 0).pts.Skip(1);
                    line.pts = line.pts.Concat(tail).ToArray();
                }
            }
            int n = line.pts.Length;
            float len = n * 0.5f;
            line.width = new float[n]; line.floor = new float[n]; line.minRamp = new float[n];
            var fordPts = item["fords"] != null ? Pts(item["fords"]) : new Vector2[0];
            float bed = float.MaxValue, fallDrop = 0; Vector2 fallAt = default;
            for (int s = 0; s < n; s++)
            {
                var p = line.pts[s];
                float along = s * 0.5f / Mathf.Max(1f, len);
                // Narrow at the source, wider downstream, and never quite even.
                float wdt = width * Mathf.Lerp(0.5f, 1.4f, along) * (0.75f + 0.5f * Fbm(s * 0.03f, id.Length * 3.1f, 2, 23));
                float ramp = 2f;
                if (fordPts.Any(f => Vector2.Distance(f, p) < 3f)) { wdt *= 2.2f; ramp = 9f; }
                float prev = bed;
                bed = Mathf.Min(bed, Sample(p.x, p.y) - depth);
                // A fall: the bed dropping more than 4 m in half a step, run on run.
                float drop = s > 0 ? prev - bed : 0;
                if (drop > 4f) { if (fallDrop == 0) fallAt = p; fallDrop += drop; }
                else if (fallDrop > 0) { if (fallDrop >= 10f) falls.Add(new Fall { river = id, at = fallAt, drop = fallDrop }); fallDrop = 0; }
                line.width[s] = wdt; line.floor[s] = bed; line.minRamp[s] = ramp;
            }
            if (fallDrop >= 10f) falls.Add(new Fall { river = id, at = fallAt, drop = fallDrop });
            foreach (var f in fordPts) fordsAt.Add(f);
            Carve(line, 0.22f, 26f, true, false);
            for (int s = 0; s < n; s++) if (line.minRamp[s] > 5f) { int k = Idx(line.pts[s]); for (int a = -2; a <= 2; a++) for (int b = -2; b <= 2; b++) { int kk = k + a + b * W; if (kk >= 0 && kk < N && river[kk]) ford[kk] = true; } }
            rivers.Add(line);
        }

        // Cuts a line into the ground: each sample takes the nearest point of the line, and the ground falls to
        // that point's floor across its width, then rises back over a bank no steeper than `slope` (wider where
        // the cut is deeper, a little uneven), so a deep river runs in a valley, not a trench.
        static void Carve(Line l, float slope, float maxRamp, bool isRiver, bool isPass)
        {
            var touched = new List<int>();
            for (int s = 0; s < l.pts.Length; s++)
            {
                var p = l.pts[s]; float reach = l.width[s] + maxRamp + 1;
                for (int j = (int)(p.y - reach); j <= p.y + reach + 1; j++) for (int i = (int)(p.x - reach); i <= p.x + reach + 1; i++)
                {
                    if (i < 0 || j < 0 || i >= W || j >= H) continue;
                    int k = j * W + i;
                    float dd = Vector2.Distance(p, new Vector2(i, j));
                    if (dd > reach) continue;
                    if (carveD[k] == float.MaxValue) touched.Add(k);
                    if (dd < carveD[k]) { carveD[k] = dd; carveS[k] = s; }
                }
            }
            foreach (int k in touched)
            {
                int s = carveS[k]; float dd = carveD[k]; carveD[k] = float.MaxValue;
                float floor = l.floor[s], wdt = l.width[s];
                bool inBed = dd <= wdt;
                float drop = h[k] - floor;
                if (drop > 0)
                {
                    int i = k % W, j = k / W;
                    float ramp = Mathf.Clamp(drop / (slope * step), l.minRamp[s], maxRamp) * (0.7f + 0.6f * Fbm(i * 0.05f, j * 0.05f, 2, 91));
                    if (dd <= wdt + ramp) h[k] = Mathf.Min(h[k], Mathf.Lerp(floor, h[k], Smooth01((dd - wdt) / ramp)));
                }
                if (inBed && isRiver) { river[k] = true; water[k] = true; }
                if (inBed && isPass) pass[k] = true;
            }
        }

        // Points every `every` steps along a polyline, pushed sideways into bends (amplitude `bend`, none at
        // either end), carrying an optional value per input point.
        static Line Resampled(Vector2[] p, float[] val, float every, float bend, int seed)
        {
            var pts = new List<Vector2> { p[0] }; var vs = new List<float> { val != null ? val[0] : 0 };
            for (int k = 1; k < p.Length; k++)
            {
                float len = Vector2.Distance(p[k - 1], p[k]); int n = Mathf.Max(1, Mathf.CeilToInt(len / every));
                for (int s = 1; s <= n; s++) { pts.Add(Vector2.Lerp(p[k - 1], p[k], s / (float)n)); vs.Add(val != null ? Mathf.Lerp(val[k - 1], val[k], s / (float)n) : 0); }
            }
            if (bend > 0 && pts.Count > 4)
            {
                var o = new Vector2[pts.Count]; float total = (pts.Count - 1) * every;
                for (int s = 0; s < pts.Count; s++)
                {
                    var tan = pts[Mathf.Min(pts.Count - 1, s + 1)] - pts[Mathf.Max(0, s - 1)];
                    var nrm = new Vector2(-tan.y, tan.x).normalized;
                    float at = s * every, taper = Smooth01(at / 15f) * Smooth01((total - at) / 15f);
                    float off = (Fbm(at * 0.03f, seed * 0.37f, 3, seed) - 0.5f) * 2.4f * bend;
                    o[s] = pts[s] + nrm * off * taper;
                }
                pts = o.ToList();
            }
            return new Line { pts = pts.ToArray(), floor = vs.ToArray() };
        }

        // ---------- regions ----------

        static void Regions(JsonValue d)
        {
            pins = d["regions"].Items.Select(r => new Pin { id = r["id"].AsString(), name = r["name"].AsString(), at = V(r["pin"]), weight = (float)r["weight"].Number }).ToList();
            var box = d["foothillsBox"].Items.Select(v => (float)v.Number).ToArray();
            int fh = pins.FindIndex(p => p.id == "azureFoothills");
            for (int j = 0; j < H; j++) for (int i = 0; i < W; i++)
            {
                int k0 = j * W + i;
                if (i >= origin.x + box[0] / step && i <= origin.x + box[1] / step && j >= origin.y - box[2] / step && j <= origin.y + box[3] / step) { region[k0] = (byte)fh; continue; }
                if (claim[k0] != null) { int c = pins.FindIndex(p => p.id == claim[k0]); if (c >= 0) { region[k0] = (byte)c; continue; } }
                // Unclaimed ground goes to the nearest town, measured through a little noise so borders wander.
                var q = new Vector2(i + (Fbm(i * 0.015f, j * 0.015f, 3, 5) - 0.5f) * 50f, j + (Fbm(i * 0.015f, j * 0.015f, 3, 6) - 0.5f) * 50f);
                float best = float.MaxValue; int bi = 0;
                for (int p = 0; p < pins.Count; p++)
                {
                    float dd = Vector2.Distance(pins[p].at, q) / pins[p].weight;
                    if (dd < best) { best = dd; bi = p; }
                }
                region[k0] = (byte)bi;
            }
        }

        // ---------- roads ----------

        static List<Road> Roads(JsonValue d)
        {
            var roads = new List<Road>();
            foreach (var pair in d["roads"].Items)
            {
                var r = new Road { a = pair.Items[0].AsString(), b = pair.Items[1].AsString() };
                var pa = pins.First(p => p.id == r.a); var pb = pins.First(p => p.id == r.b);
                r.path = AStar(Idx(pa.at), Idx(pb.at));
                Measure(r);
                roads.Add(r);
            }
            return roads;
        }

        static int Idx(Vector2 p) { return Mathf.Clamp(Mathf.RoundToInt(p.y), 0, H - 1) * W + Mathf.Clamp(Mathf.RoundToInt(p.x), 0, W - 1); }

        // A road's cost per step: gentle ground is cheap, up to 20 degrees costs more and more, past that it
        // is a last resort, and past 40 degrees it is a stair (taken only where nothing else gets through).
        static float StepCost(int a, int b, float len)
        {
            float ha = h[a], hb = h[b];
            if (river[b]) return ford[b] ? len * 1.5f : river[a] ? len * 6f : len * 4f + 6f; // a ford, or a bridge: short, never along the water
            if (hb < 0.3f && !water[b]) return len * 6f;                                   // open sea: a ferry, only when needed
            if (water[b]) return len * 40f;                                                  // a lake: go round
            float grade = Mathf.Abs(hb - ha) / (len * step);
            float c;
            if (grade <= 0.36f) c = len * (1f + Mathf.Pow(grade / 0.1f, 2));
            else if (grade <= WalkLimit) c = len * (14f + (grade - 0.36f) * 200f);
            else c = len * 2000f;
            if (hb > 650) c *= 3f;
            return pass[b] ? c * 0.4f : c;
        }

        static List<int> AStar(int start, int goal)
        {
            var g = new float[N]; for (int k = 0; k < N; k++) g[k] = float.MaxValue;
            var from = new int[N];
            var closed = new bool[N];
            var open = new Heap();
            g[start] = 0; open.Push(start, 0);
            int gx = goal % W, gy = goal / W;
            int[] dx = { 1, -1, 0, 0, 1, 1, -1, -1 }, dy = { 0, 0, 1, -1, 1, -1, 1, -1 };
            while (open.Count > 0)
            {
                int cur = open.Pop();
                if (cur == goal) break;
                if (closed[cur]) continue;
                closed[cur] = true;
                int cx = cur % W, cy = cur / W;
                for (int n = 0; n < 8; n++)
                {
                    int nx = cx + dx[n], ny = cy + dy[n];
                    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
                    int nb = ny * W + nx;
                    if (closed[nb]) continue;
                    float len = n < 4 ? 1f : 1.41421f;
                    float ng = g[cur] + StepCost(cur, nb, len);
                    if (ng < g[nb])
                    {
                        g[nb] = ng; from[nb] = cur;
                        open.Push(nb, ng + Mathf.Sqrt((nx - gx) * (nx - gx) + (ny - gy) * (ny - gy)));
                    }
                }
            }
            var path = new List<int>();
            for (int k = goal; k != start; k = from[k]) { path.Add(k); if (path.Count > N) break; }
            path.Add(start); path.Reverse();
            return path;
        }

        static void Measure(Road r)
        {
            int ra = pins.FindIndex(p => p.id == r.a);
            int prevRegion = region[r.path[0]];
            bool onFord = false;
            for (int k = 1; k < r.path.Count; k++)
            {
                int a = r.path[k - 1], b = r.path[k];
                float flat = Vector2.Distance(Pos(a), Pos(b)) * step;
                float seg = Mathf.Sqrt(flat * flat + (h[b] - h[a]) * (h[b] - h[a]));
                r.metres += seg;
                if (h[b] < 0.3f && !river[b] && !water[b]) r.ferry += seg;
                if (ford[b] && !onFord) r.fords++;
                onFord = ford[b];
                if (h[b] >= 0.3f && Mathf.Abs(h[b] - h[a]) / flat > WalkLimit) { if (r.stair == 0) r.stairAt = Pos(b); r.stair += seg; }
                if (k >= 3)
                {
                    int c = r.path[k - 3];
                    bool bridge = river[b] || river[c] || river[r.path[k - 1]] || river[r.path[k - 2]];
                    if (h[b] >= 0.3f && h[c] >= 0.3f && !bridge)
                    {
                        float run = Vector2.Distance(Pos(c), Pos(b)) * step;
                        float grade = Mathf.Abs(h[b] - h[c]) / run;
                        if (grade > r.steepest) { r.steepest = grade; r.steepAt = Pos(b); }
                    }
                }
                int rb = region[b];
                if (rb != prevRegion)
                {
                    if (r.border == null && prevRegion == ra) { r.border = pins[rb].id; r.borderAt = Pos(b); }
                    var name = pins[rb].id;
                    if (name != r.a && name != r.b && !r.through.Contains(name)) r.through.Add(name);
                    prevRegion = rb;
                }
            }
        }

        static Vector2 Pos(int k) { return new Vector2(k % W, k / W); }

        // ---------- pictures ----------

        static Color[] Tint(JsonValue d)
        {
            var c = new Color[N];
            int frost = pins.FindIndex(p => p.id == "frostpeak"), soul = pins.FindIndex(p => p.id == "soulValley");
            for (int k = 0; k < N; k++)
            {
                float y = h[k]; Color col;
                int i = k % W, j = k / W;
                if (water[k]) col = river[k] ? Hex("#4fa6c4") : Color.Lerp(Hex("#5fb7c9"), Hex("#2f7fa8"), 0.5f);
                else if (y < 0) col = Color.Lerp(Hex("#5fb7c9"), Hex("#1d4f7a"), Mathf.Clamp01(-y / 30f));
                else
                {
                    // By height, then the ground covers, then bare rock wherever the ground is steep.
                    float n = Fbm(i * 0.05f, j * 0.05f, 3, 61);
                    float snow = region[k] == frost ? 220f : 560f;
                    snow += (n - 0.5f) * 120f;
                    if (y < 40) col = Color.Lerp(Hex("#7fae5a"), Hex("#6c9a4c"), y / 40f);
                    else if (y < 160) col = Color.Lerp(Hex("#6c9a4c"), Hex("#5f8a4a"), (y - 40) / 120f);
                    else col = Color.Lerp(Hex("#5f8a4a"), Hex("#7d8a62"), Mathf.Clamp01((y - 160) / 300f));
                    col = Color.Lerp(col, Color.Lerp(Hex("#e2c27a"), Hex("#c9a35a"), Mathf.Clamp01(y / 80f)), wSand[k]);
                    col = Color.Lerp(col, Hex("#9a8a66"), wRock[k]);
                    col = Color.Lerp(col, Hex("#5f8a55"), wWet[k]);
                    col = Color.Lerp(col, Color.Lerp(Hex("#4a4040"), Hex("#2a2424"), Mathf.Clamp01(y / 300f)), wAsh[k]);
                    float steep = 0;
                    if (i < W - 1 && j < H - 1)
                    {
                        float sl = Mathf.Max(Mathf.Abs(h[k + 1] - y), Mathf.Abs(h[k + W] - y)) / step;
                        steep = Smooth01((sl - 0.55f) / 0.5f);
                        var rock = region[k] == soul ? Hex("#4e4458") : wAsh[k] > 0.5f ? Hex("#3a3232") : Hex("#8a8278");
                        col = Color.Lerp(col, rock, steep);
                    }
                    if (region[k] == frost) col = Color.Lerp(col, Hex("#c9d6d4"), 0.35f); // frost on the valleys too
                    col = Color.Lerp(col, Hex("#f4f7fa"), Smooth01((y - snow) / 80f) * (1f - 0.45f * steep));
                    if (y < 1.5f && shore[k] < 5f && wWet[k] < 0.5f) col = Hex("#d8cc96");
                    if (lava[k]) col = Color.Lerp(Hex("#e2551c"), Hex("#ff9a2a"), n);
                }
                c[k] = col;
            }
            return c;
        }

        const int Px = 2; // pixels per map step in the maps

        static Texture2D Map(Color[] tint, Texture2D paint, List<Road> roads, JsonValue d)
        {
            int w = (W - 1) * Px, ht = (H - 1) * Px;
            var tex = new Texture2D(w, ht, TextureFormat.RGB24, false);
            var px = new Color[w * ht];
            var sun = new Vector3(-0.6f, 0.75f, -0.3f).normalized;
            for (int y = 0; y < ht; y++) for (int x = 0; x < w; x++)
            {
                float mx = (x + 0.5f) / Px, my = (y + 0.5f) / Px;
                Color col;
                if (paint != null) col = paint.GetPixelBilinear(mx / (W - 1), 1f - my / (H - 1));
                else
                {
                    int i = Mathf.Min(W - 2, (int)mx), j = Mathf.Min(H - 2, (int)my);
                    col = tint[j * W + i];
                    if (h[j * W + i] > 0 && !water[j * W + i])
                    {
                        float hx = (h[j * W + i + 1] - h[j * W + i]) / step, hz = (h[(j + 1) * W + i] - h[j * W + i]) / step;
                        var n = new Vector3(-hx, 1, -hz).normalized;
                        float shade = Mathf.Clamp(0.55f + 0.7f * Vector3.Dot(n, sun), 0.35f, 1.25f);
                        col *= shade;
                    }
                }
                px[(ht - 1 - y) * w + x] = col;
            }
            // borders
            Color border = paint != null ? new Color(1, 1, 1, 1) : new Color(0.12f, 0.1f, 0.1f);
            for (int j = 0; j < H - 1; j++) for (int i = 0; i < W - 1; i++)
            {
                int k = j * W + i;
                if (region[k] != region[k + 1] || region[k] != region[k + W])
                    Dot(px, w, ht, i * Px, j * Px, 1, border);
            }
            // rivers on the overlay (the plain map shows them in its own colours), falls and fords on both
            if (paint != null)
                foreach (var r in rivers) for (int s = 0; s < r.pts.Length; s += 1)
                    Dot(px, w, ht, Mathf.RoundToInt(r.pts[s].x * Px), Mathf.RoundToInt(r.pts[s].y * Px), Mathf.Max(1, Mathf.RoundToInt(r.width[s] * Px * 0.7f)), Hex("#2f8fd0"));
            // roads
            foreach (var r in roads)
                for (int k = 0; k < r.path.Count; k++)
                {
                    var p = Pos(r.path[k]);
                    bool ferry = h[r.path[k]] < 0.3f && !river[r.path[k]] && !water[r.path[k]];
                    if (ferry && (k / 3) % 2 == 0) continue;
                    Dot(px, w, ht, (int)(p.x * Px), (int)(p.y * Px), paint != null ? 2 : 1, ferry ? Hex("#ffffff") : Hex("#c8361e"));
                }
            foreach (var f in falls) { Dot(px, w, ht, (int)(f.at.x * Px), (int)(f.at.y * Px), 4, Hex("#1a3550")); Dot(px, w, ht, (int)(f.at.x * Px), (int)(f.at.y * Px), 3, Color.white); }
            foreach (var f in fordsAt) { Dot(px, w, ht, (int)(f.x * Px), (int)(f.y * Px), 3, Hex("#f2d24b")); }
            // the Foothills' square
            var box = d["foothillsBox"].Items.Select(v => (float)v.Number).ToArray();
            float x0 = origin.x + box[0] / step, x1 = origin.x + box[1] / step, y0 = origin.y - box[2] / step, y1 = origin.y + box[3] / step;
            for (float t = 0; t <= 1; t += 0.002f)
            {
                Dot(px, w, ht, (int)(Mathf.Lerp(x0, x1, t) * Px), (int)(y0 * Px), 1, Color.yellow);
                Dot(px, w, ht, (int)(Mathf.Lerp(x0, x1, t) * Px), (int)(y1 * Px), 1, Color.yellow);
                Dot(px, w, ht, (int)(x0 * Px), (int)(Mathf.Lerp(y0, y1, t) * Px), 1, Color.yellow);
                Dot(px, w, ht, (int)(x1 * Px), (int)(Mathf.Lerp(y0, y1, t) * Px), 1, Color.yellow);
            }
            foreach (var p in pins) { Dot(px, w, ht, (int)(p.at.x * Px), (int)(p.at.y * Px), 6, Color.black); Dot(px, w, ht, (int)(p.at.x * Px), (int)(p.at.y * Px), 4, Color.white); }
            tex.SetPixels(px); tex.Apply();
            return tex;
        }

        static void Dot(Color[] px, int w, int ht, int x, int y, int r, Color c)
        {
            for (int b = -r; b <= r; b++) for (int a = -r; a <= r; a++)
            {
                if (a * a + b * b > r * r + r) continue;
                int xx = x + a, yy = y + b;
                if (xx < 0 || yy < 0 || xx >= w || yy >= ht) continue;
                px[(ht - 1 - yy) * w + xx] = c;
            }
        }

        static Texture2D LoadPicture(string rel)
        {
            var path = Path.GetFullPath(Path.Combine(Application.dataPath, "../../..", rel.Replace("../../", "")));
            if (!File.Exists(path)) { log.AppendLine("Painting not found at " + path); return null; }
            var t = new Texture2D(2, 2); t.LoadImage(File.ReadAllBytes(path));
            return t;
        }

        static void Save(Texture2D t, string path) { File.WriteAllBytes(path, t.EncodeToPNG()); }

        // ---------- report ----------

        static void Report(JsonValue d, List<Road> roads)
        {
            var sp = d["speeds"];
            float walk = (float)sp["walk"].Number, run = (float)sp["run"].Number, ride = (float)sp["ride"].Number, fly = (float)sp["fly"].Number, boat = (float)sp["boat"].Number;
            log.AppendLine("The rough Mortal World: " + (W - 1) + " x " + (H - 1) + " map steps at " + step + " m = " + ((W - 1) * step / 1000f).ToString("0.0") + " x " + ((H - 1) * step / 1000f).ToString("0.0") + " km.");
            int land = 0; float top = -999; Vector2 topAt = default;
            for (int k = 0; k < N; k++) { if (h[k] >= 0 && !water[k]) land++; if (h[k] > top) { top = h[k]; topAt = Pos(k); } }
            log.AppendLine("Land " + (land * 100f / N).ToString("0") + "% (" + (land * step * step / 1e6f).ToString("0") + " km2). Highest ground " + top.ToString("0") + " m at map " + topAt.x + ", " + topAt.y + ".");
            log.AppendLine();
            log.AppendLine("Regions (area of land in each):");
            var areas = new float[pins.Count];
            for (int k = 0; k < N; k++) if (h[k] >= 0 && !water[k]) areas[region[k]] += step * step / 1e6f;
            for (int p = 0; p < pins.Count; p++) log.AppendLine("  " + pins[p].name + ": " + areas[p].ToString("0.0") + " km2, town at " + Metres(pins[p].at) + ", " + h[Idx(pins[p].at)].ToString("0") + " m up");
            log.AppendLine();

            var box = d["foothillsBox"].Items.Select(v => (float)v.Number).ToArray();
            int fh = pins.FindIndex(p => p.id == "azureFoothills"), outside = 0, total = 0;
            var stray = new Dictionary<string, int>();
            for (float y = origin.y - box[2] / step; y <= origin.y + box[3] / step; y++)
                for (float x = origin.x + box[0] / step; x <= origin.x + box[1] / step; x++)
                {
                    int k = Idx(new Vector2(x, y)); total++;
                    if (region[k] != fh) { outside++; var n = pins[region[k]].name; stray[n] = stray.TryGetValue(n, out var c) ? c + 1 : 1; }
                }
            log.AppendLine("The Foothills' 2.56 km square: " + (100f * (total - outside) / total).ToString("0") + "% inside the Foothills' area" +
                (outside > 0 ? " (the rest in " + string.Join(", ", stray.Select(s => s.Key + " " + (100f * s.Value / total).ToString("0") + "%")) + ")" : "") + ".");
            log.AppendLine();

            // Summits: the highest point within 12 steps (190 m) all round, above 150 m.
            var peaks = new List<int>();
            for (int j = 0; j < H; j += 2) for (int i = 0; i < W; i += 2)
            {
                int k = j * W + i; if (h[k] < 150) continue;
                bool isTop = true;
                for (int b = -12; b <= 12 && isTop; b++) for (int a = -12; a <= 12; a++)
                {
                    int ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue;
                    if (h[jj * W + ii] > h[k]) { isTop = false; break; }
                }
                if (isTop) peaks.Add(k);
            }
            log.AppendLine("Summits above 150 m with nothing higher within 190 m, by region (highest first):");
            foreach (var g in peaks.GroupBy(k => region[k]).OrderByDescending(g => g.Max(k => h[k])))
                log.AppendLine("  " + pins[g.Key].name + ": " + g.Count() + " summits, highest " + string.Join(", ", g.OrderByDescending(k => h[k]).Take(5).Select(k => h[k].ToString("0") + " m " + Metres(Pos(k)))));
            log.AppendLine();
            log.AppendLine("Lakes: " + string.Join("; ", lakes.Select(l => l.id + " at " + Metres(l.at) + ", water " + l.level.ToString("0") + " m")));
            log.AppendLine("Falls (10 m or more): " + falls.Count + ". " + string.Join("; ", falls.OrderByDescending(f => f.drop).Select(f => f.river + " " + f.drop.ToString("0") + " m at " + Metres(f.at))));
            log.AppendLine("Fords (shallow crossings): " + string.Join("; ", fordsAt.Select(Metres)));
            log.AppendLine();

            log.AppendLine("Roads between neighbours, " + roads.Count + " (along the ground; flying is straight from town to town). Walking limit 40 degrees: steeper needs a stair. Steepest leaves out the three steps either side of a bridge, which the bridge spans.");
            log.AppendLine("  road | length | ferry | steepest over 3 steps | stair | fords | walk | run | ride | fly | border | through");
            foreach (var r in roads.OrderBy(r => r.a).ThenBy(r => r.b))
            {
                var pa = pins.First(p => p.id == r.a); var pb = pins.First(p => p.id == r.b);
                float land_ = r.metres - r.ferry;
                float straight = Vector2.Distance(pa.at, pb.at) * step;
                log.AppendLine("  " + pa.name + " - " + pb.name + " | " + Km(r.metres) + " | " + (r.ferry > 0 ? Km(r.ferry) : "-") +
                    " | " + (r.steepest > 0 ? (Mathf.Atan(r.steepest) * Mathf.Rad2Deg).ToString("0") + " deg (1 in " + (1f / r.steepest).ToString("0.0") + ") at " + Metres(r.steepAt) : "-") +
                    " | " + (r.stair > 0 ? r.stair.ToString("0") + " m at " + Metres(r.stairAt) : "-") + " | " + (r.fords > 0 ? r.fords.ToString() : "-") +
                    " | " + Time(land_ / walk + r.ferry / boat) + " | " + Time(land_ / run + r.ferry / boat) + " | " + Time(land_ / ride + r.ferry / boat) +
                    " | " + Time(straight / fly) + " | " + (r.border != null ? "leaves at " + Metres(r.borderAt) : "?") +
                    " | " + (r.through.Count > 0 ? string.Join(", ", r.through.Select(t => pins.First(p => p.id == t).name)) : "-"));
            }
            log.AppendLine();
            log.AppendLine("Coordinates are metres east (+) / west (-) and north (+) / south (-) of Cloudrest's plaza. Times: walk, run, ride on land; ferry legs at boat pace.");
        }

        static string Metres(Vector2 m) { float e = (m.x - origin.x) * step, n = -(m.y - origin.y) * step; return "(" + e.ToString("0") + ", " + n.ToString("0") + ")"; }
        static string Km(float m) { return (m / 1000f).ToString("0.0") + " km"; }
        static string Time(float s) { int t = Mathf.RoundToInt(s); return t >= 3600 ? (t / 3600) + " h " + (t % 3600 / 60).ToString("00") + " min" : (t / 60) + " min " + (t % 60).ToString("00") + " s"; }

        // ---------- 3D ----------

        static void Mesh3D(Color[] tint)
        {
            Directory.CreateDirectory(Built);
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var root = new GameObject("Rough Mortal World").transform;
            int w = (W - 1), ht = (H - 1);
            var tex = new Texture2D(W, H, TextureFormat.RGB24, true);
            var px = new Color[N];
            for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) px[(H - 1 - j) * W + i] = tint[j * W + i];
            tex.SetPixels(px); tex.Apply();
            File.WriteAllBytes(Built + "tint.png", tex.EncodeToPNG());
            AssetDatabase.ImportAsset(Built + "tint.png");
            var tintAsset = AssetDatabase.LoadAssetAtPath<Texture2D>(Built + "tint.png");
            var mat = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            mat.SetTexture("_BaseMap", tintAsset); mat.SetFloat("_Smoothness", 0.05f);
            AssetDatabase.CreateAsset(mat, Built + "ground.mat");

            const int C = 100;
            for (int cj = 0; cj < ht; cj += C) for (int ci = 0; ci < w; ci += C)
            {
                int nx = Mathf.Min(C, w - ci) + 1, ny = Mathf.Min(C, ht - cj) + 1;
                var verts = new Vector3[nx * ny]; var uv = new Vector2[nx * ny];
                for (int b = 0; b < ny; b++) for (int a = 0; a < nx; a++)
                {
                    int i = ci + a, j = cj + b;
                    verts[b * nx + a] = new Vector3(-(i - origin.x) * step, Mathf.Max(h[j * W + i], -40f), (j - origin.y) * step);
                    uv[b * nx + a] = new Vector2((i + 0.5f) / W, 1f - (j + 0.5f) / H);
                }
                var tris = new List<int>();
                for (int b = 0; b < ny - 1; b++) for (int a = 0; a < nx - 1; a++)
                {
                    int v0 = b * nx + a, v1 = v0 + 1, v2 = v0 + nx, v3 = v2 + 1;
                    tris.Add(v0); tris.Add(v1); tris.Add(v2); tris.Add(v1); tris.Add(v3); tris.Add(v2);
                }
                var mesh = new Mesh { name = "rough_" + ci + "_" + cj, indexFormat = IndexFormat.UInt32 };
                mesh.vertices = verts; mesh.uv = uv; mesh.triangles = tris.ToArray(); mesh.RecalculateNormals(); mesh.RecalculateBounds();
                AssetDatabase.CreateAsset(mesh, Built + mesh.name + ".asset");
                var go = new GameObject(mesh.name);
                go.transform.SetParent(root);
                go.AddComponent<MeshFilter>().sharedMesh = mesh;
                go.AddComponent<MeshRenderer>().sharedMaterial = mat;
                go.isStatic = true;
            }
            var sea = GameObject.CreatePrimitive(PrimitiveType.Plane);
            sea.name = "Sea"; sea.transform.SetParent(root);
            sea.transform.position = new Vector3(-((W - 1) / 2f - origin.x) * step, -0.2f, ((H - 1) / 2f - origin.y) * step);
            sea.transform.localScale = new Vector3((W - 1) * step / 10f * 1.2f, 1, (H - 1) * step / 10f * 1.2f);
            var seaMat = new Material(Shader.Find("Universal Render Pipeline/Lit")); seaMat.color = Hex("#2f6f96"); seaMat.SetFloat("_Smoothness", 0.7f);
            AssetDatabase.CreateAsset(seaMat, Built + "sea.mat");
            sea.GetComponent<MeshRenderer>().sharedMaterial = seaMat;
            UnityEngine.Object.DestroyImmediate(sea.GetComponent<Collider>());

            var sun = new GameObject("Sun").AddComponent<Light>();
            sun.type = LightType.Directional; sun.intensity = 1.3f; sun.shadows = LightShadows.Soft;
            sun.transform.rotation = Quaternion.Euler(38, 150, 0);
            RenderSettings.fog = false;
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = Hex("#b8c8d8"); RenderSettings.ambientEquatorColor = Hex("#8a9080"); RenderSettings.ambientGroundColor = Hex("#504a40");
            EditorSceneManager.SaveScene(scene, Built + "MortalWorldRough.unity");
            AssetDatabase.SaveAssets();

            // Views: the whole world from the south, the Foothills, the sect, Frostpeak, the isles, the volcano.
            Shot("world-3d-south.png", MapToUnity(500, 900, 5200), MapToUnity(500, 250, 0));
            Shot("world-3d-foothills.png", MapToUnity(300, 330, 900), MapToUnity(285, 190, 60));
            Shot("world-3d-sect.png", MapToUnity(300, 215, 330), MapToUnity(334, 158, 140));
            Shot("world-3d-frostpeak.png", MapToUnity(500, 190, 1500), MapToUnity(515, 45, 350));
            Shot("world-3d-isles.png", MapToUnity(835, 500, 1100), MapToUnity(870, 360, 0));
            Shot("world-3d-ember.png", MapToUnity(600, 380, 1100), MapToUnity(655, 262, 150));
        }

        /// <summary>
        /// The rough ground for the detailed builds (FoothillsBuilder): Built/Rough/heights.bytes holds the
        /// grid's size, metres per step and origin, then every sample's height (float), then a byte of flags
        /// each (1 river, 2 lake, 4 ford, 8 pass, 16 lava), a byte of rock cover (0 to 255) and a byte for the
        /// region (its place in mortal.json). Read by Lands.cs.
        /// </summary>
        static void SaveHeights()
        {
            using (var w = new BinaryWriter(File.Create(Built + "heights.bytes")))
            {
                w.Write(W); w.Write(H); w.Write(step); w.Write(origin.x); w.Write(origin.y);
                for (int k = 0; k < N; k++) w.Write(h[k]);
                for (int k = 0; k < N; k++) w.Write((byte)((river[k] ? 1 : 0) | (water[k] ? 2 : 0) | (ford[k] ? 4 : 0) | (pass[k] ? 8 : 0) | (lava[k] ? 16 : 0)));
                for (int k = 0; k < N; k++) w.Write((byte)Mathf.Clamp(Mathf.RoundToInt(wRock[k] * 255f), 0, 255));
                w.Write(region);
            }
        }

        /// <summary>
        /// The rivers, lakes and falls for the detailed builds: Built/Rough/water.json, in map steps. Each river
        /// gives every half step its point, half width (steps), bed and water level (metres); each lake its
        /// outline and level.
        /// </summary>
        static void SaveWater(JsonValue d)
        {
            var ci = System.Globalization.CultureInfo.InvariantCulture;
            Func<float, string> f = v => v.ToString("0.###", ci);
            var depth = new Dictionary<string, float>();
            foreach (var r in d["rivers"].Items) depth[r["id"].AsString()] = (float)r["depth"].Number;
            var sb = new StringBuilder("{\n  \"rivers\": [\n");
            for (int r = 0; r < rivers.Count; r++)
            {
                var l = rivers[r];
                float dep = depth.TryGetValue(l.id, out var dv) ? dv : 2f;
                sb.Append("    {\"id\": \"" + l.id + "\", \"depth\": " + f(dep) + ", \"points\": [");
                for (int s = 0; s < l.pts.Length; s++)
                    sb.Append((s > 0 ? "," : "") + "[" + f(l.pts[s].x) + "," + f(l.pts[s].y) + "," + f(l.width[s]) + "," + f(l.floor[s]) + "," + f(l.floor[s] + dep * 0.8f) + "]");
                sb.Append("]}" + (r < rivers.Count - 1 ? "," : "") + "\n");
            }
            sb.Append("  ],\n  \"lakes\": [\n");
            var lk = d["lakes"].Items;
            for (int k = 0; k < lk.Count; k++)
            {
                var found = lakes.FirstOrDefault(x => x.id == lk[k]["id"].AsString());
                sb.Append("    {\"id\": \"" + lk[k]["id"].AsString() + "\", \"level\": " + f(found != null ? found.level : 0) + ", \"depth\": " + f((float)lk[k]["depth"].Number) + ", \"poly\": [");
                var poly = Pts(lk[k]["poly"]);
                for (int s = 0; s < poly.Length; s++) sb.Append((s > 0 ? "," : "") + "[" + f(poly[s].x) + "," + f(poly[s].y) + "]");
                sb.Append("]}" + (k < lk.Count - 1 ? "," : "") + "\n");
            }
            sb.Append("  ],\n  \"falls\": [");
            for (int k = 0; k < falls.Count; k++) sb.Append((k > 0 ? ", " : "") + "{\"river\": \"" + falls[k].river + "\", \"at\": [" + f(falls[k].at.x) + "," + f(falls[k].at.y) + "], \"drop\": " + f(falls[k].drop) + "}");
            sb.Append("]\n}\n");
            File.WriteAllText(Built + "water.json", sb.ToString());
        }

        /// <summary>
        /// Every road between two regions, for the detailed builds: Built/Rough/roads.json. Each point is metres
        /// east and north of the plaza, the ground there, and 1 where it crosses open sea by ferry.
        /// </summary>
        static void SaveRoads(List<Road> roads)
        {
            var ci = System.Globalization.CultureInfo.InvariantCulture;
            var sb = new StringBuilder("{\n  \"roads\": [\n");
            for (int r = 0; r < roads.Count; r++)
            {
                sb.Append("    {\"a\": \"" + roads[r].a + "\", \"b\": \"" + roads[r].b + "\", \"points\": [");
                sb.Append(string.Join(",", roads[r].path.Select(k => "[" + ((k % W - origin.x) * step).ToString("0", ci) + "," + (-(k / W - origin.y) * step).ToString("0", ci) + "," + h[k].ToString("0.0", ci) + "," + (h[k] < 0.3f && !river[k] && !water[k] ? 1 : 0) + "]")));
                sb.Append("]}" + (r < roads.Count - 1 ? "," : "") + "\n");
            }
            sb.Append("  ]\n}\n");
            File.WriteAllText(Built + "roads.json", sb.ToString());
        }

        static Vector3 MapToUnity(float mx, float my, float y) { return new Vector3(-(mx - origin.x) * step, y, (my - origin.y) * step); }

        static void Shot(string file, Vector3 from, Vector3 at)
        {
            var go = new GameObject("Shot camera");
            var cam = go.AddComponent<Camera>();
            cam.transform.position = from; cam.transform.LookAt(at);
            cam.fieldOfView = 50; cam.nearClipPlane = 5; cam.farClipPlane = 40000;
            cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = Hex("#a9c4dc");
            var rt = new RenderTexture(1920, 1080, 24);
            cam.targetTexture = rt; cam.Render();
            RenderTexture.active = rt;
            var t = new Texture2D(1920, 1080, TextureFormat.RGB24, false);
            t.ReadPixels(new Rect(0, 0, 1920, 1080), 0, 0); t.Apply();
            RenderTexture.active = null; cam.targetTexture = null;
            File.WriteAllBytes(Out + file, t.EncodeToPNG());
            UnityEngine.Object.DestroyImmediate(go); rt.Release();
        }

        // ---------- helpers ----------

        static Vector2 V(JsonValue a) { return new Vector2((float)a.Items[0].Number, (float)a.Items[1].Number); }
        static Vector2[] Pts(JsonValue list) { return list.Items.Select(V).ToArray(); }
        static Rect Bounds(Vector2[] p) { float x0 = p.Min(q => q.x), x1 = p.Max(q => q.x), y0 = p.Min(q => q.y), y1 = p.Max(q => q.y); return Rect.MinMaxRect(x0, y0, x1, y1); }
        static float Smooth01(float t) { t = Mathf.Clamp01(t); return t * t * (3 - 2 * t); }
        static Color Hex(string s) { ColorUtility.TryParseHtmlString(s, out var c); return c; }

        static float Hash(int a, int b, int s)
        {
            unchecked
            {
                uint x = (uint)(a * 374761393 + b * 668265263 + s * 1442695041);
                x = (x ^ (x >> 13)) * 1274126177u; x ^= x >> 16;
                return (x & 0xFFFFFF) / 16777216f;
            }
        }

        static float Sample(float x, float y)
        {
            int i = Mathf.Clamp((int)x, 0, W - 2), j = Mathf.Clamp((int)y, 0, H - 2);
            float fx = Mathf.Clamp01(x - i), fy = Mathf.Clamp01(y - j);
            float a = Mathf.Lerp(h[j * W + i], h[j * W + i + 1], fx), b = Mathf.Lerp(h[(j + 1) * W + i], h[(j + 1) * W + i + 1], fx);
            return Mathf.Lerp(a, b, fy);
        }

        static float SignedDist(Vector2[] poly, float x, float y)
        {
            bool inside = false; float best = float.MaxValue;
            var q = new Vector2(x, y);
            for (int a = 0, b = poly.Length - 1; a < poly.Length; b = a++)
            {
                var pa = poly[a]; var pb = poly[b];
                if ((pa.y > y) != (pb.y > y) && x < (pb.x - pa.x) * (y - pa.y) / (pb.y - pa.y) + pa.x) inside = !inside;
                var e = pb - pa; float t = Mathf.Clamp01(Vector2.Dot(q - pa, e) / Mathf.Max(1e-6f, e.sqrMagnitude));
                best = Mathf.Min(best, (pa + e * t - q).sqrMagnitude);
            }
            float dd = Mathf.Sqrt(best);
            return inside ? dd : -dd;
        }

        // Distance to the shore: the coast's edges that are not the world's own border (top and left).
        static float ShoreDist(Vector2[] poly, float x, float y)
        {
            float best = float.MaxValue; var q = new Vector2(x, y);
            for (int a = 0, b = poly.Length - 1; a < poly.Length; b = a++)
            {
                var pa = poly[a]; var pb = poly[b];
                if ((pa.x <= 0 && pb.x <= 0) || (pa.y <= 0 && pb.y <= 0)) continue;
                var e = pb - pa; float t = Mathf.Clamp01(Vector2.Dot(q - pa, e) / Mathf.Max(1e-6f, e.sqrMagnitude));
                best = Mathf.Min(best, (pa + e * t - q).sqrMagnitude);
            }
            return Mathf.Sqrt(best);
        }

        static float Fbm(float x, float y, int oct, int seed)
        {
            float v = 0, a = 0.5f, f = 1, norm = 0;
            for (int o = 0; o < oct; o++) { v += Mathf.PerlinNoise(x * f + seed * 1.37f + o * 17.1f, y * f - seed * 0.91f + o * 9.3f) * a; norm += a; a *= 0.5f; f *= 2.03f; }
            return v / norm;
        }

        static float Ridged(float x, float y, int oct, int seed)
        {
            float v = 0, a = 0.5f, f = 1, norm = 0;
            for (int o = 0; o < oct; o++) { v += (1f - Mathf.Abs(Mathf.PerlinNoise(x * f + seed * 1.37f + 13.1f * o, y * f - seed * 0.91f - 7.7f * o) * 2f - 1f)) * a; norm += a; a *= 0.5f; f *= 2.1f; }
            return v / norm;
        }

        sealed class Heap
        {
            readonly List<int> items = new List<int>(); readonly List<float> keys = new List<float>();
            public int Count { get { return items.Count; } }
            public void Push(int item, float key)
            {
                items.Add(item); keys.Add(key);
                int c = items.Count - 1;
                while (c > 0) { int p = (c - 1) / 2; if (keys[p] <= keys[c]) break; Swap(c, p); c = p; }
            }
            public int Pop()
            {
                int top = items[0]; int last = items.Count - 1;
                Swap(0, last); items.RemoveAt(last); keys.RemoveAt(last);
                int c = 0;
                while (true)
                {
                    int l = 2 * c + 1, r = l + 1, m = c;
                    if (l < items.Count && keys[l] < keys[m]) m = l;
                    if (r < items.Count && keys[r] < keys[m]) m = r;
                    if (m == c) break;
                    Swap(c, m); c = m;
                }
                return top;
            }
            void Swap(int a, int b) { var t = items[a]; items[a] = items[b]; items[b] = t; var k = keys[a]; keys[a] = keys[b]; keys[b] = k; }
        }
    }
}
