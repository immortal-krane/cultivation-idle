// The idol that knows who comes with a beast (IdolEyes.cs): dark for one alone, lit for one with an animal, dark again after. With -noidoleyes it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void IdolEyesPart() { More["idoleyes"] = t => t.IdolEyesRun(); }

        IEnumerator IdolEyesRun()
        {
            var a = IdolEyes.Here; if (a == null) { Say(false, "idoleyes: there are none"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 18.5f; var gate = System.Array.Find(k.places, q => q.region == "southernWilds" && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "idoleyes: no place in the Wilds"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Sites.Here != null, 60f); var s = Sites.Here != null ? Sites.Here.Find("beastAncestorIdol") : null; if (s == null) { Say(false, "idoleyes: no idol"); yield break; }
            a.pretend = false; var front = s.stand - s.at; front.y = 0f; yield return Put(s.at + front.normalized * 17f, Beings.Yaw(-front)); k.rig.follow.yaw = Beings.Yaw(-front); k.rig.follow.pitch = -12f; yield return new WaitForSeconds(3f); Say(a.Lit <= 0f, "idoleyes: dark for one who comes alone"); yield return Shot("idoleyes-dark");
            a.pretend = true; yield return Until(() => a.Lit >= 1f, 8f); Say(a.Lit >= 1f, "idoleyes: lit for one with a beast"); yield return Shot("idoleyes-lit"); yield return From(s.at + front.normalized * 9f + Vector3.up * 9f, s.at + Vector3.up * 10.5f, "idoleyes-near");
            a.pretend = false; yield return Until(() => a.Lit <= 0f, 6f); Say(a.Lit <= 0f, "idoleyes: out again"); a.pretend = null;
        }
    }
}
