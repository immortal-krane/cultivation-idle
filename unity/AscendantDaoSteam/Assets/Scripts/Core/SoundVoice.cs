// The sounds that belong to one place each, as arithmetic: the hum inside a ring of stones, a blade that hums, a fall and its bell, looms
// through a floor, pipes in the wind, birds of a glen. The layout names them ("voices" in a place's run, docs/world-plan/improve/CLIENT.md);
// School.Voices.cs puts them where they belong and SoundVoices.cs turns these samples into clips. No Unity in here;
// unity/Core.Tests/SoundTests.cs measures it.
//
// What goes on is made as a round: every pitch in it fits a whole number of times into its length, its noise has been round once before it is
// written down, and what falls past the end is heard at the beginning. So it can be played end to end without a step. Nobody speaks a word in
// here: "voices" are the rise and fall of people far off, and no more.
using System;

namespace AscendantDao.Game
{
    /// <summary>One sort of sound: how it is made and how it is heard where the layout gives no numbers.</summary>
    public sealed class SoundVoice
    {
        public const int Rate = 22050;

        /// <summary>`goes`: it goes on, and is not struck once. `near`, `reach`: metres to which it is heard whole, and at all. `least`, `most`: seconds between two, for what is struck.
        /// `wind`: it is as loud as the wind is. `shy`: it is a bird or a voice, and is not heard in rain or while something is after them.</summary>
        public string name; public bool goes, wind, shy; public float seconds, near, reach, loud, least, most; Action<Maker> how;

        static SoundVoice Goes(string name, float seconds, float near, float reach, float loud, Action<Maker> how) { return new SoundVoice { name = name, goes = true, seconds = seconds, near = near, reach = reach, loud = loud, how = how }; }
        static SoundVoice Once(string name, float seconds, float near, float reach, float loud, float least, float most, Action<Maker> how) { return new SoundVoice { name = name, seconds = seconds, near = near, reach = reach, loud = loud, least = least, most = most, how = how }; }

