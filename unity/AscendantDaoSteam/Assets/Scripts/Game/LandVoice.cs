// The voices of the lands, made by code: nobody has recorded any, and the project has none (docs: prep/home-and-sound.md).
// Plain sums and no Unity, so they can be made off the main thread and measured without the game
// (prep/home-and-sound/check-voices.mjs reads this very file). Each voice is a class of its own seed: the same every time.
using System;

namespace AscendantDao.Game
{
    public sealed class LandVoice
    {
        public const int Rate = 22050;
        double seed = 1;

        /// <summary>One voice by its name, loudest at 0.9, still at its first and last sample. A name ending in "-loop" closes on itself.</summary>
        public double[] Make(string name)
        {
            double[] d;
            switch (name)
            {
                case "frog": seed = 11; d = Frog(); break;
                case "drip": seed = 12; d = Drip(); break;
                case "hammer": seed = 13; d = Hammer(); break;
                case "creak": seed = 14; d = Creak(); break;
                case "clank": seed = 15; d = Struck(2.2, 0.02, 612, 987, 1433, 3.2); break;
                case "bell": seed = 16; d = Struck(4.0, 0.02, 196, 392.7, 471, 0.9); break;
                case "stone": seed = 17; d = Struck(2.6, 0.01, 1046, 2794, 5230, 1.8); break;
                case "crack": seed = 18; d = Crack(); break;
                case "vent": seed = 19; d = Vent(); break;
                case "knock": seed = 20; d = Knock(); break;
                case "hush": seed = 21; d = Hush(); break;
                case "call": seed = 22; d = Call(); break;
                case "insects-loop": seed = 23; d = Insects(); break;
                case "slough-loop": seed = 25; d = Slough(); break;
                case "spirit-loop": seed = 26; d = Spirit(); break;
                default: seed = 24; d = Surf(); break;
            }
            return Level(d, name.EndsWith("-loop"));
        }

        double Noise() { seed = (seed * 16807.0) % 2147483647.0; return seed / 1073741823.5 - 1.0; }

        double[] Level(double[] d, bool loop)
        {
            // Half a thousandth of a second in, so a blow keeps its stroke; a hundredth out.
            int rise = 12, edge = 220; if (!loop) { for (int i = 0; i < rise; i++) d[i] = d[i] * i / rise; for (int i = 0; i < edge; i++) d[d.Length - 1 - i] = d[d.Length - 1 - i] * i / edge; }
            double top = 0.0001; for (int i = 0; i < d.Length; i++) top = Math.Max(top, Math.Abs(d[i]));
            for (int i = 0; i < d.Length; i++) d[i] = d[i] * 0.9 / top;
            return d;
        }

        /// <summary>Noise below `cut`, made half a second too long and laid over its own beginning, so that it goes round.</summary>
        double[] Round(double seconds, double cut)
        {
            int n = (int)Math.Floor(seconds * Rate); int lap = 11025; double[] d = new double[n + lap]; double low = 0, low2 = 0, k = 1 - Math.Exp(-2 * Math.PI * cut / Rate);
            for (int i = 0; i < d.Length; i++) { low += k * (Noise() - low); low2 += k * (low - low2); d[i] = low2; }
            double[] o = new double[n]; for (int i = 0; i < n; i++) { double a = i < lap ? 1.0 * i / lap : 1; o[i] = d[i] * a + (i < lap ? d[n + i] * (1 - a) : 0); }
            return o;
        }

        /// <summary>Two or three croaks: a low note chopped thirty times a second.</summary>
        double[] Frog()
        {
            double[] d = new double[24000]; double ph = 0;
            for (int i = 0; i < d.Length; i++)
            {
                double t = 1.0 * i / Rate, c = t % 0.36, on = c < 0.24 ? Math.Sin(c / 0.24 * Math.PI) : 0; ph += 2 * Math.PI * (210 + 60 * c) / Rate;
                double chop = Math.Pow(Math.Max(0, Math.Sin(2 * Math.PI * 31 * t)), 2); d[i] = on * chop * (Math.Sin(ph) + 0.6 * Math.Sin(2 * ph) + 0.35 * Math.Sin(5 * ph));
            }
            return d;
        }

        /// <summary>One drop into standing water, and the rock giving it back three times.</summary>
        double[] Drip()
        {
            double[] d = new double[44100]; double ph = 0; double[] one = new double[3300];
            for (int i = 0; i < one.Length; i++) { double t = 1.0 * i / Rate; ph += 2 * Math.PI * (900 + 5200 * t) / Rate; one[i] = Math.Sin(ph) * Math.Exp(-t * 34); }
            for (int e = 0; e < 4; e++) { int at = 100 + (int)Math.Floor(e * 0.31 * Rate); double loud = Math.Pow(0.42, e); for (int i = 0; i < one.Length; i++) d[at + i] += one[i] * loud; }
            return d;
        }

