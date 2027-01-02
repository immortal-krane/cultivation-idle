// What people have made of water in a region, out of its own plan (Assets/World/Regions/<region>.json):
//
//   "canals"   { id (ending in "Canal"), half, level, points, runs }: dug straight-sided, a stone quay to walk on along each side. A canal is level, so nothing
//              but "runs" (metres a second, from its first point to its last) sets its water going; without it the water lies still
//   "paddies"  { at, reach, turn }: flooded rice on level ground: fields in rows between low earth banks, some green, some
//              ripe, some just planted out, each level of its own
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        // ------------------------------------------------------------------ canals

        sealed class Dug { public string id; public List<Vector2> pts; public float[] half, level; public float runs; }
        static readonly List<Dug> canals = new List<Dug>();
        const float Quay = 2.4f; // how wide the stone is along each side

        /// <summary>A flat bed between upright sides; the ground stands back level behind them, under the quay.</summary>
        static void DigCanal(string id, List<Vector2> pts, float[] half, float[] level, Dictionary<int, RiverHit> near)
        {
            float runs = 0f; if (land.plan["canals"] != null) foreach (var j in land.plan["canals"].Items) if (j["id"].AsString() == id) runs = Num(j, "runs", 0f);
            canals.Add(new Dug { id = id, pts = pts, half = half, level = level, runs = runs }); int cells = 0;
            foreach (var kv in near)
            {
                int k = kv.Key; var h = kv.Value; float x = h.d - h.hw; if (x > 14f) continue;
                if (!float.IsNaN(waterAt[k])) continue; // the river or the other canal it opens into
                if (x < 0.7f) { field[k] = Mathf.Min(field[k], h.wl - 1.7f); waterAt[k] = h.wl; cells++; continue; }
                float top = Mathf.Max(field[k], h.wl + 1.5f); // low ground is made up to a quay's height, and eased out behind it
                field[k] = Mathf.Lerp(top, field[k], Mathf.SmoothStep(0, 1, (x - 3.5f) / 10f));
                if (x < 1.4f) waterAt[k] = h.wl; // under the edge of the stone
            }
            report.Add("  canal " + id + ": " + (cells / 10000f).ToString("0.00") + " ha of water, " + level[FirstIn(pts)].ToString("0.0") + " to " + level[LastIn(pts)].ToString("0.0") + " m" + (runs > 0f ? ", runs at " + runs.ToString("0.00") + " m a second" : ""));
        }

        /// <summary>How level water runs at a point of the field: along the canal it lies in, if that one's plan says that it runs, a little slower by the stone; where two meet, by how
        /// far it is in each. Any other level water, a lake or a pond, lies still: it is in no canal, or stands at another height.</summary>
        static Vector2 Along(int gx, int gz, float level)
        {
            var sum = Vector2.zero; float all = 0f; var p = new Vector2(X0 + gx, Z0 + gz);
            foreach (var c in canals)
            {
                if (c.runs <= 0f || Mathf.Abs(c.level[0] - level) > 0.02f) continue; // cheap, and first: most level water of a land is the lake
                float near = float.MaxValue, wide = 1f; var way = Vector2.zero;
                for (int i = 1; i < c.pts.Count; i++) { float d = SegDist(p, c.pts[i - 1], c.pts[i]); if (d < near) { near = d; wide = c.half[i]; way = (c.pts[i] - c.pts[i - 1]).normalized; } }
                float x = near / (wide + 1.4f); if (x >= 1f) continue; // the water goes on under the edge of the stone
                float w = 1f - x; sum += way * (c.runs * (1f - 0.35f * x * x) * w); all += w;
            }
            return all > 0f ? sum / all : Vector2.zero;
        }

        /// <summary>What drifts on a tile's share of each canal that runs: its line through this tile, and how far along the canal that begins, so that a leaf goes on over the seam.</summary>
        static void LeavesOnCanals(GameObject sheet, int a, int b)
        {
            var tile = new Rect(a * Size, b * Size, Size, Size);
            foreach (var c in canals)
            {
                if (c.runs <= 0f) continue; float arc = 0f, whole = 0f; for (int i = 1; i < c.pts.Count; i++) whole += Vector2.Distance(c.pts[i - 1], c.pts[i]);
                List<Vector4> line = null; float from = 0f;
                for (int i = 1; i < c.pts.Count; i++)
                {
                    float step = Vector2.Distance(c.pts[i - 1], c.pts[i]); bool here = tile.Contains((c.pts[i - 1] + c.pts[i]) * 0.5f); // each length belongs to one tile
                    if (here)
                    {
                        if (line == null) { line = new List<Vector4> { new Vector4(c.pts[i - 1].x, c.level[i - 1], c.pts[i - 1].y, c.half[i - 1]) }; from = arc; }
                        line.Add(new Vector4(c.pts[i].x, c.level[i], c.pts[i].y, c.half[i]));
                    }
                    arc += step;
                    if (line == null || here && i < c.pts.Count - 1) continue;
                    var on = sheet.AddComponent<Game.CanalLeaves>(); on.line = line.ToArray(); on.from = from; on.whole = whole; on.runs = c.runs; line = null;
                }
            }
        }

        static bool OnQuay(Vector2 p)
        {
            foreach (var c in canals) for (int i = 1; i < c.pts.Count; i++) { float d = SegDist(p, c.pts[i - 1], c.pts[i]); if (d < c.half[i] + Quay + 0.4f) return true; }
            return false;
        }

        // One side of a canal, every 2 m: where it is, which way is out, how wide the water, how high it stands, how high the stone lies, and whether there is stone.
        sealed class Stone { public Dug c; public int way; public List<Vector2> at = new List<Vector2>(), out_ = new List<Vector2>(); public List<float> half = new List<float>(), wl = new List<float>(); public float[] y; public bool[] dry; }
        static readonly List<Stone> stones = new List<Stone>();
        // By field sample: how high the ground may stand under and beside the stone.
        static readonly Dictionary<int, float> underStone = new Dictionary<int, float>();
        static float[] stonesOn;

        /// <summary>Works out the stone along the canals, once for each land, when everything stands. The kept ground (field) stays as it is, so whatever was
        /// put down by it stays put; only the tiles' own ground is pressed down (Tile), or it came up through the paving in green wedges.</summary>
        static void LayStones()
        {
            if (stonesOn == field) return;
            stonesOn = field; stones.Clear(); underStone.Clear();
            foreach (var c in canals)
                foreach (int way in new[] { 1, -1 })
                {
                    var s = new Stone { c = c, way = way }; stones.Add(s);
                    for (int i = 0; i < c.pts.Count - 1; i++)
                        for (int k = 0; k < 4; k++)
                        {
                            float t = k / 4f; int i0 = Mathf.Max(0, i - 1), i1 = Mathf.Min(c.pts.Count - 1, i + 2); var d = (c.pts[i1] - c.pts[i0]).normalized;
                            s.at.Add(Vector2.Lerp(c.pts[i], c.pts[i + 1], t)); s.out_.Add(new Vector2(-d.y, d.x) * way); s.half.Add(Mathf.Lerp(c.half[i], c.half[i + 1], t)); s.wl.Add(Mathf.Lerp(c.level[i], c.level[i + 1], t));
                        }
                    int n = s.at.Count; s.y = new float[n]; s.dry = new bool[n];
                    for (int i = 0; i < n; i++)
                    {
                        System.Func<float, Vector2> p = r => s.at[i] + s.out_[i] * (s.half[i] + r);
                        // Open where another water comes in; from 2.2 m out, as nearer than that the canal's own edge can be met.
                        s.dry[i] = true; for (float r = 2.2f; r <= Quay + 0.35f; r += 0.5f) { var q = p(r); if (WaterHere(q.x, q.y)) s.dry[i] = false; }
                        // Between the ground at its back and the highest under it.
                        float back = Hat(p(Quay + 0.3f).x, p(Quay + 0.3f).y), high = back; for (int k = 0; k < 7; k++) { var q = p(0.9f + 0.3f * k); high = Mathf.Max(high, Hat(q.x, q.y)); }
                        s.y[i] = (back + high) * 0.5f;
                    }
                    // Evened out along each run of stone by itself: a canal's bed or a river at an opening does not pull it down.
                    for (int pass = 0; pass < 12; pass++)
                    {
                        var was = (float[])s.y.Clone();
                        for (int i = 0; i < n; i++) if (s.dry[i]) s.y[i] = ((i > 0 && s.dry[i - 1] ? was[i - 1] : was[i]) + was[i] + (i < n - 1 && s.dry[i + 1] ? was[i + 1] : was[i])) / 3f;
                    }
                    for (int i = 0; i < n; i++) s.y[i] += 0.08f;
                    for (int i = 0; i < n - 1; i++) if (s.dry[i] && s.dry[i + 1]) PressUnder(s, i);
                }
            int pressed = 0; var ks = new List<int>(underStone.Keys);
            foreach (int k in ks)
            {
                if (field[k] <= underStone[k]) { underStone.Remove(k); continue; }
                // A road comes over the stone on its own ground, and a house's foot ends at the ground it was set on.
                if (roadAt[k] > 0.3f || Blocked(new Vector2(X0 + k % FW, Z0 + k / FW), 1f)) underStone.Remove(k); else pressed++;
            }
            if (stones.Count > 0) report.Add("  quays: the ground pressed down under and beside the stone at " + pressed + " m2");
        }

        /// <summary>From 40 cm under the stone, 10 cm under it at its back edge, rising 1 in 2 behind it until it meets the bank.</summary>
        static void PressUnder(Stone s, int i)
        {
            Vector2 a = s.at[i], ab = s.at[i + 1] - a; float far = Mathf.Max(s.half[i], s.half[i + 1]) + Quay + 2f, l2 = Mathf.Max(1e-6f, ab.sqrMagnitude);
            int x0 = Mathf.Max(0, Mathf.FloorToInt(Mathf.Min(a.x, a.x + ab.x) - far - X0)), x1 = Mathf.Min(FW - 1, Mathf.CeilToInt(Mathf.Max(a.x, a.x + ab.x) + far - X0));
            int z0 = Mathf.Max(0, Mathf.FloorToInt(Mathf.Min(a.y, a.y + ab.y) - far - Z0)), z1 = Mathf.Min(FH - 1, Mathf.CeilToInt(Mathf.Max(a.y, a.y + ab.y) + far - Z0));
            for (int gz = z0; gz <= z1; gz++)
                for (int gx = x0; gx <= x1; gx++)
                {
                    var q = new Vector2(X0 + gx, Z0 + gz) - a; float t = Vector2.Dot(q, ab) / l2; if (t < -0.5f || t > 1.5f) continue; t = Mathf.Clamp01(t);
                    float r = Vector2.Dot(q - ab * t, Vector2.Lerp(s.out_[i], s.out_[i + 1], t)) - Mathf.Lerp(s.half[i], s.half[i + 1], t); if (r < -0.5f || r > Quay + 1.5f) continue;
                    float cap = Mathf.Lerp(s.y[i], s.y[i + 1], t) + Mathf.Max(-0.4f, 0.5f * (r - Quay) - 0.1f), had; int k = gz * FW + gx;
                    if (!underStone.TryGetValue(k, out had) || cap < had) underStone[k] = cap;
                }
        }

        /// <summary>The ground a tile is made with: the kept ground, but under the stone of a quay.</summary>
        static float TileGround(int gx, int gz)
        {
            float y = F(gx, gz), cap; if (canals.Count == 0) return y;
            LayStones(); return gx >= 0 && gz >= 0 && gx < FW && gz < FH && underStone.TryGetValue(gz * FW + gx, out cap) ? Mathf.Min(y, cap) : y;
        }

        static void QuayTile(int a, int b)
        {
            if (canals.Count == 0) return; GameObject root = null; var face = KitMaterial("mm_stoneFoundation_97938a"); Material top; mmMats.TryGetValue("mm_alleyPaving", out top);
            LayStones();
            foreach (var q_ in stones)
                {
                    var c = q_.c; int way = q_.way; var at = q_.at; var out_ = q_.out_; var half = q_.half; var wl = q_.wl; var y = q_.y;
                    var s = new Soup();
                    System.Func<int, bool> dry = i => q_.dry[i];
                    System.Func<int, float, float, Vector3> v = (i, r, h) => { var q = at[i] + out_[i] * (half[i] + r); return new Vector3(q.x, h, q.y); };
                    for (int i = 0; i < at.Count - 1; i++)
                    {
                        if (!InTile(at[i], a, b) || !dry(i) || !dry(i + 1)) continue; int j = i + 1; float ti = y[i], tj = y[j]; var toWater = -new Vector3(out_[i].x, 0, out_[i].y);
                        s.Face(face, toWater, 2f, v(i, 0.3f, wl[i] - 1.8f), v(j, 0.3f, wl[j] - 1.8f), v(j, 0.3f, tj - 0.2f), v(i, 0.3f, ti - 0.2f));
                        s.Face(face, Vector3.down, 2f, v(i, 0.3f, ti - 0.2f), v(j, 0.3f, tj - 0.2f), v(j, 0.1f, tj - 0.2f), v(i, 0.1f, ti - 0.2f));
                        s.Face(face, toWater, 2f, v(i, 0.1f, ti - 0.2f), v(j, 0.1f, tj - 0.2f), v(j, 0.1f, tj), v(i, 0.1f, ti));
                        s.Face(face, Vector3.up, 2f, v(i, 0.1f, ti), v(j, 0.1f, tj), v(j, 0.6f, tj), v(i, 0.6f, ti));
                        s.Face(top ?? face, Vector3.up, 2f, v(i, 0.6f, ti), v(j, 0.6f, tj), v(j, Quay, tj), v(i, Quay, ti));
                        s.Face(face, -toWater, 2f, v(i, Quay, ti), v(j, Quay, tj), v(j, Quay, tj - 1f), v(i, Quay, ti - 1f));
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

        sealed class Flat { public Vector2 c, al, inw; public float w, d, y, up, side; public int seed; public string rice; } // up: how much higher than its other banks the dyke along one long side stands
        static readonly List<Flat> flats = new List<Flat>();
        const float DykeFoot = 1.3f; // how far a dyke slopes into its field: one can walk out of the water

        static void PickFlats()
        {
            flats.Clear(); var list = land.plan["paddies"]; if (list == null) return; var rnd = new System.Random(5150); float area = 0;
            foreach (var j in list.Items)
            {
                if (j["late"] != null) continue; // LateFlats()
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
                        Take(p, al, inw, w + Bank, D + Bank, 3); flats.Add(new Flat { c = p, al = al, inw = inw, w = w, d = D, y = y / n, seed = rnd.Next(1, 99999), rice = rice, up = Num(j, "dyke", 0), side = (r & 1) == 0 ? 1 : -1 }); area += w * D;
                    }
                }
            }
            report.Add("  level rice: " + flats.Count + " fields, " + (area / 10000f).ToString("0.0") + " ha");
        }

        /// <summary>
        /// The plan's paddies with "late": four fields two by two, each 25.5 by 15 m, when every house, place and seat of the land has its ground, so that none of them moves.
        /// A field without room is left out, and the report says so.
        /// </summary>
        static void LateFlats()
        {
            var list = land.plan["paddies"]; if (list == null) return; var rnd = new System.Random(5151); int had = flats.Count, want = 0;
            foreach (var j in list.Items)
            {
                if (j["late"] == null) continue; var c = U(EN(j["at"])); var al = Turn(new Vector2(1, 0), Num(j, "turn", 0)); var inw = new Vector2(-al.y, al.x); const float W = 25.5f, D = 15f, Bank = 1.5f; int first = flats.Count;
                for (int r = 0; r < 2; r++) for (int i = 0; i < 2; i++)
                    {
                        want++; var p = c + al * (i - 0.5f) * (W + Bank) + inw * (r - 0.5f) * (D + Bank); if (!ClearBox(p, al, inw, W + 0.2f, D + 0.2f, 0.35f, 1.7f) || keptPlaces.Exists(s => Vector2.Distance(s.at, p) < 20f)) continue;
                        float y = 0; int n = 0; for (float a = -W * 0.5f; a <= W * 0.5f; a += 3f) for (float b = -D * 0.5f; b <= D * 0.5f; b += 3f) { var q = p + al * a + inw * b; y += Hat(q.x, q.y); n++; }
                        flats.Add(new Flat { c = p, al = al, inw = inw, w = W, d = D, y = y / n, seed = rnd.Next(1, 99999), rice = (i + r + want / 4) % 3 == 0 ? "ripe" : (i + r + want / 4) % 3 == 1 ? "green" : "new", up = Num(j, "dyke", 0), side = r == 0 ? 1 : -1 });
                        Take(p, al, inw, W + Bank, D + Bank, 3);
                    }
                report.Add("  rice by the road: " + (flats.Count - first) + " of 4 fields at " + (-c.x).ToString("0") + " E, " + (-c.y).ToString("0") + " N");
            }
            if (flats.Count > had) CarveFlats(had);
        }

        static void CarveFlats(int from = 0)
        {
            foreach (var f in flats.GetRange(from, flats.Count - from))
                for (float a = -f.w * 0.5f - 3.2f; a <= f.w * 0.5f + 3.2f; a += 0.5f) for (float b = -f.d * 0.5f - 3.2f; b <= f.d * 0.5f + 3.2f; b += 0.5f)
                    {
                        var p = f.c + f.al * a + f.inw * b; int k = Cell(p.x, p.y); float off = Mathf.Max(Mathf.Abs(a) - f.w * 0.5f, Mathf.Abs(b) - f.d * 0.5f);
                        float edge = b * f.side - f.d * 0.5f; bool dyke = f.up > 0f && edge >= 0f && roadAt[k] < 0.1f; float crest = f.y + 0.2f + (dyke ? f.up : 0f);
                        if (dyke && off > 1.4f && !greenAt[k] && used[k] == 0 && float.IsNaN(waterAt[k])) field[k] = Mathf.Max(field[k], crest - (off - 1.4f) * 0.33f); // one walks up it from the meadow
                        if (off > 1.4f) { if (!greenAt[k] && roadAt[k] < 0.1f && used[k] == 0 && float.IsNaN(waterAt[k])) field[k] = Mathf.Max(field[k], Mathf.Min(f.y + 0.2f, field[k] + 0.35f)); continue; } // eased down to the ground outside
                        if (off < 0f) { field[k] = f.up > 0f ? Mathf.Lerp(f.y - 0.2f, f.y + 0.2f + f.up, 1f + edge / DykeFoot) : f.y - 0.2f; soilAt[k] = 0.85f; greenAt[k] = true; }
                        else if (!greenAt[k] || soilAt[k] < 0.5f) { field[k] = greenAt[k] ? Mathf.Max(field[k], crest) : crest; soilAt[k] = dyke ? 0.48f : 0.3f; greenAt[k] = true; }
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
                bool ripe = f.rice == "ripe", young = f.rice == "new"; var leaf = Crop(ripe ? "d6bd4c" : "7fa04a"); var ear = Crop("e0b03a"); float tall = young ? 0.3f : ripe ? 0.78f : 0.62f;
                const float Row = 0.68f; int row = 0;
                for (float z = -f.d * 0.5f + 0.35f; z < f.d * 0.5f - 0.2f; z += Row, row++)
                {
                    if (f.up > 0f && z * f.side > f.d * 0.5f - DykeFoot) continue; // no rice on the side of the dyke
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