        public static readonly SoundVoice[] All =
        {
            Goes("hum", 10f, 4f, 34f, 0.4f, m => { m.Tone(82f, 1f, 0f, 0); m.Tone(82.4f, 0.15f, 0f, 0); m.Tone(123.2f, 0.35f, 0.3f, 1); m.Tone(164.3f, 0.3f, 0.4f, 2); m.Tone(246.5f, 0.12f, 0.5f, 3); }),
            Goes("blade", 10f, 2f, 22f, 0.22f, m => { m.Tone(329f, 1f, 0.15f, 3); m.Tone(330.6f, 0.7f, 0f, 0); m.Tone(907f, 0.16f, 0.6f, 5); m.Tone(1777f, 0.05f, 0.8f, 7); }),
            Goes("fall", 12f, 10f, 150f, 0.75f, m => { m.Air(300f, 0.5f, 1f, 0.12f, 2); m.Air(900f, 0.7f, 0.8f, 0.15f, 3); m.Air(2600f, 0.9f, 0.45f, 0.25f, 5); m.Air(90f, 0.6f, 0.9f, 0.3f, 4); }),
            Goes("pipes", 16f, 10f, 120f, 0.5f, m => { float[] hz = { 73.4f, 110f, 146.8f, 196f, 220f }; for (int i = 0; i < hz.Length; i++) m.Blown(hz[i], 1f / (1f + 0.3f * i), 1 + (i * 2 + 1) % 4, i * 0.37f); m.Air(500f, 0.4f, 0.35f, 0.7f, 3); }),
            Goes("sand", 10f, 3f, 24f, 0.25f, m => { m.Air(5200f, 0.9f, 1f, 0.95f, 4); m.Air(3400f, 0.7f, 0.5f, 0.9f, 3); }),
            Goes("voices", 14f, 5f, 40f, 0.3f, Murmur),
            Goes("loom", 12f, 2.5f, 26f, 0.4f, m => { for (int i = 0; i < 8; i++) m.Loom(i * 1.5f + 0.02f * m.Dice(), 1f, 1f); }),
            Goes("looms", 12f, 5f, 40f, 0.5f, m => { for (int l = 0; l < 11; l++) { int beats = 7 + l % 4; float own = m.Dice(), size = 0.85f + 0.3f * m.Dice(); for (int i = 0; i < beats; i++) m.Loom((i + own) * 12f / beats, 0.55f + 0.45f * m.Dice(), size); } }), // each at its own pace, and all of them once round together
            Goes("saw", 9.6f, 3f, 45f, 0.4f, m => { for (int i = 0; i < 12; i++) m.Rasp(i * 0.8f + 0.05f * m.Dice(), i % 2 == 0 ? 0.62f : 0.55f, i % 2 == 0 ? 1500f : 1150f, 95f, i % 2 == 0 ? 1f : 0.6f); }),
            Goes("potWheel", 9f, 1.5f, 16f, 0.3f, m => { m.Tone(58f, 0.6f, 0.5f, 12); m.Tone(116f, 0.3f, 0.6f, 12); m.Air(420f, 0.5f, 0.8f, 0.5f, 12); m.Air(2300f, 0.8f, 0.3f, 0.6f, 2); for (int i = 0; i < 12; i++) m.Knock(i * 0.75f, 0.02f, 700f, 0.35f); }),
            Once("bell", 7f, 10f, 160f, 0.55f, 40f, 90f, m => m.Bell(294f, 1f, 5.5f)),
            Once("bellTin", 1.4f, 5f, 50f, 0.4f, 40f, 90f, m => m.Bell(880f, 1f, 0.5f)),
            Once("bellCrack", 2.2f, 5f, 50f, 0.5f, 40f, 90f, m => { m.Bell(330f, 1f, 1.1f); m.Buzz(0.04f, 1.5f, 330f, 61f, 0.55f); }),
            Once("bellIron", 0.6f, 4f, 40f, 0.5f, 40f, 90f, m => { m.Ring(0f, 0.06f, 1f, 410f, 667f, 1090f); m.Knock(0f, 0.02f, 1800f, 0.5f); }),
            Once("chain", 4.5f, 5f, 60f, 0.5f, 40f, 120f, m => { m.Knock(0f, 0.015f, 3200f, 0.3f); m.Ring(0f, 2.6f, 1f, 220f, 441.2f, 664f, 890f, 1121f); m.Rattle(0.02f, 0.5f, 9, 2900f, 0.12f); }),
            Once("stonePipes", 4f, 4f, 45f, 0.45f, 9f, 28f, m => { m.Knock(0f, 0.01f, 1600f, 0.25f); m.Ring(0f, 1.5f, 1f, 196f, 588f, 981f); m.Ring(0.42f, 1.2f, 0.22f, 196f, 588f); }),
            Once("rock", 0.9f, 4f, 40f, 0.5f, 20f, 60f, m => { m.Knock(0f, 0.018f, 2600f, 0.7f); m.Ring(0f, 0.16f, 1f, 640f, 1510f, 2380f); }),
            Once("beat", 2.6f, 6f, 80f, 0.6f, 5f, 8f, m => { m.Slide(0f, 0.7f, 92f, 48f, 1f); m.Knock(0f, 0.05f, 420f, 0.8f); m.Wash(0.12f, 2.2f, 1100f, 0.22f); }),
            Once("brush", 1.7f, 1.5f, 11f, 0.25f, 5f, 16f, m => { m.Wash(0f, 0.75f, 3600f, 0.8f); m.Wash(0.8f, 0.4f, 4300f, 0.55f); m.Wash(1.2f, 0.42f, 3200f, 0.7f); }),
            Bird(Once("wren", 3.2f, 6f, 55f, 0.4f, 14f, 40f, m => { for (int i = 0; i < 34; i++) { int part = i / 9; m.Chirp(0.05f + i * 0.085f, 0.05f, part % 2 == 0 ? 5600f : 4500f, part % 2 == 0 ? 4700f : 5900f, 0.6f + 0.4f * (i % 2)); } })),
            Bird(Once("thrush", 3.4f, 8f, 75f, 0.4f, 16f, 45f, m => { float[] a = { 2300f, 3100f, 2700f }, b = { 2900f, 2100f }; for (int twice = 0; twice < 2; twice++) for (int i = 0; i < 3; i++) m.Chirp(0.05f + twice * 0.72f + i * 0.2f, 0.15f, a[i], a[(i + 1) % 3], 1f); for (int twice = 0; twice < 2; twice++) for (int i = 0; i < 2; i++) m.Chirp(1.8f + twice * 0.62f + i * 0.24f, 0.2f, b[i], b[i] * 1.12f, 0.9f); })), // everything twice
            Bird(Once("robin", 2.4f, 5f, 45f, 0.34f, 14f, 40f, m => { float[] hz = { 4200f, 3500f, 5100f, 3900f, 4600f }; float at = 0.05f; for (int i = 0; i < hz.Length; i++) { m.Chirp(at, 0.16f - 0.015f * i, hz[i], hz[i] * (i % 2 == 0 ? 0.82f : 1.2f), 1f - 0.16f * i); at += 0.3f + 0.05f * i; } })), // ends in the air
            Bird(Once("warbler", 1.7f, 6f, 60f, 0.36f, 12f, 36f, m => { float[] hz = { 4100f, 4100f, 3050f, 4100f }; for (int i = 0; i < 4; i++) m.Chirp(0.05f + 0.38f * i, 0.24f, hz[i], hz[i] * 0.97f, 1f); })), // high, high, low, high
        };
        static SoundVoice Bird(SoundVoice v) { v.shy = true; return v; }
        static SoundVoice() { Of("pipes").wind = true; Of("voices").shy = true; }

