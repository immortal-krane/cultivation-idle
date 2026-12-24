// Somebody's day, by what they are: when they sleep, eat, work, learn, go to market, sit with others and go home. Pure
// sums, so that it can be tried without Unity (unity/Core.Tests/PeopleTests.cs); who is where because of it is Crowd.Day.cs
// out of doors and Household.cs in a house.
//
// Each has dice of their own (a number, always the same), so that a street does not get up, eat and lie down as one. A turn
// begins at its hour and lasts until the next one's; the last of the day goes on past midnight until the first.
using System;

namespace AscendantDao.Game
{
    public enum Trade : byte { Townsfolk, Shopkeeper, Smith, Pharmacist, Librarian, Weaver, Host, Farmer, Fisher, Porter, Disciple, Scholar, Monk, Elder, Guard, Child }
    public enum Does : byte { Home, Sleep, Cook, Meal, Work, Study, Train, Sit, Market, Talk, Feast, Chores }
    public enum DayKind : byte { Ordinary, Rest, Festival }

    /// <summary>What they do from this hour on.</summary>
    public struct DayTurn { public float from; public Does does; }

    /// <summary>What a day is made from.</summary>
    public struct DayOf
    {
        public Trade trade; public uint seed;
        /// <summary>Their hours of work; the same twice: at it day and night (a watch that is relieved unseen). `idle`: they have none.</summary>
        public float from, until; public bool idle;
        /// <summary>They stay at it for all of their hours, whatever day it is: a shop is open while its shutters are.</summary>
        public bool keeps;
        /// <summary>Home in the middle of the day to eat. The others eat where they are.</summary>
        public bool lunches;
        /// <summary>What they do at work is told already: it is not divided into practice, study and sitting.</summary>
        public bool plain;
        /// <summary>They cook for the house.</summary>
        public bool cooks;
        /// <summary>A disciple's: what their sect asks of them (SectDay.cs), and which of the duties their own work is, if it is one.</summary>
        public SectRule rule; public Does counts;
    }

    public static partial class DayPlan
    {
        /// <summary>Room one day needs, and no day needs more.</summary>
        public const int Most = 20;

        /// <summary>0 to 1, always the same for the same person and question.</summary>
        public static float Dice(uint seed, int salt)
        {
            unchecked { uint h = seed * 2654435761u ^ (uint)salt * 2246822519u; h ^= h >> 15; h *= 3266489917u; h ^= h >> 13; h *= 668265263u; h ^= h >> 16; return (h & 0xffffff) / 16777216f; }
        }

        public static float Turned(float h) { h %= 24f; if (h < 0f) h += 24f; return h >= 24f ? 0f : h; }
        /// <summary>Whether an hour falls between two others, past midnight too. The same hour twice is always, as for DayClock.Within.</summary>
        public static bool Within(float h, float from, float until) { return from == until || (from < until ? h >= from && h < until : h >= from || h < until); }

        /// <summary>One day in seven, each on their own. Nobody who keeps a door open or a watch has one: their hours are told by the shutters.</summary>
        public static bool RestsOn(uint seed, int day, Trade trade, bool keeps) { return !keeps && trade != Trade.Guard && trade != Trade.Host && trade != Trade.Shopkeeper && day >= 0 && (day + (int)(seed % 7u)) % 7 == 6; }

        /// <summary>Leisure out of doors: what is done at a place that is not their own.</summary>
        public static bool Abroad(Does d) { return d == Does.Market || d == Does.Talk || d == Does.Sit || d == Does.Feast; }

        /// <summary>What becomes of it when it pours, or there is danger. `stout`: those who stand their ground.</summary>
        public static Does Answer(Does d, bool pours, bool danger, bool stout)
        {
            if (danger && !stout && d != Does.Sleep) return Does.Home;
            return pours && Abroad(d) ? Does.Home : d;
        }

