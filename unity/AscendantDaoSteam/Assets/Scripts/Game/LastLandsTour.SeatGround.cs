// A seat says what ground it stands on (-only seatground), and the words fit what the motes there show.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void SeatGroundPart() { More["seatground"] = t => t.SeatGroundRun(); }

        IEnumerator SeatGroundRun()
        {
            k.Hud.CloseAll(); k.clock.hour = 10f; int said_ = 0; var heard = new System.Collections.Generic.HashSet<string>();
            foreach (var spot in new[] { "frostpeak/seatLakeIce", "azureFoothills/seatRiver" })
            {
                string land = spot.Split('/')[0], id = spot.Split('/')[1]; var gate = k.Spot(land, SaveKeeper.Arrival); if (gate == null) continue; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null && Land.Of(land).sites != null, 30f);
                var s = Land.Of(land) != null && Land.Of(land).sites != null ? Land.Of(land).sites.Find(id) : null; if (s == null) { Say(false, "seatground: no seat " + spot); continue; }
                yield return Put(s.stand, s.yaw); yield return Until(() => Acts.Here != null && Acts.Here.Says, 20f); yield return new WaitForSeconds(0.5f); var words = string.Join(" ", k.Hud.Root.GetComponentsInChildren<UnityEngine.UI.Text>().Select(t => t.text)); string ground = QiSigns.Ground(s.stand);
                string want = ground == "snow" ? "The cold comes down here" : ground == "water" ? "Water lies close by" : ground == "height" ? "Nothing stands between" : null; bool open = words.Contains("Not yet."); if (want == null || open) { said.Add("LOOK seatground: " + spot + (open ? " is not open to this cultivator" : " stands on plain ground (\"" + ground + "\")")); continue; }
                said_++; heard.Add(want); Say(words.Contains(want), "seatground: " + spot + ", ground \"" + ground + "\": " + want); yield return Shot("seatground-" + id);
            }
            if (said_ == 0) Say(false, "seatground: no seat could be asked");
        }
    }
}