        /// <summary>By the layout's word for it; null when nobody knows it.</summary>
        public static SoundVoice Of(string name) { foreach (var v in All) if (v.name == name) return v; return null; }

        /// <summary>The birds, for a row that asks for "birds" and does not say which.</summary>
        public static readonly string[] Birds = { "wren", "thrush", "robin", "warbler" };

        /// <summary>For the tests: how many have been made.</summary>
        public static int Made { get { return made; } }
        static int made;

        /// <summary>The samples, the loudest at 0.9; the same ones each time.</summary>
        public float[] Make()
        {
            System.Threading.Interlocked.Increment(ref made); int seed = 11; foreach (char c in name) seed = seed * 31 + c & 0xffffff; var m = new Maker((int)Math.Round(seconds * Rate), goes, seed); how(m); return m.Done();
        }

        /// <summary>People far off: each says something, waits, and says something else. The mouth's shape is there, and no word.</summary>
        static void Murmur(Maker m)
        {
            float[] lows = { 105f, 128f, 186f, 212f }, first = { 420f, 560f, 700f, 340f, 480f }, second = { 1100f, 900f, 1250f, 1900f, 1500f };
            for (int who = 0; who < lows.Length; who++)
            {
                float at = who * 1.1f; while (at < 13.4f + who * 1.1f) { int says = 2 + (int)(m.Dice() * 5); for (int i = 0; i < says; i++) { int k = (int)(m.Dice() * 4.99f); float len = 0.13f + 0.2f * m.Dice(); m.Vowel(at, len, lows[who] * (1.12f - 0.05f * i), first[k], second[k], 0.5f + 0.5f * m.Dice()); at += len * 0.95f + 0.05f; } at += 0.5f + 1.6f * m.Dice(); }
            }
        }

        // ------------------------------------------------------------ how it is put together

        /// <summary>The bench it is made on. Times in seconds, pitches in Hz. `round`: what passes the end comes in again at the beginning.</summary>
        sealed class Maker
        {
            const double Turn = Math.PI * 2.0; readonly float[] d; readonly bool round; readonly Random rnd; readonly double length;
            public Maker(int n, bool round, int seed) { d = new float[n]; this.round = round; rnd = new Random(seed); length = n / (double)Rate; }
            public float Dice() { return (float)rnd.NextDouble(); }
            float Noise() { return (float)(rnd.NextDouble() * 2 - 1); }
            void Add(int i, float x) { if (i < d.Length) d[i] += x; else if (round) d[i % d.Length] += x; }
            /// <summary>The nearest pitch that fits into the round a whole number of times.</summary>
            double Fits(double hz) { return Math.Max(1.0, Math.Round(hz * length)) / length; }

