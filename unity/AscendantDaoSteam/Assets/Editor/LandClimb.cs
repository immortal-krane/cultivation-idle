// Ways up and across, out of a region's own plan (Assets/World/Regions/<region>.json):
//
//   "stairs"   { id, name, width, points [east, north, level], gate, gates }: a broad stone stair from one landing to the next,
//              along a ridge raised to carry it; `gate` is the model standing over the middle of each flight in `gates`
//   "spans"    { id, name, from [east, north, level], to }: a chain bridge between two level places, or a stair bridge where it
//              is too steep to hang, with a gateway at each end
//
// The pieces are measured for the kit build (sectspans.json) as the sect's own are.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static Vector3 ENY(JsonValue p) { var q = p.Items; return new Vector3((float)q[0].Number, (float)q[2].Number, (float)q[1].Number); }
        static Vector2 OnMap(Vector3 p) { return new Vector2(p.x, p.z); }

        /// <summary>The region's stairs and sky bridges: after its roads, before anything is built.</summary>
        static void Climbs()
        {
            stairGates.Clear(); climbed.Clear();
            if (land.plan["stairs"] != null) foreach (var j in land.plan["stairs"].Items) LongStair(j);
            var list = land.plan["spans"]; if (list == null) return; var ends = new List<KeyValuePair<string, Vector2>>();
            foreach (var j in list.Items)
            {
                Vector3 a = ENY(j["from"]), b = ENY(j["to"]); if (b.y < a.y) { var t = a; a = b; b = t; } /* every span climbs */
                Vector2 ra = OnMap(a), rb = OnMap(b), dir = (rb - ra).normalized; float span = Vector2.Distance(ra, rb), slope = (b.y - a.y) / span; string id = j["id"].AsString();
                report.Add("  " + j["name"].AsString() + ":");
                SkySpan(id, land.id + "Span_" + id + "_", ra, rb, a.y, b.y);
                float bow = Mathf.Abs(slope) > 0.32f ? 0f : 0.1f;
                Landing("supreme", ra, dir, a.y, slope - bow, ends); Landing("supreme", rb, -dir, b.y, -slope - bow, ends);
                climbed.Add(new KeyValuePair<string, Vector2[]>(j["name"].AsString(), new[] { U(ra - dir * 7f), U(rb + dir * 7f) }));
            }
        }

        static void LongStair(JsonValue j)
        {
            string id = j["id"].AsString(); float width = Num(j, "width", 6), half = width * 0.5f, reach = half + 62f; var at = new List<Vector3>(); foreach (var p in j["points"].Items) at.Add(ENY(p));
            // The ridge it climbs: rock falling away on both sides, never so high as to bury another flight.
            for (int i = 0; i + 1 < at.Count; i++)
            {
                Vector2 A = OnMap(at[i]), B = OnMap(at[i + 1]), d = B - A; float len2 = d.sqrMagnitude;
                for (float e = Mathf.Floor(Mathf.Min(A.x, B.x) - reach); e <= Mathf.Max(A.x, B.x) + reach; e++)
                    for (float n = Mathf.Floor(Mathf.Min(A.y, B.y) - reach); n <= Mathf.Max(A.y, B.y) + reach; n++)
                    {
                        var q = new Vector2(e, n); float s = Mathf.Clamp01(Vector2.Dot(q - A, d) / len2), lat = Vector2.Distance(q, A + d * s) - half - 1.8f; if (lat > reach) continue;
                        var u = U(q); int k = Cell(u.x, u.y); if (!float.IsNaN(waterAt[k])) continue; float y = Mathf.Lerp(at[i].y, at[i + 1].y, s) - 0.5f;
                        if (lat > 0f) y -= lat * (1.15f + 1.5f * Mathf.PerlinNoise(u.x / 19f + 5.1f, u.y / 19f + 2.3f)) + (Mathf.PerlinNoise(u.x / 6f, u.y / 6f) - 0.5f) * Mathf.Min(lat, 5f);
                        field[k] = Mathf.Max(field[k], y);
                    }
            }
            System.Action<Vector3> level = p =>
            {
                float r = half + 5f; for (float x = -r - 4f; x <= r + 4f; x++) for (float z = -r - 4f; z <= r + 4f; z++)
                    { float o = new Vector2(x, z).magnitude; if (o > r + 4f) continue; var u = U(OnMap(p) + new Vector2(x, z)); int k = Cell(u.x, u.y); if (float.IsNaN(waterAt[k])) field[k] = Mathf.Lerp(p.y, field[k], Mathf.SmoothStep(0, 1, (o - r) / 4f)); }
            };
            var flights = new List<SectSpan>(); int total = 0;
            for (int i = 0; i + 1 < at.Count; i++)
            {
                Vector2 A = OnMap(at[i]), B = OnMap(at[i + 1]); float ya = at[i].y, yb = at[i + 1].y, len = Vector2.Distance(A, B); var d = (B - A) / len; const float rest = 1.8f;
                int steps = Mathf.CeilToInt((yb - ya) / StepUp); float run = Mathf.Min(steps * 0.32f + steps / Flight * rest, len - 10f), s0 = (len - run) * 0.5f, s1 = s0 + run;
                StairBed(A, d, len, s0, s1, ya, yb, half + 1.1f);
                flights.Add(new SectSpan { name = land.id + "Stair_" + id + "_" + i, kind = "grand", a = U(A + d * s0), b = U(A + d * s1), width = width, ya = ya, yb = yb, steps = steps, land = rest }); total += steps;
            }
            foreach (var p in at) level(p);
            // No flight's side runs up through its neighbour's steps.
            foreach (var f in flights)
            {
                float len = Vector2.Distance(f.a, f.b); var d = (f.b - f.a) / len; var side = new Vector2(-d.y, d.x);
                for (float s = 0; s <= len; s += 0.5f) for (float l = -half - 0.4f; l <= half + 0.4f; l += 0.5f)
                    { var q = f.a + d * s + side * l; int k = Cell(q.x, q.y); field[k] = Mathf.Min(field[k], Mathf.Lerp(f.ya, f.yb, s / len) - Mathf.Min(0.45f, Mathf.Min(s, len - s) * 0.3f + 0.05f)); }
                sectSpans.Add(f); StairBeams(f); Pave(U(f.a), U(f.b), width + 2f);
            }
            for (int i = 0; i < flights.Count; i++) { var d = (flights[i].b - flights[i].a).normalized; Way(width, OnMap(at[i]), U(flights[i].a - d * 0.1f)); Way(width, U(flights[i].b + d * 0.1f), OnMap(at[i + 1])); }
            climbed.Add(new KeyValuePair<string, Vector2[]>(j["name"].AsString(), at.ConvertAll(p => U(OnMap(p))).ToArray()));
            if (j["gate"] != null) foreach (var g in j["gates"].Items)
                {
                    var f = flights[(int)g.Number]; int mid = f.steps / 2 / Flight * Flight; float len = Vector2.Distance(f.a, f.b), tread = (len - f.steps / Flight * f.land) / f.steps, s = mid * tread + (mid / Flight - 0.5f) * f.land; var d = (f.b - f.a) / len; var p = f.a + d * s;
                    stairGates.Add(new RoadGate { at = new Vector3(p.x, f.ya + (f.yb - f.ya) * mid / f.steps, p.y), yaw = YawOfDir(d), model = j["gate"].AsString() });
                }
            report.Add("  " + j["name"].AsString() + ": " + flights.Count + " flights, " + total + " steps, from " + at[0].y + " m to " + at[at.Count - 1].y + " m");
        }

        static readonly List<RoadGate> stairGates = new List<RoadGate>();
        static readonly List<KeyValuePair<string, Vector2[]>> climbed = new List<KeyValuePair<string, Vector2[]>>(); // walked by the checks (PlannedPlaces)
    }
}
