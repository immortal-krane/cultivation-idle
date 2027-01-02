// A herd on a cavern's floor (Hunts.Dens.cs): there is no land there, only the rock the cavern is made of, with a roof close overhead and the land's rivers far above. Each of its beasts has a hollow of its own, lies or walks about in
// it, and comes for whoever comes near. One that falls leaves its hollow empty for as long as a ground waits for the next, going out and in again or not; and none comes to an empty one while it would be seen.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Herd
    {
        internal const string Den = "den"; internal const float Hollow = 2.2f; const float Overhead = 1.4f, NotNear = 9f;
        static bool under; // there is one herd at a time (Hunts.cs)
        static readonly Dictionary<Vector3, float> empty = new Dictionary<Vector3, float>();

        /// <summary>As Stand, on rock: from under the roof, and no water of the land over it.</summary>
        static bool Rock(ref Vector3 p, out Vector3 up)
        {
            up = Vector3.up; RaycastHit hit; if (!Physics.Raycast(new Vector3(p.x, p.y + Overhead, p.z), Vector3.down, out hit, Overhead + 2f, Solid, QueryTriggerInteraction.Ignore) || hit.collider is CharacterController || hit.normal.y < 0.7f) return false;
            p = hit.point; up = hit.normal; return true;
        }

        /// <summary>Down there what one walks on is the same rock as the walls: what faces up is no wall.</summary>
        static bool Floored(RaycastHit hit) { return under && hit.normal.y > 0.6f; }

        void Nests(Vector3 eye)
        {
            var b = breeds.Count > 0 ? breeds[0] : null; var made = b != null ? b.Made : null; if (made == null) return;
            foreach (var hollow in ground.way)
            {
                float till; if (empty.TryGetValue(hollow, out till) && Time.time < till || all.Exists(o => o.home == hollow)) continue;
                var at = hollow; Vector3 up; if (Flat(at, eye) < NotNear || Seen(at, made.tall) || !Rock(ref at, out up)) continue;
                var q = Come(b, at, 0f, null); if (q == null) continue; q.home = hollow; q.room = Hollow; return;
            }
        }

        void Emptied(Quarry q) { empty[q.home] = Time.time + rules.herdBack; }
    }
}
