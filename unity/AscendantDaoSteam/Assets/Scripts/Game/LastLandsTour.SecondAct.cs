// The second act at a hidden find (SecondAct.cs): a secret not found yet asks for it first, the first press does not search it, the second does. Throwaway
// account only: it finds secrets for good. With -onepress it must say FAIL.
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void SecondActPart() { More["secondact"] = t => t.SecondActRun(); }

        IEnumerator SecondActRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 10f; int tried = 0, lands = 0, elsewhere = 0; var f = Folk.Here;
            foreach (var land in new[] { "azureFoothills", Land.Now != null ? Land.Now.id : "" }.Distinct())
            {
                var gate = System.Array.Find(k.places, q => q.region == land); if (gate == null) continue; if (!Counted(land, "secondact")) { elsewhere++; continue; } lands++; yield return Put(gate.at, gate.facing); yield return Until(() => Sites.Here != null && Land.Now != null && Land.Now.id == land, 60f); if (Sites.Here == null) continue;
                foreach (var s in Sites.Here.sites.Where(q => q.kind == "secret" && q.id != "coastChest").ToArray())
                {
                    string key = "secret|" + s.id, asks = SecondAct.Line(key); yield return Put(s.stand, s.yaw); yield return Until(() => f.Says && f.Near_ == key, 5f); if (!f.Says || f.Near_ != key) { said.Add("LOOK secondact: " + s.id + " is found already, or not theirs to search here"); continue; }
                    if (asks.Length == 0) continue; tried++; bool listens = s.id == "soulCairn"; yield return Shot("secondact-" + s.id + "-asks"); if (!listens) { StartCoroutine(HuntsTour.Tap(Key.E, 0.2f)); yield return new WaitForSeconds(0.7f); yield return Shot("secondact-" + s.id + "-does"); }
                    yield return Until(() => SecondAct.Line(key).Length == 0, 7f); Say(SecondAct.Line(key).Length == 0 && f.Found != s.id && w.pose == null, "secondact: " + s.id + " (" + asks + ") is done, and it is not searched yet");
                    yield return Until(() => !w.figure.Busy, 3f); yield return HuntsTour.Tap(Key.E, 1.5f); Say(f.Found == s.id, "secondact: the next press searches " + s.id); yield return Shot("secondact-" + s.id + "-found"); k.Hud.CloseAll();
                }
            }
            if (tried == 0 && (lands > 0 || elsewhere == 0)) Say(false, "secondact: no secret here asked for anything first (a new cultivator in the Foothills has two that do)");
        }
    }
}
