// A star that falls (-only fallenstar): on a clear night one comes down before the walker and glows; by day, in rain and in a town none may, and nothing is asked or given.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void FallenStarPart() { More["fallenstar"] = t => t.FallenStarRun(); }

        IEnumerator FallenStarRun()
        {
            k.Hud.CloseAll(); var gate = k.Spot("azureFoothills", SaveKeeper.Arrival); if (gate != null) { yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null && Land.Of("azureFoothills").sites != null, 30f); }
            var seat = Land.Of("azureFoothills") != null && Land.Of("azureFoothills").sites != null ? Land.Of("azureFoothills").sites.Find("seatSouth") : null; var f = FallenStar.Here; if (seat == null || f == null) { Say(false, "fallenstar: " + (seat == null ? "the hill over the southern fields is not in this build" : "it did not start itself")); yield break; }
            k.clock.hour = 23f; if (Weather.Here != null) Weather.Here.Hold("clear"); yield return Put(seat.stand, seat.yaw); yield return new WaitForSeconds(1f); f.Ask(false); yield return Until(() => f.Fit || f.Fell > 0, 60f); Say(f.Fit, "fallenstar: a clear night on the hill is a night for one");
            int was = f.Fell; f.Ask(); float by = Time.realtimeSinceStartup + 120f, turn = Time.time + 1.5f; while (f.Fell == was && Time.realtimeSinceStartup < by) { if (Time.time > turn) { turn = Time.time + 1.5f; k.rig.follow.yaw += 25f; } yield return null; }
            bool fell = f.Fell == was + 1; if (fell) { yield return new WaitForSeconds(0.9f); bool air = !f.Lies.HasValue; yield return Shot("fallenstar-falls"); if (!air) said.Add("LOOK fallenstar: the picture of the fall came after it"); }
            yield return Until(() => f.Lies.HasValue, 5f); Say(fell && f.Lies.HasValue, "fallenstar: " + (fell ? "one fell" + (f.Lies.HasValue ? ", " + Vector3.Distance(f.Lies.Value, w.transform.position).ToString("0") + " m off" : ", and nothing lies there") : "none fell on a clear night in two minutes")); if (!f.Lies.HasValue) yield break;
            var p = f.Lies.Value; Say(!Wilds.Grown(p, p, 0.3f), "fallenstar: it lies clear of trees and wild stones"); yield return new WaitForSeconds(4f); yield return From(p + new Vector3(2.4f, 1.5f, 2.4f), p + Vector3.up * 0.1f, "fallenstar-near"); yield return From(p + new Vector3(14f, 5f, 14f), p, "fallenstar-far");
            yield return Put(p + Low(seat.stand - p).normalized * 2f, 0f); yield return new WaitForSeconds(1.5f); Say(f.Lies.HasValue && Wonders.Here.Offered == "", "fallenstar: it lies there when one comes to it, and asks nothing");
            // The same hill, one thing changed each time: it may not fall then, whatever ground there is.
            k.clock.hour = 12f; yield return Put(seat.stand, seat.yaw); yield return Until(() => !f.Lies.HasValue, 20f); if (f.Lies.HasValue) { k.rig.follow.yaw += 180f; yield return Until(() => !f.Lies.HasValue, 10f); } Say(!f.Lies.HasValue, "fallenstar: gone by day when nobody looks"); Say(!f.Fit, "fallenstar: none by day");
            k.clock.hour = 23f; yield return new WaitForSeconds(1f); f.Ask(false); bool again = f.Fit; if (Weather.Here != null) Weather.Here.Hold("rain"); yield return Until(() => Weather.Here == null || Weather.Here.Falling > 0.1f, 60f); Say(again && !f.Fit, "fallenstar: none in the rain" + (again ? "" : " (nor on this hill before it, so this shows nothing)"));
            if (Weather.Here != null) Weather.Here.Hold("clear"); yield return Until(() => f.Fit, 90f); again = f.Fit; if (gate != null) { yield return Put(gate.at, gate.facing); yield return new WaitForSeconds(3f); Say(again && !f.Fit && (Weather.Here == null || Weather.Here.Falling < 0.05f), "fallenstar: none in a town, at the same hour under the same sky"); }
        }
    }
}
