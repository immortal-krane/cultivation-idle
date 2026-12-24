// The map's few symbols, drawn in code once when they are first wanted: a square for a town or a village, a hill for a sect,
// a small diamond for any other place, an arch for a way underground, and for what the engine tells more of (MapScreen.Marks.cs) a lantern
// for a shop or an inn, an anvil, crossed staves, a roof, a hull, a wheel and three teeth for the wild; full where they have stood, hollow where they have only
// heard of it. Also the arrow that is the cultivator, the ring for the middle of the screen, and the compass's dial.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class MapInk
    {
        const int N = 64; // dots a side; a symbol is drawn at about a third of this, so its edges stay clean
        static readonly Sprite[] marks = new Sprite[2 * ((int)MarkKind.Wild + 1)];
        static Sprite arrow, ring, dial, pin;

        static Sprite Make(Func<float, float, Color> at)
        {
            var t = new Texture2D(N, N, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear, hideFlags = HideFlags.HideAndDontSave }; var px = new Color[N * N];
            for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) px[y * N + x] = at((x + 0.5f) / N * 2 - 1, (y + 0.5f) / N * 2 - 1);
            t.SetPixels(px); t.Apply(true, true); var s = Sprite.Create(t, new Rect(0, 0, N, N), new Vector2(0.5f, 0.5f), 100f, 0, SpriteMeshType.FullRect); s.hideFlags = HideFlags.HideAndDontSave; return s;
        }

        const float Edge = N * 0.5f;
        static float In(float d) { return Mathf.Clamp01(0.5f - d * Edge); } // d: less than nothing inside

        /// <summary>Ink round paper, or ink all through, with a thin pale edge outside so it reads on dark ground.</summary>
        static Color Shape(float d, bool full, float heart)
        {
            float body = In(d), halo = In(d - 0.13f) * 0.75f; var ink = full ? Paper.Ink : Paper.Faded;
            var c = full ? ink : Color.Lerp(ink, Paper.Sheet, In(d + 0.20f));
            if (full) c = Color.Lerp(c, Paper.Sheet, In(heart));
            c = Color.Lerp(Paper.Sheet, c, body); c.a = Mathf.Max(body, halo); return c;
        }

        public static Sprite Of(MarkKind kind, bool full)
        {
            int k = (int)kind * 2 + (full ? 1 : 0); if (marks[k] != null) return marks[k];
            return marks[k] = Make((x, y) =>
            {
                float square = Mathf.Max(Mathf.Abs(x), Mathf.Abs(y)), d, heart = 1f;
                switch (kind)
                {
                    case MarkKind.Town: d = square - 0.78f; heart = square - 0.26f; break;
                    case MarkKind.Village: d = square - 0.60f; break;
                    case MarkKind.Sect: d = Mathf.Max(-0.62f - y, Mathf.Abs(x) * 0.86f + y * 0.5f - 0.40f); break;
                    case MarkKind.Hall: d = Mathf.Max(-0.48f - y, Mathf.Abs(x) * 0.86f + y * 0.5f - 0.30f); break;
                    case MarkKind.Under: d = Mathf.Max(-0.55f - y, y > 0 ? Mathf.Sqrt(x * x + y * y) - 0.60f : Mathf.Abs(x) - 0.60f); break;
                    // A round lantern with a bar over and under it.
                    case MarkKind.Shop: d = Mathf.Min(Mathf.Sqrt(x * x + y * y) - 0.50f, Mathf.Max(Mathf.Abs(x) - 0.26f, Mathf.Abs(y) - 0.70f)); break;
                    // An anvil: a broad top, a waist, a foot.
                    case MarkKind.Craft: d = Mathf.Min(Mathf.Max(Mathf.Abs(x) - 0.70f, Mathf.Abs(y - 0.32f) - 0.24f), Mathf.Min(Mathf.Max(Mathf.Abs(x) - 0.28f, Mathf.Abs(y) - 0.50f), Mathf.Max(Mathf.Abs(x) - 0.52f, Mathf.Abs(y + 0.48f) - 0.16f))); break;
                    // Two staves crossed.
                    case MarkKind.Drill: d = Mathf.Max(Mathf.Min(Mathf.Abs(x - y), Mathf.Abs(x + y)) * 0.7071f - 0.17f, square - 0.62f); break;
                    // A roof on its posts.
                    case MarkKind.Shrine: d = Mathf.Min(Mathf.Max(0.10f - y, Mathf.Abs(x) * 0.6f + y * 0.8f - 0.52f), Mathf.Max(Mathf.Abs(Mathf.Abs(x) - 0.38f) - 0.13f, Mathf.Abs(y + 0.25f) - 0.40f)); break;
                    // A hull and a sail.
                    case MarkKind.Boat: d = Mathf.Min(Mathf.Max(Mathf.Abs(y + 0.40f) - 0.20f, Mathf.Abs(x) * 0.86f - y * 0.5f - 0.82f), Mathf.Max(Mathf.Max(-0.10f - y, -0.06f - x), x * 0.80f + y * 0.6f - 0.46f)); break;
                    // A wheel.
                    case MarkKind.Cart: { float r = Mathf.Sqrt(x * x + y * y); d = Mathf.Min(Mathf.Abs(r - 0.52f) - 0.13f, Mathf.Max(Mathf.Min(Mathf.Abs(x), Mathf.Abs(y)) - 0.08f, r - 0.52f)); break; }
                    // Three teeth.
                    case MarkKind.Wild: { float a = Mathf.Abs(x) < 0.24f ? Mathf.Abs(x) : Mathf.Abs(Mathf.Abs(x) - 0.48f); d = Mathf.Max(-0.46f - y, a * 0.92f + y * 0.39f - (Mathf.Abs(x) < 0.24f ? 0.26f : 0.12f)); break; }
                    default: d = (Mathf.Abs(x) + Mathf.Abs(y) - 0.68f) * 0.7071f; break;
                }
                return Shape(d, full, heart);
            });
        }

        /// <summary>The cultivator, and which way they face.</summary>
        public static Sprite Arrow { get { if (arrow == null) arrow = Make((x, y) =>
        {
            // Two long sides meeting at the top, and a notch in the foot.
            float side = Mathf.Abs(x) * 0.90f + y * 0.36f - 0.27f, foot = -0.36f - y - (0.42f - Mathf.Abs(x)) * -0.55f, d = Mathf.Max(side, foot);
            float body = In(d), halo = In(d - 0.12f); var c = Color.Lerp(Paper.Sheet, Paper.Cinnabar, body); c.a = halo; return c;
        }); return arrow; } }

        /// <summary>The middle of the screen, for keys and controller; and round whatever is chosen.</summary>
        public static Sprite Ring { get { if (ring == null) ring = Make((x, y) => { float r = Mathf.Sqrt(x * x + y * y); var c = Paper.Cinnabar; c.a = In(Mathf.Abs(r - 0.80f) - 0.07f); return c; }); return ring; } }

        /// <summary>The compass: a thin ring and one tick for the north.</summary>
        public static Sprite Dial { get { if (dial == null) dial = Make((x, y) =>
        {
            float r = Mathf.Sqrt(x * x + y * y), line = In(Mathf.Abs(r - 0.86f) - 0.022f) * 0.7f; for (int q = 0; q < 4; q++) { float a = q % 2 == 0 ? Mathf.Abs(x) : Mathf.Abs(y); line = Mathf.Max(line, In(Mathf.Max(a - 0.018f, Mathf.Abs(r - 0.80f) - 0.07f)) * 0.6f); }
            float north = In(Mathf.Max(Mathf.Abs(x) * 0.90f + y * 0.36f - 0.30f, 0.46f - y)); var c = Color.Lerp(Paper.Pale, Paper.Gold, north); c.a = Mathf.Max(line, north); return c;
        }); return dial; } }

        static Sprite haze, flag;
        /// <summary>Somewhere hereabouts: a patch of ink that thins toward its edge, and a hint of a rim.</summary>
        public static Sprite Haze { get { if (haze == null) haze = Make((x, y) => { float r = Mathf.Sqrt(x * x + y * y), rim = Mathf.Clamp01(1f - Mathf.Abs(r - 0.93f) / 0.05f); var c = Paper.Faded; c.a = Mathf.Max(0.20f * Mathf.Clamp01((1f - r) * 5f), 0.32f * rim); return c; }); return haze; } }
        /// <summary>The player's own sign, one shape for all of them: a small flag.</summary>
        public static Sprite Flag { get { if (flag == null) flag = Make((x, y) =>
        {
            float pole = Mathf.Max(Mathf.Abs(x + 0.42f) - 0.075f, Mathf.Abs(y) - 0.82f), cloth = Mathf.Max(Mathf.Max(-0.42f - x, x - 0.62f), Mathf.Abs(y - 0.40f) - 0.38f * Mathf.Clamp01((0.72f - x) / 0.9f)), d = Mathf.Min(pole, cloth);
            var c = Color.Lerp(Paper.Sheet, Paper.Cinnabar, In(d)); c.a = Mathf.Max(In(d), In(d - 0.12f) * 0.8f); return c;
        }); return flag; } }

        static Sprite bar, lamp, lead, rise, disc;
        /// <summary>A sign in one ink, with the thin pale edge the marks have.</summary>
        static Sprite Sign(Func<float, float, float> shape, Color ink) { return Make((x, y) => { float d = shape(x, y); var c = Color.Lerp(Paper.Sheet, ink, In(d)); c.a = Mathf.Max(In(d), In(d - 0.13f) * 0.8f); return c; }); }
        /// <summary>Over a mark: it is shut to them.</summary>
        public static Sprite Bar { get { if (bar == null) bar = Sign((x, y) => Mathf.Max(Mathf.Abs(x - y) * 0.7071f - 0.09f, Mathf.Sqrt(x * x + y * y) - 0.92f), Paper.Cinnabar); return bar; } }
        /// <summary>Beside a mark: something is on there today. A lantern on its cord.</summary>
        public static Sprite Lamp { get { if (lamp == null) lamp = Sign((x, y) => Mathf.Min(Mathf.Sqrt(x * x + (y + 0.18f) * (y + 0.18f)) - 0.52f, Mathf.Max(Mathf.Abs(x) - 0.08f, Mathf.Abs(y - 0.55f) - 0.35f)), Paper.Cinnabar); return lamp; } }
        /// <summary>Left of a mark, pointing at it: the thing in hand leads there.</summary>
        public static Sprite Lead { get { if (lead == null) lead = Sign((x, y) => Mathf.Max(-0.60f - x, Mathf.Abs(y) * 0.86f + x * 0.5f - 0.36f), Paper.Cinnabar); return lead; } }
        /// <summary>Over a mark that lies higher than they stand; turned about, under one that lies lower.</summary>
        public static Sprite Rise { get { if (rise == null) rise = Sign((x, y) => Mathf.Max(Mathf.Abs(Mathf.Abs(x) * 0.7071f + y * 0.7071f - 0.28f) - 0.13f, Mathf.Abs(x) - 0.74f), Paper.Ink); return rise; } }
        /// <summary>What the number of a gathered mark stands on.</summary>
        public static Sprite Disc { get { if (disc == null) disc = Make((x, y) => { float r = Mathf.Sqrt(x * x + y * y); var c = Color.Lerp(Paper.Faded, Paper.Sheet, In(r - 0.76f)); c.a = In(r - 0.90f); return c; }); return disc; } }

        /// <summary>On the dial: which way the marked place lies.</summary>
        public static Sprite Pin { get { if (pin == null) pin = Make((x, y) => { float r = Mathf.Sqrt(x * x + y * y); var c = Color.Lerp(Paper.Pale, Paper.Cinnabar, In(r - 0.60f)); c.a = In(r - 0.86f); return c; }); return pin; } }
    }
}
