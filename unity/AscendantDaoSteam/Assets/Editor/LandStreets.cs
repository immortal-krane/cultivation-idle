using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const float StreetMargin = 1f; // a pad reaches this far past the walls

        /// <summary>
        /// Houses brought to their street: the plan's "atStreet" names where, [{"at": [e, n], "radius": r}]. On a slope a pad at the mean height
        /// of its own ground lies metres over or under the street that was cut past it. Here it comes to within a few steps of that street,
        /// its bank is eased out further, and the ground from the door to the kerb is made one even slope. Nothing is moved sideways.
        /// </summary>
        static void AtStreet(float[] bare)
        {
            var list = land.plan["atStreet"]; if (list == null) return;
            var all = new List<Foot>(lots); foreach (var f in feet) if (f.lot == null) all.Add(f);
            var here = new List<Foot>();
            foreach (var f in all)
            {
                if (f.fixedY || f.cat == "wall" || f.cat == "gate" || f.model != null && f.model.StartsWith("kit:pier")) continue;
                foreach (var j in list.Items) if (Vector2.Distance(f.c, U(EN(j["at"]))) < Num(j, "radius", 50)) { here.Add(f); break; }
            }
            int none = 0, held = 0; float most = 0f; var of = new Vector2(); var way = new Dictionary<Foot, Vector4>(); var first = new Dictionary<Foot, float>(); var want = new Dictionary<Foot, float>();
            foreach (var f in here)
            {
                Vector2 from, kerb; if (!Kerb(f, out from, out kerb)) { none++; continue; }
                float street = Hat(kerb.x, kerb.y), gap = Vector2.Distance(from, kerb);
                way[f] = new Vector4(from.x, from.y, kerb.x, kerb.y); first[f] = f.y;
                want[f] = Mathf.Max(Mathf.Clamp(f.y, street - 0.15f - 0.05f * gap, street + Mathf.Min(1.2f, 0.25f + 0.12f * gap)), WaterBy(f) + 0.5f);
            }
            // Three rounds: one held back by its neighbour may come on once that has moved.
            for (int round = 0; round < 3; round++)
                foreach (var f in here)
                {
                    if (!want.ContainsKey(f)) continue;
                    float to = NoCliff(f, want[f], all); if (Mathf.Abs(to - f.y) < 0.1f) continue;
                    f.y = to; Relevel(f, all, bare);
                }
            int moved = 0;
            foreach (var kv in first)
            {
                float by = kv.Key.y - kv.Value; if (Mathf.Abs(kv.Key.y - want[kv.Key]) > 0.3f) held++;
                if (Mathf.Abs(by) < 0.1f) continue; moved++; if (Mathf.Abs(by) > Mathf.Abs(most)) { most = by; of = kv.Key.c; }
            }
            // The way to the door last, over every bank there is.
            foreach (var kv in way) DoorSlope(kv.Key, new Vector2(kv.Value.x, kv.Value.y), new Vector2(kv.Value.z, kv.Value.w), all);
            report.Add("  at the street: " + moved + " of " + here.Count + " houses and yards brought to their street, " + none + " with no street before them, " + held + " held back by what stands or runs beside them; the most " + most.ToString("0.0") + " m at (" + (-of.x).ToString("0") + " E, " + (-of.y).ToString("0") + " N)");
        }

        /// <summary>From the middle of a house's front to the first of the street before it.</summary>
        static bool Kerb(Foot f, out Vector2 from, out Vector2 kerb)
        {
            Vector2 n; float far = 14f;
            if (f.path && Vector2.Distance(f.door, f.doorTo) > 0.5f) { from = f.door; n = (f.doorTo - f.door).normalized; far = Vector2.Distance(f.door, f.doorTo) + 4f; }
            else if (f.cat == "lot")
            {
                // A yard was laid out from its street inward, along its depth: the side with more road before it is its front.
                var ax = Ax(f.yaw); var az = Az(f.yaw); float best = -1f; n = ax;
                foreach (float s in new[] { 1f, -1f })
                {
                    float road = 0f; for (float t = -0.4f; t <= 0.41f; t += 0.1f) for (float o = 1.5f; o < 6f; o += 1.5f) { var q = f.c + ax * s * (f.d * 0.5f + o) + az * (t * f.w); road += roadAt[Cell(q.x, q.y)]; }
                    if (road > best) { best = road; n = ax * s; }
                }
                from = f.c + n * (f.d * 0.5f);
            }
            else
            {
                // A side whose ground lies well under the house counts as shut (Shut), so one too high over its street would turn its back on it: here its height does not count.
                float W, D, was = f.y; f.y = float.MinValue; n = Front(f, out W, out D); f.y = was; from = f.c + n * (D * 0.5f);
            }
            for (float o = 0.5f; o <= far; o += 0.5f)
            {
                kerb = from + n * o; int k = Cell(kerb.x, kerb.y); if (!float.IsNaN(waterAt[k])) return false;
                if (roadAt[k] > 0.8f) return true;
            }
            kerb = from; return false;
        }

        /// <summary>The highest water within a few metres of a house, or far below it.</summary>
        static float WaterBy(Foot f)
        {
            float most = float.MinValue; var ex = Ax(f.yaw); var ez = Az(f.yaw);
            for (float u = -f.d * 0.5f - 3f; u <= f.d * 0.5f + 3f; u += 1f)
                for (float v = -f.w * 0.5f - 3f; v <= f.w * 0.5f + 3f; v += 1f) { var p = f.c + ex * u + ez * v; float w = waterAt[Cell(p.x, p.y)]; if (!float.IsNaN(w)) most = Mathf.Max(most, w); }
            return most;
        }

        /// <summary>
        /// How far toward `to` a pad can go: a bank may not touch water, a street or another's pad, so where one of those lies beside it the drop
        /// to it stays under a metre, and 0.7 m more for each metre between, or no greater than it is.
        /// </summary>
        static float NoCliff(Foot f, float to, List<Foot> all)
        {
            var ex = Ax(f.yaw); var ez = Az(f.yaw); const float look = 8f; float r = (f.w + f.d) * 0.5f + look + 2f, y = to, was = f.y; bool up = to > was;
            var near = all.FindAll(o => o != f && !o.fixedY && Vector2.Distance(o.c, f.c) < r + (o.w + o.d) * 0.5f);
            int x0 = Mathf.Max(0, Mathf.FloorToInt(f.c.x - r - X0)), x1 = Mathf.Min(FW - 1, Mathf.CeilToInt(f.c.x + r - X0));
            int z0 = Mathf.Max(0, Mathf.FloorToInt(f.c.y - r - Z0)), z1 = Mathf.Min(FH - 1, Mathf.CeilToInt(f.c.y + r - Z0));
            for (int gz = z0; gz <= z1; gz++)
                for (int gx = x0; gx <= x1; gx++)
                {
                    int k = gz * FW + gx; var p = new Vector2(X0 + gx, Z0 + gz); var o = p - f.c;
                    float away = Mathf.Max(Mathf.Abs(Vector2.Dot(o, ex)) - f.d * 0.5f - StreetMargin, Mathf.Abs(Vector2.Dot(o, ez)) - f.w * 0.5f - StreetMargin);
                    if (away > look || InFoot(f, p, 0.1f)) continue;
                    if (float.IsNaN(waterAt[k]) && !(away > -1f && roadAt[k] > 0.5f) && !near.Exists(q => InFoot(q, p, StreetMargin))) continue;
                    float drop = 1f + 0.7f * Mathf.Max(0f, away);
                    y = up ? Mathf.Min(y, Mathf.Max(was, field[k] + drop)) : Mathf.Max(y, Mathf.Min(was, field[k] - drop));
                }
            return y;
        }

        /// <summary>The pad again at the height it now has: its bank as wide as it is high, over the ground as it was before any pad, and never into another's.</summary>
        static void Relevel(Foot f, List<Foot> all, float[] bare)
        {
            var ex = Ax(f.yaw); var ez = Az(f.yaw); const float widest = 8f; float r = (f.w + f.d) * 0.5f + widest + 2f;
            var near = all.FindAll(o => o != f && !o.fixedY && Vector2.Distance(o.c, f.c) < r + (o.w + o.d) * 0.5f);
            int x0 = Mathf.Max(0, Mathf.FloorToInt(f.c.x - r - X0)), x1 = Mathf.Min(FW - 1, Mathf.CeilToInt(f.c.x + r - X0));
            int z0 = Mathf.Max(0, Mathf.FloorToInt(f.c.y - r - Z0)), z1 = Mathf.Min(FH - 1, Mathf.CeilToInt(f.c.y + r - Z0));
            for (int gz = z0; gz <= z1; gz++)
                for (int gx = x0; gx <= x1; gx++)
                {
                    int k = gz * FW + gx; if (!float.IsNaN(waterAt[k])) continue;
                    var p = new Vector2(X0 + gx, Z0 + gz); var o = p - f.c;
                    float away = Mathf.Max(Mathf.Abs(Vector2.Dot(o, ex)) - f.d * 0.5f - StreetMargin, Mathf.Abs(Vector2.Dot(o, ez)) - f.w * 0.5f - StreetMargin);
                    if (away > widest || away > -1f && roadAt[k] > 0.5f || near.Exists(q => InFoot(q, p, StreetMargin) && !InFoot(f, p, 0.1f))) continue;
                    if (away <= 0f) { field[k] = f.y; continue; }
                    float wide = Mathf.Clamp(Mathf.Abs(f.y - bare[k]) * 1.5f, 3f, widest); if (away > wide) continue;
                    // Within the old bank the ground is what it was before; past it, whatever a neighbour has made of it.
                    float rest = away <= 3f ? Mathf.Lerp(bare[k], field[k], away / 3f) : field[k];
                    field[k] = Beside(k, Mathf.Lerp(f.y, rest, Mathf.SmoothStep(0, 1, away / wide)));
                }
        }

        /// <summary>The same for one spot of a bank or a slope: never a new drop to water or a street within three metres of it.</summary>
        static float Beside(int k, float y)
        {
            float was = field[k]; int cx = k % FW, cz = k / FW;
            for (int b = -3; b <= 3; b++) for (int a = -3; a <= 3; a++)
                {
                    int gx = cx + a, gz = cz + b; if (gx < 0 || gz < 0 || gx >= FW || gz >= FH) continue; int o = gz * FW + gx; if (float.IsNaN(waterAt[o]) && roadAt[o] <= 0.5f) continue;
                    float drop = 0.3f + 0.7f * new Vector2(a, b).magnitude; y = y > was ? Mathf.Min(y, Mathf.Max(was, field[o] + drop)) : Mathf.Max(y, Mathf.Min(was, field[o] - drop));
                }
            return y;
        }

        /// <summary>One even slope from the foot of the wall to the kerb, wide enough to walk, its sides let down into the bank.</summary>
        static void DoorSlope(Foot f, Vector2 from, Vector2 kerb, List<Foot> all)
        {
            float len = Vector2.Distance(from, kerb); if (len < 1f) return;
            var n = (kerb - from) / len; var side = new Vector2(-n.y, n.x); float street = Hat(kerb.x, kerb.y), half = f.cat == "lot" ? Mathf.Min(8f, f.w * 0.4f) : 1.6f; const float soft = 2f;
            int reach = Mathf.CeilToInt(len + half + soft) + 1, cx = Mathf.RoundToInt(from.x - X0), cz = Mathf.RoundToInt(from.y - Z0);
            var near = all.FindAll(o => o != f && Vector2.Distance(o.c, from) < reach + (o.w + o.d) * 0.5f + 1f);
            for (int gz = Mathf.Max(0, cz - reach); gz <= Mathf.Min(FH - 1, cz + reach); gz++)
                for (int gx = Mathf.Max(0, cx - reach); gx <= Mathf.Min(FW - 1, cx + reach); gx++)
                {
                    int k = gz * FW + gx; if (!float.IsNaN(waterAt[k]) || roadAt[k] > 0.5f) continue;
                    var p = new Vector2(X0 + gx, Z0 + gz); var o = p - from; float t = Vector2.Dot(o, n), off = Mathf.Abs(Vector2.Dot(o, side)) - half;
                    if (t < 0f || t > len || off > soft || near.Exists(q => InFoot(q, p, StreetMargin))) continue;
                    float y = Mathf.Lerp(f.y, street, Mathf.Clamp01((t - StreetMargin) / Mathf.Max(0.5f, len - StreetMargin)));
                    field[k] = Beside(k, off <= 0f ? y : Mathf.Lerp(y, field[k], Mathf.SmoothStep(0, 1, off / soft)));
                }
        }
    }
}
