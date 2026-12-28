// A secret not found yet has three stones pointing at it (-only clue); how many of a land's secrets have ground for them is counted.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void CluePart() { More["clue"] = t => t.ClueRun(); }

        IEnumerator ClueRun()
        {
            k.Hud.CloseAll(); k.clock.hour = 10f; var gate = k.Spot("azureFoothills", SaveKeeper.Arrival); yield return Put(gate.at, gate.facing); yield return Until(() => Sites.Here != null && Land.Now != null && Land.Now.id == "azureFoothills", 30f); if (Sites.Here == null || Returns.Here == null) { Say(false, "clue: the Foothills have no places yet"); yield break; }
            int all = 0, laid = 0; float worst = 0f; string none = "";
            foreach (var s in Sites.Here.sites.Where(q => q.kind == "secret").ToArray())
            {
                bool back = false, done = false; k.Engine.Beside(s.kind, s.id, a => { back = true; done = a != null && Hunts.B(a, "done"); }); yield return Until(() => back, 5f); if (done) continue; all++;
                yield return Put(s.stand + (s.stand - s.at).normalized * 24f, s.yaw); yield return Until(() => Returns.Here.Clue(s.id) != null, 12f); var c = Returns.Here.Clue(s.id); if (c == null) { none += " " + s.id; continue; }
                laid++; worst = Mathf.Max(worst, Vector3.Angle(Low(c.transform.forward), Low(s.at - c.transform.position))); yield return From(c.transform.position - c.transform.forward * 3f + Vector3.up * 1.7f, c.transform.position + c.transform.forward * 1f, "clue-" + s.id);
            }
            if (all == 0) { said.Add("LOOK clue: this save has found every secret of the Foothills"); yield break; }
            Say(laid * 2 >= all && worst < 12f, "clue: " + laid + " of " + all + " secrets have their stones, never more than " + worst.ToString("0") + " degrees off" + (none == "" ? "" : "; no open ground before" + none));
        }
    }
}
