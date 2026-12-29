// The voices over one's head, at one's feet and by the pens in the Venom Jungle (JungleVoices.cs; -only junglevoices). With -nojunglevoices it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void JungleVoicesPart() { More["junglevoices"] = t => t.JungleVoicesRun(); }

        IEnumerator JungleVoicesRun()
        {
            var v = JungleVoices.Here; if (v == null) { Say(false, "junglevoices: there are none"); yield break; } Weather.Here.Hold("clear"); float wasHour = k.clock.hour; k.clock.hour = 10f; var gate = System.Array.Find(k.places, q => q.region == "venomJungle" && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "junglevoices: no place in the jungle"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Sites.Here != null && Sites.Here.region == "venomJungle", 60f); Sites.Site wild = null; if (Sites.Here != null) foreach (var s in Sites.Here.sites) if (s.kind == "herb" || s.kind == "wood") { bool town = false; foreach (var d in Doorway.All) if (d != null && Beings.Flat(d.transform.position, s.stand) < 60f) town = true; if (!town) { wild = s; break; } }
            if (wild == null) Say(false, "junglevoices: no wild place found"); else { yield return Put(wild.stand, wild.yaw); int over = v.Above, low = v.Below; v.Soon(); yield return Until(() => v.Above > over, 30f); Say(v.Above > over, "junglevoices: one from above"); for (int i = 0; i < 6 && v.Below == low; i++) { v.Soon(); yield return new WaitForSeconds(4f); } Say(v.Below > low, "junglevoices: one at the height of one's feet"); }
            var yard = System.Array.Find(k.places, q => q.region == "venomJungle" && q.id == "mbYard"); if (yard == null) Say(false, "junglevoices: the beast yard has no place"); else { yield return Put(yard.at, yard.facing); int was = v.Growls; for (int i = 0; i < 6 && v.Growls == was; i++) { v.Soon(); yield return new WaitForSeconds(4f); } Say(v.Growls > was, "junglevoices: a growl by the pens"); } k.clock.hour = wasHour;
        }
    }
}
