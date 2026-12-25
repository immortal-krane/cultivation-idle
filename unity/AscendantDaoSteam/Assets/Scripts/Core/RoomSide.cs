// Where a thing goes that has no spot of its own in a cavern: beside whom or what it belongs to (`by`), on the floor, against the nearest wall
// (docs/world-plan/improve/LAYOUT-FIXES.md, order 9). The room is its triangles: nine numbers each, x, y (up), z. Editor/LandInsides.cs asks.
using System;
using System.Collections.Generic;

namespace AscendantDao.Game
{
    public static class RoomSide
    {
        public const float Aside = 1.2f; // from the one it belongs to
        const float Knee = 0.5f, Step = 0.45f; const int Turns = 24;

        public struct Found { public bool any; public float x, y, z, turn; /* degrees from +z toward +x: its back to the wall */ public float gap; /* from its back to the wall */ }

        /// <summary>How far a ray goes before it meets the room, or infinity. The way (dx, dy, dz) is one metre long.</summary>
        public static float Ray(IList<float> tris, float x, float y, float z, float dx, float dy, float dz)
        {
            float best = float.PositiveInfinity;
            for (int i = 0; i + 8 < tris.Count; i += 9)
            {
                float ax = tris[i], ay = tris[i + 1], az = tris[i + 2], e1x = tris[i + 3] - ax, e1y = tris[i + 4] - ay, e1z = tris[i + 5] - az, e2x = tris[i + 6] - ax, e2y = tris[i + 7] - ay, e2z = tris[i + 8] - az;
                float px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.Abs(det) < 1e-9f) continue;
                float tx = x - ax, ty = y - ay, tz = z - az, u = (tx * px + ty * py + tz * pz) / det; if (u < -1e-5f || u > 1.00001f) continue;
                float qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) / det; if (v < -1e-5f || u + v > 1.00001f) continue;
                float t = (e2x * qx + e2y * qy + e2z * qz) / det; if (t > 1e-4f && t < best) best = t;
            }
            return best;
        }

        /// <summary>
        /// The spot `Aside` from (x, y, z) that has a wall nearest behind it. `half`: half the depth of what goes there. `keep`: x, z, x, z... where people and other things are, which it
        /// stays 0.7 m off. Nothing is found where there is no floor beside it, or no room.
        /// </summary>
        public static Found Seek(IList<float> tris, float x, float y, float z, float half, IList<float> keep)
        {
            var best = new Found { gap = float.PositiveInfinity };
            for (int k = 0; k < Turns; k++)
            {
                double a = k * 2 * Math.PI / Turns; float dx = (float)Math.Sin(a), dz = (float)Math.Cos(a), wall = Ray(tris, x, y + Knee, z, dx, 0f, dz), gap = wall - Aside - half; if (gap < 0.02f || gap >= best.gap) continue; // it would stand in the wall, or another has it nearer
                float cx = x + dx * Aside, cz = z + dz * Aside, down = Ray(tris, cx, y + Knee, cz, 0f, -1f, 0f); if (down > Knee + Step) continue; // a hole, or water
                bool room = true; for (int i = 0; i + 1 < keep.Count; i += 2) { float ox = keep[i] - cx, oz = keep[i + 1] - cz; if (ox * ox + oz * oz < 0.49f) room = false; } if (!room) continue;
                for (int i = 0; i < 8 && room; i++) { double b = i * Math.PI / 4; if (Ray(tris, cx, y + Knee, cz, (float)Math.Sin(b), 0f, (float)Math.Cos(b)) < half) room = false; } if (!room) continue; // a side wall is nearer than the one behind it
                best = new Found { any = true, x = cx, y = y + Knee - down, z = cz, gap = gap, turn = (float)((k * 360.0 / Turns + 180.0) % 360.0) };
            }
            return best;
        }

        /// <summary>Whom or what a name goes back to that the inside does have a spot for: the one it stands by, or the one that stands by; "" where there is none.</summary>
        public static string Root(string name, Func<string, string> by, Func<string, bool> has)
        {
            for (int i = 0; i < 6 && !string.IsNullOrEmpty(name); i++) { if (has(name)) return name; name = by(name); } return "";
        }
    }
}
