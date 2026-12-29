// Cloudrest's landmarks from the kit (art/blender/steamkit/landmarks.py): which model stands on which of the layout's
// footprints, and which way it looks. The city wall with its water gates, towers and gates; the governor's halls; the
// wards' towers, shrines, wells, kilns and dye yards; the Teleportation Array. "kit:" with no name marks a footprint
// another landmark already draws (a tower on its podium, a pillar of the Array).
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string Drawn = "kit:";

        /// <summary>Gives a footprint its landmark model, its front towards `front` (east, north).</summary>
        static Foot Named(Foot f, string model, Vector2 front)
        {
            f.model = Drawn + model; float yr = f.yaw * Mathf.Deg2Rad;
            f.face = Vector2.Dot(new Vector2(Mathf.Cos(yr), -Mathf.Sin(yr)), U(front)) >= 0 ? 1 : -1; // its front is the footprint's local x, or the other way
            return f;
        }

        /// <summary>The kit model a footprint names: scaled to it along the front and back from it, or as it is when the footprint is round or has no facing.</summary>
        static KitPick NamedPick(Foot f, KitStreet.Variant v)
        {
            bool fit = f.face != 0 && !f.round;
            return new KitPick { f = f, v = v, at = new Vector3(f.c.x, f.y + f.lift, f.c.y) + DrawnFrom(f), yaw = f.yaw + 90f * f.face, sx = fit ? f.w / v.w : 1f, sz = fit ? f.d / v.d : 1f };
        }

        /// <summary>The city wall's own pieces and towers (Walls, Bastions), drawn from the kit.</summary>
        static void WallPicks()
        {
            int pieces = 0, missing = 0;
            foreach (var f in walls)
            {
                if (f.model == null) continue;
                kitted.Add(f);
                if (f.model == Drawn) continue;
                var v = kitVars.Find(x => x.name == f.model.Substring(Drawn.Length));
                if (v == null) { missing++; kitted.Remove(f); continue; }
                kitPicks.Add(NamedPick(f, v)); pieces++;
            }
            report.Add("  the city wall from the kit: " + pieces + " pieces and towers" + (missing > 0 ? ", " + missing + " with no model" : ""));
        }

        /// <summary>Whether a road goes over a bridge here (its ends included).</summary>
        static bool OnBridge(Vector2 p)
        {
            foreach (var b in bridgeLog)
            { var d = b.b - b.a; float t = Vector2.Dot(p - b.a, d) / Mathf.Max(0.01f, d.sqrMagnitude); if (t > 0f && t < 1f && (b.a + d * t - p).sqrMagnitude < b.width * b.width * 0.25f) return true; }
            return false;
        }

        /// <summary>The height of the bridge over `p`, or far down where there is none: the road's own height there, and the rise of the deck.</summary>
        static float DeckAt(Vector2 p)
        {
            foreach (var b in bridgeLog)
            {
                var d = b.b - b.a; float t = Vector2.Dot(p - b.a, d) / Mathf.Max(0.01f, d.sqrMagnitude);
                if (t <= 0f || t >= 1f || (b.a + d * t - p).sqrMagnitude > 4f) continue;
                return b.Deck(t);
            }
            return float.MinValue;
        }

        /// <summary>The avenue climbs to the governor's gate in a ramp 11 m long, instead of meeting the court's level at a bank.</summary>
        static void GovernorsRamp()
        {
            Foot court = null; foreach (var l in lots) if (Vector2.Distance(l.c, U(govRect.center)) < 2f) court = l;
            if (court == null) { report.Add("  the governor's ramp: no court found"); return; }
            float top = govRect.yMin - 0.5f, foot = top - 11f; int cells = 0;
            for (float n = foot; n <= top + 0.6f; n += 0.5f)
                for (float e = govRect.center.x - 16f; e <= govRect.center.x + 16f; e += 0.5f)
                {
                    var p = U(new Vector2(e, n)); int gx = Mathf.RoundToInt(p.x - X0), gz = Mathf.RoundToInt(p.y - Z0);
                    ramp.Add(gz * FW + gx);
                }
            foreach (int k in ramp)
            {
                var p = new Vector2(X0 + k % FW, Z0 + k / FW); float e = -p.x, n = -p.y;
                bool built = false; foreach (var f in feet) if (f.lot != court && InFoot(f, p, 1f)) built = true;
                foreach (var l in lots) if (l != court && InFoot(l, p, 1f)) built = true;
                if (built) continue;
                float w = Mathf.SmoothStep(0, 1, (n - foot) / (top - foot)) * (1f - Mathf.SmoothStep(0, 1, (Mathf.Abs(e - govRect.center.x) - 7f) / 8f));
                field[k] = Mathf.Lerp(field[k], court.y, w); cells++;
            }
            ramp.Clear();
            report.Add("  the avenue's ramp to the governor's gate: " + cells + " m2 graded up to " + court.y.ToString("0.0"));
        }
        static readonly System.Collections.Generic.HashSet<int> ramp = new System.Collections.Generic.HashSet<int>();

        /// <summary>The highest and lowest ground under a footprint.</summary>
        static void GroundUnder(Foot f, out float lo, out float hi)
        {
            lo = float.MaxValue; hi = float.MinValue; var ex = Ax(f.yaw); var ez = Az(f.yaw);
            for (float u = -0.5f; u <= 0.51f; u += 0.25f) for (float v = -0.5f; v <= 0.51f; v += 0.125f)
                { var p = f.c + ex * (u * f.d) + ez * (v * f.w); float y = Hat(p.x, p.y); lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y); }
        }

        /// <summary>One side of the city wall from a to b (east, north), `outward` the country side: whole pieces about 18 m
        /// long, stepping up with the ground; a water gate where a stream passes.</summary>
        static void WallRun(Vector2 a, Vector2 b, Vector2 outward, float hgt, float thick)
        {
            float len = Vector2.Distance(a, b); if (len < 1f) return;
            int n = Mathf.Max(1, Mathf.RoundToInt(len / 18f)); var dir = (b - a) / len;
            for (int p = 0; p < n; p++)
            {
                var c = U(Vector2.Lerp(a, b, (p + 0.5f) / n));
                var f = new Foot { c = c, yaw = YawOf(dir), w = len / n + 0.04f, d = thick, height = hgt, cat = "wall" };
                bool wet = false; for (int k = 0; k <= 8; k++) { var q = U(Vector2.Lerp(a, b, (p + k / 8f) / n)); if (k > 1 && k < 7 && WaterHere(q.x, q.y)) wet = true; }
                float lo, hi; GroundUnder(f, out lo, out hi); f.y = hi;
                if (hi - lo > 10.5f) report.Add("    the wall's foot hangs at (" + (-c.x).ToString("0") + " E, " + (-c.y).ToString("0") + " N): the ground falls " + (hi - lo).ToString("0.0") + " m under one piece");
                walls.Add(Named(f, WallModel(wet ? "WaterGate" : "Wall"), outward));
                Tally(wet ? "city: water gates" : "city: wall pieces");
            }
        }
    }
}
