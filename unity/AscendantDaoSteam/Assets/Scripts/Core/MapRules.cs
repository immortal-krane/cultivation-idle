// The map's rules that need no picture: from how far what is shown, how marks that lie on top of one another become one with a
// number, where a name finds room, and what is said of a place that lies higher or lower than one stands. No Unity in it: the check
// is unity/tools/map-check, which runs all of this over every place of shared/world.
using System;
using System.Collections.Generic;

namespace AscendantDao.Crossplay
{
    /// <summary>The four depths of the map. The engine writes them as numbers too (src/steam/mapFacts.ts, Zoom).</summary>
    public static class MapZoom
    {
        public const int World = 0, Region = 1, Local = 2, Settlement = 3;
        /// <summary>Metres a dot of the screen covers, at which each of them begins.</summary>
        static readonly float[] from = { float.MaxValue, 5.6f, 2.6f, 0.9f };
        /// <summary>A good distance to look at something of each from.</summary>
        static readonly float[] good = { 8f, 4.2f, 2f, 0.6f };
        static readonly int[] marks = { 34, 44, 46, 56 }, names = { 24, 34, 36, 44 };
        static readonly string[] says =
        {
            "The world: the lands, their towns and the great sects.", "The region: villages, sects and what everybody knows of.",
            "The country round: all the places you know, the boats and the ways underground.", "The streets: who keeps what, and which doors are open to you.",
        };

        public static int At(float scale) { int z = World; for (int i = 1; i < 4; i++) if (scale <= from[i]) z = i; return z; }
        public static float Good(int zoom) { return good[Math.Max(0, Math.Min(3, zoom))]; }
        /// <summary>The most marks, and the most names, on the screen at once.</summary>
        public static int Marks(int zoom) { return marks[zoom]; }
        public static int Names(int zoom) { return names[zoom]; }
        public static string Says(int zoom) { return says[zoom]; }
    }

    /// <summary>One mark, as far as gathering goes.</summary>
    public struct MapDot
    {
        public float X, Y;
        /// <summary>1 matters most.</summary>
        public int Rank;
        /// <summary>It is shown whatever else there is, and may stand for others; never the other way round.</summary>
        public bool First;
        /// <summary>It neither gathers nor is gathered: a guess, as wide as it is.</summary>
        public bool Lone;
        /// <summary>Which one stands for it: its own number when it stands for itself.</summary>
        public int Into;
        /// <summary>How many others it stands for.</summary>
        public int With;
    }

    public static class MapRow
    {
        /// <summary>How many of `count` buttons go side by side in `room` when each needs `least`: as many as fit, and never none.</summary>
        public static int Across(float room, int count, float least, float gap) { return Math.Max(1, Math.Min(count, (int)((room + gap) / (least + gap)))); }
        public static int Rows(int count, int across) { return (count + across - 1) / across; }
        /// <summary>The room at the foot of the map: from its left edge to the right one, or to the card while that is up.</summary>
        public static float Room(float screen, float edge, bool card, float cardWide) { return screen - edge - (card ? cardWide + edge : 0f) - edge; }
    }

    public static class MapGather
    {
        /// <summary>
        /// Marks nearer to one another than `near` become one: the one that matters most, with the number of the others. It goes by how they lie
        /// to one another and not by the edge of the screen, so nothing changes hands while the map is dragged.
        /// </summary>
        public static void Run(MapDot[] dots, int count, float near)
        {
            var order = new int[count]; var keys = new long[count];
            for (int i = 0; i < count; i++) { order[i] = i; keys[i] = ((dots[i].First ? 0L : 1L) << 48) | ((long)Math.Max(0, dots[i].Rank) << 32) | (uint)i; dots[i].Into = i; dots[i].With = 0; }
            Array.Sort(keys, order);
            // In squares as wide as they may be apart, so only the squares round a mark are looked through.
            var heads = new Dictionary<long, List<int>>();
            foreach (int i in order)
            {
                if (dots[i].Lone) continue;
                int cx = (int)Math.Floor(dots[i].X / near), cy = (int)Math.Floor(dots[i].Y / near), best = -1; float least = near * near;
                if (!dots[i].First) for (int x = cx - 1; x <= cx + 1; x++) for (int y = cy - 1; y <= cy + 1; y++)
                {
                    List<int> there; if (!heads.TryGetValue(Cell(x, y), out there)) continue;
                    foreach (int h in there) { float dx = dots[h].X - dots[i].X, dy = dots[h].Y - dots[i].Y, d = dx * dx + dy * dy; if (d < least) { least = d; best = h; } }
                }
                if (best >= 0) { dots[i].Into = best; dots[best].With++; continue; }
                List<int> own; if (!heads.TryGetValue(Cell(cx, cy), out own)) heads[Cell(cx, cy)] = own = new List<int>(); own.Add(i);
            }
        }
        static long Cell(int x, int y) { return ((long)x << 32) ^ (uint)y; }
    }

