// The moths of the Loom Trees shine when it is dark, and not by day (School.Moths.cs; -only moths). With -darkmoths it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void MothsPart() { More["moths"] = t => t.MothsRun(); }

        IEnumerator MothsRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 21f; var by = new Vector3(-6645f, 0f, 4535f); by.y = w.world.CoarseHeight(by.x, by.z) + 2f; yield return Put(by, 0f); float least = 0f; Vector3 at = Vector3.zero; int n = 0;
            yield return Until(() => (n = School.MothsOut(out least, out at)) > 0 && least > 0.5f, 40f); Say(n > 0, "moths: " + n + " out at nine in the evening"); if (n == 0) yield break; Say(least > 0.5f, "moths: the least of them shines " + least.ToString("0.00"));
            yield return From(at + new Vector3(3.2f, 0.4f, 3.2f), at, "moths-night"); k.clock.hour = 18.1f; yield return new WaitForSecondsRealtime(1f); School.MothsOut(out least, out at); Say(least < 0.5f, "moths: at six it is " + least.ToString("0.00")); yield return From(at + new Vector3(3.2f, 0.4f, 3.2f), at, "moths-dusk");
        }
    }
}
