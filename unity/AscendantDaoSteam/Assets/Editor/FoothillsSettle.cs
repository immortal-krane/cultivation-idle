// The layout pass, third round (docs/WATABOU-REFERENCES.md, approved by the owner 2026-12-12): what the
// Watabou town plans showed round Cloudrest's grid.
//
// - Gate suburbs: houses, inns, stables, tea stalls and smithies strung along each road out of a gate,
//   thinning with distance, a roadside shrine on each.
// - A bridge suburb where the Willowmere road crosses the Azure River: a landing, warehouses, houses.
// - Terraced rows in the common and craft wards: houses sharing side walls, yards behind (Lots calls Terrace).
// - Named wards, each with one landmark seen from its lanes; the names go to cloudrest-wards.json.
// - Bastions along the city wall (Walls calls Bastions).
// - The towns reshaped at their old sizes: Riverside along its bank with a landing, the Mining hamlet in a
//   line along its road, the Mountain village inside a low wall, the Farming village tight round its bridge.
using System.Collections.Generic;
using System.IO;
using System.Text;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class BridgeRec { public string road, name; public Vector2 a, b; public int ia, ib; public float width, ya, yb, rise; public float Deck(float t) { return Mathf.Lerp(ya, yb, t) + rise * 4f * t * (1 - t); } }
        static readonly List<BridgeRec> bridgeLog = new List<BridgeRec>();

        // ------------------------------------------------------------------ the wall's bastions

        /// <summary>Square bastions standing out from the wall every so many metres along its long sides, clear of gates and corners.</summary>
        static void Bastions(Vector2[] ring, Vector2[] gates, float every, float hgt, float thick, float tower, float gate)
        {
            int n = 0;
            for (int s = 0; s < ring.Length; s += 2)
            {
                Vector2 a = ring[s], b = ring[(s + 1) % ring.Length];
                float len = Vector2.Distance(a, b); int parts = Mathf.Max(1, Mathf.RoundToInt(len / every));
                var dir = (b - a) / len; var outward = new Vector2(-dir.y, dir.x);
                if (Vector2.Dot(outward, (a + b) * 0.5f - cityBox.center) < 0) outward = -outward;
                for (int k = 1; k < parts; k++)
                {
                    var p = Vector2.Lerp(a, b, k / (float)parts);
                    bool nearGate = false; foreach (var g in gates) if (Vector2.Distance(p, g) < gate * 0.5f + tower + 14f) nearGate = true;
                    if (nearGate) continue;
                    var c = p + outward * (thick * 0.5f + tower * 0.3f);
                    var uc = U(c);
                    if (WaterHere(uc.x, uc.y)) continue;
                    float lo = float.MaxValue, hi = float.MinValue;
                    foreach (var o in new[] { new Vector2(1, 1), new Vector2(1, -1), new Vector2(-1, 1), new Vector2(-1, -1) })
                    { float y = Hat(uc.x + o.x * tower * 0.45f, uc.y + o.y * tower * 0.45f); lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y); }
                    walls.Add(Named(new Foot { c = uc, yaw = YawOf(dir), w = tower * 0.9f, d = tower * 0.9f, y = hi, height = hgt + 2f, roof = 2.5f, cat = "wall" }, WallModel("WallTower"), outward));
                    n++;
                }
            }
            Tally("city: wall bastions", n);
        }

        // ------------------------------------------------------------------ terraced rows

        /// <summary>A run of houses wall to wall along the lane, each with a yard behind, in one lot.</summary>
        static void Terrace(Foot lot, Vector2 fc, Vector2 al, Vector2 inw, float[] widths, float D, bool craft, System.Random rnd)
        {
            float run = 0; foreach (var x in widths) run += x;
            float a = -run * 0.5f, dep = Mathf.Min(craft ? 10f : 9f, D - 3f);
            for (int q = 0; q < widths.Length; q++)
            {
                float W = widths[q];
                float h = craft ? 3.8f : rnd.NextDouble() < 0.3 ? 6.4f : 3.6f;
                string cat = craft ? "craft" : rnd.NextDouble() < 0.15 ? "shop" : "home";
                Part(lot, fc, al, inw, a + W * 0.5f, dep * 0.5f, W, dep, h, cat, true);
                if (q > 0) Fence(lot, fc, al, inw, a, dep, a, D - 0.25f, 2f);
                a += W;
            }
            float x0 = -run * 0.5f + 0.25f, x1 = run * 0.5f - 0.25f;
            Fence(lot, fc, al, inw, x0, D - 0.25f, x1, D - 0.25f, 2f);
            Fence(lot, fc, al, inw, x0, dep, x0, D - 0.25f, 2f); Fence(lot, fc, al, inw, x1, dep, x1, D - 0.25f, 2f);
            Tally(craft ? "city: terraced workshops" : "city: terraced houses", widths.Length);
        }

        // ------------------------------------------------------------------ courtyards inside the blocks

        /// <summary>
        /// The middle of each common block, behind the rows on the lanes: courtyard homes and short rows reached by a
        /// footpath to the nearest lane, as a city that filled in over the years.
        /// </summary>
        static bool[] occ; // 1 m cells under a lot or a building, for the courtyards' footpaths

        static void Occupy(Foot o, float grow)
        {
            var ex = Ax(o.yaw); var ez = Az(o.yaw);
            for (float u = -o.d * 0.5f - grow; u <= o.d * 0.5f + grow; u += 0.7f)
                for (float v = -o.w * 0.5f - grow; v <= o.w * 0.5f + grow; v += 0.7f)
                { var q = o.c + ex * u + ez * v; occ[Cell(q.x, q.y)] = true; }
        }

        static bool Clear(Vector2 en) { int k = Cell(-en.x, -en.y); return !occ[k] && float.IsNaN(waterAt[k]); }

        /// <summary>
        /// The middle of each common block, behind the rows on the lanes: courtyard homes and short rows reached by a
        /// footpath to the nearest lane through a gap between buildings, as a city that filled in over the years.
        /// </summary>
        static void Infill(Ward w, System.Random rnd)
        {
            if (w.district != "home" && w.district != "craft") return;
            if (occ == null)
            {
                occ = new bool[FW * FH];
                foreach (var o in lots) Occupy(o, 0.3f);
                foreach (var o in feet) Occupy(o, 0.3f);
            }
            var axes = new[] { new Vector2(1, 0), new Vector2(-1, 0), new Vector2(0, 1), new Vector2(0, -1) };
            var pts = new List<Vector2>();
            for (float e = w.r.xMin + 6f; e < w.r.xMax - 6f; e += 4f) for (float n = w.r.yMin + 6f; n < w.r.yMax - 6f; n += 4f) pts.Add(new Vector2(e, n));
            for (int i = pts.Count - 1; i > 0; i--) { int j = rnd.Next(i + 1); var t = pts[i]; pts[i] = pts[j]; pts[j] = t; }
            int count = 0, fitted = 0, noPath = 0;
            foreach (var p in pts)
            {
                if (roadAt[Cell(-p.x, -p.y)] > 0.3f || !Clear(p)) continue;
                // The lot's size along east and along north.
                float sx = Rand(rnd, 11f, 17f), sy = Rand(rnd, 11f, 16f);
                if (rnd.NextDouble() < 0.5) { float tmp = sx; sx = sy; sy = tmp; }
                var probeLot = NewLot(p - new Vector2(0, sy * 0.5f), new Vector2(1, 0), new Vector2(0, 1), sx, sy);
                if (!LotFits(probeLot)) continue;
                fitted++;
                // The shortest footpath out: from any side, along the side to a gap, then straight to a lane.
                float bestLen = float.MaxValue; Vector2 bestDir = Vector2.zero, bestStart = Vector2.zero, bestTurn = Vector2.zero, bestEnd = Vector2.zero;
                foreach (var d in axes)
                {
                    var perp = new Vector2(-d.y, d.x);
                    float half = Mathf.Abs(d.x) > 0.5f ? sx * 0.5f : sy * 0.5f, span = Mathf.Abs(d.x) > 0.5f ? sy * 0.5f : sx * 0.5f;
                    var start = p + d * (half + 1.2f);
                    for (int oi = 0; oi <= 24; oi++)
                    {
                        float o = (oi % 2 == 0 ? 1 : -1) * (oi / 2) * 1f;
                        var turn = start + perp * o;
                        bool ok = true;
                        for (float s = 0; s <= Mathf.Abs(o); s += 0.7f) if (!Clear(start + perp * Mathf.Sign(o) * s)) { ok = false; break; }
                        if (!ok) continue;
                        if (Mathf.Abs(o) > span + 6f) break;
                        for (float t = 0; t <= 40f; t += 0.7f)
                        {
                            var q = turn + d * t;
                            if (roadAt[Cell(-q.x, -q.y)] > 0.3f)
                            {
                                float len = Mathf.Abs(o) + t;
                                if (len < bestLen) { bestLen = len; bestDir = d; bestStart = start; bestTurn = turn; bestEnd = q; }
                                break;
                            }
                            bool wide = Clear(q) && Clear(q + perp * 0.8f) && Clear(q - perp * 0.8f);
                            if (!wide) break;
                        }
                        if (bestLen < float.MaxValue && bestDir == d) break;
                    }
                }
                if (bestLen == float.MaxValue) { noPath++; continue; }
                // The lot faces its footpath.
                var inw = -bestDir; var al = new Vector2(-inw.y, inw.x);
                float W = Mathf.Abs(bestDir.x) > 0.5f ? sy : sx, D = Mathf.Abs(bestDir.x) > 0.5f ? sx : sy;
                var fc = p - inw * (D * 0.5f);
                var lot = NewLot(fc, al, inw, W, D);
                if (!LotFits(lot)) continue;
                lots.Add(lot);
                if (rnd.NextDouble() < 0.4 && W >= 12f)
                {
                    int n = W >= 16f ? 3 : 2; var widths = new float[n]; for (int q = 0; q < n; q++) widths[q] = W / n;
                    Terrace(lot, fc, al, inw, widths, D, w.district == "craft", rnd);
                }
                else Compound(w.district, lot, fc, al, inw, W, D, rnd);
                Pave(fc, bestStart, 2f, 0.7f); Pave(bestStart, bestTurn, 2f, 0.7f); Pave(bestTurn, bestEnd, 2f, 0.7f);
                Occupy(lot, 0.3f);
                count++;
            }
            Tally("city: courtyards inside the blocks", count);
            report.Add("  inner courtyards, ward " + w.i + "," + w.j + ": " + count + " built, " + fitted + " fitted, " + noPath + " with no way out to a lane");
        }

        // ------------------------------------------------------------------ named wards and their landmarks

        static void WardLandmarks(JsonValue city, System.Random rnd)
        {
            var list = city["wards"];
            if (list == null) return;
            var json = new StringBuilder("{\n  \"about\": \"Cloudrest's wards, written by FoothillsBuilder (FoothillsSettle.cs). Rects are metres east and north of the plaza.\",\n  \"wards\": [\n");
            for (int idx = 0; idx < wards.Count; idx++)
            {
                var w = wards[idx];
                var wj = list.Items[w.j * 4 + w.i];
                string name = wj["name"].AsString(), kind = wj["landmark"].AsString();
                bool placed = Landmark(w, kind, rnd);
                report.Add("  ward " + name + " (" + w.district + "): " + kind + (placed ? "" : " left out (no room)"));
                if (placed) Tally("city: ward landmarks");
                json.Append("    { \"name\": \"" + name.Replace("\"", "\\\"") + "\", \"district\": \"" + w.district + "\", \"landmark\": \"" + kind + "\", \"rect\": [" +
                    w.r.xMin.ToString("0") + ", " + w.r.yMin.ToString("0") + ", " + w.r.xMax.ToString("0") + ", " + w.r.yMax.ToString("0") + "] }" + (idx < wards.Count - 1 ? "," : "") + "\n");
            }
            json.Append("  ]\n}\n");
            Directory.CreateDirectory(Out);
            File.WriteAllText(Out + "cloudrest-wards.json", json.ToString());
        }

        /// <summary>One ward's landmark on a lot near the ward's middle, facing the nearest lane or street.</summary>
        static bool Landmark(Ward w, string kind, System.Random rnd)
        {
            float W, D;
            switch (kind)
            {
                case "tower": W = 14; D = 14; break;
                case "pavilion": W = 20; D = 18; break;
                case "shrine": W = 12; D = 12; break;
                case "chimney": W = 18; D = 15; break;
                case "dyeYard": W = 22; D = 17; break;
                case "hall": W = 26; D = 22; break;
                default: W = 11; D = 11; break; // well
            }
            var dirs = new[] { new Vector2(1, 0), new Vector2(-1, 0), new Vector2(0, 1), new Vector2(0, -1) };
            for (int tries = 0; tries < 160; tries++)
            {
                float spread = 0.08f + tries * 0.003f;
                var p = w.r.center + new Vector2(Rand(rnd, -1, 1) * w.r.width * spread * 2f, Rand(rnd, -1, 1) * w.r.height * spread * 2f);
                if (roadAt[Cell(-p.x, -p.y)] > 0.3f) continue;
                Vector2 dir = Vector2.zero; float edge = float.MaxValue;
                foreach (var d in dirs)
                    for (float t = 1f; t < 30f; t += 1f)
                    { var q = p + d * t; if (roadAt[Cell(-q.x, -q.y)] > 0.3f) { if (t < edge) { edge = t; dir = d; } break; } }
                if (edge == float.MaxValue) continue;
                var inw = -dir; var al = new Vector2(-dir.y, dir.x);
                var fc = p + dir * (edge - 0.6f);
                var lot = NewLot(fc, al, inw, W, D);
                if (!LotFits(lot)) continue;
                lots.Add(lot);
                switch (kind)
                {
                    case "tower":
                        Named(Part(lot, fc, al, inw, 0, D * 0.5f, 11f, 11f, 1.2f, "podium", true), "wardBellTower", dir).roof = 0;
                        Part(lot, fc, al, inw, 0, D * 0.5f, 8f, 8f, 15f, "government", true, 1.2f).model = Drawn;
                        break;
                    case "pavilion":
                        Named(Part(lot, fc, al, inw, 0, D * 0.55f, 9f, 9f, 0.9f, "podium", true), "wardShrine", dir).roof = 0;
                        Part(lot, fc, al, inw, 0, D * 0.55f, 6.5f, 6.5f, 3f, "shrine", true, 0.9f).model = Drawn;
                        Enclose(lot, fc, al, inw, W, D, 1.4f, -2f, 2f);
                        break;
                    case "shrine":
                        Part(lot, fc, al, inw, 0, D - 4f, 6f, 5f, 3.6f, "shrine", true).roof = 2.6f;
                        Part(lot, fc, al, inw, 0, 1.2f, 5f, 0.8f, 4.2f, "shrine", true).roof = 1.2f;
                        Enclose(lot, fc, al, inw, W, D, 1.6f, -2.8f, 2.8f);
                        break;
                    case "chimney":
                        Part(lot, fc, al, inw, 0, 5f, W - 4f, 8f, 4.5f, "craft", true);
                        Named(Part(lot, fc, al, inw, W * 0.25f, D - 3f, 2.6f, 2.6f, 14f, "stone", true), "kilnChimney", dir).roof = 0;
                        Enclose(lot, fc, al, inw, W, D, 2.2f, -W * 0.5f + 1f, -W * 0.5f + 1f);
                        break;
                    case "dyeYard":
                        Part(lot, fc, al, inw, 0, D - 3.5f, W - 4f, 6f, 4f, "craft", true);
                        for (int r = -1; r <= 1; r++) Named(Part(lot, fc, al, inw, r * 6f, 7.3f, 6f, 0.4f, 4.5f, "bridge", false), "dyeRack", al).roof = 0;
                        for (int v = 0; v < 4; v++) { var vat = Part(lot, fc, al, inw, -7.5f + v * 5f, 2.5f, 2.4f, 2.4f, 1.1f, "craft", true); vat.roof = 0; vat.round = true; Named(vat, v % 2 == 0 ? "dyeVatBlue" : "dyeVatRed", dir); }
                        Enclose(lot, fc, al, inw, W, D, 2.2f, -3f, 3f);
                        break;
                    case "hall":
                        Named(Part(lot, fc, al, inw, 0, D * 0.58f, 22f, 14f, 1.2f, "podium", true), "terraceWide", dir).roof = 0;
                        Part(lot, fc, al, inw, 0, D * 0.58f, 19f, 11f, 8.5f, "cultivation", true, 1.2f).roof = 5f;
                        Part(lot, fc, al, inw, 0, 1.4f, 7f, 2.4f, 4.8f, "cultivation", true).roof = 1.8f;
                        Enclose(lot, fc, al, inw, W, D, 2.6f, -3.5f, 3.5f);
                        break;
                    default:
                    {
                        var well = Part(lot, fc, al, inw, 0, D * 0.5f, 2.4f, 2.4f, 0.9f, "stone", true); well.roof = 0; well.round = true; Named(well, "wardWell", dir);
                        Part(lot, fc, al, inw, 0, D * 0.5f, 5f, 5f, 0.3f, "shrine", true, 2.6f).model = Drawn;
                        foreach (var s in new[] { new Vector2(1, 1), new Vector2(1, -1), new Vector2(-1, 1), new Vector2(-1, -1) })
                            Part(lot, fc, al, inw, s.x * 2.1f, D * 0.5f + s.y * 2.1f, 0.35f, 0.35f, 2.6f, "bridge", true).model = Drawn;
                        break;
                    }
                }
                return true;
            }
            return false;
        }

        // ------------------------------------------------------------------ roadside building (suburbs)

        /// <summary>
        /// Buildings both sides of a road, facing it, from s0 to s1 metres along it from point i0 (step +1 or -1),
        /// thinning from close-set at s0 to scattered at s1. mix picks what stands where.
        /// </summary>
        static int Roadside(Road r, int i0, int step, float s0, float s1, string mix, Dictionary<string, JsonValue> sites, System.Random rnd)
        {
            // Arc lengths from i0.
            var idx = new List<int>(); var arc = new List<float>(); float acc = 0;
            for (int i = i0; i >= 1 && i < r.pts.Count - 1; i += step) { if (idx.Count > 0) acc += Vector2.Distance(r.pts[i], r.pts[i - step]); idx.Add(i); arc.Add(acc); if (acc > s1) break; }
            int got = 0; bool shrine = false;
            foreach (int side in new[] { 1, -1 })
            {
                float t = s0 + Rand(rnd, 0f, 3f);
                int k = 0;
                while (t < s1)
                {
                    while (k < arc.Count - 1 && arc[k + 1] < t) k++;
                    if (k >= arc.Count - 1) break;
                    int i = idx[k];
                    float frac = Mathf.InverseLerp(s0, s1, t);
                    var dir = (r.pts[i + 1] - r.pts[i - 1]).normalized; var nrm = new Vector2(-dir.y, dir.x);
                    Foot f; string cat; float pick = (float)rnd.NextDouble();
                    if (!shrine && side == 1 && frac > 0.45f) { f = new Foot { w = 5f, d = 5f, height = 3.4f }; cat = "shrine"; shrine = true; }
                    else if (mix == "ferry" && pick < 0.3f) { f = new Foot { w = Rand(rnd, 12, 18), d = 8f, height = 5f }; cat = "craft"; }
                    else if (frac < 0.4f && pick < 0.28f) { f = new Foot { w = Rand(rnd, 12, 16), d = Rand(rnd, 11, 14), height = rnd.NextDouble() < 0.5 ? 6.4f : 9.6f }; cat = "inn"; }
                    else if (frac < 0.4f && pick < 0.4f) { f = new Foot { w = Rand(rnd, 16, 20), d = 7f, height = 3.6f }; cat = "guard"; } // stables and caravan sheds
                    else if (frac < 0.7f && pick < 0.6f) { f = new Foot { w = Rand(rnd, 5, 7), d = Rand(rnd, 5, 7), height = 3.4f }; cat = "shop"; } // tea stalls
                    else if (frac < 0.8f && pick < 0.72f) { f = new Foot { w = Rand(rnd, 8, 11), d = Rand(rnd, 7, 9), height = 3.8f }; cat = "craft"; } // smithies
                    else { f = House(rnd, frac > 0.75f ? "farm" : "home"); cat = frac > 0.75f ? "farm" : "home"; }
                    float back = r.width * 0.5f + 1.6f + f.d * 0.5f;
                    f.c = r.pts[i] + nrm * side * back;
                    f.yaw = Mathf.Atan2(dir.x, dir.y) * Mathf.Rad2Deg; f.cat = cat; f.roof = Mathf.Min(f.w, f.d) * 0.35f;
                    bool inSite = InCity(f.c);
                    foreach (var st in sites.Values) if (st["at"] != null && Vector2.Distance(f.c, U(EN(st["at"]))) < Num(st, "radius", 60) * 1.1f) inSite = true;
                    if (!inSite && Fits(f, 3f, 0.6f))
                    {
                        f.path = true; f.door = f.c - nrm * side * (f.d * 0.5f); f.doorTo = r.pts[i] + nrm * side * (r.width * 0.5f);
                        feet.Add(f); got++;
                        // Close to the gate a second row stands behind the first.
                        if (frac < 0.45f && cat != "shrine" && rnd.NextDouble() < 0.4)
                        {
                            var g = House(rnd, "home"); g.cat = "home"; g.yaw = f.yaw; g.roof = g.d * 0.35f;
                            g.c = f.c + nrm * side * (f.d * 0.5f + 3f + g.d * 0.5f) + dir * Rand(rnd, -2f, 2f);
                            if (Fits(g, 3f, 0.8f)) { feet.Add(g); got++; }
                        }
                        t += f.w + Mathf.Lerp(0.4f, 22f, frac * frac) * Rand(rnd, 0.5f, 1.5f);
                    }
                    else t += 3f;
                }
            }
            return got;
        }

        static void GateSuburbs(JsonValue city, Dictionary<string, JsonValue> sites, System.Random rnd)
        {
            var sj = city["suburbs"];
            if (sj == null) return;
            float s0 = Num(sj, "from", 22), s1 = Num(sj, "to", 230);
            int total = 0;
            for (int g = 0; g < cityGates.Length; g++)
            {
                var ug = U(cityGates[g]);
                foreach (var r in roads)
                {
                    if (r.kind == "avenue" || r.kind == "street" || r.kind == "lane" || r.kind == "alley" || r.kind == "trail" || r.pts.Count < 10) continue;
                    int i0 = -1, step = 1;
                    if (Vector2.Distance(r.pts[0], ug) < 30f) { i0 = 1; step = 1; }
                    else if (Vector2.Distance(r.pts[r.pts.Count - 1], ug) < 30f) { i0 = r.pts.Count - 2; step = -1; }
                    if (i0 < 0) continue;
                    int got = Roadside(r, i0, step, s0, s1, "gate", sites, rnd);
                    report.Add("  suburb outside the " + Compass(cityGates[g] - cityBox.center) + " gate along " + r.name + ": " + got + " buildings");
                    total += got;
                }
            }
            Tally("suburbs: buildings outside the gates", total);
        }

        /// <summary>The Willowmere road's crossing of the Azure River nearest the city: houses and warehouses both banks, a landing.</summary>
        static void BridgeSuburb(Dictionary<string, JsonValue> sites, System.Random rnd)
        {
            foreach (var b in bridgeLog) report.Add("  bridge on " + b.road + " at (" + (-(b.a.x + b.b.x) * 0.5f).ToString("0") + " E, " + (-(b.a.y + b.b.y) * 0.5f).ToString("0") + " N), " + Vector2.Distance(b.a, b.b).ToString("0") + " m");
            BridgeRec best = null; float bestD = float.MaxValue;
            foreach (var b in bridgeLog)
            {
                if (b.road != "willowmere") continue;
                float d = Vector2.Distance((b.a + b.b) * 0.5f, U(new Vector2(cityBox.xMin, 0)));
                if (d < bestD) { bestD = d; best = b; }
            }
            if (best == null) { report.Add("  bridge suburb: the Willowmere road has no bridge"); return; }
            Road road = null; foreach (var r in roads) if (r.id == "willowmere") road = r;
            int got = Roadside(road, best.ia, -1, 6f, 120f, "ferry", sites, rnd) + Roadside(road, best.ib, 1, 6f, 120f, "ferry", sites, rnd);
            int landings = 0;
            var across = (best.b - best.a).normalized; var along = new Vector2(-across.y, across.x);
            foreach (var end in new[] { new KeyValuePair<Vector2, Vector2>(best.a, across), new KeyValuePair<Vector2, Vector2>(best.b, -across) })
                foreach (int s in new[] { 1, -1 })
                    if (landings < 2 && Jetty(end.Key + along * s * 22f - end.Value * 6f, end.Value)) landings++;
            report.Add("  bridge suburb at (" + (-(best.a.x + best.b.x) * 0.5f).ToString("0") + " E, " + (-(best.a.y + best.b.y) * 0.5f).ToString("0") + " N): " + got + " buildings, " + landings + " landings");
            Tally("suburbs: bridge suburb buildings", got);
        }

        /// <summary>A plank landing from the first water met going 'into' from p: 10 m out over the water, a little above it.</summary>
        /// <summary>Water standing over the ground here, not only the river's channel (which takes in its dry banks).</summary>
        static bool Standing(float x, float z) { float w = waterAt[Cell(x, z)]; return !float.IsNaN(w) && w > Hat(x, z) + 0.3f; }

        /// <summary>The bank graded up (or down) to a landing's first plank, so that you walk onto it rather than climb.</summary>
        static void Approach(Vector2 shore, Vector2 into, float y, bool walled = false)
        {
            var side = new Vector2(-into.y, into.x); var done = new HashSet<int>();
            for (float t = -1f; t <= 16f; t += 0.5f) for (float l = -5f; l <= 5f; l += 0.5f)
                {
                    var q = shore - into * t + side * l; int k = Cell(q.x, q.y);
                    if (field[k] < waterAt[k] - 0.7f || InCity(q) && (!walled || t > 5f) || !done.Add(k) || feet.Exists(f => InFoot(f, q, 0.5f))) continue;
                    float may = Mathf.Max(0f, t - 1f) * 0.28f, want = Mathf.Clamp(field[k], y - 0.06f - may, y - 0.06f + may);
                    field[k] = Mathf.Lerp(want, field[k], Mathf.SmoothStep(0, 1, (Mathf.Abs(l) - 1.7f) / 3.3f));
                    if (Mathf.Abs(l) < 1.2f && t < 8f && !InCity(q)) roadAt[k] = Mathf.Max(roadAt[k], 0.6f);
                }
        }

        static readonly List<Vector4> stages = new List<Vector4>(); // each landing's middle and the way it runs, drawn in PlaceDress

        static Vector4 lastJetty; // the last landing's shore, deck height, and how far it reaches
        /// <summary>reach: the kit's stage is 11 m; a shorter one is drawn as plain planks on posts, with no kit stage over it.</summary>
        static bool Jetty(Vector2 p, Vector2 into, float reach = 11f, bool walled = false) // walled: its bank is inside a city's wall, and is graded up to the planks for a few metres all the same
        {
            Vector2 shore = Vector2.zero; bool found = false;
            if (Standing(p.x, p.y))
            {
                // Already over the water (a river slanting past): back out to the bank first.
                for (float t = 1f; t < 40f; t += 1f) { var q = p - into * t; if (!Standing(q.x, q.y)) { shore = q + into * 0.5f; found = true; break; } }
            }
            else for (float t = 0; t < 40f; t += 1f) { var q = p + into * t; if (Standing(q.x, q.y)) { shore = q - into * 1.5f; found = true; break; } }
            if (!found) return false;
            foreach (var o in feet) if (Vector2.Distance(o.c, shore) < 6f) return false;
            var tip = shore + into * reach;
            float w = waterAt[Cell(shore.x + into.x * 3f, shore.y + into.y * 3f)];
            if (float.IsNaN(w)) w = Hat(shore.x, shore.y) - 1f;
            float y = Mathf.Max(w + 0.9f, Hat(shore.x, shore.y) + 0.2f);
            int first = beams.Count;
            Deck(new Vector3(shore.x, y, shore.y), new Vector3(tip.x, y, tip.y), 3f, 0.35f, "bridge");
            for (float t = 3f; t <= reach; t += reach < 11f ? Mathf.Max(1f, reach - 3f) : 4f)
                foreach (int s in new[] { -1, 1 })
                {
                    var q = shore + into * t + new Vector2(-into.y, into.x) * s * 1.3f; float bed = Hat(q.x, q.y) - 0.5f;
                    beams.Add(new Beam { c = new Vector3(q.x, (y + bed) * 0.5f, q.y), rot = Quaternion.identity, size = new Vector3(0.35f, Mathf.Max(0.5f, y - bed), 0.35f), mat = "bridge" });
                }
            lastJetty = new Vector4(shore.x, y, shore.y, reach);
            if (reach < 11f) { Approach(shore, into, y, walled); Tally("landings"); return true; } // its own planks are what is drawn
            for (int i = first; i < beams.Count; i++) beams[i].bridge = "placeStage"; // what you stand on; the kit's stage is drawn over it
            var mid = shore + into * 5.5f; stages.Add(new Vector4(mid.x, y, mid.y, YawAlong(into)));
            Approach(shore, into, y, walled); Tally("landings");
            return true;
        }

        // ------------------------------------------------------------------ the towns' shapes

        /// <summary>The bank of the water round a town: at each bearing the first water within reach, the street set back from it.</summary>
        static List<Vector2> BankArc(Vector2 c, float rad, float setBack)
        {
            const int N = 72;
            var at = new Vector2?[N];
            for (int q = 0; q < N; q++)
            {
                var d = new Vector2(Mathf.Cos(q * Mathf.PI * 2f / N), Mathf.Sin(q * Mathf.PI * 2f / N));
                for (float t = 10f; t < rad * 1.4f; t += 2f)
                {
                    var p = c + d * t;
                    if (!WaterHere(p.x, p.y)) continue;
                    if (t - setBack > 15f) at[q] = c + d * (t - setBack);
                    break;
                }
            }
            // The longest run of bearings that reach water (wrapping round).
            int bestStart = -1, bestLen = 0;
            for (int s = 0; s < N; s++)
            {
                if (!at[s].HasValue) continue;
                int len = 0; while (len < N && at[(s + len) % N].HasValue) len++;
                if (len > bestLen) { bestLen = len; bestStart = s; }
            }
            var arcPts = new List<Vector2>();
            if (bestLen < 6) return arcPts;
            for (int q = 0; q < bestLen; q++) arcPts.Add(at[(bestStart + q) % N].Value);
            return arcPts;
        }

        /// <summary>The direction of the nearest road through a place (not its own streets), and how near it passes.</summary>
        static Vector2 ThroughRoad(Vector2 c, out float dist)
        {
            dist = float.MaxValue; var best = new Vector2(1, 0);
            foreach (var r in roads)
            {
                if (r.kind == "street" || r.kind == "lane" || r.kind == "alley" || r.kind == "trail" || r.kind == "avenue") continue;
                for (int i = 1; i < r.pts.Count - 1; i++)
                {
                    float d = Vector2.Distance(r.pts[i], c);
                    if (d < dist) { dist = d; best = (r.pts[i + 1] - r.pts[i - 1]).normalized; }
                }
            }
            return best;
        }

        /// <summary>Which way a town of the form "line" is strung: as its road runs, or by the bearing its plan gives ("along").</summary>
        static Vector2 StrungAlong(JsonValue tj, Vector2 c, out float dist)
        {
            var dir = ThroughRoad(c, out dist); return tj["along"] != null ? -Bearing(Num(tj, "along", 0f)) : dir;
        }

        /// <summary>A town's own streets, shaped by its form; the old radial streets for towns without one.</summary>
        static void TownStreets(JsonValue tj, JsonValue st, System.Random rnd)
        {
            var c = U(EN(st["at"])); float rad = Num(st, "radius", 60);
            int ns = (int)Num(tj, "streets", 3);
            string form = tj["form"] != null ? tj["form"].AsString() : "", id = st["id"].AsString(), nm = st["name"].AsString();
            System.Action<int, float, float> radial = (count, len, a0) =>
            {
                for (int i = 0; i < count; i++)
                {
                    float a = a0 + i * 6.283f / count; var dir = new Vector2(Mathf.Cos(a), Mathf.Sin(a));
                    bool wet = false; for (float t = 8f; t < len; t += 3f) { var p = c + dir * t; if (WaterHere(p.x, p.y)) wet = true; }
                    if (wet && form == "bank") continue;
                    roads.Add(new Road { id = id + "Street" + i, name = "a street in " + nm, kind = "street", width = 5f, grade = 0.125f, pts = Route(c, c + dir * len, 0.125f, false) });
                }
            };
            float a0r = (float)rnd.NextDouble() * 6.283f;
            PlannedStreets(tj, st);
            switch (form)
            {
                case "bank":
                {
                    var arcPts = BankArc(c, rad, 12f);
                    if (arcPts.Count >= 6) roads.Add(new Road { id = id + "Street" + "Bank", name = "the waterfront in " + nm, kind = "street", width = 5f, grade = 0.125f, pts = arcPts });
                    report.Add("  " + nm + ": waterfront street along " + (arcPts.Count * 5) + " degrees of the bank");
                    radial(ns - 1, rad * 1.05f, a0r);
                    break;
                }
                case "line":
                {
                    float d; var dir = StrungAlong(tj, c, out d); var nrm = new Vector2(-dir.y, dir.x);
                    // A back street beside the road, the length of the hamlet: on the higher side, or where the plan has it ("back": a point on that side).
                    float side = Hat(c.x + nrm.x * 20f, c.y + nrm.y * 20f) >= Hat(c.x - nrm.x * 20f, c.y - nrm.y * 20f) ? 1f : -1f;
                    if (tj["back"] != null) side = Vector2.Dot(U(EN(tj["back"])) - c, nrm) >= 0f ? 1f : -1f;
                    var a = c + nrm * side * 20f - dir * rad * 1.3f; var b = c + nrm * side * 20f + dir * rad * 1.3f;
                    roads.Add(new Road { id = id + "Street" + "Back", name = "the back street in " + nm, kind = "street", width = 4f, grade = 0.125f, pts = Route(a, b, 0.125f, false) });
                    report.Add("  " + nm + ": strung along its road (" + d.ToString("0") + " m from the middle), a back street " + (tj["back"] != null ? "on the side its plan names" : "on the higher side"));
                    break;
                }
                case "gate":
                case "cluster":
                    radial(ns, rad * (form == "gate" ? 0.8f : 0.6f), a0r);
                    break;
                default:
                    radial(ns, rad * 1.05f, a0r);
                    break;
            }
        }

        /// <summary>
        /// What stands where in a town whose plan gives its lanes a "trade" (shop, inn, craft, noble, or "mixed" for a high street):
        /// that trade within 15 m of the lane, and off the named streets mostly homes with a rich house or a workshop among them.
        /// Null where the plan names none, so every other town is built as before.
        /// </summary>
        static System.Func<Vector2, string> TownTrades(JsonValue tj)
        {
            var lanes = tj["lanes"]; if (lanes == null) return null;
            var lines = new List<KeyValuePair<string, List<Vector2>>>();
            foreach (var l in lanes.Items) { if (l["trade"] == null) continue; var pts = new List<Vector2>(); foreach (var q in l["points"].Items) pts.Add(U(EN(q))); lines.Add(new KeyValuePair<string, List<Vector2>>(l["trade"].AsString(), pts)); }
            if (lines.Count == 0) return null;
            return p =>
            {
                float best = 15f; string cat = null;
                foreach (var l in lines) for (int i = 0; i + 1 < l.Value.Count; i++) { float d = SegDist(p, l.Value[i], l.Value[i + 1]); if (d < best) { best = d; cat = l.Key; } }
                if (cat == "mixed") { float h = Hash01(p, 53); return h < 0.5f ? "shop" : h < 0.64f ? "inn" : h < 0.82f ? "craft" : "home"; }
                if (cat != null) return cat;
                float k = Hash01(p, 57); return k < 0.14f ? "noble" : k < 0.3f ? "craft" : "home";
            };
        }

        /// <summary>A town's buildings, inside the shape its form gives, and what goes with the form (landing, wall, shrine).</summary>
        static int TownFeet(JsonValue tj, JsonValue st, int want, System.Random rnd)
        {
            var c = U(EN(st["at"])); float rad = Num(st, "radius", 60);
            string form = tj["form"] != null ? tj["form"].AsString() : "", nm = st["name"].AsString();
            System.Func<Vector2, bool> inside = p => Vector2.Distance(p, c) < rad * 1.15f;
            switch (form)
            {
                case "bank":
                {
                    var arcPts = BankArc(c, rad, 12f);
                    if (arcPts.Count >= 6)
                    {
                        var mid = arcPts[arcPts.Count / 2];
                        if (Jetty(mid, (mid - c).normalized)) report.Add("  " + nm + ": a landing on the water");
                    }
                    break;
                }
                case "line":
                {
                    float d; var dir = StrungAlong(tj, c, out d); var nrm = new Vector2(-dir.y, dir.x);
                    inside = p => { var o = p - c; return Mathf.Abs(Vector2.Dot(o, dir)) < rad * 1.5f && Mathf.Abs(Vector2.Dot(o, nrm)) < 36f; };
                    break;
                }
                case "gate":
                {
                    float rr = rad * 0.8f;
                    VillageWall(c, rr, nm);
                    inside = p => Vector2.Distance(p, c) < rr - 5f;
                    break;
                }
                case "cluster":
                {
                    // Round the bridge if one is in the village, else round its middle; a shrine at the heart.
                    var heart = c; float bd = rad;
                    foreach (var b in bridgeLog) { var m = (b.a + b.b) * 0.5f; float d = Vector2.Distance(m, c); if (d < bd) { bd = d; heart = m; } }
                    for (int t = 0; t < 30; t++)
                    {
                        var f = new Foot { c = heart + new Vector2(Mathf.Cos(t * 1.3f), Mathf.Sin(t * 1.3f)) * (10f + t), yaw = t * 25f, w = 5f, d = 5f, height = 3.4f, roof = 2.4f, cat = "shrine" };
                        if (Fits(f, 2f)) { feet.Add(f); report.Add("  " + nm + ": a shrine at its heart" + (heart != c ? ", by the bridge" : "")); break; }
                    }
                    var h = heart;
                    inside = p => Vector2.Distance(p, h) < rad * 0.7f;
                    break;
                }
            }
            var along = new List<Road>();
            foreach (var r in roads) foreach (var p in r.pts) if (inside(p)) { along.Add(r); break; }
            var trades = TownTrades(tj); // a plan that names what its streets live by: shops, inns and workshops along them, not one house repeated
            int from = feet.Count, got = Frontage(along, inside, want, p => "home", rnd, "house");
            // Named after the houses are laid, so that not one of them moves: the same plots, another building on them.
            if (trades != null) for (int i = from; i < feet.Count; i++) if (feet[i].cat == "home") feet[i].cat = trades(feet[i].c);
            // A plan that gives the town a "style": its own houses of the kits stand on some of these plots (FoothillsKits.cs Fit, FoothillsVillages.cs OfTown).
            if (tj["style"] != null) for (int i = from; i < feet.Count; i++) townStyle[feet[i]] = new Vector3(c.x, c.y, rad); if (tj["style"] != null) { styleName[new Vector3(c.x, c.y, rad)] = tj["style"].AsString(); townPlan[new Vector3(c.x, c.y, rad)] = tj; }
            if (tj["style"] != null && tj["mud"] != null) townMud[new Vector3(c.x, c.y, rad)] = Num(tj, "mud", 0.6f); if (tj["style"] != null && tj["dust"] != null) townMud[new Vector3(c.x, c.y, rad)] = Num(tj, "dust", 0.6f); if (tj["style"] != null && tj["keep"] != null && tj["keep"].AsString() == "market") keepsMarket.Add(new Vector3(c.x, c.y, rad));
            if (form == "cluster" && got < want)
            {
                // Tight first, then the rest just outside, so the village keeps its size.
                System.Func<Vector2, bool> wider = p => Vector2.Distance(p, c) < rad * 1.15f;
                var more = new List<Road>();
                foreach (var r in roads) foreach (var p in r.pts) if (wider(p)) { more.Add(r); break; }
                got += Frontage(more, wider, want - got, p => "home", rnd, "house");
            }
            return got;
        }
    }
}
