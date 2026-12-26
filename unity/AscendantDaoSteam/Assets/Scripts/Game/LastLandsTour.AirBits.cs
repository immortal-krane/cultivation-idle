// Small things in the air (AirBits.cs): leaves under trees and none on the open road, drips after rain and not in it, sparks over a worked forge and none at night.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void AirPart() { More["air"] = t => t.AirRun(); }

        IEnumerator AirRun()
        {
            var a = AirBits.Here; if (a == null) { Say(false, "air: nothing flies in this world"); yield break; }
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.hour = 10f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 30f); var land = Land.Of("azureFoothills");
            Vector3 under = Vector3.zero; bool found = false; foreach (var s in land.sites.sites) { if (found) break; if (s.kind != "hunt" && s.kind != "seat" && s.kind != "wood") continue; for (int i = 0; i < 40 && !found; i++) { var p = s.stand + Quaternion.Euler(0f, i * 47f, 0f) * Vector3.forward * (2f + i * 0.9f); for (float h = 3f; h < 11f && !found; h += 2f) if (land.wilds.InCrown(p + Vector3.up * h)) { found = true; under = p; } } }
            if (!found) { Say(false, "air: no tree to stand under was found"); yield break; }
            yield return Put(under, 0f); int was = a.Fell, dry = a.Dripped; yield return new WaitForSeconds(12f); Say(a.Fell > was && a.Dripped == dry, "air: leaves came down " + (a.Fell - was) + " times in 12 s under a tree, and nothing dripped"); yield return Shot("air-leaves");
            Weather.Here.Hold("rain"); yield return new WaitForSeconds(3f); dry = a.Dripped; yield return new WaitForSeconds(3f); bool inRain = a.Dripped > dry; dry = a.Dripped; Weather.Here.Hold("clear"); Weather.Here.WetForTest(1f); yield return new WaitForSeconds(3f); Say(!inRain && a.Dripped > dry, "air: the crowns drip after the rain (" + (a.Dripped - dry) + ") and not in it"); yield return Shot("air-drips");
            Sites.Site f = null; foreach (var s in land.sites.sites) if (s.look == "forging") f = s; if (f == null) { Say(false, "air: no forge in the Foothills"); yield break; }
            yield return Put(f.stand, f.yaw); was = a.Sparked; yield return new WaitForSeconds(9f); int day = a.Sparked - was; yield return Shot("air-sparks"); k.clock.hour = 22f; yield return new WaitForSeconds(1.5f); was = a.Sparked; yield return new WaitForSeconds(6f); Say(day > 0 && a.Sparked == was, "air: sparks went up " + day + " times by day and " + (a.Sparked - was) + " at ten at night");
            k.clock.hour = 10f; yield return Put(under, 0f); yield return Cost("leaves in the air", off => a.none = off, under + new Vector3(6f, 3f, 6f), under + Vector3.up);
        }
    }
}
