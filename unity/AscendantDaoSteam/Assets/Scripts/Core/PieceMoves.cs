// How one piece of a place moves by itself, as arithmetic: a ring that turns, a bridge that sways, a light that wanders, a row that has shifted
// when one looks again, a house that is there by the hour. The layout names them ("motions" in a place's run, docs/world-plan/improve/CLIENT.md);
// School.Moves.cs puts the pieces where this says. No Unity in here, and nothing is made; unity/Core.Tests/MovesTests.cs plays it.
//
// Lengths are metres, angles degrees, in the piece's own directions: x across it, y up, z out of its front.
using System;

namespace AscendantDao.Game
{
    /// <summary>How far one motion has a piece from where it was put down.</summary>
    public struct Moved { public float x, y, z, rx, ry, rz; }

    public sealed class PieceMove
    {
        public enum How { Turn, Swing, Sway, Bob, Wander, Slide, Shift, Watch, Glow, Beam, Show, Hide }
        public How how;
        /// <summary>0: x, 1: y, 2: z.</summary>
        public int axis = 1;
        /// <summary>How far, and how long once takes: seconds, but for Shift hours of the game.</summary>
        public float by, every;
        /// <summary>The hours it does so; both the same: always.</summary>
        public float from, until;
        /// <summary>Every so many days, and which of them; 0: each day.</summary>
        public int days, day;
        /// <summary>Where in its round it begins, so that no two are in step.</summary>
        public float own;

        const float Round = (float)(Math.PI * 2.0), Rad = (float)(Math.PI / 180.0);

        /// <summary>What a layout's word stands for. False: there is no such way of moving.</summary>
        public static bool Known(string word, out How how)
        {
            how = How.Turn; foreach (How h in Enum.GetValues(typeof(How))) if (string.Equals(h.ToString(), word, StringComparison.OrdinalIgnoreCase)) { how = h; return true; } return false;
        }
        /// <summary>What it does where the layout gives no numbers.</summary>
        public static float UsualBy(How how) { return how == How.Turn || how == How.Beam ? 360f : how == How.Swing ? 6f : how == How.Sway ? 3f : how == How.Bob ? 0.08f : how == How.Wander ? 4f : how == How.Watch ? 35f : how == How.Glow ? 0.5f : 1f; }
        public static float UsualEvery(How how) { return how == How.Turn ? 60f : how == How.Beam ? 24f : how == How.Swing || how == How.Glow ? 5f : how == How.Sway || how == How.Bob ? 7f : how == How.Wander ? 90f : 6f; }

        /// <summary>Whether the day and the hour are its own. `today` under 0: nobody has said which day it is, and what is kept for some days waits.</summary>
        public bool Due(int today, float hour)
        {
            if (days > 1 && (today < 0 || today % days != ((day % days) + days) % days)) return false; if (from == until) return true;
            return from < until ? hour >= from && hour < until : hour >= from || hour < until;
        }

        /// <summary>How fast it comes in and leaves off, a second: a slide takes all of its time, the rest two seconds.</summary>
        public float Eases { get { return how == How.Slide ? 1f / Math.Max(0.1f, every) : 0.5f; } }

        /// <summary>Where it is `t` seconds into it. `on`: 0 it does nothing, 1 all of it. Something that turns stays where it was stopped: its `t` stands still.</summary>
        public Moved At(double t, float on)
        {
            var m = new Moved(); double turn = every > 0.01f ? t / every + own : own; float a = (float)(turn - Math.Floor(turn)) * Round, slow = (float)(turn * 0.37 - Math.Floor(turn * 0.37)) * Round;
            switch (how)
            {
                case How.Turn: { double g = by * turn; About(ref m, (float)(g - Math.Floor(g / 360.0) * 360.0)); break; }
                case How.Swing: About(ref m, Sin(a) * by * on); break;
                case How.Sway: About(ref m, (0.7f * Sin(a) + 0.3f * Sin(slow)) * by * on); if (axis == 0) m.rz += Sin(slow + 1f) * by * 0.3f * on; else m.rx += Sin(slow + 1f) * by * 0.3f * on; break;
                case How.Bob: m.y = Sin(a) * by * on; break;
                case How.Wander: m.x = (0.7f * Sin(a) + 0.3f * Sin(slow)) * by * on; m.z = (0.7f * Sin(a * 2f + 1f) + 0.3f * Sin(slow + 2f)) * by * on; break;
                case How.Slide: Along(ref m, Ease(on) * by); break;
            }
            return m;
        }
        void About(ref Moved m, float angle) { if (axis == 0) m.rx += angle; else if (axis == 1) m.ry += angle; else m.rz += angle; }
        void Along(ref Moved m, float far) { if (axis == 0) m.x += far; else if (axis == 1) m.y += far; else m.z += far; }
        static float Sin(float a) { return (float)Math.Sin(a); }
        static float Ease(float t) { t = Math.Max(0f, Math.Min(1f, t)); return t * t * (3f - 2f * t); }

        /// <summary>Which of its places a Shift is at by the clock. A new one every `every` hours, the same for everybody on that day.</summary>
        public int Step(int today, float hour) { return (int)Math.Floor((Math.Max(0, today) * 24.0 + hour) / Math.Max(0.1f, every)); }
        /// <summary>That place: up to `by` either way along its axis, and never the one it has just left.</summary>
        public Moved Place(int step, uint seed) { var m = new Moved(); float far = ((Dice(step, seed) & 1023) / 1023f * 0.5f + 0.5f) * by; Along(ref m, (step & 1) == 0 ? far : -far); return m; }
        static uint Dice(int step, uint seed) { unchecked { uint h = (seed ^ (uint)step * 2654435761u) * 16777619u; h ^= h >> 13; h *= 1274126177u; return h ^ (h >> 16); } }

        /// <summary>How bright it is, 1 being as it always is.</summary>
        public float Light(double t, float on) { double turn = every > 0.01f ? t / every + own : own; return 1f - Math.Min(1f, by) * on * (0.5f + 0.5f * (float)Math.Cos((turn - Math.Floor(turn)) * Round)); }

        /// <summary>The way it looks now, on its way round to somebody `side` degrees off: no further than `by`, and back to the front when there is nobody.</summary>
        public float Look(float now, float side, bool anybody, float dt) { float want = anybody ? Math.Max(-by, Math.Min(by, side)) : 0f, step = 30f * dt; return Math.Abs(want - now) <= step ? want : now + (want > now ? step : -step); }

        // ------------------------------------------------------------ what one stands on

        /// <summary>No part of a thing one walks on goes faster than this, metres a second, or leans further, degrees.</summary>
        public const float Tread = 0.35f, Leans = 5f;
        /// <summary>Holds it to what somebody can walk on. `reach`: from its axle to its furthest edge.</summary>
        public void Steady(float reach)
        {
            float r = Math.Max(0.5f, reach); every = Math.Max(0.5f, every);
            if ((how == How.Swing || how == How.Sway) && (axis != 1 || how == How.Sway)) by = Math.Max(-Leans, Math.Min(Leans, by));
            float fast = how == How.Turn ? Math.Abs(by) * Rad / every * r : how == How.Swing || how == How.Sway ? Math.Abs(by) * Rad * Round / every * r : how == How.Bob ? Math.Abs(by) * Round / every : how == How.Wander ? Math.Abs(by) * 2.2f * Round / every : how == How.Slide ? Math.Abs(by) * 1.5f / every : 0f;
            if (fast > Tread) every *= fast / Tread;
        }
    }
}