            /// <summary>A pitch that holds, and swells `times` in the round by so much of itself.</summary>
            public void Tone(float hz, float loud, float swells, int times) { double w = Turn * Fits(hz) / Rate, s = Turn * times / d.Length, own = Dice() * Turn; for (int i = 0; i < d.Length; i++) d[i] += (float)(Math.Sin(w * i + own) * loud * (1 - swells * (0.5 + 0.5 * Math.Sin(s * i + own)))); }

            /// <summary>A pipe the wind blows: silent, speaking and silent again `times` in the round, with its breath in it.</summary>
            public void Blown(float hz, float loud, int times, float from)
            {
                double w = Turn * Fits(hz) / Rate, s = Turn * times / d.Length;
                for (int i = 0; i < d.Length; i++) { double b = 0.5 + 0.5 * Math.Sin(s * i + from * Turn); b *= b; d[i] += (float)((Math.Sin(w * i) + 0.34 * b * Math.Sin(3 * w * i) + 0.12 * b * Math.Sin(5 * w * i)) * b * loud); }
            }

            /// <summary>Air or water about a pitch; `narrow` 0 to 1 the closer to it. It has gone round once before it is written down, and so meets its own beginning.</summary>
            public void Air(float hz, float wide, float loud, float swells, int times)
            {
                var white = new float[d.Length]; for (int i = 0; i < white.Length; i++) white[i] = Noise(); float f = 2f * (float)Math.Sin(Math.PI * Math.Min(hz, Rate / 6f) / Rate), a = 0, b = 0; double s = Turn * times / d.Length, own = Dice() * Turn; float gain = loud * 1.2f;
                for (int k = 0; k < 2; k++) for (int i = 0; i < d.Length; i++) { a += f * b; float high = white[i] - a - wide * b; b += f * high; if (k == 1) d[i] += b * gain * (float)(1 - swells * (0.5 + 0.5 * Math.Sin(s * i + own))); }
            }

            /// <summary>Noise that is dead at once: wood on wood, a hammer's first touch.</summary>
            public void Knock(float at, float seconds, float cut, float loud) { int from = (int)(at * Rate), n = (int)(seconds * 6 * Rate); float low = 0, k = 1f - (float)Math.Exp(-Turn * cut / Rate); for (int i = 0; i < n; i++) { low += k * (Noise() - low); Add(from + i, low * loud * 1.6f * (float)Math.Exp(-i / (seconds * Rate)) * Math.Min(1f, i / 12f) * Math.Min(1f, (n - i) / 60f)); } }

            /// <summary>Struck, and left to ring: each pitch softer and sooner over than the one below. `fall`: seconds until the lowest is a third of itself.</summary>
            public void Ring(float at, float fall, float loud, params float[] hz)
            {
                int from = (int)(at * Rate), n = round ? (int)Math.Min(d.Length, fall * 7 * Rate) : d.Length - from;
                for (int k = 0; k < hz.Length; k++) { double w = Turn * hz[k] / Rate; float l = loud / (1f + 0.8f * k), dies = fall / (1f + 0.6f * k) * Rate; for (int i = 0; i < n; i++) Add(from + i, (float)(Math.Sin(w * i) * Math.Exp(-i / dies)) * l * Math.Min(1f, i / 30f)); }
            }

