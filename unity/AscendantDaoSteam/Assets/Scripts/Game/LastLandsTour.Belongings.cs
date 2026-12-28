// What lies beside the named and what they do with it (Folk.Belongings.cs): in each land one of them, its thing on the ground and free, the person turned to it and down, and up
// again when one comes. With -nothings it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BelongingsPart() { More["belongings"] = t => t.BelongingsRun(); }

        IEnumerator BelongingsRun()
        {
            Say(Folk.Belongings > 0, "belongings: " + Folk.Belongings + " have something of their own"); if (Folk.Belongings == 0) yield break; Weather.Here.Hold("clear"); k.clock.hour = 12f; var f = Folk.Here; bool measured = false; int none = 0, seen = 0, busy = 0;
            foreach (var land in Folk.Lands) foreach (var s in Folk.Places(land))
                {
                    if (!Folk.Owns(s.Key)) continue; yield return Put(s.Value + Vector3.forward * 9f, 180f); yield return Until(() => { foreach (var q in f.People) if (q.id == s.Key && q.go != null) return true; return false; }, 15f);
                    Folk.Person p = null; foreach (var q in f.People) if (q.id == s.Key) p = q; if (p == null || p.go == null) { said.Add("LOOK belongings: " + s.Key + " is not there for this cultivator"); continue; }
                    Vector3 at; if (!Folk.Lies(p, out at)) { none++; said.Add("LOOK belongings: no free, level spot beside " + s.Key); continue; } seen++; Vector3 g; bool down = Beings.Ground(at, 0.4f, 0.4f, false, out g) && Mathf.Abs(g.y - at.y) < 0.04f; Say(down, "belongings: " + s.Key + "'s lies on the ground");
                    Folk.nowBusy = true; yield return Until(() => Folk.AtIt(p), 6f); bool at_ = Folk.AtIt(p); if (Folk.Habit(s.Key) && !at_) { if (!Folk.ByIt(p)) said.Add("LOOK belongings: " + s.Key + " is at another of their places at noon"); else Say(false, "belongings: " + s.Key + " stands by it and does not turn to it"); }
                    if (at_) { busy++; yield return new WaitForSeconds(2.5f); var to = at - p.go.transform.position; Say(Mathf.Abs(Mathf.DeltaAngle(p.go.transform.eulerAngles.y, Beings.Yaw(to))) < 15f, "belongings: " + s.Key + " turns to it"); }
                    k.rig.follow.yaw = Beings.Yaw(at - w.transform.position); k.rig.follow.pitch = 14f; yield return From(at + (at - Folk.OwnPlace(p)).normalized * 2.6f + Vector3.up * 1.5f, (at + Folk.OwnPlace(p)) * 0.5f + Vector3.up * 0.6f, "belongings-" + s.Key);
                    if (!measured) { measured = true; yield return Cost("belongings of " + s.Key, no => Folk.noThings = no, at + new Vector3(3f, 2f, 3f), at); }
                    if (at_) { yield return Put(p.go != null ? p.go.transform.position + Vector3.forward * 2f : s.Value, 180f); yield return new WaitForSeconds(1.5f); Say(!Folk.AtIt(p), "belongings: " + s.Key + " has their eye on whoever comes"); } Folk.nowBusy = false;
                }
            Say(busy > 0, "belongings: " + busy + " were seen at theirs"); Say(seen > 0 && none <= seen / 3, "belongings: " + seen + " have theirs beside them, " + none + " found no room");
        }
    }
}
