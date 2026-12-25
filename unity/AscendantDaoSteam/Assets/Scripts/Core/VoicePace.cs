// A voice spoken faster or slower at the same height. Forty people with names share seven sets of recordings; to play one lower is also to
// play it slower, and by a third it is a giant's. So the recording is first made as much shorter as it is going to be drawn out: it is cut
// into short pieces that are laid over one another nearer together or further apart, each where it fits the last one best. No Unity in
// here: SoundBook.cs gives it the samples once and keeps what comes out, and unity/Core.Tests/WatchTests.cs tries it.
using System;

namespace AscendantDao.Crossplay
{
    public static class VoicePace
    {
        /// <summary>`longer`: 0.8 is four fifths as long, 1.2 a fifth longer.</summary>
        public static float[] Stretch(float[] x, int rate, float longer)
        {
            longer = Math.Max(0.5f, Math.Min(1.6f, longer)); int half = Math.Max(16, rate / 80), seek = rate / 125, all = (int)(x.Length * longer); if (all < half * 4 || x.Length < half * 6) return (float[])x.Clone();
            var y = new float[all]; var weight = new float[half * 2]; for (int i = 0; i < weight.Length; i++) weight[i] = 0.5f - 0.5f * (float)Math.Cos(Math.PI * 2 * i / weight.Length); // two of them, half a piece apart, make one
            int last = 0;
            for (int k = 0; k * half < all; k++)
            {
                int to = k * half, want = (int)(to / longer), from = want;
                if (k > 0)
                {
                    // Where the piece before would have gone on by itself: what sounds most like that is what fits.
                    int next = last + half; double best = double.NegativeInfinity;
                    for (int s = -seek; s <= seek; s += 2)
                    {
                        int at = want + s; if (at < 0 || at + half * 2 > x.Length || next + half >= x.Length) continue; double sum = 0, own = 1e-9; for (int i = 0; i < half; i += 3) { sum += x[at + i] * x[next + i]; own += x[at + i] * x[at + i]; }
                        double fits = sum / Math.Sqrt(own); if (fits > best) { best = fits; from = at; }
                    }
                }
                from = Math.Max(0, Math.Min(x.Length - half * 2, from)); last = from; // a whole piece always: one broken off at the end of the recording is a click
                for (int i = 0; i < half * 2 && to + i < all; i++) { int at = from + i; if (at >= x.Length) break; y[to + i] += x[at] * (k == 0 && i < half ? 1f : weight[i]); }
            }
            int fade = Math.Min(all / 4, rate / 200); for (int i = 0; i < fade; i++) y[all - 1 - i] *= i / (float)fade; return y; // it never ends on a step
        }

        /// <summary>How far down and up a recording may be moved before it is nobody's any more.</summary>
        public const float Low = 0.62f, High = 1.18f; const float ListLow = 0.5f, ListHigh = 1.24f;
        /// <summary>The list's height of a voice, brought within those two. Who was higher than another still is.</summary>
        public static float Height(float listed) { float t = Math.Max(0f, Math.Min(1f, (listed - ListLow) / (ListHigh - ListLow))); return Low + (High - Low) * t; }
        /// <summary>How fast somebody speaks, by their place among those who share the recording: neighbours in the list are far apart.</summary>
        public static float Pace(int place) { double t = place * 0.6180339887 + 0.35; return 0.88f + 0.26f * (float)(t - Math.Floor(t)); }
        /// <summary>How much longer the recording has to be made to come out at that pace when it is played at that height.</summary>
        public static float Longer(float height, float pace) { return Math.Max(0.5f, Math.Min(1.4f, height / pace)); }
    }
}
