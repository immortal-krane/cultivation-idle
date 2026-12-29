// The wolf's prints on the way to its den (WolfPrints.cs): they lie beside the path while it lives. With -nowolfprints it must say FAIL. High settings.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void WolfPrintsPart() { More["wolfprints"] = t => t.WolfPrintsRun(); }

        IEnumerator WolfPrintsRun()
        {
            var a = WolfPrints.Here; if (a == null) { Say(false, "wolfprints: there are none"); yield break; } if (Settings.Preset != 0) { said.Add("LOOK wolfprints: no prints on this setting, run it on High"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 9f;
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); yield return Put(gate.at, gate.facing); yield return Until(() => Sites.Here != null, 60f); var den = Sites.Here != null ? Sites.Here.Find("terror_azureFoothills") : null; if (den == null) { Say(false, "wolfprints: no den"); yield break; }
            var keeper = LairKeeper.Here; if (keeper == null) { Say(false, "wolfprints: nobody to say whether it lives"); yield break; } keeper.pretend = false; yield return Put(den.stand, den.yaw); yield return Until(() => a.Steps > 0, 15f); if (a.Steps == 0) { Say(false, "wolfprints: no path to its den that is long enough"); keeper.pretend = null; yield break; }
            int mid = a.Steps / 3; yield return Put(a.Step(mid) - a.Heading(mid) * 2.5f, Beings.Yaw(a.Heading(mid))); k.rig.follow.yaw = Beings.Yaw(a.Heading(mid)); k.rig.follow.pitch = 32f; yield return Until(() => a.Lie >= 12, 8f); Say(a.Lie >= 12, "wolfprints: " + a.Lie + " prints beside the path"); yield return new WaitForSeconds(1f); yield return Shot("wolfprints"); keeper.pretend = null;
        }
    }
}