            /// <summary>A founder's bell: the hum an octave under, the note, a minor third, a fifth, the octave, and two above, each of them a pair that beats a little.</summary>
            public void Bell(float hz, float loud, float fall)
            {
                float[] of = { 0.5f, 1f, 1.2f, 1.5f, 2f, 2.67f, 4.1f }, much = { 0.35f, 1f, 0.45f, 0.25f, 0.5f, 0.2f, 0.12f }, lasts = { 1.2f, 1f, 0.6f, 0.45f, 0.4f, 0.22f, 0.1f }; Knock(0f, 0.006f, 4200f, 0.2f * loud);
                for (int k = 0; k < of.Length; k++) for (int two = 0; two < 2; two++) { double w = Turn * hz * of[k] * (two == 0 ? 1.0 : 1.0017) / Rate; float dies = fall * lasts[k] * Rate * 0.4f, l = loud * much[k] * (two == 0 ? 1f : 0.45f); for (int i = 0; i < d.Length; i++) Add(i, (float)(Math.Sin(w * i) * Math.Exp(-i / dies)) * l * Math.Min(1f, i / 40f)); }
            }

            /// <summary>Two edges that touch while it rings: the wasp in a cracked bell.</summary>
            public void Buzz(float at, float seconds, float hz, float beats, float loud) { int from = (int)(at * Rate), n = (int)(seconds * Rate); for (int i = 0; i < n; i++) { double t = i / (double)Rate, open = Math.Max(0.0, Math.Sin(Turn * beats * t)), x = Math.Sin(Turn * hz * 5 * t) + Math.Sin(Turn * hz * 7.3 * t); Add(from + i, (float)(x * open * open * loud * 0.5 * Math.Exp(-3 * t / seconds)) * Math.Min(1f, (n - i) / 200f)); } }

            public void Rattle(float at, float seconds, int many, float cut, float loud) { for (int i = 0; i < many; i++) Knock(at + seconds * Dice() * Dice(), 0.006f, cut * (0.7f + 0.6f * Dice()), loud * (0.4f + 0.6f * Dice())); }

            /// <summary>A pitch that slides as it dies: a wave in a hole in the rock.</summary>
            public void Slide(float at, float seconds, float hz, float to, float loud) { int from = (int)(at * Rate), n = (int)(seconds * Rate); double p = 0; for (int i = 0; i < n; i++) { float t = i / (float)n; p += Turn * (hz + (to - hz) * t) / Rate; Add(from + i, (float)(Math.Sin(p) + 0.3 * Math.Sin(2 * p)) * loud * (float)Math.Exp(-3.2f * t) * Math.Min(1f, i / 90f) * Math.Min(1f, (n - i) / 300f)); } }

            /// <summary>Noise about a pitch that comes and goes once: a brush drawn, water running off.</summary>
            public void Wash(float at, float seconds, float hz, float loud) { int from = (int)(at * Rate), n = (int)(seconds * Rate); float a = 0, b = 0, f = 2f * (float)Math.Sin(Math.PI * Math.Min(hz, Rate / 6f) / Rate); for (int i = 0; i < n; i++) { float t = i / (float)n; a += f * b; b += f * (Noise() - a - 0.9f * b); Add(from + i, b * loud * (t < 0.2f ? t / 0.2f : (float)Math.Pow(1f - (t - 0.2f) / 0.8f, 1.5))); } }

            /// <summary>A stroke of the saw: the same noise, cut into teeth.</summary>
            public void Rasp(float at, float seconds, float hz, float teeth, float loud) { int from = (int)(at * Rate), n = (int)(seconds * Rate); float a = 0, b = 0, f = 2f * (float)Math.Sin(Math.PI * hz / Rate); double p = 0; for (int i = 0; i < n; i++) { float t = i / (float)n; p += Turn * teeth * (0.6 + 0.8 * Math.Sin(Math.PI * t)) / Rate; a += f * b; b += f * (Noise() - a - 0.6f * b); Add(from + i, b * loud * (float)(Math.Sin(Math.PI * t) * (0.35 + 0.65 * Math.Max(0.0, Math.Sin(p))))); } }

            /// <summary>One beat of a loom: the treadle, the shuttle across, and the comb that beats it home.</summary>
            public void Loom(float at, float loud, float size) { Knock(at, 0.012f, 700f / size, 0.35f * loud); Wash(at + 0.12f, 0.2f, 2400f / size, 0.12f * loud); Knock(at + 0.32f, 0.007f, 3200f / size, 0.3f * loud); Ring(at + 0.55f, 0.05f, 0.8f * loud, 118f / size, 205f / size, 390f / size); Knock(at + 0.55f, 0.02f, 1200f / size, 0.8f * loud); }

