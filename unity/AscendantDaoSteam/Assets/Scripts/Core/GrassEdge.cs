// Where tall grass meets bare ground, a road, a house or water. It stood at its full height up to the last metre and ended there as if cut
// with a knife. Over the last three metres or so it now grows shorter and thinner, and the line it ends on is ragged. The builder asks for
// it cell by cell, a cell being a metre (Editor/FoothillsPlants.cs, GrassTile).
using System;

namespace AscendantDao.Game
{
    public static class GrassEdge
    {
        /// <summary>How far in from the edge anything changes, in metres; the ground beside a tile has to be known as far.</summary>
        public const int Wide = 5;

        /// <summary>For each cell of a window w by h, the metres to the nearest one where no grass can grow (0 there), at most Wide + 1.</summary>
        public static float[] Distance(bool[] shut, int w, int h)
        {
            const float side = 1f, across = 1.414f, most = Wide + 1; var d = new float[w * h]; for (int i = 0; i < d.Length; i++) d[i] = shut[i] ? 0f : most;
            for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { int k = y * w + x; float v = d[k]; if (x > 0) v = Math.Min(v, d[k - 1] + side); if (y > 0) { v = Math.Min(v, d[k - w] + side); if (x > 0) v = Math.Min(v, d[k - w - 1] + across); if (x < w - 1) v = Math.Min(v, d[k - w + 1] + across); } d[k] = v; }
            for (int y = h - 1; y >= 0; y--) for (int x = w - 1; x >= 0; x--) { int k = y * w + x; float v = d[k]; if (x < w - 1) v = Math.Min(v, d[k + 1] + side); if (y < h - 1) { v = Math.Min(v, d[k + w] + side); if (x < w - 1) v = Math.Min(v, d[k + w + 1] + across); if (x > 0) v = Math.Min(v, d[k + w - 1] + across); } d[k] = v; }
            return d;
        }

        /// <summary>What stands in a cell where `count` tufts would: how many tall and how many short ones. `metres`: to the edge; `ragged`: 0 to 1, a
        /// slow noise that pushes the edge in and out; `chance`: 0 to 1, the cell's own.</summary>
        public static void Share(int count, float metres, float ragged, float chance, out int tall, out int small)
        {
            tall = count; small = 0; if (count <= 0) { tall = 0; return; }
            float at = metres + (ragged - 0.5f) * 2.4f; if (at >= 3.6f) return; tall = 0;
            if (at < 0.7f) return;                                                         // bare, and the bare ground reaches in here
            if (at < 1.5f) { small = chance < 0.55f ? 1 : 0; return; }                     // single tufts
            if (at < 2.5f) { small = Math.Max(1, (int)(count * 0.5f + chance)); return; }  // low and open
            tall = (int)(count * 0.5f + chance * 0.6f); small = Math.Min(count - tall, Math.Max(1, count - tall - 1)); // the first tall ones among the low
        }
    }
}
