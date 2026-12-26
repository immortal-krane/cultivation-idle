// The mist of three lands (LandMist.cs): more at dawn and dusk, none at noon; with and without for the eye.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void MistPart() { More["mist"] = t => t.MistRun(); }

        IEnumerator MistRun()
        {
            int id = Shader.PropertyToID("_AirMist"); Weather.Here.Hold("clear");
            foreach (var land in new[] { "soulValley", "ghostlightFens", "venomJungle" })
            {
                var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "mist: no place in " + land); continue; } k.clock.hour = 12f; yield return Put(gate.at, gate.facing); yield return new WaitForSeconds(6f); float noon = Shader.GetGlobalVector(id).w;
                k.clock.hour = 5.5f; yield return new WaitForSeconds(8f); float dawn = Shader.GetGlobalVector(id).w; yield return Shot("mist-" + land); LandMist.None = true; yield return new WaitForSeconds(8f); float plain = Shader.GetGlobalVector(id).w; yield return Shot("mist-" + land + "-without"); LandMist.None = false;
                Say(dawn > plain + 0.4f && noon < 0.6f, "mist: " + land + " " + noon.ToString("0.00") + " at noon, " + dawn.ToString("0.00") + " at half past five, " + plain.ToString("0.00") + " without");
            }
        }
    }
}
