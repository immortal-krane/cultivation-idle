// Where one stands for each kind of work, and the way there: before the seam of a rock, behind a stump, at the edge of a patch, between
// the fire and the anvil. The kept place (Sites.cs) says only where the thing is and where one comes up to it.
using UnityEngine;

namespace AscendantDao.Game
{
    public static class HandSpots
    {
        /// <summary>The forge's own fire and anvil, with a place to stand at each; or nothing, and the scene brings its own.</summary>
        public struct Forge { public bool real; public Vector3 mouth, anvil, atFire, atAnvil, tub; }

        static float Yaw(Vector3 from, Vector3 to, float other) { to -= from; return to.x * to.x + to.z * to.z < 0.04f ? other : Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg; }

        /// <summary>The spot to work from and the way to face, coming from `from`.</summary>
        public static void Plan(Sites.Site s, Vector3 from, out Vector3 anchor, out float yaw)
        {
            anchor = s.stand; yaw = s.yaw; var node = GatherNode.By(s.at); Vector3 floor, spot;
            switch (s.kind)
            {
                case "ore":
                    if (node == null) break; var rock = node.transform;
                    if (Beside(rock.position, rock.position + rock.forward * 1.2f, 1.2f, out spot)) { anchor = spot; yaw = Yaw(anchor, rock.position, yaw); return; }
                    break;
                case "wood":
                    if (node == null) break; var stump = node.transform; // the lengths already cut lie in front of the stump, so from behind it
                    if (Beside(stump.position, stump.position - stump.forward * 0.95f, 0.95f, out spot)) { anchor = spot; yaw = Yaw(anchor, stump.position, yaw); return; }
                    break;
                case "herb":
                    bool molten;
                    if (Waters.Over(s.at, out molten) > s.at.y + 0.05f) break; // it floats, and is reached for from the bank
                    var off = from - s.at; off.y = 0f; off = off.sqrMagnitude > 0.01f ? off.normalized : Vector3.back;
                    if (Beside(s.at, s.at + off * 1.05f, 1.05f, out spot)) { anchor = spot; yaw = Yaw(anchor, s.at, yaw); return; }
                    break;
                case "bench":
                    if (s.look == "alchemy")
                    {
                        // The great cauldron's stair comes down where one walks up to it: the work is done to one side of it.
                        var right = Quaternion.Euler(0, s.yaw, 0) * Vector3.right; var ahead = Quaternion.Euler(0, s.yaw, 0) * Vector3.forward * 0.85f;
                        foreach (float side in new[] { 2.6f, -2.6f })
                        {
                            Vector3 pot; if (!HandWork.Floor(s.stand + right * side, out floor) || !HandWork.Room(floor) || Mathf.Abs(floor.y - s.stand.y) > 0.6f) continue;
                            if (HandWork.Floor(floor + ahead, out pot) && Mathf.Abs(pot.y - floor.y) < 0.2f) { anchor = floor; return; }
                        }
                    }
                    if (s.look == "forging") { var f = ForgeOf(s); if (f.real) { anchor = f.atAnvil; yaw = Yaw(f.atAnvil, f.anvil, yaw); return; } }
                    break;
            }
            if (HandWork.Floor(anchor, out floor)) anchor = floor;
            if (s.kind == "herb" || s.kind == "ore" || s.kind == "wood") yaw = Yaw(anchor, s.at, yaw);
        }

        /// <summary>The wanted spot beside a thing if a body has room there, else the nearest round it that has.</summary>
        static bool Beside(Vector3 thing, Vector3 want, float far, out Vector3 spot)
        {
            var d = want - thing; d.y = 0f; d.Normalize(); Vector3 floor;
            for (int i = 0; i < 12; i++)
            {
                var p = thing + Quaternion.Euler(0, (i + 1) / 2 * 30f * ((i & 1) == 0 ? 1f : -1f), 0) * d * far;
                if (HandWork.Floor(p, out floor) && Mathf.Abs(floor.y - thing.y) < 0.7f && HandWork.Room(floor)) { spot = floor; return true; }
            }
            spot = want; return false;
        }

        /// <summary>A corner to go round by, if the thing itself lies between one spot and the other; else the other spot.</summary>
        public static Vector3 Corner(Vector3 from, Vector3 to, Vector3 thing, float round)
        {
            var d = to - from; d.y = 0f; float far = d.magnitude; if (far < 0.3f) return to; d /= far;
            var off = thing - from; off.y = 0f; float along = Vector3.Dot(off, d); var near = off - d * along;
            if (along < 0.2f || along > far - 0.2f || near.magnitude > round) return to;
            var side = near.sqrMagnitude > 0.0004f ? -near.normalized : new Vector3(d.z, 0f, -d.x);
            var corner = thing + side * (round + 0.25f); corner.y = Mathf.Lerp(from.y, to.y, along / far); return corner;
        }

        // ------------------------------------------------------------ the forge on the artifact peak

        /// <summary>The kit's forge (artifactForge.glb, 14 by 10 m, floor 0.4 up): where its fire and its anvil are, if this is one and stands open.
        /// It may stand mirrored, so both sides are looked at.</summary>
        public static Forge ForgeOf(Sites.Site s)
        {
            var turn = Quaternion.Euler(0, s.yaw + 180f, 0); // the site faces the house; the house faces back
            for (int i = 0; i < 2; i++)
            {
                float side = i == 0 ? 1f : -1f; Vector3 top, a, b, t;
                var f = new Forge { anvil = On(s, turn, side, -0.45f, 1.25f, 0.25f), mouth = On(s, turn, side, -2.7f, 1.4f, -1.24f), atAnvil = On(s, turn, side, -1.2f, 0.4f, 0.3f), atFire = On(s, turn, side, -2.35f, 0.4f, -0.15f), tub = On(s, turn, side, -1.4f, 0.4f, 1f) };
                if (!HandWork.Floor(f.anvil, out top, 0.6f, 0.5f) || !HandWork.Floor(f.atAnvil, out a, 0.6f, 0.9f) || !HandWork.Floor(f.atFire, out b, 0.6f, 0.9f)) continue;
                if (top.y - a.y < 0.6f || top.y - a.y > 1.15f || Mathf.Abs(a.y - b.y) > 0.3f || !HandWork.Room(a) || !HandWork.Room(b)) continue;
                f.mouth.y = a.y + 1f; f.anvil.y = top.y; f.atAnvil = a; f.atFire = b; f.tub.y = HandWork.Floor(f.tub, out t, 0.6f, 0.9f) ? t.y : a.y; f.real = true; return f;
            }
            return default(Forge);
        }

        static Vector3 On(Sites.Site s, Quaternion turn, float side, float x, float y, float z) { return s.at + turn * new Vector3(x * side, y, z); }
    }
}
