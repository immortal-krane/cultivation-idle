// The sounds of the work, made by code: a pick on rock, an axe in wood, iron ringing, a quench, a float going under. The sound pack has
// none of these (Soundscape.cs has footsteps, cloth and blows). Each is made the first time it is heard and kept. Where the list of
// recordings has one (SoundBook.cs), that is heard instead; these remain for a line that is taken out, or not in yet.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class HandSound
    {
        public enum Of { Rock, Crack, Wood, Split, Snip, Rustle, Ring, Hiss, Plop, Splash, Blow, Reel, Tap, Chime, Flute }

        const int Rate = 32000;
        static readonly Dictionary<Of, AudioClip> kept = new Dictionary<Of, AudioClip>();
        static AudioSource source;
        static System.Random rnd;

        public static void Play(Of what, float loud, float pitch = 1f)
        {
            if (Application.isBatchMode || SoundBook.Hand(what.ToString(), loud, pitch)) return;
            if (source == null) { source = new GameObject("Hand sounds").AddComponent<AudioSource>(); source.playOnAwake = false; source.spatialBlend = 0f; UnityEngine.Object.DontDestroyOnLoad(source.gameObject); }
            source.pitch = pitch * UnityEngine.Random.Range(0.95f, 1.05f); source.PlayOneShot(Clip(what), loud * UnityEngine.Random.Range(0.85f, 1f));
        }

        /// <summary>A note of the flute, just at its pitch: a tune is not out of tune by chance.</summary>
        public static void Note(float pitch, float loud = 0.55f)
        {
            if (Application.isBatchMode) return; if (piper == null) { piper = new GameObject("Flute sound").AddComponent<AudioSource>(); piper.playOnAwake = false; piper.spatialBlend = 0f; UnityEngine.Object.DontDestroyOnLoad(piper.gameObject); }
            piper.Stop(); piper.pitch = pitch; piper.clip = Clip(Of.Flute); piper.volume = loud; piper.Play();
        }
        static AudioSource piper;

        /// <summary>Made before it is wanted, as the work is begun, so that no stroke waits for it.</summary>
        public static void Ready(params Of[] all) { if (!Application.isBatchMode) foreach (var o in all) { SoundBook.ReadyHand(o.ToString()); Clip(o); } }

        internal static AudioClip Clip(Of what)
        {
            AudioClip c; if (kept.TryGetValue(what, out c) && c != null) return c;
            var d = Make(what); c = AudioClip.Create("hand-" + what, d.Length, 1, Rate, false); c.SetData(d, 0); return kept[what] = c;
        }

        /// <summary>The samples, loudest at 0.9.</summary>
        public static float[] Make(Of what)
        {
            rnd = new System.Random(7 + (int)what); float[] d;
            switch (what)
            {
                case Of.Rock: d = Mix(0.35f, Knock(0.09f, 4200f, 1f), Bell(0.3f, 0.35f, 2350f, 3710f, 5230f)); break;
                case Of.Crack: d = Mix(0.7f, Knock(0.2f, 1900f, 1f), Scatter(0.6f, 14, 2600f, 0.7f), Bell(0.2f, 0.2f, 2100f, 3300f)); break;
                case Of.Wood: d = Mix(0.35f, Knock(0.05f, 1500f, 0.8f), Bell(0.16f, 1f, 190f, 310f, 520f)); break;
                case Of.Split: d = Mix(0.6f, Knock(0.12f, 2400f, 1f), Bell(0.2f, 0.8f, 160f, 270f), Scatter(0.35f, 9, 1700f, 0.6f)); break;
                case Of.Snip: d = Mix(0.18f, Hush(0.13f, 5200f, 0.02f, 0.8f), Bell(0.08f, 0.15f, 4100f, 6200f)); break;
                case Of.Rustle: d = Mix(0.5f, Hush(0.45f, 3000f, 0.15f, 0.8f), Scatter(0.4f, 10, 3400f, 0.3f)); break;
                case Of.Ring: d = Mix(1.4f, Knock(0.03f, 5000f, 0.6f), Bell(1.2f, 1f, 1180f, 1870f, 2960f, 4330f, 5810f)); break;
                case Of.Hiss: d = Mix(1.6f, Hush(1.5f, 4800f, 0.04f, 1f), Scatter(1.3f, 26, 900f, 0.35f)); break;
                case Of.Plop: d = Mix(0.3f, Drop(0.16f, 380f, 900f, 1f), Hush(0.12f, 2600f, 0.01f, 0.25f)); break;
                case Of.Splash: d = Mix(0.8f, Hush(0.7f, 2100f, 0.03f, 1f), Scatter(0.6f, 12, 1100f, 0.5f), Drop(0.2f, 300f, 640f, 0.5f)); break;
                case Of.Blow: d = Mix(0.9f, Hush(0.85f, 700f, 0.3f, 1f), Scatter(0.8f, 16, 2300f, 0.25f)); break;
                case Of.Reel: d = Mix(0.4f, Hush(0.36f, 1700f, 0.12f, 0.5f), Scatter(0.34f, 7, 2500f, 0.4f)); break;
                case Of.Tap: d = Mix(0.16f, Knock(0.03f, 2600f, 0.8f), Bell(0.1f, 0.5f, 620f, 1130f)); break;
                case Of.Flute: d = Mix(1.5f, Hush(1.3f, 2400f, 0.06f, 0.1f), Pipe(1.45f, 587f)); break;
                default: d = Mix(1.5f, Bell(1.4f, 1f, 880f, 1320f, 1760f, 2640f)); break;
            }
            float most = 0.0001f; foreach (var x in d) most = Math.Max(most, Math.Abs(x)); for (int i = 0; i < d.Length; i++) d[i] *= 0.9f / most;
            for (int i = 0; i < 64 && i < d.Length; i++) d[d.Length - 1 - i] *= i / 64f; return d;
        }

        static float Noise() { return (float)(rnd.NextDouble() * 2 - 1); }

        static float[] Mix(float seconds, params float[][] parts) { var d = new float[(int)(seconds * Rate)]; foreach (var p in parts) for (int i = 0; i < p.Length && i < d.Length; i++) d[i] += p[i]; return d; }

        /// <summary>Noise kept below `cut`, dying away at once.</summary>
        static float[] Knock(float seconds, float cut, float loud) { var d = new float[(int)(seconds * 4 * Rate)]; float low = 0, k = 1f - (float)Math.Exp(-2 * Math.PI * cut / Rate); for (int i = 0; i < d.Length; i++) { low += k * (Noise() - low); d[i] = low * loud * (float)Math.Exp(-i / (seconds * Rate) * 1.6f) * 1.6f; } return d; }

        /// <summary>Noise about a pitch, swelling for `rise` of its length and falling after.</summary>
        static float[] Hush(float seconds, float pitch, float rise, float loud)
        {
            var d = new float[(int)(seconds * Rate)]; float a = 0, b = 0, f = 2f * (float)Math.Sin(Math.PI * Math.Min(pitch, Rate / 6f) / Rate);
            for (int i = 0; i < d.Length; i++) { float t = i / (float)d.Length; a += f * b; b += f * (Noise() - a - 0.9f * b); d[i] = b * loud * (t < rise ? t / rise : (float)Math.Pow(1f - (t - rise) / (1f - rise), 1.8)); } return d;
        }

        static float[] Bell(float seconds, float loud, params float[] pitches)
        {
            var d = new float[(int)(seconds * Rate)];
            for (int k = 0; k < pitches.Length; k++) { double w = 2 * Math.PI * pitches[k] / Rate; float l = loud / (1f + 0.7f * k), fall = 4.5f + 1.8f * k; for (int i = 0; i < d.Length; i++) d[i] += (float)Math.Sin(w * i) * l * (float)Math.Exp(-fall * i / d.Length) * Math.Min(1f, i / 40f); } return d;
        }

        /// <summary>A pipe that is blown: it comes up at once, holds, trembles a little, and is let go.</summary>
        static float[] Pipe(float seconds, float pitch)
        {
            var d = new float[(int)(seconds * Rate)]; double at = 0;
            for (int i = 0; i < d.Length; i++) { float s = i / (float)Rate, left = seconds - s; at += 2 * Math.PI * pitch * (1 + 0.004 * Math.Sin(2 * Math.PI * 5.2 * s) * Math.Min(1f, s * 2f)) / Rate; d[i] = (float)(Math.Sin(at) + 0.28 * Math.Sin(2 * at) + 0.09 * Math.Sin(3 * at)) * Math.Min(1f, s / 0.05f) * Math.Min(1f, left / 0.5f); }
            return d;
        }

        /// <summary>A pitch that slides, as a bubble's does.</summary>
        static float[] Drop(float seconds, float from, float to, float loud) { var d = new float[(int)(seconds * Rate)]; double at = 0; for (int i = 0; i < d.Length; i++) { float t = i / (float)d.Length; at += 2 * Math.PI * (from + (to - from) * t * t) / Rate; d[i] = (float)Math.Sin(at) * loud * (float)Math.Exp(-4 * t) * Math.Min(1f, i / 80f); } return d; }

        /// <summary>Small knocks one after another: crumbs falling, a fire's crackle, water running off.</summary>
        static float[] Scatter(float seconds, int many, float cut, float loud) { var d = new float[(int)(seconds * Rate)]; for (int n = 0; n < many; n++) { var k = Knock(0.006f + 0.01f * (float)rnd.NextDouble(), cut * (0.6f + 0.8f * (float)rnd.NextDouble()), loud * (0.3f + 0.7f * (float)rnd.NextDouble())); int at = (int)(Math.Pow(rnd.NextDouble(), 1.4) * d.Length); for (int i = 0; i < k.Length && at + i < d.Length; i++) d[at + i] += k[i]; } return d; }
    }
}
