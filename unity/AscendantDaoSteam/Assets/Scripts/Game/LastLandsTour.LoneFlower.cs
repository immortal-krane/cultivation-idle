// One flower on burnt rock (-only loneflower): there, shut, open for whoever stands still by it, shut again when they are gone, and nothing asked.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LoneFlowerPart() { More["loneflower"] = t => t.LoneFlowerRun(); }

        IEnumerator LoneFlowerRun()
        {
            k.Hud.CloseAll(); k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear"); var gate = k.Spot("emberWastes", SaveKeeper.Arrival); if (gate != null) { yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("emberWastes") != null && Land.Of("emberWastes").sites != null, 30f); }
            var seat = Land.Of("emberWastes") != null && Land.Of("emberWastes").sites != null ? Land.Of("emberWastes").sites.Find("seatCrater") : null; if (seat == null) { Say(false, "loneflower: the seat over the fire is not in this build"); yield break; }
            yield return Put(seat.stand, seat.yaw); yield return Until(() => LoneFlower.Here != null, 40f); var f = LoneFlower.Here; if (f == null || f.plant == null) { Say(false, "loneflower: " + (f == null ? "nothing woke by the seat" : "no rock for it by the seat")); yield break; }
            var there = f.plant.position; yield return Put(there + (seat.stand - there).normalized * 9f, seat.yaw); yield return new WaitForSeconds(7f); float shut = f.Open; yield return From(there + new Vector3(0.7f, 0.5f, 0.7f), there + Vector3.up * 0.15f, "loneflower-shut");
            var before = there + Low(seat.stand - there).normalized * 1.6f; yield return Put(before, Quaternion.LookRotation(Low(there - before)).eulerAngles.y); yield return Until(() => f.Open > 0.99f, 15f); float open = f.Open;
            yield return From(there + new Vector3(0.7f, 0.5f, 0.7f), there + Vector3.up * 0.15f, "loneflower-open"); yield return From(there + new Vector3(4f, 2.4f, 4f), there, "loneflower-far"); k.clock.hour = 22f; yield return From(there + new Vector3(0.9f, 0.5f, 0.6f), there + Vector3.up * 0.15f, "loneflower-night"); k.clock.hour = 10f;
            Say(shut < 0.01f && open > 0.99f, "loneflower: shut " + shut.ToString("0.00") + " with nobody by, open " + open.ToString("0.00") + " for one who stands still"); Say(Wonders.Here.Offered == "", "loneflower: no words by it");
            yield return Put(there + (seat.stand - there).normalized * 9f, seat.yaw); yield return new WaitForSeconds(8f); Say(f.Open < 0.01f, "loneflower: shut again when they have gone");
        }
    }
}
