// What a blow did stands at the beast it struck (HuntHud.cs, Struck), large, and is gone again.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void StruckPart() { More["struck"] = t => t.StruckRun(); }

        IEnumerator StruckRun()
        {
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.hour = 10f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 30f);
            var s = Land.Of("azureFoothills").sites.Find("lowerTerraces"); if (s == null) { Say(false, "struck: no hunting ground"); yield break; } yield return Put(s.stand, s.yaw); yield return Until(() => Hunts.Here.Herd != null && Hunts.Here.Herd.all.Exists(q => q.Alive), 40f); var hud = Hunts.Here.GetComponent<HuntHud>(); if (Hunts.Here.Herd == null || hud == null) { Say(false, "struck: no herd came"); yield break; }
            var one = Hunts.Here.Herd.all.Find(q => q.Alive); var follow = k.rig.follow; follow.enabled = false; var eye = one.At + new Vector3(4f, 2.5f, 4f); follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(one.At + Vector3.up - eye)); hud.Struck(one, "128", false); yield return new WaitForSeconds(0.25f);
            var on = hud.StruckAt; var by = Camera.main.WorldToScreenPoint(one.At + Vector3.up * one.beast.tall); Say(on.HasValue && Vector2.Distance(on.Value, by) < Screen.height * 0.2f, "struck: the number stands by the beast" + (on.HasValue ? ", " + Vector2.Distance(on.Value, by).ToString("0") + " dots from its head" : ": not shown")); yield return Shot("struck");
            yield return new WaitForSeconds(1.5f); Say(!hud.StruckAt.HasValue, "struck: and is gone again"); follow.enabled = true; said.Add("LOOK struck: the ring before a blow, on grass, snow and at night: -hunts pictures");
        }
    }
}
