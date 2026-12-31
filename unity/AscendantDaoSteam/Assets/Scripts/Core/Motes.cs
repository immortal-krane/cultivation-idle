// Small lights and light things of a place, as arithmetic: moths that settle on whoever sits still, lamps whose flames lean to whoever comes,
// a light that runs along a ridge from cap to cap, down that goes with the wind, fire on the tips of pines. The layout names them ("motes" in a
// place's run, docs/world-plan/improve/CLIENT.md); School.Motes.cs draws them all as one mesh. No Unity in here; unity/Core.Tests/MotesTests.cs.
using System;

namespace AscendantDao.Game
{
    /// <summary>One of them: where its foot is and where its tip, and how bright it is, 0 to 1. At `size` 0 it is not to be seen.</summary>
    public struct Mote { public float x, y, z, tx, ty, tz, light, size; }

    public static class Motes
    {
        public enum How { Settle, Lean, Run, Blow, Tips }
        const float Round = (float)(Math.PI * 2.0);

        public static bool Known(string word, out How how)
        {
            how = How.Settle; foreach (How h in Enum.GetValues(typeof(How))) if (string.Equals(h.ToString(), word, StringComparison.OrdinalIgnoreCase)) { how = h; return true; } return false;
        }
        /// <summary>A number of its own for each, 0 to 1, always the same.</summary>
        public static float Own(int i, int which) { unchecked { uint h = (uint)i * 2654435761u + (uint)which * 40503u + 7u; h ^= h >> 15; h *= 2246822519u; h ^= h >> 13; return (h & 0xffff) / 65536f; } }
        static float Sin(double a) { return (float)Math.Sin(a); }
        static float Cos(double a) { return (float)Math.Cos(a); }
        static float Unit(float v) { return v < 0f ? 0f : v > 1f ? 1f : v; }
        static float Soft(float t) { t = Unit(t); return t * t * (3f - 2f * t); }

        // ------------------------------------------------------------ what settles

        /// <summary>The first is down after so long of keeping still, and then one after another.</summary>
        public const float First = 5f, Next = 0.7f;
        /// <summary>How far the `i`th has come to them, 0 to 1, when they have kept still for `calm` seconds.</summary>
        public static float Down(int i, float calm) { return Soft((calm - First - i * Next) / 3f); }
        /// <summary>The same as `calm`, a step further. Whoever moves has lost them in under two seconds.</summary>
        public static float Calm(float calm, float pace, bool near, int n, float dt) { float all = First + n * Next + 3f; return near && pace < 0.15f ? Math.Min(all, calm + dt) : Math.Max(0f, Math.Min(calm, all) - all * dt / 1.8f); }
        /// <summary>From its round about the middle (0, 0, 0) to its place on somebody who stands at (x, y, z) and is `tall`.</summary>
        public static Mote Settle(int i, double t, float wide, float up, float down, float x, float y, float z, float tall)
        {
            float a = Own(i, 0) * Round, r = (0.35f + 0.65f * Own(i, 1)) * wide; double w = t * (0.12 + 0.1 * Own(i, 2)) * (i % 2 == 0 ? 1 : -1) + a;
            float fx = Cos(w) * r + 0.5f * Sin(t * 1.7 + a), fz = Sin(w) * r + 0.5f * Cos(t * 1.3 + a), fy = up + 0.6f * Sin(t * 0.9 + a * 3f) + 0.9f * Own(i, 3);
            float b = Own(i, 4) * Round, h = tall * (0.38f + 0.6f * Own(i, 5)), skin = h > tall * 0.86f ? 0.12f : 0.24f; // the head is narrower than the shoulders
            float sx = x + Cos(b) * skin, sz = z + Sin(b) * skin, sy = y + h, beat = (0.35f + 0.65f * Math.Abs(Sin(t * 9.0 + a))) * (1f - down) + down * (0.5f + 0.5f * Sin(t * 0.8 + a));
            var m = new Mote { x = fx + (sx - fx) * down, y = fy + (sy - fy) * down, z = fz + (sz - fz) * down, size = 1f, light = 0.35f }; m.tx = m.x + Cos(b) * 0.04f; m.ty = m.y + 0.03f + 0.05f * beat; m.tz = m.z + Sin(b) * 0.04f; return m;
        }

        // ------------------------------------------------------------ what leans

