// Those who walk from one town to the next (TownWalkers.cs): on the road by day in both directions, more once the terror is slain, on the ground, never
// jumping, and round whoever stands in the way. With -nowalkers it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void WalkersPart() { More["walkers"] = t => t.WalkersRun(); }

        IEnumerator WalkersRun()
        {
            var a = TownWalkers.Here; if (a == null) { Say(false, "walkers: nobody walks from town to town"); yield break; } Say(a.Ways > 0, "walkers: " + a.Ways + " ways between towns"); Weather.Here.Hold("clear");
            foreach (var land in new[] { "leviathanCoast", "willowmere", "redDust" })
            {
                k.clock.hour = 8.5f; a.safe = false; var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "walkers: no place in " + land); continue; }
                yield return Put(gate.at, gate.facing); yield return Until(() => a.Abroad > 0, 5f); int few = a.Abroad; a.safe = true; yield return new WaitForSeconds(0.6f); int more = a.Abroad; Say(few >= 2 && more > few, "walkers: " + land + ", " + few + " on the road while its terror lives, " + more + " once it is slain");
                Vector3 at, along; if (!a.Before(34f, out at, out along)) continue; var stand = at; /* on the road itself */ RaycastHit hit; stand.y = Physics.Raycast(new Vector3(stand.x, 900f, stand.z), Vector3.down, out hit, 1500f, Beings.Solid, QueryTriggerInteraction.Ignore) ? hit.point.y : gate.at.y;
                yield return Put(stand, Beings.Yaw(along)); /* with their back to them */ if (Physics.Raycast(w.transform.position + Vector3.up * 200f, Vector3.down, out hit, 400f, Beings.Solid, QueryTriggerInteraction.Ignore) && hit.collider is TerrainCollider) { yield return Put(hit.point, Beings.Yaw(along)); }
                yield return Until(() => a.Drawn > 0, 15f); var t = a.Seen(0); if (t == null) { Say(false, "walkers: " + land + ", nobody came to be seen"); continue; } k.clock.running = true; yield return Until(() => t == null || Beings.Flat(t.position, w.transform.position) < 9f, 30f); k.rig.follow.yaw = Beings.Yaw(-along); yield return new WaitForSeconds(0.5f); yield return Shot("walkers-" + land);
                // Somebody steps in close before them: aside or still, never a jump. And the hours run on: still on foot.
                if (t != null)
                {
                    int leaps = 0; var frames = new int[2]; float hour = k.clock.hour; for (int go = 0; go < 2 && t != null; go++)
                    {
                        if (go == 0) { yield return Put(t.position + t.forward * 5f, t.eulerAngles.y + 180f); if (t != null) { var c = w.GetComponent<CharacterController>(); if (c != null) c.enabled = false; w.transform.position = t.position + t.forward * 1.3f + Vector3.up * 0.1f; if (c != null) c.enabled = true; yield return null; } }
                        hour = k.clock.hour; var last = t != null ? t.position : Vector3.zero; float till = Time.realtimeSinceStartup + 6f; while (t != null && Time.realtimeSinceStartup < till) { if (go == 1) k.clock.hour += Time.deltaTime; yield return null; if (t == null) break; frames[go]++; if (Beings.Flat(t.position, last) > 0.05f + 3f * Mathf.Min(Time.deltaTime, 0.1f)) leaps++; last = t.position; }
                    }
                    if (leaps == 0 && Mathf.Min(frames[0], frames[1]) < 30) said.Add("LOOK walkers: " + land + ", they were gone too soon to judge: " + frames[0] + " frames watched close before them, " + frames[1] + " with the hours running fast"); else Say(leaps == 0, "walkers: " + land + ", " + leaps + " jumps in " + frames[0] + " frames with somebody close before them and " + frames[1] + " with the hours running fast"); k.clock.hour = hour + 6f / k.clock.HourSeconds; yield return new WaitForSeconds(0.3f); yield return Until(() => a.Drawn > 0, 5f); t = a.Seen(0);
                }
                int jumps = 0, off = 0, tries = 0; float went = 0f;
                again: tries++; if (t == null && a.Before(14f, out at, out along)) // nobody left to watch: stand before the first of them anew
                {
                    stand = at; stand.y = Physics.Raycast(new Vector3(stand.x, 900f, stand.z), Vector3.down, out hit, 1500f, Beings.Solid, QueryTriggerInteraction.Ignore) ? hit.point.y : w.transform.position.y; yield return Put(stand, Beings.Yaw(along)); yield return Until(() => a.Drawn > 0, 15f); t = a.Seen(0); k.rig.follow.yaw = Beings.Yaw(-along);
                }
                went = 0f; float end = Time.realtimeSinceStartup + 20f; var was = t != null ? t.position : Vector3.zero;
                while (t != null && Time.realtimeSinceStartup < end) { yield return null; if (t == null) break; float d = Beings.Flat(t.position, was); went += d; if (d > 0.15f + 3.5f * Mathf.Min(Time.deltaTime, 0.1f)) jumps++; Vector3 g; if (!Beings.Ground(t.position, 0.8f, 0.8f, false, out g) || Mathf.Abs(g.y - t.position.y) > 0.3f) off++; was = t.position; }
                if (t == null && went <= 8f && tries < 3) goto again; // gone, not standing still: who stands still fails
                k.clock.running = false; Say(went > 8f && jumps == 0 && off < 5, "walkers: " + land + ", one went " + went.ToString("0") + " m in twenty seconds past you, " + jumps + " jumps, " + off + " frames off the ground, " + a.Stuck + " had no way on"); yield return Shot("walkers-" + land + "-past");
                yield return Cost("walkers in " + land, no => a.none = no, w.transform.position + new Vector3(4f, 4f, 4f), w.transform.position);
            }
            k.clock.hour = 23f; yield return new WaitForSeconds(1f); k.rig.follow.yaw += 180f; yield return Until(() => a.Abroad == 0, 6f); /* whoever is looked at goes only once nobody looks */ Say(a.Abroad == 0, "walkers: " + a.Abroad + " on the road at eleven at night"); a.safe = null;
        }
    }
}
