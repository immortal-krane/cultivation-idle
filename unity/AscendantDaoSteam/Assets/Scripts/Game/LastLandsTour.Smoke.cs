// Each hearth's smoke has a lean of its own (Smoke.shader): two pictures over the roofs of Cloudpiercer, for the eye.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void SmokePart() { More["smoke"] = t => t.SmokeRun(); }

        IEnumerator SmokeRun()
        {
            var gate = System.Array.Find(k.places, q => q.region == "cloudpiercer" && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "smoke: no place in Cloudpiercer"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 18f; yield return Put(gate.at, gate.facing); yield return new WaitForSeconds(10f);
            var you = w.transform.position; var ahead = w.transform.forward * 60f; yield return From(you + Vector3.up * 22f - ahead * 0.3f, you + ahead + Vector3.up * 8f, "smoke"); said.Add("LOOK smoke: the columns lean each a little differently, and none against the wind");
        }
    }
}
