// The scraps that rise in the Valley of Wailing Souls (SoulScraps.cs): by night, by each of the three stones, and not by day.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void ScrapsPart() { More["scraps"] = t => t.ScrapsRun(); }

        IEnumerator ScrapsRun()
        {
            var h = SoulScraps.Here; if (h == null) { Say(false, "scraps: none in this world"); yield break; }
            var gate = System.Array.Find(k.places, q => q.region == "soulValley" && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "scraps: no place in the valley"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 12f; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("soulValley") != null, 30f);
            foreach (var id in new[] { "inwardCircle", "weepingStele", "hpLastWord" })
            {
                var s = Land.Of("soulValley").sites.Find(id); if (s == null) { Say(false, "scraps: " + id + " has no place"); continue; }
                k.clock.hour = 12f; yield return Put(s.stand, s.yaw); int was = h.Rose; yield return new WaitForSeconds(5f); int noon = h.Rose - was; k.clock.hour = 22f; yield return new WaitForSeconds(10f); Say(noon == 0 && h.Rose > was, "scraps: by " + id + " " + noon + " at noon, " + (h.Rose - was) + " times at ten at night"); yield return Shot("scraps-" + id);
            }
        }
    }
}
