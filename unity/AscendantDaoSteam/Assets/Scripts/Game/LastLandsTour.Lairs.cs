// A lair before and after (LairKeeper.cs): with the terror alive no bird comes near it; with it dead they do, and stones lie there.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LairPart() { More["lair"] = t => t.LairRun(); }

        IEnumerator LairRun()
        {
            var h = LairKeeper.Here; if (h == null) { Say(false, "lair: nobody keeps one"); yield break; }
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.hour = 10f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 30f);
            var den = Land.Of("azureFoothills").sites.Find("terror_azureFoothills"); if (den == null) { Say(false, "lair: it has no place"); yield break; }
            yield return Put(den.stand, den.yaw); yield return Until(() => h.Known, 20f); Say(h.Known, "lair: the engine says how it is with the terror here" + (h.Known ? h.Dead ? ": dead" : ": alive" : ""));
            h.pretend = false; yield return new WaitForSeconds(2.5f); Say(LairKeeper.Quiet(den.at) && !h.Laid, "lair: while it lives small life keeps away and no stones lie there"); Say(!LairKeeper.Quiet(den.at + Vector3.right * 90f), "lair: 90 m off they come as ever");
            var b = Birds.Here; int near = 0; float end = Time.realtimeSinceStartup + 25f; while (Time.realtimeSinceStartup < end) { if (b != null) for (int i = 0; i < b.Room; i++) { Vector3 at; if (b.Stands(i, out at)) near++; } yield return new WaitForSeconds(0.5f); } Say(near == 0, "lair: no bird stood by it in 25 s (" + near + ")");
            h.pretend = true; k.rig.follow.yaw += 180f; yield return new WaitForSeconds(3f); if (!h.Laid) { k.rig.follow.yaw += 90f; yield return new WaitForSeconds(3f); }
            Say(h.Laid && Vector3.Distance(h.Spot, den.stand) < 13f, "lair: once it is dead stones lie " + Vector3.Distance(h.Spot, den.stand).ToString("0.0") + " m from where one stands before it"); if (h.Laid) yield return From(h.Spot + (den.stand - h.Spot).normalized * 3.2f + Vector3.up * 1.5f, h.Spot + Vector3.up * 0.4f, "lair-stones");
            h.pretend = null;
        }
    }
}