    /// <summary>Where names go: to the right of the mark, to the left, below or above (over its lantern and flag, where it has them), wherever nothing is yet; and nowhere when all are taken.</summary>
    public sealed class MapLabels
    {
        struct Box { public float X0, Y0, X1, Y1; public bool Name; }
        readonly List<Box> boxes = new List<Box>(); float halfW, halfH;
        public int Names { get; private set; }

        /// <summary>An empty screen of this size, its middle at 0, 0.</summary>
        public void Clear(float width, float height) { boxes.Clear(); halfW = width * 0.5f; halfH = height * 0.5f; Names = 0; }
        /// <summary>Something is there that no name may lie over.</summary>
        public void Block(float x0, float y0, float x1, float y1) { boxes.Add(new Box { X0 = x0, Y0 = y0, X1 = x1, Y1 = y1 }); }
        public bool Free(float x0, float y0, float x1, float y1)
        {
            foreach (var b in boxes) if (x0 < b.X1 && x1 > b.X0 && y0 < b.Y1 && y1 > b.Y0) return false; return true;
        }
        /// <summary>A name in a place of its own, if there is room for it.</summary>
        public bool Take(float x0, float y0, float x1, float y1)
        {
            if (!Free(x0, y0, x1, y1)) return false; boxes.Add(new Box { X0 = x0, Y0 = y0, X1 = x1, Y1 = y1, Name = true }); Names++; return true;
        }

        /// <summary>`align` -1: it starts at nx; 0: it is centred there; 1: it ends there. A name that would run off the screen is not written. `clear`: room for the ring round the one picked out.</summary>
        public bool Place(float x, float y, float width, float tall, out float nx, out float ny, out int align, float clear = 0f)
        {
            float t = tall * 0.5f, w = width * 0.5f, to = 13f + clear;
            nx = x + to + 2f; ny = y; align = -1; if (Inside(x + to, y - t, x + to + 4f + width, y + t) && Take(x + to, y - t, x + to + 4f + width, y + t)) return true;
            nx = x - to - 2f; align = 1; if (Inside(x - to - 4f - width, y - t, x - to, y + t) && Take(x - to - 4f - width, y - t, x - to, y + t)) return true;
            nx = x; align = 0; ny = y - 27f - clear; if (Inside(x - w, ny - t, x + w, ny + t) && Take(x - w, ny - t, x + w, ny + t)) return true;
            ny = y + 27f + clear; if (Inside(x - w, ny - t, x + w, ny + t) && Take(x - w, ny - t, x + w, ny + t)) return true;
            // And over the lantern or the flag that stands on the mark.
            ny = y + 42f + clear; if (Inside(x - w, ny - t, x + w, ny + t) && Take(x - w, ny - t, x + w, ny + t)) return true;
            nx = ny = 0f; return false;
        }
        bool Inside(float x0, float y0, float x1, float y1) { return x0 >= -halfW && x1 <= halfW && y0 >= -halfH && y1 <= halfH; }

        /// <summary>How many names lie over another name, or over something else that was there: none, ever. For the checks.</summary>
        public int Clashes
        {
            get
            {
                int n = 0;
                for (int i = 0; i < boxes.Count; i++) for (int k = i + 1; k < boxes.Count; k++) { var a = boxes[i]; var b = boxes[k]; if ((a.Name || b.Name) && a.X0 < b.X1 && a.X1 > b.X0 && a.Y0 < b.Y1 && a.Y1 > b.Y0) n++; }
                return n;
            }
        }
    }

    /// <summary>A stair or a lift, by its two ends (metres east, north and up).</summary>
    public struct MapClimb
    {
        public string Name; public float E0, N0, U0, E1, N1, U1;
    }

    /// <summary>Whether a place lies over one or under one, and by what one gets there.</summary>
    public static class MapHeight
    {
        const float Level = 8f, Helps = 20f, By = 900f;

        /// <summary>1: it is above; -1: below; 0: about as high as one stands.</summary>
        public static int Side(float up) { return up >= Level ? 1 : up <= -Level ? -1 : 0; }

        public static string Words(float up)
        {
            int side = Side(up); if (side == 0) return "About as high as you stand.";
            float far = Math.Abs(up); int to = far < 50f ? 5 : far < 500f ? 10 : 50, m = Math.Max(to, (int)Math.Round(far / to) * to);
            return "About " + m + " m " + (side > 0 ? "above" : "below") + " you.";
        }

