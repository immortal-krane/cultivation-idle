// The rules of sound that need no game to be tried: which take comes next, who is heard when too many would be, how one hearing of a
// loop passes into the next, what hour it is over midnight, how far a sound carries. Unity is not needed for any of it, so all of it
// is checked outside Unity (docs/world-plan/improve/SOUND.md says how). Whoever plays a sound (SoundBook.cs, SoundLoop.cs) asks here.
using System;
using System.Collections.Generic;

namespace AscendantDao.Crossplay
{
    public static class SoundRules
    {
        // ------------------------------------------------------------ hours

        /// <summary>Whether an hour lies between two, over midnight too: 18 to 5 is the night. The same hour twice, or a whole day, is always.</summary>
        public static bool Within(double hour, double from, double until)
        {
            if (until - from >= 24.0) return true; hour = Day(hour); from = Day(from); until = Day(until);
            return from == until || (from < until ? hour >= from && hour < until : hour >= from || hour < until);
        }
        static double Day(double h) { h %= 24.0; return h < 0.0 ? h + 24.0 : h; }

        /// <summary>0 before `a`, 1 after `b`, and softly from one to the other.</summary>
        public static double Over(double a, double b, double x) { double t = a == b ? (x < a ? 0.0 : 1.0) : Math.Min(1.0, Math.Max(0.0, (x - a) / (b - a))); return t * t * (3.0 - 2.0 * t); }

        // ------------------------------------------------------------ which take

        /// <summary>When each recording was last heard, whoever it was heard from.</summary>
        public sealed class Memory
        {
            const int Most = 256; const double Old = 600.0;
            readonly Dictionary<string, double> heard = new Dictionary<string, double>(); readonly List<string> old = new List<string>();
            public int Count { get { return heard.Count; } }
            public void Clear() { heard.Clear(); }
            /// <summary>Seconds since it was heard; without end when it never was.</summary>
            public double Since(string take, double now) { double at; return heard.TryGetValue(take, out at) && at <= now ? now - at : double.PositiveInfinity; }
            public void Heard(string take, double now)
            {
                heard[take] = now; if (heard.Count <= Most) return;
                old.Clear(); foreach (var h in heard) if (now - h.Value > Old) old.Add(h.Key); foreach (var o in old) heard.Remove(o);
            }
        }

        /// <summary>
        /// Which of a line's takes is heard now, or -1. Only those that are in (`ready`). One that nobody has heard for `rest` seconds, by chance,
        /// and never the one heard last of them all while there is another; when all are fresher than `rest` the one longest silent, or none at all
        /// where silence is better (`orNone`). So two people who share a voice do not say the same thing one after the other.
        /// </summary>
        public static int Choose(IList<string> takes, IList<bool> ready, Memory memory, double now, double rest, Func<int, int> dice, bool orNone = false)
        {
            int one = -1, many = 0, longest = -1, last = -1, all = 0; double most = -1.0, least = double.PositiveInfinity;
            for (int i = 0; i < takes.Count; i++) { if (!ready[i]) continue; all++; double since = memory.Since(takes[i], now); if (since < least) { least = since; last = i; } }
            for (int i = 0; i < takes.Count; i++)
            {
                if (!ready[i]) continue; double since = memory.Since(takes[i], now);
                if (since >= rest && (i != last || all == 1) && dice(++many) == 0) one = i; // each with the same chance, in one pass
                if (since > most) { most = since; longest = i; }
            }
            return one >= 0 ? one : orNone ? -1 : longest;
        }

        // ------------------------------------------------------------ how many at once

        /// <summary>One of the voices: whether it is sounding, what it counts for and how loud it is at the ear.</summary>
        public struct Voice { public bool busy; public int rank; public double loud; }

        /// <summary>
        /// Which voice a new sound takes: its number, `voices.Count` for one more, or -1: it is not heard. A free one first; then one more, up to
        /// `most`; then the softest of the lowest rank below its own; then, where `kin` allows it, the softest of its own rank if that is not half as
        /// loud. No more than `ofRank` of its own rank at once.
        /// </summary>
        public static int Give(IList<Voice> voices, int rank, double loud, int most, int ofRank, bool kin)
        {
            int free = -1, least = -1, own = -1, same = 0;
            for (int i = 0; i < voices.Count; i++)
            {
                var v = voices[i]; if (!v.busy) { if (free < 0) free = i; continue; }
                if (v.rank == rank) { same++; if (own < 0 || v.loud < voices[own].loud) own = i; }
                else if (v.rank < rank && (least < 0 || v.rank < voices[least].rank || v.rank == voices[least].rank && v.loud < voices[least].loud)) least = i;
            }
            int over = kin && own >= 0 && voices[own].loud * 2.0 < loud ? own : -1;
            if (same >= ofRank) return over; if (free >= 0) return free; if (voices.Count < most) return voices.Count; return least >= 0 ? least : over;
        }

        /// <summary>What is left of a sound at a distance: all of it to `near`, none at `reach`, evenly between, as Unity's straight line has it.</summary>
        public static double Carries(double far, double near, double reach) { return far <= near ? 1.0 : far >= reach || reach <= near ? 0.0 : 1.0 - (far - near) / (reach - near); }

        /// <summary>How long after a beast has begun to draw back its own cry comes, in seconds: a breath after the growl that warns, and still before the blow.</summary>
        public static double Breath(double windup) { return Math.Min(windup * 0.8, Math.Min(0.7, Math.Max(0.3, windup * 0.55))); }

        // ------------------------------------------------------------ loops

        /// <summary>So much of a recording's two ends is never heard: many begin and end in silence.</summary>
        public const double Edge = 0.06;

        /// <summary>For how long one hearing of a loop passes into the next.</summary>
        public static double Overlap(double length) { return Math.Min(4.0, Math.Max(0.05, length * 0.2)); }

        /// <summary>
        /// One hearing of a loop, in seconds of the recording. It begins somewhere in its first part and ends somewhere in its last, never the same
        /// twice (`a` and `b` are chances, 0 to 1): so neither its join nor its one loud moment comes back like a clock. The next hearing begins one
        /// overlap before this one ends, and never where this one then is: a sound laid over itself rings hollow.
        /// </summary>
        public static void Pass(double length, double a, double b, out double from, out double until)
        {
            double edge = Math.Min(Edge, length * 0.05), room = Math.Max(0.0, length - 2.0 * edge - 2.5 * Overlap(length)) * 0.5;
            from = edge + room * Math.Min(1.0, Math.Max(0.0, a)); until = length - edge - room * Math.Min(1.0, Math.Max(0.0, b));
        }

        /// <summary>How loud a hearing is at one moment of it: it comes and goes on a quarter of a circle, so that two of them passing are together as loud as one.</summary>
        public static double Hearing(double at, double from, double until, double overlap)
        {
            double x = Math.Min((at - from) / overlap, (until - at) / overlap); return x <= 0.0 ? 0.0 : x >= 1.0 ? 1.0 : Math.Sin(x * Math.PI * 0.5);
        }

        /// <summary>A little higher or lower, a little louder or softer: `chance` 0 to 1, `by` as a part of the whole.</summary>
        public static double Vary(double chance, double by) { return 1.0 + (Math.Min(1.0, Math.Max(0.0, chance)) * 2.0 - 1.0) * by; }
    }
}
