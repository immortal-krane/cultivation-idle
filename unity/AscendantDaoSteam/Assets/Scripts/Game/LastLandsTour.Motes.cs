// The qi that comes to somebody who only stands is a few faint motes; whoever sits down to it has them all (QiSigns.cs).
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void MotesPart() { More["motes"] = t => t.MotesRun(); }

        IEnumerator MotesRun()
        {
            var qi = w.GetComponent<QiSigns>(); if (qi == null) { Say(false, "motes: none in this world"); yield break; } var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.hour = 22f; yield return Put(gate.at, gate.facing);
            yield return new WaitForSeconds(6f); float now = qi.Showing; Say(now < 0.11f, "motes: standing still " + (now * 150f).ToString("0") + " of 150"); if (now <= 0f) said.Add("LOOK motes: this save does not cultivate here, so none came at all"); yield return Shot("motes");
            qi.Always = true; yield return new WaitForSeconds(2.5f); Say(qi.Showing > 0.28f, "motes: as when they sit, " + (qi.Showing * 150f).ToString("0")); qi.Always = false;
        }
    }
}
