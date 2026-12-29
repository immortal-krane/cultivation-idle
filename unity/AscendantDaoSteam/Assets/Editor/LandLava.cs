// Molten rock, and how deep one may go into any water. A course in a region's plan ("courses", LandGorge.cs) with
// "molten": true runs with lava: cut, bridged and let fall just as a river is, but nothing grows or fishes by it, its
// banks are burnt, and nobody can step on it. A course that ends where it began is a moat.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static readonly HashSet<string> moltenCourses = new HashSet<string>();
        static bool[] moltenAt; // null where a land has none
        static Material lavaMat;

        static bool Molten(int k) { return moltenAt != null && moltenAt[k]; }
        static bool IsWater(int k) { return !float.IsNaN(waterAt[k]) && !Molten(k); }

        static void ReadMolten()
        {
            moltenCourses.Clear(); moltenAt = null; var list = land.plan["courses"]; if (list == null) return;
            foreach (var j in list.Items) if (j["molten"] != null) moltenCourses.Add(j["id"].AsString());
            if (moltenCourses.Count > 0) moltenAt = new bool[FW * FH];
        }

        /// <summary>What the woods set down on the very edge of the lava hangs over it once its bank is laid back: a red bush, a green one and a dead tree by Cinderforge's moat (L1881).
        /// Taken out when all is planted, so nothing else that grows moves. Stones stay, and so does what the plan or a kept place set down.</summary>
        static void OffLava()
        {
            if (moltenAt == null) return;
            int n = wilds.RemoveAll(w =>
            {
                var kind = wildKinds[w.kind]; if (kind.stone) return false; int reach = kind.small ? 2 : 3; // metres; a tree leans further out
                for (int x = -reach; x <= reach; x++) for (int z = -reach; z <= reach; z++) if (x * x + z * z <= reach * reach && Molten(Cell(w.at.x + x, w.at.z + z))) return true;
                return false;
            });
            report.Add("    trees and bushes taken from the lava's edge: " + n);
        }

        static void LavaTile(int a, int b)
        {
            if (moltenAt == null) return;
            if (lavaMat == null) lavaMat = Keep(new Material(Shader.Find("AscendantDao/Lava")) { name = "Lava" }, SharedDir + "Lava.mat");
            var go = WaterSheet(a, b, "Lava", lavaMat, lv => true, true); if (go != null) Depths(go, a, b, true);
        }

        /// <summary>What a tile's water stands at, every 4 m, kept beside the water itself for whoever wades in (Waters.cs).</summary>
        static void Depths(GameObject go, int a, int b, bool molten)
        {
            const int N = Waters.N, Step = Waters.Step; int gx0 = a * Size - (int)X0, gz0 = b * Size - (int)Z0; var level = new ushort[N * N];
            for (int j = 0; j < N; j++)
                for (int i = 0; i < N; i++)
                {
                    // The highest water within a stride of the corner, so a brook narrower than 4 m is not missed.
                    float top = float.MinValue;
                    for (int q = -2; q <= 2; q++)
                        for (int p = -2; p <= 2; p++)
                        {
                            int x = gx0 + i * Step + p, z = gz0 + j * Step + q; if (x < 0 || z < 0 || x >= FW || z >= FH) continue; int k = z * FW + x;
                            if (!float.IsNaN(waterAt[k]) && Molten(k) == molten) top = Mathf.Max(top, waterAt[k]);
                        }
                    if (top > float.MinValue) level[j * N + i] = Waters.Code(top);
                }
            var w = go.AddComponent<Waters>(); w.corner = new Vector2(a * Size, b * Size); w.level = level; w.molten = molten;
        }
    }
}