            /// <summary>One whistle, from a pitch to a pitch.</summary>
            public void Chirp(float at, float seconds, float hz, float to, float loud) { int from = (int)(at * Rate), n = (int)(seconds * Rate); double p = 0; for (int i = 0; i < n; i++) { float t = i / (float)n; p += Turn * (hz + (to - hz) * t) / Rate; double e = Math.Sin(Math.PI * Math.Pow(t, 0.7)); Add(from + i, (float)((Math.Sin(p) + 0.12 * Math.Sin(2 * p)) * e * e) * loud); } }

            /// <summary>One open sound of a mouth: the notes of a throat, as loud as the mouth's two hollows let each through.</summary>
            public void Vowel(float at, float seconds, float hz, float one, float two, float loud)
            {
                int from = (int)(at * Rate), n = (int)(seconds * Rate);
                for (int k = 1; k <= 14; k++) { double f = hz * k, x = (f - one) / 130.0, y = (f - two) / 180.0; float l = loud * (float)(Math.Exp(-x * x) + 0.45 * Math.Exp(-y * y) + 0.03); if (l < 0.02f) continue; double p = 0; for (int i = 0; i < n; i++) { double t = i / (double)n; p += Turn * f * (1.04 - 0.08 * t) / Rate; Add(from + i, (float)(Math.Sin(p) * Math.Sin(Math.PI * t)) * l); } }
            }

            public float[] Done()
            {
                double mean = 0; foreach (float x in d) mean += x; mean /= d.Length; float most = 0.0001f; for (int i = 0; i < d.Length; i++) { d[i] -= (float)mean; most = Math.Max(most, Math.Abs(d[i])); } for (int i = 0; i < d.Length; i++) d[i] *= 0.9f / most;
                if (!round) for (int i = 0; i < 400 && i < d.Length; i++) { d[d.Length - 1 - i] *= i / 400f; if (i < 16) d[i] *= i / 16f; } return d;
            }
        }
    }

    /// <summary>One row of a layout's "voices": how it is heard, and when it is heard next. Nothing is made by asking it.</summary>
    public sealed class VoiceRow
    {
        public enum Does { Sleep, Goes, Begin }
        public SoundVoice of; public float low = 1f, high = 1f, near, reach, loud, least, most;
        /// <summary>It has a time between two; otherwise what goes on goes on, and what is struck waits for a hand where `hand` is so.</summary>
        public bool every, hand;
        public float next, until;

        /// <summary>What it does now. `due`: its hours and what it waits for are so. `dice` 0 to 1.</summary>
        public Does Look(float now, float distance, bool due, bool quiet, float dice)
        {
            if (!due || distance > reach) { until = 0f; next = Math.Max(next, now + 1f + 0.5f * least * dice); return Does.Sleep; }
            if (of.goes && !every) return quiet && of.shy ? Does.Sleep : Does.Goes;
            if (!of.goes && !every && hand) return Does.Sleep; if (now < until) return Does.Goes; if (now < next || quiet && of.shy) return Does.Sleep;
            until = now + of.seconds; next = until + least + (most - least) * dice; return Does.Begin;
        }

        /// <summary>How high this one is: just so, or somewhere between its two.</summary>
        public float Pitch(float dice) { return low + (high - low) * dice; }

        /// <summary>What a wall, a roof or the ground leaves of it, Hz. Under the same roof, a few steps off, nothing is in between.</summary>
        public static float Cut(bool through, bool below, bool roofed, float distance) { return through ? 520f : below ? 250f : roofed && distance > 7f ? 900f : 22000f; }

        /// <summary>How still a place of `r` metres has made the land about it, 0 to 1: all of it within, and the last sixth of the way there softly.</summary>
        public static float Still(float distance, float r) { float edge = Math.Max(1f, r * 0.17f), t = Math.Min(1f, Math.Max(0f, (r - distance) / edge)); return t * t * (3f - 2f * t); }
    }
}
