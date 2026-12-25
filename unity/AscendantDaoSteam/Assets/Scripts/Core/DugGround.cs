// The ground dug for the new places (shared/world/spots, "hollows" and "climbs"): a round hole read off rings, with another side toward
// one bearing, and the bed under a flight of steps with a leaning bank beside it. Plain arithmetic, east and north in metres, the same
// as scripts/spots-layout.py lays the places out on (dig, ground). Neither ever makes the ground higher than it was.
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;

namespace AscendantDao.Game
{
    /// <summary>One hole. Beyond its last ring nothing is dug.</summary>
    public sealed class DugHole
    {
        public string id = "", why = ""; public bool rock;
        public float east, north;
        /// <summary>The level its water stands at, or NaN.</summary>
        public float water = float.NaN;
        /// <summary>How far out it is dug.</summary>
        public float Far { get; private set; }
        float[] r, y, sr, sy; float bearing, half, soft;

        public static DugHole Read(JsonValue j)
        {
            var h = new DugHole { id = j["id"].AsString() ?? "", rock = j["walls"] != null && j["walls"].AsString() == "rock", why = j["why"] != null ? j["why"].AsString() ?? "" : "" };
            h.east = (float)j["at"].Items[0].Number; h.north = (float)j["at"].Items[1].Number; Rings(j["rings"], out h.r, out h.y); h.Far = h.r[h.r.Length - 1];
            var w = j["water"]; if (w != null && w.Kind == JsonKind.Number) h.water = (float)w.Number;
            var s = j["side"]; if (s != null && s.IsObject) { h.bearing = (float)s["bearing"].Number; h.half = (float)s["half"].Number; h.soft = (float)s["soft"].Number; Rings(s["rings"], out h.sr, out h.sy); h.Far = Math.Max(h.Far, h.sr[h.sr.Length - 1]); }
            return h;
        }

        static void Rings(JsonValue list, out float[] r, out float[] y)
        {
            int n = list.Items.Count; if (n == 0) throw new FormatException("a hollow without rings"); r = new float[n]; y = new float[n];
            for (int i = 0; i < n; i++) { r[i] = (float)list.Items[i].Items[0].Number; y[i] = (float)list.Items[i].Items[1].Number; if (i > 0 && r[i] <= r[i - 1]) throw new FormatException("a hollow's rings do not go outward"); }
        }

        /// <summary>The height at a distance: straight from ring to ring, and beyond the last one as high as that.</summary>
        public static float Ring(float[] r, float[] y, float far)
        {
            for (int i = 1; i < r.Length; i++) if (far <= r[i]) return y[i - 1] + (y[i] - y[i - 1]) * Clamp01((far - r[i - 1]) / (r[i] - r[i - 1]));
            return y[y.Length - 1];
        }

        /// <summary>How much of the other side there is this way: 1 within `half` degrees of its bearing, 0 from `soft` degrees further.</summary>
        public float Side(float dEast, float dNorth)
        {
            if (sr == null) return 0f; if (dEast == 0f && dNorth == 0f) return 1f;
            double a = Math.Atan2(dEast, dNorth) * 180.0 / Math.PI - bearing; a = Math.Abs(a - 360.0 * Math.Round(a / 360.0));
            return soft <= 0f ? (a <= half ? 1f : 0f) : Ease((float)((half + soft - a) / soft));
        }

        /// <summary>How deep it is dug at a point of the map; +infinity where it is not.</summary>
        public float Floor(float e, float n)
        {
            float de = e - east, dn = n - north, far = (float)Math.Sqrt((double)de * de + (double)dn * dn); if (far > Far) return float.PositiveInfinity;
            float h = Ring(r, y, far); if (sr != null) h += (Ring(sr, sy, far) - h) * Side(de, dn); return h;
        }

        /// <summary>The ground here once it is dug: never higher than it was.</summary>
        public float Dig(float e, float n, float ground) { return Math.Min(ground, Floor(e, n)); }

        /// <summary>Whether its water stands over ground of this height here.</summary>
        public bool Wet(float e, float n, float dug) { return !float.IsNaN(water) && dug < water && !float.IsPositiveInfinity(Floor(e, n)); }