        /// <summary>Writes a day into `o` from `at` on, by the hour they begin; how many turns it has.</summary>
        public static int Make(DayOf w, DayKind kind, DayTurn[] o, int at)
        {
            int n = 1; o[at] = new DayTurn { from = 0f, does = Does.Home };
            if (!w.idle && w.from == w.until) { o[at].does = Does.Work; return 1; }
            float from = Turned(w.from), until = Turned(w.until), span = w.idle ? 0f : Turned(until - from); uint s = w.seed; bool young = w.trade == Trade.Child, early = w.trade == Trade.Farmer || w.trade == Trade.Fisher || w.trade == Trade.Monk || w.trade == Trade.Disciple;
            bool works = !w.idle && kind != DayKind.Rest || w.keeps && !w.idle;

            // The night: by habit, or if work lies across it, after work.
            float sleeps = (young ? 9f : 7f) + 1.2f * Dice(s, 1), bed = (young ? 20f : early ? 20.8f : 21.6f) + 1.5f * Dice(s, 2);
            float feasts = 16.5f + 1.5f * Dice(s, 3), feastEnds = (young ? 20.2f : 21.6f) + 1.1f * Dice(s, 4); bool feast = kind == DayKind.Festival && w.trade != Trade.Guard;
            if (feast) bed = Math.Max(bed, feastEnds + 0.4f);
            if (works)
            {
                float free = 24f - span;
                float sooner = Turned(from - 0.5f - sleeps); // to bed so early that they are up in time, if that is still an evening; else straight after work
                if (Meets(bed, sleeps, from - 0.4f, span + 0.8f)) { if (Within(sooner, 18f, 3f) && !Meets(sooner, sleeps, until, 0.4f) && !Within(sooner, from, until)) bed = sooner; else { sleeps = Math.Max(1f, Math.Min(sleeps, free - 0.9f)); bed = until + Math.Min(0.4f + 0.8f * Dice(s, 5), Math.Max(0.4f, free - sleeps - 0.5f)); } }
            }
            bed = Turned(bed); float wakes = Turned(bed + sleeps);

            if (works)
            {
                Paint(o, at, ref n, from, until, Does.Work);
                if (!w.plain && span >= 3f && !w.rule.Any) Divide(w, o, at, ref n, from, span);
            }
            // Meals. Whoever keeps their post eats there.
            float noon = 11.4f + 1.1f * Dice(s, 6), supper = 18f + 1.2f * Dice(s, 7);
            bool held = works && (w.plain || !w.rule.Any); // the duties of a sect stop for its bell
            Eat(w, held, o, at, ref n, w.cooks ? wakes + 0.8f : wakes, 0.5f, from, until); Eat(w, works && !(w.lunches && !w.keeps), o, at, ref n, noon, 1f, from, until); Eat(w, held, o, at, ref n, supper, 0.7f, from, until);
            // A day off: to market in the morning, or to what there is to do about the house, among people in the afternoon.
            if (!works && !w.idle && !young) { float a = 8.8f + 1.6f * Dice(s, 8), b = 14f + 1.8f * Dice(s, 9); Paint(o, at, ref n, a, a + 2f, Dice(s, 17) < 0.4f ? Does.Chores : Does.Market); Paint(o, at, ref n, b, b + 2.4f, Company(s, 10)); }
            if (feast)
            {
                // Whoever keeps a stall comes when it is shut.
                float a = feasts, b = feastEnds; if (works && w.keeps) { if (Within(a, from, until)) a += Turned(until - a) + 0.2f; if (Turned(from - a) < b - a) b = a + Turned(from - a); }
                if (b - a > 0.8f) Paint(o, at, ref n, a, b, Does.Feast);
            }
            else if (!young && Dice(s, 11) < 0.42f)
            {
                // Some evenings are spent out: not everybody's, and never all at one hour.
                float a = supper + 0.8f; if (works && Turned(until - 12f) < 11f) a = Math.Max(a, until + 0.2f); a += 0.6f * Dice(s, 12); float b = Math.Min(a + 1.4f + 1.2f * Dice(s, 13), 22.6f), night = bed < 12f ? bed + 24f : bed;
                b = Math.Min(b, night - 0.6f); if (b - a > 0.9f && !(works && Meets(a, b - a, from, span))) Paint(o, at, ref n, a, b, a < 19.6f && Dice(s, 14) < 0.5f ? Does.Market : Company(s, 15));
            }
            if (w.rule.Any && kind != DayKind.Rest && !w.idle) Oblige(w, o, at, ref n, Turned(wakes + 0.5f), Turned(supper));
            Lay(o, at, ref n, bed, sleeps, works, from, until);
            return Tidy(o, at, n);
        }

        static Does Company(uint s, int salt) { return Dice(s, salt) < 0.6f ? Does.Talk : Does.Sit; }

        /// <summary>Practice, study and sitting in turn, each beginning with another of them: a court is never all at one thing.</summary>
        static void Divide(DayOf w, DayTurn[] o, int at, ref int n, float from, float span)
        {
            int first = (int)(Dice(w.seed, 16) * 3f), parts = w.trade == Trade.Disciple ? 4 : w.trade == Trade.Scholar || w.trade == Trade.Elder || w.trade == Trade.Monk || w.trade == Trade.Librarian ? 3 : 0;
            for (int k = 0; k < parts; k++)
            {
                int which = (first + k) % 3; Does d = w.trade == Trade.Disciple ? which == 0 ? Does.Train : which == 1 ? Does.Study : Does.Sit
                    : w.trade == Trade.Scholar ? which == 0 ? Does.Work : Does.Study : w.trade == Trade.Librarian ? which == 0 ? Does.Study : Does.Work : which == 0 ? Does.Work : which == 1 ? Does.Study : Does.Sit;
                Paint(o, at, ref n, from + span * k / parts, k == parts - 1 ? from + span : from + span * (k + 1) / parts, d);
            }
        }

