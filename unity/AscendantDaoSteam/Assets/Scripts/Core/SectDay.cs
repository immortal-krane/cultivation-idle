// A disciple's day: practice, study, sitting and chores, between their meals and their bed, weighed as their sect weighs them. What a
// sect asks of its people is taken from what the game says it is (src/data/sects.ts): the sword sects practise, the alchemists tend
// their furnaces, the beast tamers their yards, the masters of formations read. The rest of the day is everybody's (DayPlan.cs).
// Pure sums; tried in unity/Core.Tests/PeopleTests.cs.
using System;

namespace AscendantDao.Game
{
    /// <summary>What share of a disciple's day goes to each. `rounds`: to what they were put down for, for those whose place is a walk about the sect.</summary>
    public struct SectRule
    {
        public float train, study, sit, chores, rounds;
        public SectRule(float train, float study, float sit, float chores) { this.train = train; this.study = study; this.sit = sit; this.chores = chores; rounds = 0f; }
        public bool Any { get { return train + study + sit + chores > 0f; } }
        internal float this[int k] { get { return k == 0 ? train : k == 1 ? study : k == 2 ? sit : k == 3 ? chores : rounds; } }
    }

    public static class SectDay
    {
        /// <summary>The sect that holds a land (src/data/map.ts, heldBy; folk.test.ts holds the two together), or "".</summary>
        public static string Of(string land)
        {
            switch (land)
            {
                case "azureFoothills": return "azureCloud"; case "blackwindMarsh": return "bloodMoon"; case "emberWastes": return "hundredPills"; case "frostpeak": return "heavenlyThunder"; case "soulValley": return "nineStar"; case "venomJungle": return "myriadBeast";
                case "severedSky": return "severedSky"; case "voidMargin": return "marginShadow"; case "nineCauldronVault": return "nineCauldron";
            }
            return "";
        }

        public static SectRule Rule(string sect)
        {
            switch (sect)
            {
                case "azureCloud": return new SectRule(0.50f, 0.15f, 0.20f, 0.15f); case "bloodMoon": return new SectRule(0.40f, 0.15f, 0.35f, 0.10f); case "hundredPills": return new SectRule(0.10f, 0.30f, 0.15f, 0.45f);
                case "heavenlyThunder": return new SectRule(0.50f, 0.05f, 0.30f, 0.15f); case "nineStar": return new SectRule(0.10f, 0.50f, 0.30f, 0.10f); case "myriadBeast": return new SectRule(0.20f, 0.15f, 0.15f, 0.50f);
                case "severedSky": return new SectRule(0.55f, 0.05f, 0.30f, 0.10f); case "marginShadow": return new SectRule(0.40f, 0.15f, 0.40f, 0.05f); case "nineCauldron": return new SectRule(0.15f, 0.20f, 0.10f, 0.55f);
            }
            return new SectRule(0.30f, 0.30f, 0.20f, 0.20f); // a school, or a disciple far from home
        }

        public static bool Duty(Does d) { return d == Does.Train || d == Does.Study || d == Does.Sit || d == Does.Chores; }
    }

    public static partial class DayPlan
    {
        static readonly Does[] Duties = { Does.Train, Does.Study, Does.Sit, Does.Chores, Does.Work };
        [ThreadStatic] static float[] owed;

        /// <summary>
        /// From one hour to another, whatever is still free is given to the duties by their sect's weight. What they do at a place of their own counts:
        /// whoever drilled with a class all morning has less practice before them. Each begins with another duty, and none lasts longer than two hours and a half.
        /// </summary>
        static void Oblige(DayOf w, DayTurn[] o, int at, ref int n, float opens, float shuts)
        {
            var goal = owed ?? (owed = new float[Duties.Length]); float all = Turned(shuts - opens), free = 0f, had = 0f, sum = 0f, t = opens, left = all;
            for (int guard = 0; left > 0.05f && guard < 2 * Most; guard++) { float run = Math.Min(left, Lasts(o, at, n, t)); var d = At(o, at, n, t); if (Free(w, d)) free += run; else if (w.plain && d == Does.Work) had += run; t += run; left -= run; }
            for (int k = 0; k < goal.Length; k++) { goal[k] = w.rule[k] * (0.8f + 0.4f * Dice(w.seed, 20 + k)); sum += goal[k]; }
            bool counts = SectDay.Duty(w.counts); float over = 0f; for (int k = 0; k < goal.Length; k++) { goal[k] = Math.Max(0f, goal[k] / sum * (free + (counts ? had : 0f)) - (counts && Duties[k] == w.counts ? had : 0f)); over += goal[k]; }
            if (over <= 0f || free < 0.6f) return; for (int k = 0; k < goal.Length; k++) goal[k] *= free / over;

            int last = -1; t = opens; left = all;
            for (int guard = 0; left > 0.05f && guard < 2 * Most && n < Most - 3; guard++)
            {
                float run = Math.Min(left, Lasts(o, at, n, t)); if (!Free(w, At(o, at, n, t)) || run < 0.6f) { t = Turned(t + run); left -= run; continue; }
                int best = -1; if (last < 0) { float die = Dice(w.seed, 30) * free; for (int k = 0; k < goal.Length && best < 0; k++) { die -= goal[k]; if (die <= 0f && goal[k] > 0f) best = k; } }
                if (best < 0) for (int k = 0; k < goal.Length; k++) if (k != last && (best < 0 || goal[k] > goal[best])) best = k;
                if (goal[best] < 0.5f && last >= 0 && goal[last] > goal[best]) best = last;
                float lasts = Math.Min(run, Math.Max(1f, Math.Min(2.5f, goal[best]))); if (run - lasts < 0.8f) lasts = run;
                Paint(o, at, ref n, t, t + lasts, Duties[best]); goal[best] -= lasts; last = best; t = Turned(t + lasts); left -= lasts;
            }
        }

        static bool Free(DayOf w, Does d) { return d == Does.Home || !w.plain && d == Does.Work; }
        /// <summary>Hours until the next turn begins.</summary>
        static float Lasts(DayTurn[] o, int at, int n, float h) { float best = 24f; h = Turned(h); for (int i = 0; i < n; i++) { float m = Turned(o[at + i].from - h); if (m > 0f && m < best) best = m; } return best; }
    }
}
