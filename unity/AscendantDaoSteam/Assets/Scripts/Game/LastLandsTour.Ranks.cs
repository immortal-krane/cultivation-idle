// The ranks behind the General (GhostRanks.cs; -only ranks): none by day, there at night while he lives, gone once he is dead. He is not fought for it: whether he lives is only said so. With -noranks it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void RanksPart() { More["ranks"] = t => t.RanksRun(); }

        IEnumerator RanksRun()
        {
            var a = GhostRanks.Here; var l = LairKeeper.Here; if (a == null || l == null) { Say(false, "ranks: there are none"); yield break; } const string There = "fallenBattlefield"; Weather.Here.Hold("clear"); k.clock.hour = 12f;
            var gate = System.Array.Find(k.places, q => q.region == There && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "ranks: no arrival"); yield break; } yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(There) != null && Land.Of(There).sites != null, 60f);
            var hill = Land.Of(There) != null && Land.Of(There).sites != null ? Land.Of(There).sites.Find("terror_" + There) : null; if (hill == null) { Say(false, "ranks: his hill is not in this build"); yield break; } bool? was = l.pretend; l.pretend = false;
            yield return Put(hill.stand, hill.yaw); yield return new WaitForSeconds(4f); bool fought = Hunts.Pressed; if (!fought) Say(a.Many == 0, "ranks: " + a.Many + " at noon"); k.clock.hour = 22f; yield return Until(() => a.Many > 0 && a.Up == a.Many, 25f); Say(a.Many >= 6 && a.Up == a.Many, "ranks: " + a.Up + " of " + a.Many + " stand behind him at ten in the evening"); if (a.Many == 0) { l.pretend = was; yield break; }
            yield return From(a.Middle + a.Fore * 15f + Vector3.up * 3f, a.Middle + Vector3.up * 1.2f, "ranks-night"); yield return From(a.Middle + a.Fore * 7f + new Vector3(a.Fore.z, 0f, -a.Fore.x) * 6f + Vector3.up * 2f, a.Middle + Vector3.up * 1.2f, "ranks-side");
            l.pretend = true; yield return Until(() => a.Many == 0, 12f); Say(a.Many == 0, "ranks: " + a.Many + " once he is dead"); l.pretend = was;
        }
    }
}
