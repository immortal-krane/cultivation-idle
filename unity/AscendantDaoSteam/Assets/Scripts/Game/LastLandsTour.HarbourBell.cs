// The harbour bell of the Isles can be rung (-only harbourbell): offered under it and not beside its tower, one stroke a press, none while it sounds.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void HarbourBellPart() { More["harbourbell"] = t => t.HarbourBellRun(); }

        IEnumerator HarbourBellRun()
        {
            Keys(); k.Hud.CloseAll(); k.clock.hour = 10f; var under = EN(9288f, 4.3f, -2265f); yield return Put(under + Vector3.forward * 1.5f, 0f); yield return Until(() => Wonders.Here != null && Wonders.Here.Offered == "Ring the bell", 40f);
            bool offered = Wonders.Here.Offered == "Ring the bell"; int was = Wonders.Here.Strikes; yield return Shot("harbourbell-asked"); yield return Press(Key.E, 0.4f); int one = Wonders.Here.Strikes - was; yield return Press(Key.E, 0.4f); int two = Wonders.Here.Strikes - was;
            Say(offered && one == 1 && two == 1 && w.riding == null, "harbourbell: " + (offered ? "offered" : "not offered, standing " + (w.transform.position - under).ToString("0.0") + " from under it") + ", " + one + " stroke for a press, " + (two - one) + " more for a second at once");
            yield return From(under + new Vector3(9f, 3f, 14f), under + Vector3.up * 6f, "harbourbell"); yield return Until(() => Wonders.Here.Offered.Length > 0, 10f); Say(Wonders.Here.Offered == "Ring the bell", "harbourbell: offered again when its note has gone");
            yield return Put(under + Vector3.forward * 14f, 0f); yield return new WaitForSeconds(2f); Say(Wonders.Here.Offered != "Ring the bell", "harbourbell: not offered from beside the tower");
        }
    }
}
