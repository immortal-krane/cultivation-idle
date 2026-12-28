// The line of keys goes once they are known (-only keyline): there at first, gone when each has been used three times, back when it is asked for.
using System.Collections;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void KeyLinePart() { More["keyline"] = t => t.KeyLineRun(); }

        IEnumerator KeyLineRun()
        {
            Keys(); k.Hud.CloseAll(); var gate = k.Spot("azureFoothills", SaveKeeper.Arrival); yield return Put(gate.at, gate.facing); KnownKeys.ForTest(0); yield return Press(Key.Q, 1f); string first = k.Hud.Helped; Say(first.Contains("sword"), "keyline: at first it is there: " + first); yield return Shot("keyline-new");
            for (int i = 0; i < 3; i++) foreach (var key in new[] { Key.Q, Key.LeftShift, Key.E, Key.Tab, Key.M }) { yield return Press(key, 0.4f); k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.3f); if (i == 1 && key == Key.M) Say(k.Hud.Helped.Contains("sword"), "keyline: after two uses of each it is still there"); }
            yield return new WaitForSecondsRealtime(1.2f); string then = k.Hud.Helped; Say(then == "" || then.EndsWith(" ride"), "keyline: after three of each it says \"" + then + "\""); yield return Shot("keyline-known");
            KnownKeys.Choice = 1; yield return new WaitForSecondsRealtime(1.2f); Say(k.Hud.Helped.Contains("sword"), "keyline: asked for always, it is back"); KnownKeys.Choice = 2; yield return new WaitForSecondsRealtime(1.2f); Say(!k.Hud.Helped.Contains("sword"), "keyline: and never, it is gone"); KnownKeys.ForTest(1);
        }
    }
}
