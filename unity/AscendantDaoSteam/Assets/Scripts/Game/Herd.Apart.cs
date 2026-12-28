// Beasts of one ground do not walk through each other: where two touch, the lighter gives way by a step, and both go on with what they were about.
//
// Nothing of a fight is touched. One that is drawing back, striking, on its lane or struck still stays where it is; one that comes for you is
// only ever moved sideways of its way to you, so it is as near and as soon there as before (Herd.cs, One). The rules of blows and reach are not read here. -throughherd leaves it out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Herd
    {
        static bool NoApart { get { return noApart ?? (noApart = Route.Flag("-throughherd")).Value; } } static bool? noApart;
        const float Gives = 1.1f; // metres a second at most

        /// <summary>How near the middles of two may come: their sides, and a little of the length of each.</summary>
        internal static float Berth(Quarry a, Quarry b) { return a.beast.half + b.beast.half + 0.12f * (Mathf.Min(a.beast.deep, 4f) + Mathf.Min(b.beast.deep, 4f)); }

        static bool Moves(Quarry q) { return q.Alive && !q.runs && !q.lane && !q.stunned && q.mode != Quarry.Mode.Wind && q.mode != Quarry.Mode.Recover && q.doing != Doing.Sleeps && q.doing != Doing.Drinks && q.doing != Doing.Rushes; }

        void Apart(float dt, Vector3? you)
        {
            if (NoApart) return;
            for (int i = 0; i < all.Count; i++) for (int k = i + 1; k < all.Count; k++)
            {
                var a = all[i]; var b = all[k]; if (!a.Alive || !b.Alive || a.after == b || b.after == a) continue; var off = a.At - b.At; if (Mathf.Abs(off.y) > 2f + Mathf.Max(a.beast.tall, b.beast.tall)) continue; off.y = 0f;
                float room = Berth(a, b), far = off.magnitude; if (far >= room) continue; if (far < 0.02f) { off = Quaternion.Euler(0f, 57f * i, 0f) * Vector3.forward; far = 0f; } else off /= far;
                bool first = Moves(a), second = Moves(b); if (!first && !second) continue; float heavy = a.beast.Weight / (a.beast.Weight + b.beast.Weight), by = Mathf.Min(Gives * dt, room - far);
                if (first) Nudge(a, off * (by * (second ? 1f - heavy : 1f)), you, dt); if (second) Nudge(b, off * (-by * (first ? heavy : 1f)), you, dt);
            }
        }

        static void Nudge(Quarry q, Vector3 by, Vector3? you, float dt)
        {
            if (you.HasValue && q.mode == Quarry.Mode.Chase) { var to = you.Value - q.At; to.y = 0f; if (to.sqrMagnitude > 0.01f) { to.Normalize(); by -= to * Vector3.Dot(by, to); } }
            float step = by.magnitude; if (step < 1e-5f) return; var p = q.At + by; Vector3 up; if (!Stand(q.beast, ref p, out up) || Wall(q.beast, q.At, by / step, step)) return; var at = q.At; q.beast.transform.position = new Vector3(p.x, Mathf.Abs(p.y - at.y) > 2f ? p.y : Mathf.Lerp(at.y, p.y, 1f - Mathf.Exp(-30f * dt)), p.z); // one that only stands takes no step of its own, so its height goes with it here
        }
    }
}
