// Rain, dust and sand as many fine streaks (Weather.cs, Fall.shader): for the eye, and what they cost.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void RainPart() { More["rain"] = t => t.RainRun(); }

        IEnumerator RainRun()
        {
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); k.clock.hour = 12f; yield return Put(gate.at, gate.facing); var you = w.transform.position; var eye = you + new Vector3(4f, 2.5f, 4f);
            foreach (var kind in new[] { "rain", "violent:rain", "violent:dust" })
            {
                Weather.Here.Hold(kind); yield return new WaitForSeconds(1.5f); var look = Weather.Here.fall.GetVector("_Look"); Say(look.y <= 0.0101f && look.z <= 0.36f, "rain: " + kind + " falls in streaks " + (look.y * 2000f).ToString("0") + " mm wide and " + (look.z * 100f).ToString("0") + " cm long"); yield return From(eye, you + Vector3.up, "rain-" + kind.Replace(":", "-"));
            }
            Weather.Here.Hold("violent:rain"); yield return Cost("the rain itself", off => Weather.Here.stilled = off ? 1f : 0f, eye, you + Vector3.up); Weather.Here.stilled = 0f; Weather.Here.Hold("clear");
        }
    }
}
