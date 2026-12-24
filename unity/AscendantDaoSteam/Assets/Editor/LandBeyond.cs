// What is seen past the northern and western edge of the world, where its map stops in the middle of dry land. The regions'
// woods already go on for some 900 m there (FoothillsWilds.cs, RingTrees), but nothing lay under them, and they stood in the sea.
// This lays the ground: first just as those trees were planted on it, then rising, by what the land inside is like, into snow
// ranges behind Frostpeak, dark hills behind Soul Valley, wooded mountains behind Cloudpiercer, and low country in the west.
// Where the map ends in the sea, the sea goes on as before (PutSea). It is only seen: nothing here can be stood on.
//
// Made when the lands are joined; no land has to be built for it.
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>How far it goes: past where the haze closes (4,600 m; at sunset 5,060).</summary>
        const float BeyondReach = 6144f;
        /// <summary>The rows of the map's northern and western edge that are painted as a beach.</summary>
        const int RimSand = 2;

        /// <summary>Metres past the map's northern or western edge; 0 inside it.</summary>
        static float PastRim(float x, float z, out float west, out float north)
        {
            west = Mathf.Max(0f, x - ox * step); north = Mathf.Max(0f, -oy * step - z); return Mathf.Sqrt(west * west + north * north);
        }

        /// <summary>
        /// The ground's height out there; `y` is the map's edge drawn straight on outward. For the first 860 m that is left as it is, for the
        /// regions' trees stand on it: only the rivers and canals the map cuts off, where no tree stands, break up into pools instead of
        /// running on as straight as a ruler. Then the land rises.
        /// </summary>
        static float PastEdge(float x, float z, float y)
        {
            float west, north, past = PastRim(x, z, out west, out north); if (past <= 0f) return y;
            float wet = Step01(0.05f, 0.5f, Wet(x, z)) * Step01(30f, 200f, past); if (wet > 0f) y = Mathf.Lerp(y, (Mathf.PerlinNoise(x / 140f + 17.9f, z / 140f + 3.3f) - 0.42f) * 5f, wet);
            y = Unfolded(x, z, y, west, north, past); if (past <= 860f) return y;
            float up = Step01(860f, 2600f, past) * Step01(-20f, -9f, y); if (up <= 0f) return y; // never out of the open sea
            // What the land inside is like, along the edge: the map's columns, west to east, and its rows, north to south.
            float mi = ox - x / step, mj = oy + z / step, frost = Step01(215f, 275f, mi) * Step01(700f, 640f, mi), cloud = Step01(640f, 700f, mi), low = Step01(215f, 275f, mj);
            float lift = Mathf.Lerp(Mathf.Lerp(Mathf.Lerp(45f, 130f, frost), 70f, cloud), 5f, low), tall = Mathf.Lerp(Mathf.Lerp(Mathf.Lerp(270f, 620f, frost), 340f, cloud), 60f, low);
            float ridge = Mathf.Max(0f, Ridged(x / 1150f + 3.1f, z / 1150f + 8.7f, 4) - 0.38f) / 0.62f, broad = 0.45f + 0.9f * Mathf.PerlinNoise(x / 2700f + 41.3f, z / 2700f + 6.1f);
            return y + up * (lift + tall * ridge * broad);
        }

        /// <summary>
        /// Where the map stops in the middle of a mountain, its edge drawn straight outward made one long ridge beside another, like pleated cloth.
        /// What stands higher than the low country runs out into spurs instead: they wander and widen the further out they are, with crags of their
        /// own, and end after some 700 m. Low ground stays as it was, for trees already stand on it.
        /// </summary>
        static float Unfolded(float x, float z, float y, float west, float north, float past)
        {
            const float Low = 6f; bool alongX = north >= west;
            float near = 0f; for (int i = -10; i <= 10; i++) near = Mathf.Max(near, ((alongX ? RoughAt(x + i * 40f, z) : RoughAt(x, z + i * 40f)) - 40f) * Step01(440f, 200f, Mathf.Abs(i) * 40f)); near = Step01(0f, 30f, near); if (near <= 0f) return y; // only at such a mountain
            float r = Mathf.Min(past * 0.6f, 260f), sum = 0f, all = 0f;
            float off = (Mathf.PerlinNoise(x / 210f + 31.7f, z / 210f + 12.9f) - 0.5f) * Mathf.Min(past, 420f) * 1.5f + (Mathf.PerlinNoise(x / 70f + 3.3f, z / 70f + 55.1f) - 0.5f) * Mathf.Min(past, 160f) * 0.7f;
            for (int i = -12; i <= 12; i++) { float w = 13f - Mathf.Abs(i), d = off + r * i / 12f; sum += w * Mathf.Max(0f, (alongX ? RoughAt(x + d, z) : RoughAt(x, z + d)) - Low); all += w; }
            float over = Mathf.Max(0f, y - Low), mean = sum / all;
            float ends = 1f - Step01(60f, 700f, past), crags = 1f + (Ridged(x / 240f + 11.3f, z / 240f + 4.9f, 4) - 0.6f) * 1.1f * Step01(20f, 220f, past);
            return Mathf.Lerp(y, Mathf.Lerp(y - over, 1f, Step01(0f, 60f, past)) + mean * ends * Mathf.Max(0.2f, crags), near); // its foot lies as flat as the country beside it
        }

        const float WoodsPast = 896f; // the regions' own trees go no further

        /// <summary>Whether steps of 16 m would miss the ground by more than half a metre anywhere in a square: trees would float there, or sink.</summary>
        static bool Folded(float x0, float z0, float x1, float z1)
        {
            for (float z = z0; z < z1 - 8f; z += 16f)
                for (float x = x0; x < x1 - 8f; x += 16f)
                    if (Mathf.Abs(FarAt(x + 8f, z + 8f) - (FarAt(x, z) + FarAt(x + 16f, z) + FarAt(x, z + 16f) + FarAt(x + 16f, z + 16f)) * 0.25f) > 0.5f) return true;
            return false;
        }

        /// <summary>The ground itself, in squares that grow with the distance: where trees stand 8 m a step, as in the far land inside, or 16 where the ground is even; then 32 to 2 km, and 64.</summary>
        static void PutBeyond(Transform farRoot, Material mat, string dir)
        {
            float x1 = ox * step, z0 = -oy * step, across = (W - 1) * step, down = (H - 1) * step; long tris = 0; int pieces = 0, fine = 0;
            System.Action<float, float, float> put = null;
            put = (u, v, size) => // u: metres west of the western edge, v: north of the northern
            {
                if (u + size <= 0f && v + size <= 0f || u >= BeyondReach || v >= BeyondReach || u + size <= -across || v + size <= -down) return;
                float past = Mathf.Max(u, v);
                if (size > 512f && past < size) { float h = size * 0.5f; put(u, v, h); put(u + h, v, h); put(u, v + h, h); put(u + h, v + h, h); return; }
                float xa = x1 + Mathf.Max(u, -across), xb = x1 + u + size, za = z0 - v - size, zb = Mathf.Min(z0 - v, z0 + down); if (xb - xa < 1f || zb - za < 1f) return;
                bool dry = false; for (int q = 0; q <= 8 && !dry; q++) for (int p = 0; p <= 8 && !dry; p++) dry = FarAt(Mathf.Lerp(xa, xb, p / 8f), Mathf.Lerp(za, zb, q / 8f)) > -9f;
                if (!dry) return; // open sea
                bool wooded = past < WoodsPast; float every = wooded ? (Folded(xa, za, xb, zb) ? 8f : 16f) : past < 2048f ? 32f : 64f; if (every < 12f) fine++;
                FarObject(FarPiece("Beyond " + xa.ToString("0") + "_" + za.ToString("0"), xa, za, xb, zb, every, wooded ? 14f : 40f, dir, ref tris), farRoot, mat); pieces++;
            };
            const float S = 2048f;
            for (float v = -Mathf.Ceil(down / S) * S; v < BeyondReach; v += S) for (float u = -Mathf.Ceil(across / S) * S; u < BeyondReach; u += S) put(u, v, S);
            report.Add("Beyond the edge: " + pieces + " pieces, " + fine + " of them fine, " + tris.ToString("N0") + " triangles, " + BeyondReach.ToString("0") + " m out to the north and west");
        }
    }
}