        static void Eat(DayOf w, bool works, DayTurn[] o, int at, ref int n, float a, float lasts, float from, float until)
        {
            if (works && (Within(Turned(a), from, until) || Within(Turned(a + lasts), from, until))) return;
            if (w.cooks) Paint(o, at, ref n, a - 0.7f, a, Does.Cook); Paint(o, at, ref n, a, a + lasts, Does.Meal);
        }

        /// <summary>Sleep goes over everything but work.</summary>
        static void Lay(DayTurn[] o, int at, ref int n, float bed, float sleeps, bool works, float from, float until)
        {
            if (works && Within(Turned(bed), from, until)) { sleeps -= Turned(until - bed); bed = until; }
            if (works && Meets(bed, sleeps, from, 0.01f)) sleeps = Turned(from - bed);
            if (sleeps > 0.2f) Paint(o, at, ref n, bed, bed + sleeps, Does.Sleep);
        }

        /// <summary>Whether two stretches of the day have an hour in common.</summary>
        static bool Meets(float a, float la, float b, float lb) { return Turned(b - a) < la || Turned(a - b) < lb; }

        /// <summary>From one hour to another they do this, and what was there before goes on after it.</summary>
        static void Paint(DayTurn[] o, int at, ref int n, float from, float until, Does does)
        {
            from = Turned(from); until = Turned(until); if (from == until) return; Does then = At(o, at, n, until); int k = 0;
            for (int i = 0; i < n; i++) if (!Within(o[at + i].from, from, until)) o[at + k++] = o[at + i];
            n = k; Put(o, at, ref n, from, does); bool has = false; for (int i = 0; i < n; i++) has |= o[at + i].from == until; if (!has) Put(o, at, ref n, until, then);
        }
        static void Put(DayTurn[] o, int at, ref int n, float from, Does does)
        {
            if (n >= Most) return; int i = n++; for (; i > 0 && o[at + i - 1].from > from; i--) o[at + i] = o[at + i - 1]; o[at + i] = new DayTurn { from = from, does = does };
        }
        static int Tidy(DayTurn[] o, int at, int n)
        {
            int k = 1; for (int i = 1; i < n; i++) if (o[at + i].does != o[at + k - 1].does) o[at + k++] = o[at + i];
            if (k > 1 && o[at].does == o[at + k - 1].does) { for (int i = 1; i < k; i++) o[at + i - 1] = o[at + i]; k--; } // the first only goes on with the last
            return k;
        }

        static int Index(DayTurn[] o, int at, int n, float h) { int i = n - 1; while (i >= 0 && o[at + i].from > h) i--; return i < 0 ? n - 1 : i; }
        /// <summary>What they do at an hour.</summary>
        public static Does At(DayTurn[] o, int at, int n, float h) { return o[at + Index(o, at, n, Turned(h))].does; }

        /// <summary>Hours until they next do this: 0 while they do, 24 when they never do.</summary>
        public static float Till(DayTurn[] o, int at, int n, float h, Does does)
        {
            h = Turned(h); if (At(o, at, n, h) == does) return 0f; float best = 24f; for (int i = 0; i < n; i++) if (o[at + i].does == does) best = Math.Min(best, Turned(o[at + i].from - h)); return best;
        }
        /// <summary>Hours since they last did this: 0 while they do, 24 when they never do.</summary>
        public static float Since(DayTurn[] o, int at, int n, float h, Does does)
        {
            h = Turned(h); if (At(o, at, n, h) == does) return 0f; float best = 24f; for (int i = 0; i < n; i++) if (o[at + i].does == does) best = Math.Min(best, Turned(h - o[at + (i + 1) % n].from)); return best;
        }
        /// <summary>Hours they have been at what they do now.</summary>
        public static float Into(DayTurn[] o, int at, int n, float h) { h = Turned(h); return n < 2 ? h : Turned(h - o[at + Index(o, at, n, h)].from); }

        /// <summary>By their figure's name, what somebody lives by. `keeps`: they stand behind a counter.</summary>
        public static Trade TradeOf(string look, bool keeps)
        {
            if (look == null) return Trade.Townsfolk; if (look.StartsWith("child", StringComparison.Ordinal)) return Trade.Child;
            if (look.StartsWith("disciple", StringComparison.Ordinal) || look.StartsWith("drill", StringComparison.Ordinal) || look.StartsWith("sword", StringComparison.Ordinal) || look.StartsWith("staff", StringComparison.Ordinal)) return Trade.Disciple;
            switch (look)
            {
                case "guard": return Trade.Guard; case "teaMaster": case "host": return Trade.Host; case "sectElder": return Trade.Elder; case "monk": return Trade.Monk;
                case "stallholder": case "merchant": case "auctioneer": return Trade.Shopkeeper; case "farmer": return keeps ? Trade.Shopkeeper : Trade.Farmer; case "fisherman": return Trade.Fisher; case "porter": return Trade.Porter; case "scholar": return keeps ? Trade.Shopkeeper : Trade.Scholar;
            }
            return keeps ? Trade.Shopkeeper : Trade.Townsfolk;
        }
    }
}
