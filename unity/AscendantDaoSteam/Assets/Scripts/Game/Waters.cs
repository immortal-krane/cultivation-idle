// How high the water stands over the ground of one tile, for whoever walks there (Walker.cs): they wade as deep as the chest and no
// deeper except where a place lets one swim (School.Waters.cs), and never set foot on molten rock. Written by the region builder beside the water it draws.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Waters : MonoBehaviour
    {
        public const int Step = 4, N = 65;      // a height every 4 m, over a tile of 256
        public const float Wade = 1.15f, Ride = 1.5f;
        const ushort Dry = 0;

        public Vector2 corner;                  // the tile's least x and z
        [HideInInspector] public ushort[] level; // N by N, in 2 cm from 100 m under the sea; 0 is dry
        public bool molten;

        static readonly List<Waters> here = new List<Waters>();
        /// <summary>A water that a place has of its own and that rises and falls: its middle, how far out it goes, how high it stands now, and how far it slopes away at its edge.</summary>
        internal sealed class Sheet { public Vector3 at; public float r, level, drop; }
        internal static readonly List<Sheet> Sheets = new List<Sheet>();
        void OnEnable() { here.Add(this); Turn++; }
        void OnDisable() { here.Remove(this); Turn++; }

        /// <summary>Another number whenever a tile's water comes or goes (WatersNear.cs).</summary>
        public static int Turn { get; private set; }

        /// <summary>The tiles whose water lies in a square, without molten rock.</summary>
        public static void Round(Vector2 corner, float wide, List<Waters> into)
        {
            into.Clear(); const float tile = (N - 1) * Step;
            foreach (var w in here) if (!w.molten && w.corner.x <= corner.x + wide && w.corner.x + tile >= corner.x && w.corner.y <= corner.y + wide && w.corner.y + tile >= corner.y) into.Add(w);
        }

        /// <summary>The water's height at one of its own points (x and z whole fours), or the least number where none of these tiles has any.</summary>
        public static float At(List<Waters> tiles, float x, float z)
        {
            float best = float.MinValue;
            foreach (var w in tiles)
            {
                int i = Mathf.RoundToInt((x - w.corner.x) / Step), j = Mathf.RoundToInt((z - w.corner.y) / Step); if (i < 0 || j < 0 || i >= N || j >= N) continue;
                ushort h = w.level[j * N + i]; if (h != Dry) best = Mathf.Max(best, h / 50f - 100f);
            }
            return best;
        }

        public static ushort Code(float y) { return (ushort)Mathf.Clamp(Mathf.RoundToInt((y + 100f) * 50f), 1, 65535); }

        /// <summary>The water's height at a place, or less than any ground where there is none. Its edge is where the ground comes up through it.</summary>
        public static float Over(Vector3 p, out bool molten)
        {
            molten = false; float best = float.MinValue;
            bool under = Underground.Now != null && p.y < Underground.Now.Frame.position.y + 40f; // in a cavern the river over one's head is no water to stand in: only what the cavern has of its own
            if (!under) foreach (var w in here)
            {
                float u = (p.x - w.corner.x) / Step, v = (p.z - w.corner.y) / Step; if (u < 0f || v < 0f || u > N - 1 || v > N - 1) continue;
                int i = Mathf.Min((int)u, N - 2), j = Mathf.Min((int)v, N - 2); u -= i; v -= j;
                // Between its wet corners only: a dry one has no height to give.
                float sum = 0f, share = 0f;
                for (int c = 0; c < 4; c++)
                {
                    ushort h = w.level[(j + (c >> 1)) * N + i + (c & 1)]; if (h == Dry) continue;
                    float by = ((c & 1) == 1 ? u : 1f - u) * (c >> 1 == 1 ? v : 1f - v) + 0.0001f; sum += (h / 50f - 100f) * by; share += by;
                }
                if (share <= 0f || sum / share < best) continue;
                best = sum / share; molten = w.molten;
            }
            for (int k = 0; k < Sheets.Count; k++)
            {
                var s = Sheets[k]; float x = p.x - s.at.x, z = p.z - s.at.z, d = x * x + z * z; if (d >= s.r * s.r) continue;
                float y = s.level - s.drop * (1f - Tide.Edge(Mathf.Sqrt(d) / s.r)); if (y > best) { best = y; molten = false; }
            }
            return best;
        }

        /// <summary>Whether a step from one place to another, both on the ground, goes in too deep. Stepping out always may.</summary>
        public static bool TooDeep(Vector3 from, Vector3 to, float most)
        {
            if (here.Count + Sheets.Count == 0) return false;
            float level = Over(to, out bool hot), deep = level - to.y; if (hot) return deep > -0.05f && !(Over(from, out bool was) - from.y > -0.05f && was && deep <= Over(from, out _) - from.y + 0.002f); // whoever fell in can wade out
            return Refused(deep, Over(from, out _) - from.y, most);
        }

        /// <summary>Deeper than one may go, and than one is. Whoever got off a mount out there may also go on as deep as they are: on a flat bed no way is shallower, and they could not take a step. Not much further out, or a bed that sinks by a hair would lead them down.</summary>
        public static bool Refused(float deep, float now, float most) { return deep > most && deep > now + (now < most + 0.4f ? 0.002f : -0.002f); }
    }
}