        /// <summary>A smith at the anvil some way off: three blows, the last one let ring.</summary>
        double[] Hammer()
        {
            double[] d = new double[48000];
            for (int b = 0; b < 3; b++)
            {
                int at = (int)Math.Floor(b * 0.52 * Rate) + 60; double die = b == 2 ? 3.2 : 8;
                for (int i = 0; at + i < d.Length; i++) { double t = 1.0 * i / Rate; d[at + i] += Math.Exp(-t * die) * (0.6 * Math.Sin(2 * Math.PI * 1180 * t) + 0.4 * Math.Sin(2 * Math.PI * 1873 * t) + 0.25 * Math.Sin(2 * Math.PI * 2961 * t)) + Noise() * Math.Exp(-t * 160) * 0.7; }
            }
            return Far(d, 2600);
        }

        /// <summary>Rope and timber taking the strain.</summary>
        double[] Creak()
        {
            double[] d = new double[52000]; double ph = 0;
            for (int i = 0; i < d.Length; i++)
            {
                double u = 1.0 * i / d.Length, a = Math.Pow(Math.Sin(u * Math.PI), 1.5) * (0.55 + 0.45 * Math.Sin(u * 21)); ph += (74 + 46 * Math.Sin(u * 5.1) + 10 * Math.Sin(u * 37)) / Rate;
                double saw = ph % 1.0 * 2 - 1; d[i] = a * (Math.Pow(Math.Abs(saw), 4) * (saw < 0 ? -1 : 1) + Noise() * 0.2 * Math.Abs(saw));
            }
            return Far(d, 1500);
        }

        /// <summary>Something struck and let ring: three notes, each dying sooner than the one below it.</summary>
        double[] Struck(double seconds, double hit, double a, double b, double c, double die)
        {
            double[] d = new double[(int)Math.Floor(seconds * Rate)];
            for (int i = 0; i < d.Length; i++)
            {
                double t = 1.0 * i / Rate, w = 2 * Math.PI * t; d[i] = Math.Exp(-t * die) * (Math.Sin(w * a) + 0.3 * Math.Sin(w * a * 1.004)) + 0.55 * Math.Exp(-t * die * 1.9) * Math.Sin(w * b) + 0.35 * Math.Exp(-t * die * 3.4) * Math.Sin(w * c) + Noise() * 0.5 * Math.Exp(-t / hit * 2);
                d[i] = d[i] * Math.Min(1, (d.Length - i) / 8000.0);
            }
            return d;
        }

        /// <summary>Ice, or a great branch, letting go: a sharp report and what it wakes.</summary>
        double[] Crack()
        {
            double[] d = new double[38000]; double low = 0;
            for (int i = 0; i < d.Length; i++) { double t = 1.0 * i / Rate; low += 0.06 * (Noise() - low); d[i] = Noise() * Math.Exp(-t * 75) + Math.Sin(2 * Math.PI * (90 + 700 * Math.Exp(-t * 22)) * t) * Math.Exp(-t * 9) * 0.6 + low * 3 * Math.Exp(-t * 3.2); }
            return d;
        }

        /// <summary>Steam let out of the ground.</summary>
        double[] Vent()
        {
            double[] d = new double[60000]; double a = 0, b = 0;
            for (int i = 0; i < d.Length; i++) { double u = 1.0 * i / d.Length, n = Noise(); a += 0.5 * (n - a); b += 0.05 * (n - b); d[i] = (u < 0.08 ? u / 0.08 : Math.Pow(1 - (u - 0.08) / 0.92, 2.2)) * ((a - b) + b * 2); }
            return d;
        }

        /// <summary>One bamboo against another, twice and once more.</summary>
        double[] Knock()
        {
            double[] d = new double[22050];
            for (int k = 0; k < 3; k++)
            {
                int at = 100 + (int)Math.Floor((k == 0 ? 0 : k == 1 ? 0.17 : 0.52) * Rate); double f = k == 1 ? 430 : 385, loud = k == 1 ? 0.6 : 1;
                for (int i = 0; at + i < d.Length; i++) { double t = 1.0 * i / Rate; d[at + i] += loud * Math.Exp(-t * 26) * (Math.Sin(2 * Math.PI * f * t) + 0.4 * Math.Sin(2 * Math.PI * f * 2.7 * t) * Math.Exp(-t * 40)); }
            }
            return d;
        }

        /// <summary>A breath with almost a voice in it, gone before it says anything.</summary>
        double[] Hush()
        {
            double[] d = new double[72000]; double a = 0, b = 0, f = 0;
            for (int i = 0; i < d.Length; i++)
            {
                double u = 1.0 * i / d.Length; f = 2 * Math.Sin(Math.PI * (430 + 210 * Math.Sin(u * 9) + 90 * Math.Sin(u * 23)) / Rate); a += f * b; b += f * (Noise() - a - 0.13 * b);
                d[i] = b * Math.Pow(Math.Sin(u * Math.PI), 2) * (0.6 + 0.4 * Math.Sin(u * 31));
            }
            return d;
        }

