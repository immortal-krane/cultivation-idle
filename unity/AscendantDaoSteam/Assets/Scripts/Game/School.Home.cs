// Somebody with a name whose day out of doors is over, and who has no room told for the night: they walk to the nearest door of the town and
// go in, by the ways everybody walks (Crowd.WayHome), where before they stood until nobody looked. Where no way is
// found they still do. Whoever turns away sooner finds them gone, as with everybody (Folk.Draw).
//
// Compiled outside Unity; not seen there yet (docs/world-plan/improve/PEOPLE.md).
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        sealed class Homeward { public Folk.Person body; public Crowd crowd; public Transform go; public readonly List<Vector3> way = new List<Vector3>(); public int leg = 1, tries; public float next; }
        readonly Dictionary<One, Homeward> homeward = new Dictionary<One, Homeward>();

        /// <summary>One step on their way home, if this is somebody who goes there. True: they are in at the door, and gone.</summary>
        bool Home(One p, bool leaves)
        {
            Homeward o; homeward.TryGetValue(p, out o); if (o != null && (!leaves || o.body != p.body || p.body.go == null)) { if (o.crowd != null) o.crowd.callers.Remove(o.go); homeward.Remove(p); if (p.body != null && o.body == p.body) p.body.still = false; o = null; }
            if (!leaves || p.now != null || p.body.go == null || p.body.exact) return false; var land = Land.Now; if (land == null || land.crowd == null) return false;
            if (o == null) homeward[p] = o = new Homeward { body = p.body, crowd = land.crowd, go = p.body.go.transform };
            if (o.way.Count == 0)
            {
                if (o.tries > 6 || Time.time < o.next) return false; o.next = Time.time + 1f; o.tries++;
                if (!o.crowd.WayHome(o.go.position, o.way) || o.way.Count < 2) { o.way.Clear(); return false; }
                o.crowd.callers.Add(o.go); p.body.still = true; // their door opens for them
            }
            float by = 1.25f * Mathf.Min(Time.deltaTime, 0.1f); var at = o.go.position;
            while (o.leg < o.way.Count) { float m = Vector3.Distance(at, o.way[o.leg]); if (m > by) { at = Vector3.MoveTowards(at, o.way[o.leg], by); break; } at = o.way[o.leg++]; by -= m; }
            if (o.leg >= o.way.Count) { o.crowd.callers.Remove(o.go); homeward.Remove(p); Folk.Away(p.body); return true; }
            var d = o.way[o.leg] - at; if (d.x * d.x + d.z * d.z > 1e-4f) p.body.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; p.body.at = at; o.go.position = at; p.body.rest = "Walk"; return false;
        }
    }
}