        static readonly string[] winds = { "north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west" };
        public static string Wind(float east, float north) { int k = (int)Math.Round(Math.Atan2(east, north) / (Math.PI / 4)); return winds[(k + 8) % 8]; }
        public static string Far(float metres) { return metres < 1000f ? Math.Max(10, (int)Math.Round(metres / 10f) * 10) + " m" : (Math.Round(metres / 100f) / 10).ToString("0.0", System.Globalization.CultureInfo.InvariantCulture) + " km"; }

        /// <summary>Of the climbs they know, the one that goes the right way and comes out nearest the place; -1 when none is any help.</summary>
        public static int Best(IList<MapClimb> climbs, float e, float n, float up, float toE, float toN, float toUp, out bool fromFirst)
        {
            fromFirst = true; int best = -1; float rise = toUp - up, least = float.MaxValue; if (Math.Abs(rise) < Helps) return -1;
            for (int i = 0; i < climbs.Count; i++) for (int end = 0; end < 2; end++)
            {
                var c = climbs[i]; bool first = end == 0; float gain = (first ? c.U1 - c.U0 : c.U0 - c.U1);
                if (gain * rise <= 0f || Math.Abs(gain) < 5f) continue; // the other way, or hardly a step
                float outE = first ? c.E1 : c.E0, outN = first ? c.N1 : c.N0, outU = first ? c.U1 : c.U0;
                if (Math.Abs(toUp - outU) > Math.Abs(rise) * 0.75f) continue; // it ends little nearer to it than one is already
                float after = Flat(outE, outN, toE, toN), before = Flat(first ? c.E0 : c.E1, first ? c.N0 : c.N1, e, n);
                if (after > By || after + before > Flat(e, n, toE, toN) * 1.6f + By) continue;
                if (after < least) { least = after; best = i; fromFirst = first; }
            }
            return best;
        }
        static float Flat(float e0, float n0, float e1, float n1) { float e = e1 - e0, n = n1 - n0; return (float)Math.Sqrt(e * e + n * n); }

        /// <summary>"The way up is the Long Stair, 300 m to the north-east of you."</summary>
        public static string By_(MapClimb c, bool fromFirst, float e, float n)
        {
            float de = (fromFirst ? c.E0 : c.E1) - e, dn = (fromFirst ? c.N0 : c.N1) - n, far = (float)Math.Sqrt(de * de + dn * dn); bool rises = fromFirst ? c.U1 > c.U0 : c.U0 > c.U1;
            return "The way " + (rises ? "up" : "down") + " is " + c.Name + (far < 25f ? ", beside you." : ", " + Far(far) + " to the " + Wind(de, dn) + " of you.");
        }
    }

    /// <summary>A line of dashes across what can be seen of it.</summary>
    public static class MapDash
    {
        /// <summary>The part of a line inside a screen with its middle at 0, 0; false when none of it is.</summary>
        public static bool Clip(ref float x0, ref float y0, ref float x1, ref float y1, float halfW, float halfH)
        {
            float t0 = 0f, t1 = 1f, dx = x1 - x0, dy = y1 - y0;
            if (!Edge(-dx, x0 + halfW, ref t0, ref t1) || !Edge(dx, halfW - x0, ref t0, ref t1) || !Edge(-dy, y0 + halfH, ref t0, ref t1) || !Edge(dy, halfH - y0, ref t0, ref t1)) return false;
            float ax = x0 + dx * t0, ay = y0 + dy * t0, bx = x0 + dx * t1, by = y0 + dy * t1; x0 = ax; y0 = ay; x1 = bx; y1 = by; return true;
        }
        static bool Edge(float p, float q, ref float t0, ref float t1)
        {
            if (p == 0f) return q >= 0f; float r = q / p; if (p < 0f) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true;
        }

        /// <summary>Its dashes, four numbers each: where one begins and where it ends.</summary>
        public static void Of(float x0, float y0, float x1, float y1, float dash, float gap, List<float> into)
        {
            float dx = x1 - x0, dy = y1 - y0, len = (float)Math.Sqrt(dx * dx + dy * dy); if (len < 0.5f) return; dx /= len; dy /= len;
            for (float s = 0f; s < len; s += dash + gap) { float e = Math.Min(len, s + dash); into.Add(x0 + dx * s); into.Add(y0 + dy * s); into.Add(x0 + dx * e); into.Add(y0 + dy * e); }
        }
    }
}
