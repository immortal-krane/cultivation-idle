// What stands outside by itself and is one of a house's things: a market stall by its wares, a well, a trough, a scarecrow, a bed of
// greens, a ring to spar in. The world builder writes down where they stand, tile by tile (Editor/HouseDeal.cs); RoomThings.cs asks here once
// nobody and no room is nearer. Nothing here is drawn.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class StreetThings : MonoBehaviour
    {
        /// <summary>`words`: what the engine calls it, best first ("stallWeapons stall"). `half`: half its size, in its own frame. The same hour twice: always there.</summary>
        [Serializable] public struct One { public string words, thing; public Vector3 at; public Vector2 half; public float yaw, reach, from, until; public int seed; }
        public One[] things = new One[0];
        public static readonly List<StreetThings> All = new List<StreetThings>();

        void OnEnable() { All.Add(this); }
        void OnDisable() { All.Remove(this); }

        /// <summary>The nearest of them within its reach, or false.</summary>
        internal static bool Near(Vector3 you, out One one)
        {
            one = new One(); float best = 1f; var clock = DayClock.Now;
            foreach (var s in All) foreach (var t in s.things)
            {
                var to = you - t.at; if (Mathf.Abs(to.y) > 2f || Mathf.Abs(to.x) + Mathf.Abs(to.z) > 6f + (t.half.x + t.half.y) * 1.5f) continue; if (t.from != t.until && clock != null && !DayClock.Within(clock.hour, t.from, t.until)) continue;
                to.y = 0f; to = Quaternion.Euler(0f, -t.yaw, 0f) * to; float x = Mathf.Abs(to.x) - t.half.x, z = Mathf.Abs(to.z) - t.half.y, d = x < 0f && z < 0f ? (Mathf.Min(t.half.x, t.half.y) > 1.5f ? Mathf.Min(-x, -z) : 0f) /* of a field or a ring one is at the edge, not all over it */ : Mathf.Sqrt(Mathf.Max(0f, x) * Mathf.Max(0f, x) + Mathf.Max(0f, z) * Mathf.Max(0f, z)); d /= t.reach; if (d >= best) continue; best = d; one = t;
            }
            return best < 1f;
        }
    }
}
