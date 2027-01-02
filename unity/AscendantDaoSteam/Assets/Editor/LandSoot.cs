// Scorched house walls (EM5, L1876). In a land's plan:
//   "soot" [{ "at": [east, north], "within": metres, "share": how many of the houses there, 0 to 1 }]
// Every such house has a tall tongue on one side wall, a low burn along the foot of the other, and soot round its door where that is a plain one. The
// pieces go by the houses as they stand, so a street that is laid out anew keeps its soot on its walls. They have no collider.
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static void SootTile(int a, int b)
        {
            var list = land.plan["soot"]; if (list == null) return; GameObject root = null; int n = 0;
            foreach (var j in list.Items)
            {
                var c = U(EN(j["at"])); float far = Num(j, "within", 60f), share = Num(j, "share", 0.4f);
                foreach (var p in kitPicks)
                {
                    if (p.v == null || p.v.kit != "res" && p.v.kit != "shop" || !InTile(new Vector2(p.at.x, p.at.z), a, b) || Vector2.Distance(p.f.c, c) > far || Hash01(p.f.c, 5f) > share) continue;
                    var doors = p.v.sockets != null ? p.v.sockets.doors : null; if (doors == null || doors.Length == 0) continue;
                    if (root == null) { root = new GameObject("Soot"); root.isStatic = true; }
                    var d = doors[0]; float floor = d.z * HeightOf(p), half = p.v.w * 0.5f * p.sx, side = Hash01(p.f.c, 9f) < 0.5f ? -1f : 1f;
                    if (d.w <= 1.3f) n += Scorch(root.transform, p, "sootWallB", new Vector3(-d.x * p.sx * (p.mirror ? -1f : 1f), floor, -d.y * p.sz), 0f);
                    n += Scorch(root.transform, p, "sootWallA", new Vector3(side * half, floor, 0f), side * 90f);
                    n += Scorch(root.transform, p, "sootWallC", new Vector3(-side * half, floor, 0f), -side * 90f);
                }
            }
            if (n > 0) Tally("soot on house walls", n);
        }

        /// <summary>One piece flat on a wall, 2 cm before it: `at` in the house's own frame, its front along +z, and `turn` from there.</summary>
        static int Scorch(Transform root, KitPick p, string piece, Vector3 at, float turn)
        {
            var v = AnyVariant(piece); if (v == null) return 0; var turned = Quaternion.Euler(0, p.yaw, 0);
            KitStreet.Place(root, v, kitMat, p.at + turned * (at + Quaternion.Euler(0, turn, 0) * new Vector3(0, 0, 0.02f)), p.yaw + turn, false); return 1;
        }
    }
}
