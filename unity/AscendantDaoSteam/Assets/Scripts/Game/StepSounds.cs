// The two grounds the recordings have no step for: sand, soft and hissing, and mud, low and sucking. Made by code, a few takes of each
// so that walking does not tick. Which ground is which follows what is painted there (Marks.cs, Mud.hlsl). -nosandsteps: as before.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    static class StepSounds
    {
        public static readonly bool Off = Route.Flag("-nosandsteps");
        const int Rate = 32000, Takes = 4;

        /// <summary>"sand", "mud" or null for the ground at a place on the terrain, by how much of rock and of bare earth is painted there.</summary>
        public static string Soft(Vector3 p, float rock, float bare)
        {
            string land = TileStreamer.HereId ?? ""; bool hot; float level = Waters.Over(p, out hot);
            // The banks, as they are painted: a fen's by any water, the jungle's and the wilds' by water above the sea (their coasts are sand).
            bool fen = land == "blackwindMarsh" || land == "ghostlightFens", wet = fen || (land == "venomJungle" || land == "southernWilds") && Mathf.Abs(level) >= 0.3f;
            if (wet && !hot && p.y - level > -0.1f && p.y - level < 0.6f) return "mud";
            if (rock > 0.5f) return null;
            // The desert is sand all over but for its two green grounds (mirageSands.json: the oasis, and where the jungle's rain reaches).
            if (land == "mirageSands") return Within(p, 6518f, -3610f, 330f, 300f) || Within(p, 6300f, -4060f, 2300f, 190f) ? null : "sand";
            // Elsewhere the beach: bare ground just over the sea, in the lands that have one. A road through low fields is bare and low too, and is earth.
            bool shore = land == "leviathanCoast" || land == "thousandIsles" || land == "southernWilds" || land == "venomJungle";
            return shore && bare > 0.5f && p.y > 0.05f && p.y < 1.9f ? "sand" : null;
        }

        static bool Within(Vector3 p, float east, float north, float we, float ns) { return Mathf.Abs(-p.x - east) < we && Mathf.Abs(-p.z - north) < ns; }

        /// <summary>The takes, by the names the steps are asked for: step-sand-0, step-mud-0 and on.</summary>
        public static void Into(Dictionary<string, AudioClip> named)
        {
            for (int i = 0; i < Takes; i++) { Keep(named, "step-sand-" + i, Sand(new System.Random(31 + i))); Keep(named, "step-mud-" + i, Mud(new System.Random(67 + i))); }
        }

        static void Keep(Dictionary<string, AudioClip> named, string name, float[] d)
        {
            if (named.ContainsKey(name)) return; // a recording, should one come, goes first
            float most = 0.0001f; foreach (var x in d) most = Math.Max(most, Math.Abs(x)); for (int i = 0; i < d.Length; i++) d[i] *= 0.5f / most;
            for (int i = 0; i < 64; i++) d[d.Length - 1 - i] *= i / 64f;
            var c = AudioClip.Create(name, d.Length, 1, Rate, false); c.SetData(d, 0); named[name] = c;
        }

        static float Noise(System.Random r) { return (float)(r.NextDouble() * 2 - 1); }
        static float Part(float cut) { return 1f - (float)Math.Exp(-2 * Math.PI * cut / Rate); }

        /// <summary>A hiss of grains: noise between two pitches, swelling softly and dying, never quite even.</summary>
        static float[] Sand(System.Random r)
        {
            var d = new float[(int)(Rate * (0.2f + 0.06f * (float)r.NextDouble()))]; float top = Part(4200f + 1400f * (float)r.NextDouble()), under = Part(1100f), a = 0f, b = 0f, grain = 1f;
            for (int i = 0; i < d.Length; i++)
            {
                float t = i / (float)d.Length; a += top * (Noise(r) - a); b += under * (a - b); if (i % 96 == 0) grain = 0.55f + 0.45f * (float)r.NextDouble();
                d[i] = (a - b) * grain * (t < 0.22f ? t / 0.22f : (float)Math.Pow(1f - (t - 0.22f) / 0.78f, 2.2));
            }
            return d;
        }

        /// <summary>A dull press into it, and after it the foot drawn out: a small tone that climbs, with wet noise on it.</summary>
        static float[] Mud(System.Random r)
        {
            var d = new float[(int)(Rate * 0.34f)]; float soft = Part(380f + 120f * (float)r.NextDouble()), a = 0f, b = 0f, phase = 0f;
            float from = 90f + 40f * (float)r.NextDouble(), to = 260f + 110f * (float)r.NextDouble(), at = 0.09f + 0.04f * (float)r.NextDouble();
            for (int i = 0; i < d.Length; i++)
            {
                float s = i / (float)Rate; a += soft * (Noise(r) - a); b += soft * (a - b);
                d[i] = b * 3f * Math.Min(1f, s / 0.008f) * (float)Math.Exp(-s * 24f);
                float u = (s - at) / 0.16f; if (u <= 0f || u >= 1f) continue;
                phase += 2f * (float)Math.PI * Mathf.Lerp(from, to, u * u) / Rate; float swell = (float)Math.Sin(Math.PI * u);
                d[i] += swell * swell * (0.35f * (float)Math.Sin(phase) + 1.2f * b);
            }
            return d;
        }
    }
}