        /// <summary>The most a flame bends over, in radians, and from how far off it begins to.</summary>
        public const float Most = 0.8f, From = 9f;
        /// <summary>A flame `tall` metres high at (x, y, z), and somebody at (px, pz). Nobody: it stands up.</summary>
        public static Mote Lean(int i, double t, float x, float y, float z, float tall, bool anybody, float px, float pz)
        {
            float dx = px - x, dz = pz - z, d = (float)Math.Sqrt(dx * dx + dz * dz), a = anybody && d > 0.05f ? Most * Soft((From - d) / (From - 1f)) : 0f, own = Own(i, 0) * Round, flick = 0.06f * Sin(t * 7.0 + own) + 0.04f * Sin(t * 11.3 + own * 2f);
            float over = Sin(a) * tall, ux = d > 0.05f ? dx / d : 0f, uz = d > 0.05f ? dz / d : 0f;
            return new Mote { x = x, y = y, z = z, tx = x + ux * over + flick * 0.15f * tall, ty = y + Cos(a) * tall * (1f + flick), tz = z + uz * over - flick * 0.12f * tall, light = 0.85f + flick, size = 1f };
        }
        /// <summary>The seat of the `i`th of `n` round a square room `half` from its middle to each wall.</summary>
        public static void Seat(int i, int n, float half, out float x, out float z)
        {
            float s = (i + 0.5f) / Math.Max(1, n) * 4f; int side = (int)s % 4; float along = ((s - (int)s) * 2f - 1f) * half * 0.94f;
            x = side == 0 ? along : side == 1 ? half : side == 2 ? -along : -half; z = side == 0 ? -half : side == 1 ? along : side == 2 ? half : -along;
        }

        // ------------------------------------------------------------ what runs

        /// <summary>
        /// How bright a cap `s` metres along the way is: the light goes along at `pace`, one behind the other every `apart` metres, so that whoever comes
        /// late finds the next. It comes up at once and goes out over `tail` metres.
        /// </summary>
        public static float Lit(double t, float s, float pace, float apart, float tail)
        {
            double head = t * pace - s; float behind = (float)(head - Math.Floor(head / apart) * apart), ahead = apart - behind; return ahead < 1.2f ? 1f - ahead / 1.2f : Math.Max(0f, 1f - behind / Math.Max(1f, tail));
        }

        // ------------------------------------------------------------ what blows

        /// <summary>A tuft that comes over the place with the wind (wx, wz: which way, of length 1) and is gone at the far edge, `wide` either way. `gone`: how many metres the wind has blown.</summary>
        public static Mote Blow(int i, double t, double gone, float wide, float up, float wx, float wz)
        {
            float own = Own(i, 0); double run = gone * (0.8f + 0.4f * Own(i, 1)) / (2.0 * wide) + own; float k = (float)(run - Math.Floor(run)), along = (k * 2f - 1f) * wide, side = (Own(i, 2) * 2f - 1f) * wide * 0.7f + 0.4f * Sin(t * 0.7 + own * 9f);
            float fy = up * (0.3f + 0.9f * Own(i, 3)) + 0.35f * Sin(t * (0.6 + own) + own * 7f), ends = Math.Min(1f, Math.Min(k, 1f - k) * 8f);
            var m = new Mote { x = wx * along - wz * side, y = Math.Max(0.05f, fy), z = wz * along + wx * side, light = 0f, size = ends }; double roll = gone * 0.8 + own * 6.0; m.tx = m.x + 0.05f * Cos(roll); m.ty = m.y + 0.05f * Sin(roll); m.tz = m.z + 0.02f; return m;
        }

        /// <summary>Snow or ash that sinks at `pace` metres a second from over their heads, and goes along with the wind the while. It ends a metre under the spot's own ground, for the ground slopes.</summary>
        public static Mote Fall(int i, double t, double gone, float wide, float up, float pace, float wx, float wz)
        {
            float own = Own(i, 0), high = up * 1.3f, all = high + 1f; double run = gone * (0.8f + 0.4f * Own(i, 1)) / (2.0 * wide) + own, sunk = t * pace * (0.75f + 0.5f * Own(i, 4)) / all + Own(i, 3);
            float k = (float)(run - Math.Floor(run)), down = (float)(sunk - Math.Floor(sunk)), along = (k * 2f - 1f) * wide, side = (Own(i, 2) * 2f - 1f) * wide * 0.7f + 0.3f * Sin(t * 0.8 + own * 9f);
            var m = new Mote { x = wx * along - wz * side, y = high - all * down, z = wz * along + wx * side, light = 0f, size = Math.Min(1f, Math.Min(Math.Min(k, 1f - k) * 8f, Math.Min(down, 1f - down) * 10f)) };
            double roll = t * 0.9 + own * 6.0; m.tx = m.x + 0.05f * Cos(roll); m.ty = m.y + 0.05f * Sin(roll); m.tz = m.z + 0.02f; return m;
        }

        // ------------------------------------------------------------ what stands on a tip

        /// <summary>Blue fire on a point: it goes out for a moment and is there again.</summary>
        public static Mote Tip(int i, double t, float x, float y, float z, float tall)
        {
            float own = Own(i, 0), slow = 0.5f + 0.5f * Sin(t * (0.5 + 0.4 * own) + own * 20f), quick = 0.5f + 0.5f * Sin(t * 5.0 + own * 9f), on = Soft((slow - 0.12f) * 5f) * (0.85f + 0.15f * quick); // slow enough to hurt nobody's eyes
            return new Mote { x = x, y = y, z = z, tx = x + 0.02f * Sin(t * 6.0 + own), ty = y + tall * (0.7f + 0.5f * quick), tz = z + 0.02f * Cos(t * 5.0 + own), light = on, size = on > 0.02f ? on : 0f };
        }
    }
}
