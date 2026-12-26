// "Not with a beast at your heels" is said when they try what a fight forbids, and not by itself: the sounds and the key hint only ask (Hunts.cs, Pressed).
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void HeelsPart() { More["heels"] = t => t.HeelsRun(); }

        IEnumerator HeelsRun()
        {
            var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.hour = 10f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 30f);
            var s = Land.Of("azureFoothills").sites.Find("lowerTerraces"); if (s == null) { Say(false, "heels: no hunting ground"); yield break; } yield return Put(s.stand, s.yaw); var h = Hunts.Here; yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.Alive), 40f); if (h.Herd == null) { Say(false, "heels: no herd came"); yield break; }
            float end = Time.realtimeSinceStartup + 60f; while (!h.Threatened && Time.realtimeSinceStartup < end && h.Herd != null) { var one = h.Herd.all.Find(q => q.Alive); if (one != null) yield return Put(one.At + (s.stand - one.At).normalized * 3f, 0f); yield return Until(() => h.Threatened, 6f); } if (!h.Threatened) { said.Add("LOOK heels: no beast came at them in a minute"); yield break; }
            bool alone = false; end = Time.realtimeSinceStartup + 6f; while (h.Threatened && Time.realtimeSinceStartup < end) { alone |= k.Hud.Toasted.Contains("heels"); yield return null; } Say(!alone, "heels: in a fight nothing is said by itself"); if (!h.Threatened) yield break;
            bool held = Hunts.Pinned(); Say(held && k.Hud.Toasted.Contains("heels"), "heels: tried, it is refused and told why");
        }
    }
}
