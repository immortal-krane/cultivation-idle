// A thing that lies now here, now there, by what somebody chose (the floating barrow of the Fens): which of its moorings it lies at, when it
// may go to another, and how all that belongs to it goes along. The first mooring is where it was laid out. Plain arithmetic, seen from
// above in Unity's own directions (a turn is clockwise, as a yaw is).
using System;

namespace AscendantDao.Game
{
    public sealed class Moorings
    {
        /// <summary>It never goes, and never comes, while somebody is as near as this to it.</summary>
        public const float Near = 60f;

        readonly int[] said; // what was last heard of each mooring but the first: -1 nothing yet, 0, 1
        /// <summary>Where it should lie: 0 the first, else a mooring by its number.</summary>
        public int Wanted { get; private set; }
        /// <summary>Where it lies.</summary>
        public int At { get; private set; }
        /// <summary>It has been set down once since it came in, so from now on it may be seen to go.</summary>
        public bool Lies { get; private set; }

        public Moorings(int others) { said = new int[others]; for (int i = 0; i < others; i++) said[i] = -1; }

        /// <summary>Nothing has been said of some of them yet.</summary>
        public bool Silent { get { foreach (int s in said) if (s < 0) return true; return false; } }

        /// <summary>What is true of its moorings now (1, 0, or -1 while nobody has said). The last that came true counts; of several that are true from the start, the last in the list.</summary>
        public void Hear(int[] now)
        {
            int came = 0; for (int i = 0; i < said.Length; i++) { if (now[i] < 0) continue; if (now[i] > 0 && said[i] <= 0) came = i + 1; said[i] = now[i]; }
            if (came > 0) { Wanted = came; return; }
            if (Wanted > 0 && said[Wanted - 1] > 0) return; // still true
            Wanted = 0; for (int i = 0; i < said.Length; i++) if (said[i] > 0) Wanted = i + 1; // that one is taken back: another that is true, or the first
        }

        /// <summary>
        /// True when it has just been set down: for the first time since it came in, wherever it should be, or later at another mooring. Never while somebody is inside it. `off`:
        /// metres from its side, where it lies or where it should, whichever is nearer.
        /// </summary>
        public bool Go(bool inside, float off)
        {
            if (Silent || inside || Lies && (Wanted == At || off <= Near)) return false;
            Lies = true; At = Wanted; return true;
        }

        /// <summary>The land has been left: it is set down anew the next time, wherever somebody stands then.</summary>
        public void Left() { Lies = false; }

        /// <summary>A point that goes along, from its mooring at (x, z) turned by `yaw` to the one at (x1, z1) turned by `yaw1`.</summary>
        public static void Shift(float x, float z, float yaw, float x1, float z1, float yaw1, ref float px, ref float pz)
        {
            double a = (yaw1 - yaw) * Math.PI / 180.0, c = Math.Cos(a), s = Math.Sin(a), dx = px - x, dz = pz - z; px = (float)(x1 + dx * c + dz * s); pz = (float)(z1 - dx * s + dz * c);
        }

        /// <summary>How far a point is from the side of something so wide and deep that lies at (x, z), turned by `yaw`; 0 upon it.</summary>
        public static float OffSide(float x, float z, float yaw, float wide, float deep, float px, float pz)
        {
            float lx = px, lz = pz; Shift(x, z, yaw, 0f, 0f, 0f, ref lx, ref lz); double dx = Math.Max(0f, Math.Abs(lx) - wide * 0.5f), dz = Math.Max(0f, Math.Abs(lz) - deep * 0.5f); return (float)Math.Sqrt(dx * dx + dz * dz);
        }
    }
}
