// The web walk's land before anything is built on it, ported from src/world3d/terrain.ts: hash,
// noise, fbm, hillHeight and the terraces of baseHeight (not its rim or clearing). The Steam world
// carries it on past the web walk's edge, so the new land has the same hills as the land players know.
// It must give the web's numbers: unity/Core.Tests checks it against shared/vectors/walkLand.json,
// written by the website (scripts/export-walkland.test.ts).
using System;

namespace AscendantDao.Crossplay
{
    public sealed class WalkLand
    {
        public int seed;
        public double amp, scale, terrace;
        /// <summary>terrain.ts WARP: how far the noise is bent so ridges wander.</summary>
        public double warp = 46;

        static double Hash(int ix, int iz, int seed)
        {
            unchecked
            {
                int h = (ix * 374761393) ^ (iz * 668265263) ^ (seed * 1442695041);
                h = (h ^ (int)((uint)h >> 13)) * 1274126177;
                return (uint)(h ^ (int)((uint)h >> 16)) / 4294967296.0;
            }
        }

        static double Smooth(double t) { return t * t * (3 - 2 * t); }

        public static double SmoothStep(double a, double b, double x)
        {
            double t = Math.Min(1, Math.Max(0, (x - a) / (b - a)));
            return t * t * (3 - 2 * t);
        }

        static double Noise(double x, double z, int seed)
        {
            double fx0 = Math.Floor(x), fz0 = Math.Floor(z);
            int ix = (int)fx0, iz = (int)fz0;
            double fx = Smooth(x - fx0), fz = Smooth(z - fz0);
            double a = Hash(ix, iz, seed), b = Hash(ix + 1, iz, seed), c = Hash(ix, iz + 1, seed), d = Hash(ix + 1, iz + 1, seed);
            return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
        }

        static double Fbm(double x, double z, int seed)
        {
            double sum = 0, a = 0.5, f = 1, norm = 0;
            for (int o = 0; o < 5; o++) { sum += a * Noise(x * f, z * f, seed + o * 101); norm += a; a *= 0.5; f *= 2.03; }
            return sum / norm;
        }

        /// <summary>terrain.ts hillHeight.</summary>
        public double Hill(double x, double z)
        {
            double wx = x + (Fbm(x * 0.012, z * 0.012, seed + 211) - 0.5) * warp;
            double wz = z + (Fbm(x * 0.012, z * 0.012, seed + 223) - 0.5) * warp;
            double n = Math.Min(1, Math.Max(0, (Fbm(wx * scale, wz * scale, seed) - 0.3) / 0.45));
            return amp * Math.Pow(n, 1.3);
        }

        /// <summary>The hills cut into farmed terraces, as terrain.ts baseHeight does.</summary>
        public double Terraced(double x, double z)
        {
            double h = Hill(x, z);
            if (terrace <= 0) return h;
            double q = h / terrace, f = q - Math.Floor(q);
            return (Math.Floor(q) + SmoothStep(0.78, 1, f)) * terrace;
        }
    }
}
