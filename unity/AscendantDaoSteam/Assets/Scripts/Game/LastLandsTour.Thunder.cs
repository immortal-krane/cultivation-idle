// Thunder (Thunder.cs): in a storm it lightens once, softly, and rolls after it; in the calm setting it only rolls; in plain rain there is neither.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void ThunderPart() { More["thunder"] = t => t.ThunderRun(); }

        IEnumerator ThunderRun()
        {
            var h = Thunder.Here; if (h == null) { Say(false, "thunder: none in this world"); yield break; }
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); k.clock.hour = 17f; yield return Put(gate.at, gate.facing);
            Weather.Here.Hold("rain"); yield return new WaitForSeconds(1f); h.Soon(0f); int lit = h.Lit, rolled = h.Rolled; yield return new WaitForSeconds(8f); Say(h.Lit == lit && h.Rolled == rolled, "thunder: none in plain rain");
            Weather.Here.Hold("storm"); yield return new WaitForSeconds(1.5f); yield return Shot("thunder-before"); h.Brightest = 0f; h.Soon(0f); yield return Until(() => h.Lit > lit, 3f); yield return new WaitForSeconds(0.12f); yield return Shot("thunder-light");
            yield return Until(() => h.Rolled > rolled, 10f); Say(h.Lit == lit + 1 && h.Rolled == rolled + 1, "thunder: it lightened " + (h.Lit - lit) + " time and rolled " + (h.Rolled - rolled) + " time"); Say(h.Brightest > 0.1f && h.Brightest < 0.6f, "thunder: the light is soft, " + h.Brightest.ToString("0.00") + " (0.1 to 0.6)");
            var day = FindAnyObjectByType<DayLight>(); yield return new WaitForSeconds(1.5f); Say(day.flash == 0f, "thunder: the light is gone again"); said.Add("LOOK thunder: calm setting, by hand: switch it on in a storm; it must roll and never lighten");
        }
    }
}