        /// <summary>Something large, a long way off among trees.</summary>
        double[] Call()
        {
            double[] d = new double[50000]; double ph = 0;
            for (int i = 0; i < d.Length; i++)
            {
                double u = 1.0 * i / d.Length; ph += 2 * Math.PI * (96 + 58 * Math.Sin(Math.Min(1, u * 1.5) * Math.PI) + 3 * Math.Sin(u * 90)) / Rate;
                d[i] = Math.Pow(Math.Sin(u * Math.PI), 0.8) * (Math.Sin(ph) + 0.5 * Math.Sin(2 * ph) + 0.3 * Math.Sin(3 * ph) + 0.1 * Noise());
            }
            return Far(d, 520);
        }

        /// <summary>Insects, many and near: two thin notes, each beating at its own pace, going round without a seam.</summary>
        double[] Insects()
        {
            int n = 6 * Rate; double[] air = Round(6, 7000); double[] d = new double[n];
            for (int i = 0; i < n; i++)
            {
                double u = 1.0 * i / n, w = 2 * Math.PI * u; double one = 0.5 + 0.5 * Math.Sin(w * 126), two = 0.5 + 0.5 * Math.Sin(w * 171), slow = 0.75 + 0.25 * Math.Sin(w * 2);
                d[i] = slow * (Math.Sin(w * 26400) * one * one * 0.5 + Math.Sin(w * 31800) * two * two * 0.35) + air[i] * 0.6 * one;
            }
            return d;
        }

        /// <summary>Marsh water, thick and slow: now and then a fat bubble coming up, and the water lapping lazily under it, going round without a seam.</summary>
        double[] Slough()
        {
            int n = 12 * Rate; double[] lap = Round(12, 420); double[] d = new double[n];
            for (int i = 0; i < n; i++) { double u = 1.0 * i / n, swell = Math.Max(0, Math.Sin(2 * Math.PI * 5 * u + 2 * Math.Sin(2 * Math.PI * 2 * u))); d[i] = lap[i] * (0.25 + 1.6 * swell * swell); }
            for (int b = 0; b < 17; b++)
            {
                int at = (int)Math.Floor((b + 0.8 * Math.Abs(Noise())) * n / 17); double from = 80 + 70 * Math.Abs(Noise()), loud = 0.25 + 0.4 * Math.Abs(Noise()), seconds = 0.1 + 0.12 * Math.Abs(Noise()), ph = 0;
                int len = (int)Math.Floor(seconds * Rate);
                for (int i = 0; i < len; i++) { double u = 1.0 * i / len; ph += 2 * Math.PI * from * (1 + 1.4 * u * u) / Rate; d[(at + i) % n] += loud * Math.Sin(ph) * Math.Min(1, u * 6) * Math.Pow(1 - u, 1.5); }
            }
            return d;
        }

        /// <summary>Spirit water: a clear ring in it now and then, soft to come and long to go, going round without a seam.</summary>
        double[] Spirit()
        {
            int n = 14 * Rate; double[] d = new double[n];
            for (int b = 0; b < 7; b++)
            {
                double hz = b % 3 == 0 ? 1318.5 : b % 3 == 1 ? 1760 : 1975.5; int at = (int)Math.Floor((b + 0.6 * Math.Abs(Noise())) * n / 7), len = (int)Math.Floor(3.2 * Rate); double loud = 0.5 + 0.5 * Math.Abs(Noise());
                for (int i = 0; i < len; i++) { double t = 1.0 * i / Rate, fade = Math.Min(1, t / 0.12) * Math.Exp(-t * 1.5) * (1 - 1.0 * i / len); d[(at + i) % n] += loud * fade * (Math.Sin(2 * Math.PI * hz * t) + 0.6 * Math.Sin(2 * Math.PI * (hz + 2.3) * t) + 0.15 * Math.Sin(2 * Math.PI * hz * 2.76 * t)); }
            }
            return d;
        }

        /// <summary>The sea on its own shore: two swells, unlike, going round without a seam.</summary>
        double[] Surf()
        {
            double[] low = Round(14, 260), wash = Round(14, 1900), hiss = Round(14, 6000); double[] d = new double[low.Length];
            for (int i = 0; i < d.Length; i++)
            {
                double t = 2.0 * i / d.Length, w = t % 1.0, big = t < 1 ? 1 : 0.72, swell = big * (w < 0.35 ? Math.Pow(w / 0.35, 2) : Math.Exp(-(w - 0.35) * 5.5)); if (w > 0.9) swell = swell * (1 - w) / 0.1;
                d[i] = low[i] * 5 * (0.4 + swell) + wash[i] * 1.6 * swell + hiss[i] * 0.5 * swell * (w > 0.35 ? 1 : 0.4);
            }
            return d;
        }

        /// <summary>Heard from far off: what is above `cut` is lost on the way.</summary>
        double[] Far(double[] d, double cut) { double low = 0, k = 1 - Math.Exp(-2 * Math.PI * cut / Rate); for (int i = 0; i < d.Length; i++) { low += k * (d[i] - low); d[i] = low; } return d; }
    }
}
