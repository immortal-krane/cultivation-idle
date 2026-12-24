// Whether somebody can walk up to a bed. A room's furniture stops you by boxes, and every place in it has the way there from the
// door; this lays the boxes of one floor on a grid and looks how far a body gets. Upstairs the way ends at the stair, so there it is
// asked whether one can stand by the bed and get away from it. Pure: tried on every room of the kit without Unity
// (unity/Core.Tests/PeopleTests.cs). Editor/PeopleReport.cs writes the faults into the land's report, WorkPost.cs lets nobody use such a bed.
// The player's own body is walked there over the real colliders by Editor/RoomCheck.cs, which stays the judge.
using System;

namespace AscendantDao.Game
{
    public sealed class RoomReach
    {
        /// <summary>What stops one, in the room's own frame, y up.</summary>
        public struct Box { public float x0, y0, z0, x1, y1, z1; }

        /// <summary>Metres: half a body's width, how high a step is, a body's height, how near a bed's side is near enough, how long a bed is.</summary>
        const float Cell = 0.1f, Wide = 0.22f, Step = 0.32f, Tall = 1.45f, By = 1.25f, Long = 1.7f, Pillow = 0.5f;
        /// <summary>Square metres one must be able to walk about on beside a bed upstairs.</summary>
        const float Room = 1.2f;

        readonly Box[] boxes; readonly float x0, z0; readonly int w, h; readonly bool[] shut; readonly int[] queue; readonly int[] seen; int look; float floor = float.NaN;

        public RoomReach(Box[] boxes, float x0, float z0, float x1, float z1)
        {
            this.boxes = boxes; foreach (var b in boxes) { x0 = Math.Min(x0, b.x0); z0 = Math.Min(z0, b.z0); x1 = Math.Max(x1, b.x1); z1 = Math.Max(z1, b.z1); }
            this.x0 = x0; this.z0 = z0; w = Math.Max(1, (int)Math.Ceiling((x1 - x0) / Cell)); h = Math.Max(1, (int)Math.Ceiling((z1 - z0) / Cell)); shut = new bool[w * h]; queue = new int[w * h]; seen = new int[w * h];
        }

        void Lay(float at)
        {
            if (Math.Abs(at - floor) < 0.05f) return; floor = at; Array.Clear(shut, 0, shut.Length);
            foreach (var b in boxes)
            {
                if (b.y1 <= at + Step || b.y0 >= at + Tall) continue;
                int i0 = Math.Max(0, (int)Math.Ceiling((b.x0 - Wide - x0) / Cell - 0.5f)), i1 = Math.Min(w - 1, (int)Math.Floor((b.x1 + Wide - x0) / Cell - 0.5f)), j0 = Math.Max(0, (int)Math.Ceiling((b.z0 - Wide - z0) / Cell - 0.5f)), j1 = Math.Min(h - 1, (int)Math.Floor((b.z1 + Wide - z0) / Cell - 0.5f));
                for (int j = j0; j <= j1; j++) for (int i = i0; i <= i1; i++) shut[j * w + i] = true;
            }
        }

        /// <summary>
        /// Why nobody can get to a bed, or null. `px, py, pz`: its pillow; `fx, fz`: the way its foot lies; `sx, sy, sz`: the last point of the way there, on the
        /// ground floor, or not told at all (`told` false).
        /// </summary>
        public string Bed(float px, float py, float pz, float fx, float fz, bool told, float sx, float sy, float sz)
        {
            float at = py - Pillow; bool level = told && Math.Abs(at - sy) < 1f; Lay(at); look++; int n = 0, k = 0; const float Far = Long + By + Cell; // only round the bed: a hall's floor is large
            int i0 = Math.Max(0, (int)((px - Far - x0) / Cell)), i1 = Math.Min(w - 1, (int)((px + Far - x0) / Cell)), j0 = Math.Max(0, (int)((pz - Far - z0) / Cell)), j1 = Math.Min(h - 1, (int)((pz + Far - z0) / Cell));
            for (int j = j0; j <= j1; j++) for (int i = i0; i <= i1; i++)
            {
                int c = j * w + i; if (shut[c]) continue; float x = x0 + (c % w + 0.5f) * Cell - px, z = z0 + (c / w + 0.5f) * Cell - pz, t = Math.Max(0f, Math.Min(Long, x * fx + z * fz)), dx = x - fx * t, dz = z - fz * t, d = dx * dx + dz * dz;
                if (d <= By * By && Open(px + x, pz + z, px + x - dx, pz + z - dz, py)) { seen[c] = look; queue[n++] = c; }
            }
            if (n == 0) return "nowhere to stand beside it";
            float near = float.MaxValue;
            for (; k < n; k++)
            {
                int c = queue[k], i = c % w, j = c / w; if (level) { float x = x0 + (i + 0.5f) * Cell - sx, z = z0 + (j + 0.5f) * Cell - sz; near = Math.Min(near, x * x + z * z); if (near < 0.45f * 0.45f) return null; } else if (n * Cell * Cell >= Room) return null;
                if (i > 0) Go(c - 1, ref n); if (i < w - 1) Go(c + 1, ref n); if (j > 0) Go(c - w, ref n); if (j < h - 1) Go(c + w, ref n);
            }
            if (level) return "the way to it ends " + Math.Sqrt(near).ToString("0.0", System.Globalization.CultureInfo.InvariantCulture) + " m from where one gets to from the bed";
            return "shut in: " + (n * Cell * Cell).ToString("0.0", System.Globalization.CultureInfo.InvariantCulture) + " sq m to stand on";
        }
        /// <summary>Nothing taller than the bed stands between somebody beside it and the bed: a wall is no way in.</summary>
        bool Open(float ax, float az, float bx, float bz, float py)
        {
            foreach (var b in boxes)
            {
                if (b.y1 < py + 0.5f || b.y0 > py + 0.6f) continue; float t0 = 0f, t1 = 0.95f;
                if (Clip(ax, bx - ax, b.x0, b.x1, ref t0, ref t1) && Clip(az, bz - az, b.z0, b.z1, ref t0, ref t1)) return false;
            }
            return true;
        }
        static bool Clip(float a, float d, float lo, float hi, ref float t0, ref float t1)
        {
            if (Math.Abs(d) < 1e-5f) return a > lo && a < hi; float p = (lo - a) / d, q = (hi - a) / d; t0 = Math.Max(t0, Math.Min(p, q)); t1 = Math.Min(t1, Math.Max(p, q)); return t0 < t1;
        }
        void Go(int c, ref int n) { if (shut[c] || seen[c] == look) return; seen[c] = look; queue[n++] = c; }
    }
}
