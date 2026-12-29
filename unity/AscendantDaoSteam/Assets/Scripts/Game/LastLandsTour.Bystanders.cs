// The small things that go on by the way (Bystanders.cs): each of the four at its hours, on level ground, clear of the townsfolk's ways, gone after. The road's needs no
// slain terror: the check only says so (LairKeeper.pretend). With -nobystanders it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BystandersPart() { More["bystanders"] = t => t.BystandersRun(); }

        IEnumerator BystandersRun()
        {
            var a = Bystanders.Here; if (a == null) { Say(false, "bystanders: there are none"); yield break; } Weather.Here.Hold("clear");
            foreach (var one in new[] { new[] { "show", "emberWastes", "17", "20.5" } /* Cinderforge City has a restaurant one can enter; Cloudrest has none yet */, new[] { "pills", "azureFoothills", "11", "17.5" }, new[] { "shrine", "willowmere", "7", "10" }, new[] { "road", "redDust", "10", "18" } })
            {
                string kind = one[0], land = one[1]; var c = System.Globalization.CultureInfo.InvariantCulture; k.clock.hour = float.Parse(one[2], c); a.only = "nothing"; var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "bystanders: no place in " + land); continue; }
                yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null && Sites.Here != null, 60f); if (Sites.Here == null) { Say(false, "bystanders: " + land + " did not come in"); continue; } Vector3 to = Vector3.zero; bool known = false;
                if (kind == "shrine") { var s = Sites.Here.Find("riceMother"); if (s != null) { to = s.stand; known = true; } }
                else if (kind == "road") { var s = Sites.Here.Find("terror_" + land); if (s != null) { to = s.way != null && s.way.Length > 0 ? s.way[0] : s.stand; known = true; } if (LairKeeper.Here != null) LairKeeper.Here.pretend = true; }
                else
                {
                    if (kind == "pills") { var s = Sites.Here.Find("bench_alchemy"); if (s != null) yield return Put(s.stand, s.yaw); } float best = 400f; var you = w.transform.position;
                    foreach (var d in Doorway.All) { if (d == null || !(kind == "pills" ? d.use == "pills" : d.title != null && d.title.StartsWith("restaurant"))) continue; float off = Beings.Flat(d.transform.position, you); if (off < best) { best = off; to = (d.ways.Length > 0 ? d.ways[0].at.position : d.DoorAt) + d.Outward * 3f; known = true; } }
                }
                if (!known) { Say(false, "bystanders: " + kind + ", no such place near the arrival in " + land); continue; }
                yield return Put(to, 0f); a.only = kind; yield return Until(() => a.Kind == kind && a.Found, 12f); if (!a.Found) { Say(false, "bystanders: " + kind + ", no free, level place for it (the log says why)"); continue; }
                var front = Quaternion.Euler(0f, a.Yaw, 0f) * Vector3.forward; yield return Put(a.Middle + front * 6.5f, a.Yaw); /* with their back to them */ yield return Until(() => a.Many == a.Most, 20f); Say(a.Many == a.Most, "bystanders: " + kind + ", " + a.Many + " of " + a.Most + " have come");
                k.rig.follow.yaw = a.Yaw + 180f; k.rig.follow.pitch = 12f; yield return new WaitForSeconds(2f); int off_ = 0; for (int i = 0; i < a.Most; i++) { var t = a.Body(i); Vector3 g; if (t == null || !Beings.Ground(t.position, 0.4f, 0.4f, false, out g) || Mathf.Abs(g.y - t.position.y) > 0.06f) off_++; } Say(off_ == 0, "bystanders: " + kind + ", " + off_ + " not on the ground"); yield return Shot("bystanders-" + kind);
                if (kind == "show") { int was = a.Blows; yield return Until(() => a.Blows >= was + 3, 40f); Say(a.Blows >= was + 3, "bystanders: " + (a.Blows - was) + " blows of the bout"); yield return Shot("bystanders-show-bout"); yield return Cost("bystanders, the show (the crowd draws as few without them)", a.Hide, a.Middle + front * 7f + Vector3.up * 2.5f, a.Middle + Vector3.up); }
                if (kind == "pills") { int was = a.Puffs; a.PuffNow(); yield return Until(() => a.Puffs > was, 8f); yield return new WaitForSeconds(1.6f); Say(a.Puffs > was, "bystanders: a puff over the door"); yield return Shot("bystanders-pills-puff"); yield return new WaitForSeconds(4f); yield return Shot("bystanders-pills-scolded"); }
                k.clock.hour = float.Parse(one[3], c); yield return new WaitForSeconds(1f); k.rig.follow.yaw = a.Yaw; yield return Until(() => a.Many == 0, 12f); Say(a.Many == 0, "bystanders: " + kind + ", " + a.Many + " left after their hours"); if (LairKeeper.Here != null) LairKeeper.Here.pretend = null;
            }
            a.only = null;
        }
    }
}
