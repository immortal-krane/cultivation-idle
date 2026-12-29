// The bird that goes ahead (LeadBird.cs): it comes, flies on each time one comes up to it, sits by its nest at the end, and is gone after. With -noleadbird it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LeadBirdPart() { More["leadbird"] = t => t.LeadBirdRun(); }

        IEnumerator LeadBirdRun()
        {
            var a = LeadBird.Here; if (a == null) { Say(false, "leadbird: there is none"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 10f; var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); yield return Put(gate.at, gate.facing); yield return Until(() => Sites.Here != null, 60f);
            a.eager = true; bool came = false; foreach (var id in new[] { "seatKnoll", "seatRiver", "seatLake" })
            {
                var s = Sites.Here != null ? Sites.Here.Find(id) : null; if (s == null) continue; yield return Put(s.stand, s.yaw); yield return new WaitForSeconds(21f); float end = Time.time + 40f;
                while (!a.Leads && Time.time < end) { if (w.steerTo == null || Beings.Flat(w.steerTo.Value, w.transform.position) < 1f) w.steerTo = w.transform.position + Quaternion.Euler(0f, Random.value * 360f, 0f) * Vector3.forward * 7f; yield return null; } w.steerTo = null; if (a.Leads) { came = true; break; }
            }
            Say(came, "leadbird: it comes down ahead of one"); if (!came) { a.eager = false; yield break; } yield return new WaitForSeconds(2.6f); k.rig.follow.yaw = Beings.Yaw(a.At - w.transform.position); k.rig.follow.pitch = 14f; yield return new WaitForSeconds(0.8f); yield return Shot("leadbird-waits");
            for (int i = 0; i < 8 && !a.AtHome; i++) { int was = a.Flown; var by = w.transform.position - a.At; by.y = 0f; yield return Put(a.At + by.normalized * 4.5f, Beings.Yaw(-by)); yield return Until(() => a.Flown > was, 5f); yield return new WaitForSeconds(3f); }
            Say(a.AtHome, "leadbird: it leads to its nest, " + a.Flown + " flights"); if (a.AtHome) { var by = w.transform.position - a.Nest; by.y = 0f; yield return Put(a.Nest + by.normalized * 2f, Beings.Yaw(-by)); k.rig.follow.yaw = Beings.Yaw(-by); k.rig.follow.pitch = 38f; yield return new WaitForSeconds(1.5f); yield return Shot("leadbird-nest"); Say(a.AtHome, "leadbird: it stays while one looks"); }
            a.eager = false; yield return Put(gate.at, gate.facing); yield return Until(() => !a.AtHome && !a.Leads, 12f); Say(!a.AtHome && !a.Leads, "leadbird: gone once one has left");
        }
    }
}
