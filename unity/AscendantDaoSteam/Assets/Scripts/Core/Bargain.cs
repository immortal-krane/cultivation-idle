// Small sums of the street and the water, with no Unity in them: how a customer and whoever keeps the stall take turns, how high a tide
// stands at an hour, what a load does to somebody's step, and how water carries one. unity/Core.Tests/WatchTests.cs tries them.
using System;

namespace AscendantDao.Game
{
    /// <summary>A customer before a stall. One in three buys, one in three walks off, and one in three walks off, is called back, and buys.</summary>
    public static class Bargain
    {
        public enum Ends { Buys, Leaves, CalledBack }
        public enum Now { Looks, Asks, Answered, Pays, Goes }
        public static Ends Of(float chance) { return chance < 0.34f ? Ends.Buys : chance < 0.67f ? Ends.Leaves : Ends.CalledBack; }
        /// <summary>From coming up to the table to the end of it, seconds.</summary>
        public static float Lasts(float chance, Ends ends) { return 9f + 5f * chance + (ends == Ends.CalledBack ? 4.5f : 0f); }
        /// <summary>What goes on when `t` of it, 0 to 1, is over.</summary>
        public static Now At(float t, Ends ends)
        {
            if (ends == Ends.CalledBack) { if (t >= 0.62f) return t < 0.72f ? Now.Goes : t < 0.84f ? Now.Answered : t < 0.95f ? Now.Pays : Now.Goes; t /= 0.8f; } // two steps off, and a better price is called after them
            return t < 0.24f ? Now.Looks : t < 0.4f ? Now.Asks : t < 0.55f ? Now.Answered : t < 0.67f ? Now.Asks : t < 0.8f ? Now.Answered : ends == Ends.Leaves ? Now.Goes : t < 0.93f ? Now.Pays : Now.Goes;
        }
    }

    public static class Tide
    {
        /// <summary>How high it stands: `up` at the hours of high water, `low` half way between them, and slowest at both. Hours in any order; none: always up.</summary>
        public static float Level(float hour, float[] high, float low, float up)
        {
            if (high == null || high.Length == 0) return up; float since = 25f, till = 25f; foreach (float h in high) { since = Math.Min(since, Turn(hour - h)); till = Math.Min(till, Turn(h - hour)); }
            if (since < 0.001f || till < 0.001f) return up; return low + (up - low) * (0.5f + 0.5f * (float)Math.Cos(2 * Math.PI * since / (since + till)));
        }
        static float Turn(float h) { h %= 24f; return h < 0f ? h + 24f : h; }

        /// <summary>What of the water's height is left so far out from its middle (`d` over its radius): flat, and sloping away at the edge, where it goes under the ground or the sea.</summary>
        public const float Flat = 0.72f;
        public static float Edge(float d) { return d <= Flat ? 1f : d >= 1f ? 0f : 1f - (d - Flat) / (1f - Flat); }
    }

    public static class Afloat
    {
        /// <summary>How far under the water the soles of a swimmer are: head and shoulders are out.</summary>
        public const float Sole = 1.32f;
        /// <summary>Whether they swim. Once they do, it takes shallower water to stand again than it took to lift them, or they would do both by turns.</summary>
        public static bool Lifts(float deep, float wade, bool already) { return deep > (already ? wade - 0.15f : wade); }
        /// <summary>Metres a second up or down, on the way to where the water carries them.</summary>
        public static float Rise(float deep) { return Math.Max(-1.6f, Math.Min(1.6f, (deep - Sole) * 3f)); }
        /// <summary>Of the speed on dry ground.</summary>
        public const float Pace = 0.55f;
    }

    public static class Burden
    {
        static readonly string[] Heavy = { "stone", "ox", "crate", "sack", "beam", "timber", "log", "planks", "block", "stove", "wheel", "bier", "load", "chest", "barrel", "ore", "anvil", "plough", "boy", "mayor", "jars", "door", "peatframe" };
        static readonly string[] Some = { "basket", "bundle", "plank", "jar", "bucket", "buckets", "yoke", "firewood", "chain", "hay", "pail", "drum" };
        /// <summary>What is left of one's pace with this in the arms or on the back: 1 for what weighs nothing to speak of.</summary>
        public static float Of(string holding)
        {
            if (string.IsNullOrEmpty(holding)) return 1f; string low = holding.ToLowerInvariant();
            foreach (var w in Some) if (low.EndsWith(w, StringComparison.Ordinal)) return 0.86f; if (low.EndsWith("box", StringComparison.Ordinal)) return 1f;
            foreach (var w in Heavy) if (low.EndsWith(w, StringComparison.Ordinal)) return 0.72f; return 1f;
        }
        /// <summary>On a way that grows heavier: `was` at the last mark, `next` at the one to come (0 nothing, 1 all one can bear), and how much of the way between is done.</summary>
        public static float On(float was, float next, float done) { float w = was + (next - was) * Math.Max(0f, Math.Min(1f, done)); return 1f - 0.6f * Math.Max(0f, Math.Min(1f, w)); }
    }
}