        static float Clamp01(float t) { return t < 0f ? 0f : t > 1f ? 1f : t; }
        public static float Ease(float t) { t = Clamp01(t); return t * t * (3f - 2f * t); }
    }

    /// <summary>The bed of a flight of steps, or of a landing: a straight line with a height at each end.</summary>
    public sealed class StepBed
    {
        /// <summary>How far under the steps the ground is left, and how far past its ends the bed is dug.</summary>
        public const float Under = 0.05f, Past = 1.5f;
        public float e0, n0, y0, e1, n1, y1, half, bank;

        public static StepBed Read(JsonValue j)
        {
            var a = j["from"].Items; var b = j["to"].Items;
            return new StepBed { e0 = (float)a[0].Number, n0 = (float)a[1].Number, y0 = (float)a[2].Number, e1 = (float)b[0].Number, n1 = (float)b[1].Number, y1 = (float)b[2].Number, half = (float)j["half"].Number, bank = (float)j["bank"].Number };
        }

        public float Long { get { double e = e1 - e0, n = n1 - n0; return (float)Math.Sqrt(e * e + n * n); } }

        /// <summary>Where a point lies: how far along the line from its first end, and how far aside.</summary>
        public void Off(float e, float n, out float along, out float aside)
        {
            float l = Math.Max(1e-4f, Long), de = (e1 - e0) / l, dn = (n1 - n0) / l; along = (e - e0) * de + (n - n0) * dn; aside = Math.Abs((e - e0) * dn - (n - n0) * de);
        }

        /// <summary>The highest the ground may be here: just under the steps, and beside them a bank that rises outward until the hill is lower than it. +infinity where the bed says nothing.</summary>
        public float Most(float e, float n)
        {
            float along, aside, l = Long; Off(e, n, out along, out aside); float past = Math.Max(-along, along - l); if (past > Past) return float.PositiveInfinity;
            float t = l < 1e-4f ? 0f : Math.Min(1f, Math.Max(0f, along / l)); return y0 + (y1 - y0) * t - Under + bank * Math.Max(0f, Math.Max(aside - half, past));
        }

        /// <summary>The ground here once the bed is cut: never higher than it was.</summary>
        public float Cut(float e, float n, float ground) { return Math.Min(ground, Most(e, n)); }

        /// <summary>Whether a point is within so many metres of what is trodden: no tree, stone or grass there.</summary>
        public bool Near(float e, float n, float by) { float along, aside; Off(e, n, out along, out aside); return aside <= half + by && along >= -by && along <= Long + by; }
    }

    /// <summary>The pieces a way up is laid of (art/blender/steamkit, the set `waysin`): steps&lt;Stone|Log|Cliff&gt; and 05, 10, 20, 30 or Pad.</summary>
    public static class StairPiece
    {
        /// <summary>Metres forward for each metre up, and the length of a landing.</summary>
        public const float Run = 1.5f, Pad = 1.8f;
        static readonly string[] Kinds = { "stepsStone", "stepsLog", "stepsCliff" };

        /// <summary>How far a piece climbs, 0 for a landing; NaN for a name that is none of them.</summary>
        public static float Rise(string model)
        {
            if (model != null) foreach (var k in Kinds) if (model.StartsWith(k, StringComparison.Ordinal)) switch (model.Substring(k.Length)) { case "Pad": return 0f; case "05": return 0.5f; case "10": return 1f; case "20": return 2f; case "30": return 3f; }
            return float.NaN;
        }

        public static float Deep(string model) { float r = Rise(model); return r == 0f ? Pad : r * Run; }

        /// <summary>The middle of a piece's lower end, or its upper one, and how high it is there. `facing`: the bearing its front, the lower end, looks to.</summary>
        public static void End(string model, float e, float n, float y, float facing, bool upper, out float ee, out float en, out float ey)
        {
            double f = facing * Math.PI / 180.0; float d = Deep(model) * 0.5f * (upper ? -1f : 1f); ee = e + (float)Math.Sin(f) * d; en = n + (float)Math.Cos(f) * d; ey = y + (upper ? Rise(model) : 0f);
        }
    }
}
