// Small things in the air (AirBits.cs): leaves under trees and none on the open road, drips after rain and not in it, sparks over a worked forge and none at night.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void AirPart() { More["air"] = t => t.AirRun(); }

        /// <summary>Under a plum or a peach in blossom, wherever one stands near a place of the Foothills or of Willowmere.</summary>
        IEnumerator Petals(AirBits a)
        {
            foreach (var id in new[] { "azureFoothills", "willowmere" })
                foreach (var q in k.places)
                {
                    if (q.region != id || q.underground) continue; if (Land.Of(id) == null) { yield return Put(q.at, q.facing); yield return Until(() => Land.Of(id) != null, 30f); }
                    var land = Land.Of(id); if (land == null || land.wilds == null) break; Vector3 at = Vector3.zero; bool found = false;
                    for (int i = 0; i < 700 && !found; i++) { var p = q.at + Quaternion.Euler(0f, i * 137.5f, 0f) * Vector3.forward * (4f * Mathf.Sqrt(i)); p.y = w.world.CoarseHeight(p.x, p.z); for (float h = 3f; h < 9f && !found; h += 2f) if (AirBits.Blossoms(land.wilds.Crown(p + Vector3.up * h))) { found = true; at = p; } }
                    if (!found) continue;
                    yield return Put(at + Vector3.up * 0.5f, 0f); int was = a.Petals; yield return new WaitForSeconds(12f); Say(a.Petals > was, "air: petals came down " + (a.Petals - was) + " times in 12 s under a tree in blossom near " + q.title); yield return Shot("air-petals"); yield break;
                }
            said.Add("LOOK air: no tree in blossom was found within a hundred metres of a place of the Foothills or Willowmere");
        }

        IEnumerator AirRun()
        {
            var a = AirBits.Here; if (a == null) { Say(false, "air: nothing flies in this world"); yield break; }
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.hour = 10f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 30f); var land = Land.Of("azureFoothills");
            Vector3 under = Vector3.zero; bool found = false; foreach (var s in land.sites.sites) { if (found) break; if (s.kind != "hunt" && s.kind != "seat" && s.kind != "wood") continue; for (int i = 0; i < 40 && !found; i++) { var p = s.stand + Quaternion.Euler(0f, i * 47f, 0f) * Vector3.forward * (2f + i * 0.9f); for (float h = 3f; h < 11f && !found; h += 2f) if (land.wilds.InCrown(p + Vector3.up * h)) { found = true; under = p; } } }
            if (!found) { Say(false, "air: no tree to stand under was found"); yield break; }
            yield return Put(under, 0f); int was = a.Fell, dry = a.Dripped; yield return new WaitForSeconds(12f); Say(a.Fell > was && a.Dripped == dry, "air: leaves came down " + (a.Fell - was) + " times in 12 s under a tree, and nothing dripped"); yield return Shot("air-leaves");
            Say(a.Petals == 0 || AirBits.Blossoms(land.wilds.Crown(under + Vector3.up * 5f)) || AirBits.Blossoms(land.wilds.Crown(under + Vector3.up * 3f)), "air: and no petals from a tree that is not in blossom, " + a.Petals);
            yield return Petals(a);
            Weather.Here.Hold("clear"); yield return Put(under, 0f); Weather.Here.Hold("rain"); yield return new WaitForSeconds(3f); dry = a.Dripped; yield return new WaitForSeconds(3f); bool inRain = a.Dripped > dry; dry = a.Dripped; Weather.Here.Hold("clear"); Weather.Here.WetForTest(1f); yield return new WaitForSeconds(3f); Say(!inRain && a.Dripped > dry, "air: the crowns drip after the rain (" + (a.Dripped - dry) + ") and not in it"); yield return Shot("air-drips");
            Sites.Site f = null; foreach (var s in land.sites.sites) if (s.look == "forging") f = s; if (f == null) { Say(false, "air: no forge in the Foothills"); yield break; }
            yield return Put(f.stand, f.yaw); was = a.Sparked; yield return new WaitForSeconds(9f); int day = a.Sparked - was; yield return Shot("air-sparks"); k.clock.hour = 22f; yield return new WaitForSeconds(1.5f); was = a.Sparked; yield return new WaitForSeconds(6f); Say(day > 0 && a.Sparked == was, "air: sparks went up " + day + " times by day and " + (a.Sparked - was) + " at ten at night");
            k.clock.hour = 10f; yield return Put(under, 0f); yield return Cost("leaves in the air", off => a.none = off, under + new Vector3(6f, 3f, 6f), under + Vector3.up);
        }
    }
}
