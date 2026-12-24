// The rules of sound (Assets/Scripts/Core/SoundRules.cs) tried without Unity: node scripts/check-sounds.mjs --rules
using System; using System.Collections.Generic; using System.Linq; using AscendantDao.Crossplay;
static class SoundRulesCheck
{
    static int wrong, all;
    static void Is(string what, bool ok) { all++; if (!ok) wrong++; Console.WriteLine((ok ? "ok    " : "WRONG ") + what); }
    static int Main()
    {
        var rnd = new Random(5); Func<int, int> dice = n => rnd.Next(n);
        // hours
        Is("19 to 5: 23 and 2 are in it, 12 and 5 are not", SoundRules.Within(23, 19, 5) && SoundRules.Within(2, 19, 5) && !SoundRules.Within(12, 19, 5) && !SoundRules.Within(5, 19, 5));
        Is("19 to 5: 19 itself and 0 are in it", SoundRules.Within(19, 19, 5) && SoundRules.Within(0, 19, 5) && SoundRules.Within(24, 19, 5));
        Is("6 to 19: 6 is in it, 19 is not", SoundRules.Within(6, 6, 19) && !SoundRules.Within(19, 6, 19));
        Is("0 to 24 is always; so is 7 to 7", new[] { 0.0, 7, 23.99 }.All(h => SoundRules.Within(h, 0, 24) && SoundRules.Within(h, 7, 7)));
        Is("20 to 24 ends at midnight", SoundRules.Within(23.9, 20, 24) && !SoundRules.Within(0.1, 20, 24));
        // over
        Is("softly from 0 to 1", SoundRules.Over(2, 4, 1) == 0 && SoundRules.Over(2, 4, 5) == 1 && Math.Abs(SoundRules.Over(2, 4, 3) - 0.5) < 1e-9 && SoundRules.Over(2, 2, 3) == 1);
        // takes
        var pair = new[] { "p", "q" }; var takes = new[] { "a", "b", "c", "d" }; var yes = new[] { true, true, true, true }; var m = new SoundRules.Memory(); int last = -1, twice = 0; var count = new int[4];
        for (int i = 0; i < 4000; i++) { int k = SoundRules.Choose(takes, yes, m, i, 2.5, dice); if (k == last) twice++; last = k; count[k]++; m.Heard(takes[k], i); }
        Is("4000 times of four takes: never the same twice running", twice == 0); Is("and each about as often: " + string.Join(" ", count), count.All(c => c > 850 && c < 1150));
        m.Clear(); last = -1; twice = 0; for (int i = 0; i < 1000; i++) { int k = SoundRules.Choose(pair, new[] { true, true }, m, i * 100, 4, dice); if (k == last) twice++; last = k; m.Heard(pair[k], i * 100); } Is("nor when long rested, with only two", twice == 0);
        // two who share takes
        m.Clear(); int echo = 0; string before = ""; var man = new[] { "x", "y" }; var old = new[] { "y", "x" }; for (int i = 0; i < 1000; i++) { var t = i % 2 == 0 ? man : old; int k = SoundRules.Choose(t, new[] { true, true }, m, i * 5, 50, dice); if (t[k] == before) echo++; before = t[k]; m.Heard(t[k], i * 5); }
        Is("two people with the same two takes never echo each other", echo == 0);
        m.Clear(); m.Heard("x", 100); m.Heard("y", 101); var two = new[] { true, true };
        Is("all just heard: nobody speaks, where silence is better", SoundRules.Choose(man, two, m, 105, 50, dice, true) == -1);
        Is("all just heard: otherwise the one longest silent", SoundRules.Choose(man, two, m, 105, 50, dice) == 0);
        Is("one take alone is heard again", SoundRules.Choose(new[] { "x" }, new[] { true }, m, 101, 50, dice) == 0);
        Is("what is not in is never chosen", SoundRules.Choose(man, new[] { false, true }, m, 105, 50, dice) == 1 && SoundRules.Choose(man, new[] { false, false }, m, 105, 50, dice) == -1);
        for (int i = 0; i < 2000; i++) m.Heard("t" + i, i); Is("the memory does not grow without end: " + m.Count, m.Count < 700);
        // voices
        Func<bool, int, double, SoundRules.Voice> V = (b, r, l) => new SoundRules.Voice { busy = b, rank = r, loud = l }; var v = new List<SoundRules.Voice>();
        Is("the first voice is a new one", SoundRules.Give(v, 1, 0.5, 3, 3, true) == 0);
        v.Add(V(true, 1, 0.5)); v.Add(V(false, 3, 0.9)); Is("a free one is used before one more is made", SoundRules.Give(v, 1, 0.5, 3, 3, true) == 1);
        v[1] = V(true, 0, 0.9); v.Add(V(true, 0, 0.2)); Is("full: the softest of the lowest rank gives way", SoundRules.Give(v, 2, 0.1, 3, 3, true) == 2);
        Is("full of its equals: a soft one is not heard, one twice as loud is", SoundRules.Give(v, 0, 0.3, 3, 3, true) == -1 && SoundRules.Give(v, 0, 0.5, 3, 3, true) == 2);
        Is("nobody is cut off by their own kind where that is not allowed", SoundRules.Give(v, 0, 0.9, 3, 3, false) == -1);
        Is("no more than so many of one rank, though a voice is free", SoundRules.Give(new List<SoundRules.Voice> { V(true, 0, 0.5), V(true, 0, 0.5), V(false, 0, 0) }, 0, 0.5, 12, 2, false) == -1);
        Is("a low one never takes a higher one's", SoundRules.Give(new List<SoundRules.Voice> { V(true, 3, 0.01) }, 1, 1, 1, 9, true) == -1);
        // distance
        Is("all of it near by, none at its reach, half between", SoundRules.Carries(1, 2, 10) == 1 && SoundRules.Carries(10, 2, 10) == 0 && Math.Abs(SoundRules.Carries(6, 2, 10) - 0.5) < 1e-9 && SoundRules.Carries(5, 10, 10) == 1 && SoundRules.Carries(11, 10, 10) == 0);
        // loops
        foreach (double len in new[] { 0.3, 3.0, 5.96, 11.45, 18.0, 61.6 })
        {
            double o = SoundRules.Overlap(len), least = 1e9, most = 0, near = 1e9, sumMin = 9, sumMax = 0; bool inside = true; double end = -1; var starts = new HashSet<int>();
            for (int i = 0; i < 5000; i++)
            {
                double f, u; SoundRules.Pass(len, rnd.NextDouble(), rnd.NextDouble(), out f, out u); inside &= f > 0 && u < len; least = Math.Min(least, u - f); most = Math.Max(most, u - f); starts.Add((int)(f * 10));
                if (end > 0) near = Math.Min(near, end - o - f); // where the last one is as this one begins
                for (double x = 0; x < o; x += o / 7) { double p = SoundRules.Hearing(u - o + x, f, u, o), q = SoundRules.Hearing(f + x, f, u, o); sumMin = Math.Min(sumMin, p * p + q * q); sumMax = Math.Max(sumMax, p * p + q * q); } end = u;
            }
            Is(len + " s: each hearing " + least.ToString("0.00") + " to " + most.ToString("0.00") + " s, never its first or last moment, never over the same place", inside && least >= 2 * o && near > o * 0.4);
            Is(len + " s: two passing are as loud as one", sumMin > 0.999 && sumMax < 1.001); if (len > 10) Is(len + " s: begins in " + starts.Count + " different tenths", starts.Count > 10);
        }
        double g1, g2; SoundRules.Pass(18, 0, 0, out g1, out g2); Is("nothing at its two ends", SoundRules.Hearing(g1, g1, g2, 3.6) == 0 && SoundRules.Hearing(g2, g1, g2, 3.6) == 0 && SoundRules.Hearing(9, g1, g2, 3.6) == 1);
        Is("a little up, a little down", SoundRules.Vary(0, 0.05) == 0.95 && SoundRules.Vary(1, 0.05) == 1.05 && SoundRules.Vary(0.5, 0.05) == 1 && SoundRules.Vary(7, 0.05) == 1.05);
        Console.WriteLine(all - wrong + " of " + all + " right"); return wrong == 0 ? 0 : 1;
    }
}
