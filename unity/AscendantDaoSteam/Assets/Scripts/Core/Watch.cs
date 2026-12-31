// Keeping watch, as arithmetic: how far and how wide somebody or something sees, how sure it gets, how far round it has turned by then,
// and where a beast is that walks to and fro or lies now in one of its doors and now in another. People (School.Eyes.cs) and beasts
// (School.Beasts.cs) go by the same rules. No Unity in here; unity/Core.Tests/WatchTests.cs plays it.
//
// Angles are degrees, clockwise from above, as Unity has them; so + is to the right.
using System;

namespace AscendantDao.Game
{
    public static class Watch
    {
        /// <summary>From here on one runs, metres a second; under this one stands still.</summary>
        public const float Runs = 3.4f, Stands = 0.3f;
        /// <summary>How long it takes to be sure, and to forget it again, seconds.</summary>
        public const float Sure = 0.8f, Forgets = 2.5f;

        /// <summary>How far one is seen that goes at `pace`, by a watcher who sees `sees` metres by day. `evening`: 0 by day, 1 at night.</summary>
        public static float Far(float sees, float pace, float evening) { return sees * (pace > Runs ? 1.3f : pace > Stands ? 1f : 0.65f) * (1f - 0.25f * Math.Max(0f, Math.Min(1f, evening))); }

        /// <summary>So near that it does not matter which way they look: running steps are heard from behind as well.</summary>
        public static float Heard(float pace) { return pace > Runs ? 5f : 1.6f; }

        /// <summary>How far to the right of the nose something lies that is (dx, dz) away: -180 to 180.</summary>
        public static float Side(float yaw, float dx, float dz) { return Turn(yaw, (float)(Math.Atan2(dx, dz) * 180.0 / Math.PI)); }
        /// <summary>The short way round from one bearing to another.</summary>
        public static float Turn(float from, float to) { float d = (to - from) % 360f; return d > 180f ? d - 360f : d < -180f ? d + 360f : d; }

        /// <summary>Whether something `off` to the side falls in a sight `wide` across whose middle lies `looks` to the right of the nose. One that is blind on the left has its middle on the right.</summary>
        public static bool Within(float off, float looks, float wide) { return Math.Abs(Turn(looks, off)) <= wide * 0.5f; }

        /// <summary>All but what stands between: at `far` metres, `off` to the side, going at `pace`.</summary>
        public static bool Sees(float far, float off, float pace, float sees, float wide, float looks, float evening) { return far <= Far(sees, pace, evening) && (far <= Heard(pace) || Within(off, looks, wide)); }

        /// <summary>How sure it is after `dt` more: 0 not at all, 1 altogether.</summary>
        public static float Heed(float now, bool seen, float dt) { return seen ? Math.Min(1f, now + dt / Sure) : Math.Max(0f, now - dt / Forgets); }

        /// <summary>How far it has turned to whoever it is, 0 to 1, before it is sure: it begins at a fifth and has them before it at four fifths, so there is a moment to stand still.</summary>
        public static float Turned(float heed) { float t = Math.Max(0f, Math.Min(1f, (heed - 0.2f) / 0.6f)); return t * t * (3f - 2f * t); }

        // ------------------------------------------------------------ to and fro

        /// <summary>How far along a way of `length` one is who has walked `walked` metres to its end and back, again and again. `back`: on the way back.</summary>
        public static float ToAndFro(float walked, float length, out bool back)
        {
            back = false; if (length <= 0f) return 0f; float m = walked % (2f * length); if (m < 0f) m += 2f * length; back = m > length; return back ? 2f * length - m : m;
        }

        // ------------------------------------------------------------ a way that is longer in hours than in metres

        /// <summary>
        /// The pace at which the foot that is down stays where it is while the walking motion plays at its own speed, metres a second, by who it is. Measured on the
        /// models' feet, toe and heel on the ground, at the size they are shown. It was taken for 1.25 for everybody, which only the young ones come to.
        /// </summary>
        public static float Feet(string look)
        {
            switch (look)
            {
                case "youthMale": case "youthFemale": return 1.25f;
                case "townswoman": return 1f;
                case "childBoy": case "childGirl": return 0.85f;
                case "oldMan": case "oldWoman": case "merchant": return 0.81f;
                default: return 0.9f;
            }
        }
        /// <summary>How fast they go about: a fifth quicker than the motion was made, which is some 108 steps a minute, and nobody faster than 1.25.</summary>
        public static float Goes(string look) { return Math.Min(1.25f, Feet(look) * 1.2f); }

        /// <summary>How fast they go when they go, and how slow a way may be before it is gone by turns, metres a second (the walking motion never plays slower than that).</summary>
        public const float Strides = 1.1f, Least = 0.75f;

        /// <summary>
        /// Somebody whose way of `length` takes hours at `pace` metres a second: they stand, go some metres at their own pace, and stand again. `due`: how far
        /// along the hour has them; the answer is never more than half a stretch from it, and the two ends are kept to the metre. `goes`: walking just now.
        /// </summary>
        public static float ByTurns(float due, float length, float pace, out bool goes, float strides = Strides)
        {
            goes = true; if (length <= 0f || pace <= 0f || pace >= Least) return due;
            float part = Math.Max(3f, 8f / (1f / pace - 1f / Strides)); int n = Math.Max(1, (int)Math.Round(length / part)); part = length / n; // three metres, or more where they would stand for less than eight seconds
            float along = Math.Max(0f, Math.Min(n, due / part)); int i = Math.Min(n - 1, (int)along); float gone = (along - i - 0.5f) * strides / pace + 0.5f; // the walk lies in the middle of its share of the hours
            if (gone <= 0f || gone >= 1f) { goes = false; return (gone <= 0f ? i : i + 1) * part; } return (i + gone) * part;
        }

        /// <summary>Which way somebody looks who stands about, degrees from the way they go: ahead every other time, else to one side.</summary>
        public static float About(int step, uint seed) { uint m = Mix(seed + (uint)step * 40503u); return step % 2 == 0 ? 0f : (30f + m % 41u) * ((m & 64u) != 0 ? 1f : -1f); }

        // ------------------------------------------------------------ one of several doors

        static uint Mix(uint h) { unchecked { h ^= h >> 16; h *= 0x85ebca6bu; h ^= h >> 13; h *= 0xc2b2ae35u; return h ^ (h >> 16); } }

        /// <summary>In which of `n` doors it lies the `step`-th time: never the one it has just left, and the same for everybody who asks.</summary>
        public static int Door(int n, int step, uint seed)
        {
            if (n < 2) return 0; int at = (int)(Mix(seed + 1u) % (uint)n); unchecked { for (int i = 1; i <= step; i++) at = (at + 1 + (int)(Mix(seed + (uint)i * 2654435761u) % (uint)(n - 1))) % n; } return at;
        }

        /// <summary>
        /// How far out of its door it is, 0 behind it to 1 in it, `into` seconds after it began to come out, of `stay` in all: it takes `moves` seconds to come
        /// out and as long to go in, and is nowhere to be seen for `away` seconds at the end, while it goes round behind.
        /// </summary>
        public static float Out(float into, float stay, float moves, float away)
        {
            if (moves <= 0f) return into < stay - away ? 1f : 0f; float left = stay - away - into; return Math.Max(0f, Math.Min(1f, Math.Min(into, left) / moves));
        }

        // ------------------------------------------------------------ several of a kind

        /// <summary>How many are there on a day, from `least` to `most`.</summary>
        public static int Many(int least, int most, int day, uint seed) { return most <= least ? least : least + (int)(Mix(seed + (uint)(day + 7) * 40503u) % (uint)(most - least + 1)); }

        /// <summary>
        /// Where the `i`-th of `n` belongs, to the right and ahead of the spot, and how far it is turned from the way the spot faces: "row" side by side,
        /// "ring" round it and looking in, else lying about anyhow. `apart`: metres from one to the next.
        /// </summary>
        public static void Place(string how, int i, int n, float apart, uint seed, out float right, out float ahead, out float turn)
        {
            float a = (Mix(seed + (uint)i * 7919u) & 0xffff) / 65535f, b = (Mix(seed + (uint)i * 104729u) & 0xffff) / 65535f;
            if (how == "row") { right = (i - (n - 1) * 0.5f) * apart + (a - 0.5f) * 0.12f * apart; ahead = (b - 0.5f) * 0.2f * apart; turn = (a - 0.5f) * 12f; return; }
            if (how == "ring")
            {
                float at = (i + (a - 0.5f) * 0.3f) * 360f / Math.Max(1, n), far = Math.Max(apart, apart * n / (2f * (float)Math.PI)) * (1f + (b - 0.5f) * 0.16f); double r = at * Math.PI / 180.0;
                right = (float)Math.Sin(r) * far; ahead = (float)Math.Cos(r) * far; turn = Turn(0f, at + 180f + (b - 0.5f) * 50f); return;
            }
            double g = i * 2.39996 + a * 0.5; float out_ = apart * 0.62f * (float)Math.Sqrt(i + 0.35f); right = (float)Math.Sin(g) * out_; ahead = (float)Math.Cos(g) * out_; turn = Turn(0f, b * 360f);
        }
    }
}
